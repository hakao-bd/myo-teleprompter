(() => {
  const STORAGE_KEY = "myo-teleprompter";

  const $ = (id) => document.getElementById(id);

  const screens = {
    home: $("screen-home"),
    studio: $("screen-studio"),
    done: $("screen-done"),
  };

  const scriptEl = $("script");
  const speedEl = $("speed");
  const fontEl = $("font");
  const speedVal = $("speed-val");
  const fontVal = $("font-val");
  const preview = $("preview");
  const prompter = $("prompter");
  const prompterText = $("prompter-text");
  const playback = $("playback");
  const downloadBtn = $("btn-download");
  const recStatus = $("rec-status");
  const recordBtn = $("btn-record");
  const pauseBtn = $("btn-pause");
  const toastEl = $("toast");

  const SAMPLE =
    "হ্যালো! আজ আমি এই টেলিপ্রম্পটার দিয়ে ভিডিও রেকর্ড করছি।\n\nলেখা উপরে উঠবে, আর আপনি ক্যামেরার দিকে তাকিয়ে পড়তে পারবেন।\n\nগতি বাড়াতে + চাপুন, কমাতে − চাপুন। পজ দিতে পারবেন।\n\nশেষ হলে লাল বোতাম দিয়ে রেকর্ডিং বন্ধ করুন।";

  let stream = null;
  let recorder = null;
  let chunks = [];
  let recordingUrl = null;
  let rafId = 0;
  let lastTs = 0;
  let offset = 0;
  let scrolling = false;
  let speed = 40;
  let dragging = false;
  let dragStartY = 0;
  let dragStartOffset = 0;
  let resumeAfterDrag = false;

  function show(name) {
    Object.entries(screens).forEach(([key, el]) => {
      const on = key === name;
      el.classList.toggle("hidden", !on);
      el.hidden = !on;
    });
  }

  function cameraError(err) {
    if (!err) return "ক্যামেরা চালু হয়নি।";
    if (err.name === "NotAllowedError") return "ক্যামেরা ও মাইক অনুমতি দিন।";
    if (err.name === "NotFoundError") return "ক্যামেরা খুঁজে পাওয়া যায়নি। Chrome বা Edge-এ খুলে আবার চেষ্টা করুন।";
    if (err.name === "NotReadableError") return "ক্যামেরা এখন অন্য অ্যাপ ব্যবহার করছে, অথবা এই ব্রাউজার ক্যামেরা চালু করতে পারছে না। Chrome বা Edge-এ খুলুন।";
    if (err.name === "OverconstrainedError") return "এই ক্যামেরা সেটিংস কাজ করেনি। আবার চেষ্টা করুন।";
    return "ক্যামেরা চালু হয়নি।";
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toast.tid);
    toast.tid = setTimeout(() => toastEl.classList.add("hidden"), 6000);
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      scriptEl.value = saved.script || SAMPLE;
      speedEl.value = saved.speed || 40;
      fontEl.value = saved.font || 32;
    } catch {
      scriptEl.value = SAMPLE;
    }
    syncLabels();
  }

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        script: scriptEl.value,
        speed: speedEl.value,
        font: fontEl.value,
      })
    );
  }

  function syncLabels() {
    speed = Number(speedEl.value);
    speedVal.textContent = speedEl.value;
    fontVal.textContent = fontEl.value;
  }

  function pickMimeType() {
    const types = [
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    if (!window.MediaRecorder) return "";
    return types.find((t) => MediaRecorder.isTypeSupported(t)) || "";
  }

  function extensionFor(mime) {
    if (mime.includes("mp4")) return "mp4";
    return "webm";
  }

  function maxOffset() {
    return Math.max(0, prompterText.offsetHeight - prompter.clientHeight);
  }

  function clampOffset(value) {
    return Math.min(maxOffset(), Math.max(0, value));
  }

  function applyOffset() {
    prompterText.style.transform = `translateY(${-offset}px)`;
  }

  function pauseScroll() {
    scrolling = false;
    pauseBtn.textContent = "চালিয়ে যান";
    lastTs = 0;
  }

  function resumeScroll() {
    scrolling = true;
    pauseBtn.textContent = "পজ";
    lastTs = 0;
  }

  async function playPreview() {
    preview.muted = true;
    preview.defaultMuted = true;
    preview.playsInline = true;
    preview.setAttribute("playsinline", "");
    preview.setAttribute("webkit-playsinline", "");
    try {
      await preview.play();
    } catch {
      await new Promise((r) => setTimeout(r, 80));
      await preview.play().catch(() => {});
    }
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function getMedia() {
    const mobile = window.matchMedia("(pointer: coarse)").matches;
    const attempts = mobile
      ? [
          { audio: true, video: { facingMode: { ideal: "user" } } },
          { audio: true, video: true },
          { audio: false, video: true },
        ]
      : [
          { audio: true, video: true },
          { audio: false, video: true },
        ];
    let lastErr = null;
    for (let i = 0; i < attempts.length; i += 1) {
      try {
        const media = await navigator.mediaDevices.getUserMedia(attempts[i]);
        const liveVideo = media.getVideoTracks().some((t) => t.readyState === "live");
        if (!liveVideo) {
          media.getTracks().forEach((t) => t.stop());
          throw Object.assign(new Error("ক্যামেরা ভিডিও পাওয়া যায়নি।"), { name: "NotFoundError" });
        }
        return media;
      } catch (err) {
        if (!lastErr || lastErr.name === "NotFoundError") lastErr = err;
        if (err && err.name === "NotAllowedError") throw err;
        await wait(err && err.name === "NotReadableError" ? 1200 : 400);
      }
    }
    throw lastErr || new Error("ক্যামেরা চালু হয়নি।");
  }

  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("এই ব্রাউজারে ক্যামেরা সাপোর্ট নেই।");
    }
    stream = await getMedia();
    preview.srcObject = stream;
    await playPreview();
    if (!preview.videoWidth) {
      await new Promise((resolve) => {
        const done = () => {
          preview.removeEventListener("loadeddata", done);
          resolve();
        };
        preview.addEventListener("loadeddata", done);
        setTimeout(done, 2500);
      });
    }
    if (!preview.videoWidth) {
      stopCamera();
      throw Object.assign(new Error("ক্যামেরা প্রিভিউ আসেনি।"), { name: "NotReadableError" });
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    preview.pause();
    preview.srcObject = null;
  }

  function setPrompterFont() {
    prompterText.style.fontSize = `${fontEl.value}px`;
  }

  function resetScroll() {
    offset = 0;
    lastTs = 0;
    applyOffset();
    resumeScroll();
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (scrolling && !dragging) {
      offset = clampOffset(offset + speed * dt);
      if (offset >= maxOffset()) pauseScroll();
      applyOffset();
    }
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function startRecording() {
    if (!stream || !window.MediaRecorder) {
      toast("এই ব্রাউজারে রেকর্ডিং সাপোর্ট নেই।");
      return;
    }
    chunks = [];
    const mimeType = pickMimeType();
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
    } catch {
      recorder = new MediaRecorder(stream);
    }
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onstop = onRecorded;
    recorder.start(250);
    recordBtn.classList.add("is-recording");
    recordBtn.textContent = "■";
    recStatus.classList.remove("hidden");
    if (!scrolling) resumeScroll();
  }

  function stopRecording() {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    recordBtn.classList.remove("is-recording");
    recordBtn.textContent = "●";
    recStatus.classList.add("hidden");
  }

  async function showRecordedVideo(blob) {
    if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    recordingUrl = URL.createObjectURL(blob);
    playback.pause();
    playback.removeAttribute("src");
    playback.src = recordingUrl;
    playback.load();
    downloadBtn.href = recordingUrl;
    downloadBtn.download = `myo-recording.${extensionFor(blob.type || "video/webm")}`;
    show("done");
    try {
      await playback.play();
    } catch {
      playback.muted = true;
      await playback.play().catch(() => {});
      playback.muted = false;
    }
  }

  function onRecorded() {
    const mime = (recorder && recorder.mimeType) || chunks[0]?.type || "video/webm";
    const blob = new Blob(chunks, { type: mime });
    stopLoop();
    stopCamera();
    showRecordedVideo(blob);
  }

  async function enterStudio() {
    const text = scriptEl.value.trim();
    if (!text) {
      toast("আগে কিছু লেখা দিন।");
      scriptEl.focus();
      return;
    }
    saveState();
    prompterText.textContent = text;
    setPrompterFont();
    show("studio");
    try {
      await openCamera();
    } catch (err) {
      show("home");
      toast(cameraError(err));
      return;
    }
    resetScroll();
    startLoop();
  }

  function leaveStudio() {
    if (recorder && recorder.state === "recording") stopRecording();
    stopLoop();
    stopCamera();
    show("home");
  }

  function onPointerDown(e) {
    if (screens.studio.hidden) return;
    dragging = true;
    resumeAfterDrag = scrolling;
    dragStartY = e.clientY;
    dragStartOffset = offset;
    lastTs = 0;
    prompter.classList.add("is-dragging");
    prompter.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    if (!dragging) return;
    offset = clampOffset(dragStartOffset - (e.clientY - dragStartY));
    applyOffset();
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    prompter.classList.remove("is-dragging");
    try {
      prompter.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    if (resumeAfterDrag && offset < maxOffset()) resumeScroll();
    resumeAfterDrag = false;
  }

  prompter.addEventListener("pointerdown", onPointerDown);
  prompter.addEventListener("pointermove", onPointerMove);
  prompter.addEventListener("pointerup", onPointerUp);
  prompter.addEventListener("pointercancel", onPointerUp);
  prompter.addEventListener(
    "wheel",
    (e) => {
      if (screens.studio.hidden) return;
      e.preventDefault();
      offset = clampOffset(offset + e.deltaY);
      applyOffset();
      lastTs = 0;
    },
    { passive: false }
  );

  $("btn-start").addEventListener("click", enterStudio);
  $("btn-back").addEventListener("click", leaveStudio);
  $("btn-again").addEventListener("click", () => {
    playback.pause();
    show("home");
  });

  $("btn-pause").addEventListener("click", () => {
    if (scrolling) pauseScroll();
    else resumeScroll();
  });

  $("btn-slower").addEventListener("click", () => {
    speed = Math.max(10, speed - 8);
    speedEl.value = String(speed);
    syncLabels();
    saveState();
  });

  $("btn-faster").addEventListener("click", () => {
    speed = Math.min(120, speed + 8);
    speedEl.value = String(speed);
    syncLabels();
    saveState();
  });

  recordBtn.addEventListener("click", () => {
    if (recorder && recorder.state === "recording") stopRecording();
    else startRecording();
  });

  speedEl.addEventListener("input", () => {
    syncLabels();
    saveState();
  });
  fontEl.addEventListener("input", () => {
    syncLabels();
    saveState();
  });
  scriptEl.addEventListener("input", saveState);

  window.addEventListener("beforeunload", (e) => {
    if (recorder && recorder.state === "recording") {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  loadState();
})();
