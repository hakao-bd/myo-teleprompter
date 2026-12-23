(() => {
  const STORAGE_KEY = "myo-teleprompter";

  const $ = (id) => document.getElementById(id);

  const screens = {
    home: $("screen-home"),
    studio: $("screen-studio"),
    done: $("screen-done"),
  };

  const scriptEl = $("script");
  const scriptMeta = $("script-meta");
  const speedEl = $("speed");
  const fontEl = $("font");
  const speedVal = $("speed-val");
  const fontVal = $("font-val");
  const startBtn = $("btn-start");
  const preview = $("preview");
  const prompter = $("prompter");
  const prompterText = $("prompter-text");
  const playback = $("playback");
  const downloadBtn = $("btn-download");
  const recStatus = $("rec-status");
  const recTime = $("rec-time");
  const recordBtn = $("btn-record");
  const playBtn = $("btn-play");
  const playLabel = $("play-label");
  const playHint = $("play-hint");
  const studioSpeed = $("studio-speed");
  const progressBar = $("progress-bar");
  const toastEl = $("toast");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const I18N = {
    bn: {
      langGroup: "ভাষা",
      lead: "লেখা দিন, ক্যামেরার সামনে পড়ুন, ভিডিও রেকর্ড করুন।",
      scriptLabel: "আপনার লেখা",
      scriptPlaceholder: "এখানে স্ক্রিপ্ট পেস্ট করুন বা লিখুন…",
      speed: "গতি",
      font: "ফন্ট সাইজ",
      hint: "শুরু করলে ক্যামেরা ও মাইক অনুমতি চাইবে। Chrome বা Edge ব্যবহার করুন।",
      start: "শুরু করুন",
      starting: "ক্যামেরা চালু হচ্ছে…",
      studio: "রেকর্ডিং স্টুডিও",
      back: "ফিরে যান",
      playHint: "প্লে চাপলে লেখা চলবে",
      restart: "শুরু থেকে",
      slower: "ধীরে",
      faster: "দ্রুত",
      play: "প্লে",
      pause: "পজ",
      againPlay: "আবার",
      againPlayAria: "আবার চালু",
      recordStart: "রেকর্ড শুরু",
      recordStop: "রেকর্ড বন্ধ",
      doneTitle: "রেকর্ডিং শেষ",
      doneLead: "ভিডিও দেখে নিন, তারপর সেভ করুন।",
      save: "ভিডিও সেভ করুন",
      again: "আবার রেকর্ড",
      themeLight: "লাইট থিম",
      themeDark: "ডার্ক থিম",
      words: "শব্দ",
      needScript: "আগে কিছু লেখা দিন।",
      noRecord: "এই ব্রাউজারে রেকর্ডিং সাপোর্ট নেই।",
      noCameraApi: "এই ব্রাউজারে ক্যামেরা সাপোর্ট নেই।",
      cameraFail: "ক্যামেরা চালু হয়নি।",
      cameraDenied: "ক্যামেরা ও মাইক অনুমতি দিন।",
      cameraMissing: "ক্যামেরা খুঁজে পাওয়া যায়নি। Chrome বা Edge-এ খুলে আবার চেষ্টা করুন।",
      cameraBusy: "ক্যামেরা এখন অন্য অ্যাপ ব্যবহার করছে, অথবা এই ব্রাউজার ক্যামেরা চালু করতে পারছে না। Chrome বা Edge-এ খুলুন।",
      cameraConstraint: "এই ক্যামেরা সেটিংস কাজ করেনি। আবার চেষ্টা করুন।",
      cameraNoVideo: "ক্যামেরা ভিডিও পাওয়া যায়নি।",
      cameraNoPreview: "ক্যামেরা প্রিভিউ আসেনি।",
      sample:
        "হ্যালো! আজ আমি এই টেলিপ্রম্পটার দিয়ে ভিডিও রেকর্ড করছি।\n\nলেখা উপরে উঠবে, আর আপনি ক্যামেরার দিকে তাকিয়ে পড়তে পারবেন।\n\nপ্লে চাপলে লেখা চলবে। পজ দিয়ে থামাতে পারবেন। গতি বাড়াতে + চাপুন, কমাতে − চাপুন।\n\nরেকর্ড করতে লাল বোতাম চাপুন। শেষ হলে আবার চাপুন।",
    },
    en: {
      langGroup: "Language",
      lead: "Paste your script, read it on camera, and record.",
      scriptLabel: "Your script",
      scriptPlaceholder: "Paste or type your script here…",
      speed: "Speed",
      font: "Font size",
      hint: "Start will ask for camera and microphone access. Use Chrome or Edge.",
      start: "Start",
      starting: "Starting camera…",
      studio: "Recording studio",
      back: "Back",
      playHint: "Press Play to scroll the text",
      restart: "Restart from top",
      slower: "Slower",
      faster: "Faster",
      play: "Play",
      pause: "Pause",
      againPlay: "Again",
      againPlayAria: "Play again",
      recordStart: "Start recording",
      recordStop: "Stop recording",
      doneTitle: "Recording finished",
      doneLead: "Review the video, then save it.",
      save: "Save video",
      again: "Record again",
      themeLight: "Light theme",
      themeDark: "Dark theme",
      words: "words",
      needScript: "Add some text first.",
      noRecord: "Recording is not supported in this browser.",
      noCameraApi: "This browser does not support camera access.",
      cameraFail: "Could not start the camera.",
      cameraDenied: "Allow camera and microphone access.",
      cameraMissing: "No camera found. Open this page in Chrome or Edge and try again.",
      cameraBusy: "The camera is in use by another app, or this browser cannot start it. Open in Chrome or Edge.",
      cameraConstraint: "This camera setting did not work. Try again.",
      cameraNoVideo: "No camera video was received.",
      cameraNoPreview: "Camera preview did not start.",
      sample:
        "Hello! Today I am recording a video with this teleprompter.\n\nThe text will scroll up, and you can read while looking at the camera.\n\nPress Play to start. Press Pause to stop. Use + to go faster and − to go slower.\n\nTap the red button to record. Tap it again when you are done.",
    },
  };

  let lang = "bn";
  let theme = "dark";
  let starting = false;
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
  let recTimerId = 0;
  let recStartedAt = 0;

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.bn[key] || key;
  }

  function show(name) {
    Object.entries(screens).forEach(([key, el]) => {
      const on = key === name;
      el.classList.toggle("hidden", !on);
      el.hidden = !on;
    });
  }

  function cameraError(err) {
    if (!err) return t("cameraFail");
    if (err.name === "NotAllowedError") return t("cameraDenied");
    if (err.name === "NotFoundError") return t("cameraMissing");
    if (err.name === "NotReadableError") return t("cameraBusy");
    if (err.name === "OverconstrainedError") return t("cameraConstraint");
    return t("cameraFail");
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toast.tid);
    toast.tid = setTimeout(() => toastEl.classList.add("hidden"), 6000);
  }

  function formatNumber(n) {
    if (lang !== "bn") return String(n);
    return String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
  }

  function wordCount(text) {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function syncScriptMeta() {
    const words = wordCount(scriptEl.value);
    const label = lang === "en" && words === 1 ? "word" : t("words");
    scriptMeta.textContent = `${formatNumber(words)} ${label}`;
    if (!starting) startBtn.disabled = words === 0;
  }

  function isSampleScript(text) {
    const value = text.trim();
    return !value || value === I18N.bn.sample.trim() || value === I18N.en.sample.trim();
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", theme === "dark" ? t("themeLight") : t("themeDark"));
    });
    if (starting) startBtn.textContent = t("starting");
    recordBtn.setAttribute(
      "aria-label",
      recorder && recorder.state === "recording" ? t("recordStop") : t("recordStart")
    );
    syncPlayBtn();
    syncScriptMeta();
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f4f4f5" : "#0b0b0c");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", theme === "dark" ? t("themeLight") : t("themeDark"));
    });
  }

  function setLang(next) {
    if (next !== "bn" && next !== "en") return;
    const swapSample = isSampleScript(scriptEl.value);
    lang = next;
    if (swapSample) {
      scriptEl.value = t("sample");
      if (!screens.studio.hidden) {
        prompterText.textContent = scriptEl.value;
        setPrompterFont();
        offset = clampOffset(offset);
        applyOffset();
        syncPlayBtn();
      }
    }
    applyI18n();
    saveState();
  }

  function setTheme(next) {
    theme = next === "light" ? "light" : "dark";
    applyTheme();
    saveState();
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      lang = saved.lang === "en" ? "en" : "bn";
      theme = saved.theme === "light" ? "light" : "dark";
      scriptEl.value = saved.script || I18N[lang].sample;
      speedEl.value = saved.speed || 40;
      fontEl.value = saved.font || 32;
    } catch {
      lang = "bn";
      theme = "dark";
      scriptEl.value = I18N.bn.sample;
    }
    applyTheme();
    applyI18n();
    syncLabels();
    syncScriptMeta();
  }

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        script: scriptEl.value,
        speed: speedEl.value,
        font: fontEl.value,
        lang,
        theme,
      })
    );
  }

  function syncLabels() {
    speed = Number(speedEl.value);
    speedVal.textContent = speedEl.value;
    fontVal.textContent = fontEl.value;
    studioSpeed.textContent = String(speed);
  }

  function setSpeed(next) {
    speed = Math.min(120, Math.max(10, next));
    speedEl.value = String(speed);
    syncLabels();
    saveState();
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
    const max = maxOffset();
    progressBar.style.width = `${max ? (offset / max) * 100 : 0}%`;
  }

  function atEnd() {
    return maxOffset() > 0 && offset >= maxOffset();
  }

  function syncPlayBtn() {
    playBtn.classList.toggle("is-playing", scrolling);
    playBtn.setAttribute("aria-pressed", scrolling ? "true" : "false");
    if (scrolling) {
      playBtn.setAttribute("aria-label", t("pause"));
      playLabel.textContent = t("pause");
      return;
    }
    if (atEnd()) {
      playBtn.setAttribute("aria-label", t("againPlayAria"));
      playLabel.textContent = t("againPlay");
      return;
    }
    playBtn.setAttribute("aria-label", t("play"));
    playLabel.textContent = t("play");
  }

  function pauseScroll() {
    scrolling = false;
    lastTs = 0;
    syncPlayBtn();
  }

  function resumeScroll() {
    if (atEnd()) {
      offset = 0;
      applyOffset();
    }
    scrolling = true;
    lastTs = 0;
    playHint.classList.add("hidden");
    syncPlayBtn();
  }

  function togglePlay() {
    if (screens.studio.hidden) return;
    if (scrolling) pauseScroll();
    else resumeScroll();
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
        const liveVideo = media.getVideoTracks().some((track) => track.readyState === "live");
        if (!liveVideo) {
          media.getTracks().forEach((track) => track.stop());
          throw Object.assign(new Error(t("cameraNoVideo")), { name: "NotFoundError" });
        }
        return media;
      } catch (err) {
        if (!lastErr || lastErr.name === "NotFoundError") lastErr = err;
        if (err && err.name === "NotAllowedError") throw err;
        await wait(err && err.name === "NotReadableError" ? 1200 : 400);
      }
    }
    throw lastErr || new Error(t("cameraFail"));
  }

  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(t("noCameraApi"));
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
      throw Object.assign(new Error(t("cameraNoPreview")), { name: "NotReadableError" });
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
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
    pauseScroll();
    playHint.classList.remove("hidden");
  }

  function restartFromTop() {
    offset = 0;
    lastTs = 0;
    applyOffset();
    pauseScroll();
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

  function formatTime(totalSeconds) {
    const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const s = String(totalSeconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function startRecTimer() {
    recStartedAt = Date.now();
    recTime.textContent = "00:00";
    clearInterval(recTimerId);
    recTimerId = setInterval(() => {
      recTime.textContent = formatTime(Math.floor((Date.now() - recStartedAt) / 1000));
    }, 250);
  }

  function stopRecTimer() {
    clearInterval(recTimerId);
    recTimerId = 0;
    recTime.textContent = "00:00";
  }

  function startRecording() {
    if (!stream || !window.MediaRecorder) {
      toast(t("noRecord"));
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
    recordBtn.setAttribute("aria-label", t("recordStop"));
    recStatus.classList.remove("hidden");
    startRecTimer();
  }

  function stopRecording() {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    recordBtn.classList.remove("is-recording");
    recordBtn.setAttribute("aria-label", t("recordStart"));
    recStatus.classList.add("hidden");
    stopRecTimer();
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
      toast(t("needScript"));
      scriptEl.focus();
      return;
    }
    saveState();
    prompterText.textContent = text;
    setPrompterFont();
    starting = true;
    startBtn.disabled = true;
    startBtn.textContent = t("starting");
    show("studio");
    try {
      await openCamera();
    } catch (err) {
      show("home");
      toast(cameraError(err));
      return;
    } finally {
      starting = false;
      startBtn.disabled = !scriptEl.value.trim();
      startBtn.textContent = t("start");
    }
    resetScroll();
    startLoop();
  }

  function leaveStudio() {
    if (recorder && recorder.state === "recording") stopRecording();
    stopLoop();
    stopCamera();
    pauseScroll();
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
    if (!scrolling) syncPlayBtn();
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
    else pauseScroll();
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
      if (!scrolling) syncPlayBtn();
    },
    { passive: false }
  );

  startBtn.addEventListener("click", enterStudio);
  $("btn-back").addEventListener("click", leaveStudio);
  $("btn-again").addEventListener("click", () => {
    playback.pause();
    show("home");
  });
  $("btn-restart").addEventListener("click", restartFromTop);
  playBtn.addEventListener("click", togglePlay);

  $("btn-slower").addEventListener("click", () => setSpeed(speed - 8));
  $("btn-faster").addEventListener("click", () => setSpeed(speed + 8));

  recordBtn.addEventListener("click", () => {
    if (recorder && recorder.state === "recording") stopRecording();
    else startRecording();
  });

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang")));
  });
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(theme === "dark" ? "light" : "dark"));
  });

  speedEl.addEventListener("input", () => {
    syncLabels();
    saveState();
  });
  fontEl.addEventListener("input", () => {
    syncLabels();
    saveState();
  });
  scriptEl.addEventListener("input", () => {
    syncScriptMeta();
    saveState();
  });

  window.addEventListener("keydown", (e) => {
    if (screens.studio.hidden) return;
    if (e.code === "Space") {
      if (e.target.closest("button, a, input, textarea")) return;
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowUp" || e.key === "+") {
      e.preventDefault();
      setSpeed(speed + 8);
    } else if (e.key === "ArrowDown" || e.key === "-") {
      e.preventDefault();
      setSpeed(speed - 8);
    } else if (e.key === "Home") {
      e.preventDefault();
      restartFromTop();
    }
  });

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
  syncPlayBtn();
})();
