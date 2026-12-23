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
  const recordLabel = $("record-label");
  const cameraBtn = $("btn-camera");
  const switchBtn = $("btn-switch");
  const cameraOffEl = $("camera-off");
  const doneMeta = $("done-meta");
  const playHint = $("play-hint");
  const studioSpeed = $("studio-speed");
  const studioFont = $("studio-font");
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
      fontShort: "ফন্ট",
      fontSmaller: "ফন্ট ছোট",
      fontLarger: "ফন্ট বড়",
      hint: "শুরু করলে ক্যামেরা ও মাইক অনুমতি চাইবে। Chrome বা Edge ব্যবহার করুন।",
      start: "শুরু করুন",
      starting: "ক্যামেরা চালু হচ্ছে…",
      studio: "রেকর্ডিং স্টুডিও",
      back: "ফিরে যান",
      playHint: "রেকর্ড চাপলে লেখা ও ভিডিও চালু হবে",
      restart: "শুরু থেকে",
      slower: "ধীরে",
      faster: "দ্রুত",
      recordStart: "রেকর্ড শুরু",
      recordStop: "রেকর্ড বন্ধ",
      cameraOn: "ক্যামেরা চালু",
      cameraOff: "ক্যামেরা বন্ধ",
      cameraOffLabel: "ক্যামেরা বন্ধ",
      cameraSwitch: "ক্যামেরা বদলান",
      cameraWhileRecord: "রেকর্ডিং চলাকালীন ক্যামেরা বদলানো যায় না।",
      cameraOnlyOne: "এই ডিভাইসে একটিই ক্যামেরা আছে।",
      doneTitle: "রেকর্ডিং শেষ",
      doneLead: "ভিডিও দেখে নিন, তারপর সেভ করুন।",
      save: "ভিডিও সেভ করুন",
      saveFail: "ভিডিও সেভ হয়নি। আবার চেষ্টা করুন।",
      saveOk: "ভিডিও সেভ হয়েছে।",
      emptyRecord: "রেকর্ডিং খালি এসেছে। আবার রেকর্ড করুন।",
      durationLabel: "সময়",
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
        "হ্যালো! আজ আমি এই টেলিপ্রম্পটার দিয়ে ভিডিও রেকর্ড করছি।\n\nলেখা উপরে উঠবে, আর আপনি ক্যামেরার দিকে তাকিয়ে পড়তে পারবেন।\n\nরেকর্ড চাপলে লেখা চলবে আর ভিডিও রেকর্ড হবে। গতি বাড়াতে + চাপুন, কমাতে − চাপুন।\n\nশেষ হলে আবার রেকর্ড বোতাম চাপুন।",
    },
    en: {
      langGroup: "Language",
      lead: "Paste your script, read it on camera, and record.",
      scriptLabel: "Your script",
      scriptPlaceholder: "Paste or type your script here…",
      speed: "Speed",
      font: "Font size",
      fontShort: "Font",
      fontSmaller: "Smaller font",
      fontLarger: "Larger font",
      hint: "Start will ask for camera and microphone access. Use Chrome or Edge.",
      start: "Start",
      starting: "Starting camera…",
      studio: "Recording studio",
      back: "Back",
      playHint: "Press Record to start the text and video",
      restart: "Restart from top",
      slower: "Slower",
      faster: "Faster",
      recordStart: "Start recording",
      recordStop: "Stop recording",
      cameraOn: "Turn camera on",
      cameraOff: "Turn camera off",
      cameraOffLabel: "Camera off",
      cameraSwitch: "Switch camera",
      cameraWhileRecord: "Camera cannot be switched while recording.",
      cameraOnlyOne: "This device has only one camera.",
      doneTitle: "Recording finished",
      doneLead: "Review the video, then save it.",
      save: "Save video",
      saveFail: "Could not save the video. Try again.",
      saveOk: "Video saved.",
      emptyRecord: "The recording was empty. Record again.",
      durationLabel: "Duration",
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
        "Hello! Today I am recording a video with this teleprompter.\n\nThe text will scroll up, and you can read while looking at the camera.\n\nPress Record to start the text and the video. Use + to go faster and − to go slower.\n\nPress the record button again when you are done.",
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
  let recordingBlob = null;
  let cameraOn = true;
  let facing = "user";
  let cameraId = "";
  let cameras = [];
  let stoppingRecord = false;
  let recordedMs = 0;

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
    if (err.previewFailed) return t("cameraNoPreview");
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
    syncRecordBtn();
    syncCameraBtn();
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

  function fillRange(el) {
    const min = Number(el.min);
    const max = Number(el.max);
    const value = Number(el.value);
    const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
    el.style.setProperty("--fill", `${pct}%`);
  }

  function syncLabels() {
    speed = Number(speedEl.value);
    speedVal.textContent = speedEl.value;
    fontVal.textContent = fontEl.value;
    studioSpeed.textContent = String(speed);
    if (studioFont) studioFont.textContent = fontEl.value;
    scriptEl.style.fontSize = `${Math.min(26, Math.max(16, Number(fontEl.value) * 0.55))}px`;
    fillRange(speedEl);
    fillRange(fontEl);
  }

  function setSpeed(next) {
    speed = Math.min(120, Math.max(10, next));
    speedEl.value = String(speed);
    syncLabels();
    saveState();
  }

  function setFont(next) {
    const size = Math.min(72, Math.max(20, next));
    fontEl.value = String(size);
    syncLabels();
    setPrompterFont();
    saveState();
  }

  function pickMimeType() {
    const types = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.4D401E,mp4a.40.2",
      "video/mp4;codecs=avc1.640028,mp4a.40.2",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4;codecs=h264,aac",
      "video/mp4;codecs=avc1",
      "video/mp4",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    if (!window.MediaRecorder) return "";
    return types.find((type) => MediaRecorder.isTypeSupported(type)) || "";
  }

  function extensionFor(mime) {
    if ((mime || "").includes("mp4")) return "mp4";
    return "webm";
  }

  function recordingName(mime) {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    return `myo-${stamp}.${extensionFor(mime)}`;
  }

  function walkMp4Boxes(bytes, start, end, visit) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = start;
    while (offset + 8 <= end) {
      let size = view.getUint32(offset);
      const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
      let header = 8;
      if (size === 1) {
        if (offset + 16 > end) break;
        size = Number(view.getBigUint64(offset + 8));
        header = 16;
      } else if (size === 0) {
        size = end - offset;
      }
      if (size < header || offset + size > end) break;
      const box = { type, offset, size, header, payload: offset + header };
      visit(box);
      if (["moov", "trak", "mdia", "minf", "stbl", "mvex"].includes(type)) {
        walkMp4Boxes(bytes, box.payload, offset + size, visit);
      }
      offset += size;
    }
  }

  function readMp4MovieSeconds(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let seconds = 0;
    walkMp4Boxes(bytes, 0, bytes.length, (box) => {
      if (box.type !== "mvhd") return;
      const version = bytes[box.payload];
      const timescale = version === 1 ? view.getUint32(box.payload + 20) : view.getUint32(box.payload + 12);
      const duration = version === 1 ? Number(view.getBigUint64(box.payload + 24)) : view.getUint32(box.payload + 16);
      if (timescale > 0) seconds = duration / timescale;
    });
    return seconds;
  }

  function patchMp4Duration(bytes, durationMs) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let movieScale = 1000;
    walkMp4Boxes(bytes, 0, bytes.length, (box) => {
      if (box.type !== "mvhd") return;
      const version = bytes[box.payload];
      movieScale = (version === 1 ? view.getUint32(box.payload + 20) : view.getUint32(box.payload + 12)) || 1000;
    });
    const movieDuration = Math.max(1, Math.round((durationMs * movieScale) / 1000));
    walkMp4Boxes(bytes, 0, bytes.length, (box) => {
      const version = bytes[box.payload];
      if (box.type === "mvhd" || box.type === "mdhd") {
        const timescale = (version === 1 ? view.getUint32(box.payload + 20) : view.getUint32(box.payload + 12)) || movieScale;
        const duration = Math.max(1, Math.round((durationMs * timescale) / 1000));
        if (version === 1) view.setBigUint64(box.payload + 24, BigInt(duration));
        else view.setUint32(box.payload + 16, duration >>> 0);
      } else if (box.type === "tkhd") {
        if (version === 1) view.setBigUint64(box.payload + 28, BigInt(movieDuration));
        else view.setUint32(box.payload + 20, movieDuration >>> 0);
      } else if (box.type === "mehd") {
        if (version === 1) view.setBigUint64(box.payload + 4, BigInt(movieDuration));
        else view.setUint32(box.payload + 4, movieDuration >>> 0);
      }
    });
    return bytes;
  }

  async function probeBlobDuration(blob) {
    const url = URL.createObjectURL(blob);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.src = url;
    try {
      const duration = await new Promise((resolve) => {
        const finish = () => resolve(video.duration);
        video.addEventListener("loadedmetadata", finish, { once: true });
        video.addEventListener("error", () => resolve(0), { once: true });
        setTimeout(finish, 1500);
      });
      if (Number.isFinite(duration) && duration > 0.2) return duration;
      video.currentTime = 1e7;
      await new Promise((resolve) => {
        const finish = () => resolve();
        video.addEventListener("timeupdate", finish, { once: true });
        setTimeout(finish, 800);
      });
      return Number.isFinite(video.duration) ? video.duration : 0;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function ensureRecordingDuration(blob, fallbackMs) {
    const type = blob.type || "";
    if (!type.includes("mp4") && !type.includes("quicktime")) return blob;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const metaSeconds = readMp4MovieSeconds(bytes);
    let seconds = metaSeconds;
    if (!(seconds > 0.2)) seconds = await probeBlobDuration(blob);
    if (!(seconds > 0.2) && fallbackMs > 200) seconds = fallbackMs / 1000;
    if (!(seconds > 0.2)) return blob;
    if (metaSeconds > 0.2 && Math.abs(metaSeconds - seconds) < 0.35) return blob;
    patchMp4Duration(bytes, seconds * 1000);
    return new Blob([bytes], { type: blob.type || "video/mp4" });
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

  function isRecording() {
    return !!(recorder && recorder.state === "recording");
  }

  function syncRecordBtn() {
    const recording = isRecording();
    recordBtn.classList.toggle("is-recording", recording);
    recordBtn.setAttribute("aria-label", recording ? t("recordStop") : t("recordStart"));
    recordLabel.textContent = recording ? t("recordStop") : t("recordStart");
  }

  function syncCameraBtn() {
    cameraBtn.setAttribute("aria-pressed", cameraOn ? "true" : "false");
    cameraBtn.setAttribute("aria-label", cameraOn ? t("cameraOff") : t("cameraOn"));
    cameraOffEl.classList.toggle("hidden", cameraOn);
    preview.classList.toggle("is-off", !cameraOn);
    preview.classList.toggle("is-mirrored", facing === "user");
    switchBtn.classList.toggle("hidden", cameras.length < 2);
  }

  function pauseScroll() {
    scrolling = false;
    lastTs = 0;
  }

  function resumeScroll() {
    if (atEnd()) {
      offset = 0;
      applyOffset();
    }
    scrolling = true;
    lastTs = 0;
    playHint.classList.add("hidden");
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

  function videoConstraints() {
    if (cameraId) return { deviceId: { exact: cameraId } };
    const mobile = window.matchMedia("(pointer: coarse)").matches;
    if (mobile) return { facingMode: { ideal: facing } };
    return true;
  }

  async function refreshCameras() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    cameras = devices.filter((device) => device.kind === "videoinput");
    const current = stream && stream.getVideoTracks()[0];
    const currentId = current && current.getSettings && current.getSettings().deviceId;
    if (currentId) {
      cameraId = currentId;
      const index = cameras.findIndex((device) => device.deviceId === currentId);
      if (index >= 0) cameraIndexSync(index);
    }
  }

  function cameraIndexSync(index) {
    const device = cameras[index];
    if (!device) return;
    cameraId = device.deviceId;
    const label = (device.label || "").toLowerCase();
    if (label.includes("back") || label.includes("rear") || label.includes("environment")) facing = "environment";
    else if (label.includes("front") || label.includes("user") || label.includes("face")) facing = "user";
  }

  function liveVideo(media) {
    return !!(media && media.getVideoTracks().some((track) => track.readyState === "live"));
  }

  async function tryGetUserMedia(constraints, tries) {
    let lastErr = null;
    const total = tries || 3;
    for (let i = 0; i < total; i += 1) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        lastErr = err;
        if (err && err.name === "NotAllowedError") throw err;
        await wait(err && (err.name === "NotReadableError" || err.name === "NotFoundError") ? 2200 : 400);
      }
    }
    throw lastErr || new Error(t("cameraFail"));
  }

  async function getMedia() {
    const video = videoConstraints();
    let videoStream = null;
    let lastErr = null;
    try {
      videoStream = await tryGetUserMedia({ audio: false, video }, 4);
    } catch (err) {
      lastErr = err;
      if (err && err.name === "NotAllowedError") throw err;
      videoStream = await tryGetUserMedia({ audio: false, video: true }, 3);
    }
    if (!liveVideo(videoStream)) {
      if (videoStream) videoStream.getTracks().forEach((track) => track.stop());
      throw lastErr || Object.assign(new Error(t("cameraNoVideo")), { name: "NotFoundError" });
    }

    let audioTracks = [];
    try {
      const audioStream = await tryGetUserMedia({ audio: true, video: false }, 2);
      audioTracks = audioStream.getAudioTracks();
    } catch {
      /* Record video even if the microphone cannot start with the camera. */
    }
    return new MediaStream([...videoStream.getVideoTracks(), ...audioTracks]);
  }

  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(t("noCameraApi"));
    }
    stream = await getMedia();
    stream.getVideoTracks().forEach((track) => {
      track.enabled = cameraOn;
    });
    preview.srcObject = stream;
    await playPreview();
    if (!preview.videoWidth && cameraOn) {
      await new Promise((resolve) => {
        const done = () => {
          preview.removeEventListener("loadeddata", done);
          resolve();
        };
        preview.addEventListener("loadeddata", done);
        setTimeout(done, 2500);
      });
    }
    if (!preview.videoWidth && cameraOn) {
      stopCamera();
      throw Object.assign(new Error(t("cameraNoPreview")), { name: "NotReadableError", previewFailed: true });
    }
    await refreshCameras();
    syncCameraBtn();
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    preview.pause();
    preview.srcObject = null;
  }

  function toggleCamera() {
    if (!stream) return;
    cameraOn = !cameraOn;
    stream.getVideoTracks().forEach((track) => {
      track.enabled = cameraOn;
    });
    syncCameraBtn();
  }

  async function switchCamera() {
    if (isRecording()) {
      toast(t("cameraWhileRecord"));
      return;
    }
    const previousId = cameraId;
    const previousFacing = facing;
    await refreshCameras();
    if (cameras.length < 2) {
      toast(t("cameraOnlyOne"));
      if (!stream) {
        try {
          await openCamera();
        } catch (err) {
          toast(cameraError(err));
        }
      }
      return;
    }
    const currentIndex = Math.max(
      0,
      cameras.findIndex((device) => device.deviceId === cameraId)
    );
    cameraIndexSync((currentIndex + 1) % cameras.length);
    stopCamera();
    await wait(350);
    try {
      await openCamera();
    } catch (err) {
      toast(cameraError(err));
      cameraId = previousId;
      facing = previousFacing;
      await wait(350);
      try {
        await openCamera();
      } catch (retryErr) {
        toast(cameraError(retryErr));
      }
    }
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
    if (!isRecording()) pauseScroll();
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
    if (recStartedAt) recordedMs = Date.now() - recStartedAt;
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
    recordingBlob = null;
    const mimeType = pickMimeType();
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 })
        : new MediaRecorder(stream);
    } catch {
      recorder = new MediaRecorder(stream);
    }
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onerror = () => {
      toast(t("noRecord"));
    };
    recorder.onstop = queueRecorded;
    recorder.start();
    recordedMs = 0;
    resumeScroll();
    syncRecordBtn();
    recStatus.classList.remove("hidden");
    startRecTimer();
  }

  function stopRecording() {
    return new Promise((resolve) => {
      if (!recorder || recorder.state === "inactive") {
        resolve();
        return;
      }
      const current = recorder;
      const finish = () => resolve();
      current.addEventListener("stop", finish, { once: true });
      current.stop();
    });
  }

  async function finishRecording() {
    if (stoppingRecord) return;
    stoppingRecord = true;
    pauseScroll();
    recStatus.classList.add("hidden");
    stopRecTimer();
    await stopRecording();
    syncRecordBtn();
    stoppingRecord = false;
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "";
    return `${t("durationLabel")} ${formatTime(Math.round(seconds))}`;
  }

  async function stabilizePlayback() {
    if (Number.isFinite(playback.duration) && playback.duration > 0 && playback.duration !== Infinity) {
      return playback.duration;
    }
    playback.currentTime = 1e7;
    await new Promise((resolve) => {
      const done = () => {
        playback.removeEventListener("timeupdate", done);
        resolve();
      };
      playback.addEventListener("timeupdate", done);
      setTimeout(done, 800);
    });
    const duration = playback.duration;
    playback.currentTime = 0;
    return duration;
  }

  async function showRecordedVideo(blob) {
    recordingBlob = blob;
    if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    recordingUrl = URL.createObjectURL(blob);
    playback.pause();
    playback.removeAttribute("src");
    playback.src = recordingUrl;
    playback.load();
    show("done");
    await new Promise((resolve) => {
      if (playback.readyState >= 1) resolve();
      else playback.addEventListener("loadedmetadata", resolve, { once: true });
      setTimeout(resolve, 1200);
    });
    const duration = await stabilizePlayback();
    const shown = Number.isFinite(duration) && duration > 0.5 ? duration : recordedMs / 1000;
    doneMeta.textContent = formatDuration(shown);
    try {
      await playback.play();
    } catch {
      playback.muted = true;
      await playback.play().catch(() => {});
      playback.muted = false;
    }
  }

  async function exportVideo() {
    if (!recordingBlob || !recordingBlob.size) {
      toast(t("saveFail"));
      return;
    }
    const type = recordingBlob.type || "video/mp4";
    const name = recordingName(type);
    const file = new File([recordingBlob], name, { type });

    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: name,
          types: [
            {
              description: "Video",
              accept: { [type.split(";")[0]]: [`.${extensionFor(type)}`] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(recordingBlob);
        await writable.close();
        toast(t("saveOk"));
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    const url = recordingUrl || URL.createObjectURL(recordingBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast(t("saveOk"));
  }

  async function onRecorded() {
    const mime = (recorder && recorder.mimeType) || (chunks[0] && chunks[0].type) || "video/mp4";
    const blob = new Blob(chunks, { type: mime });
    stopLoop();
    stopCamera();
    if (!blob.size) {
      show("home");
      toast(t("emptyRecord"));
      return;
    }
    let prepared = blob;
    if ((blob.type || "").includes("mp4") && window.MyoMp4) {
      try {
        prepared = new Blob([MyoMp4.flatten(await blob.arrayBuffer())], { type: "video/mp4" });
      } catch {
        prepared = blob;
      }
    }
    const fixed = await ensureRecordingDuration(prepared, recordedMs);
    showRecordedVideo(fixed);
  }

  function queueRecorded() {
    setTimeout(onRecorded, 80);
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
    cameraOn = true;
    resetScroll();
    startLoop();
    syncRecordBtn();
    syncCameraBtn();
  }

  async function leaveStudio() {
    if (isRecording()) {
      recorder.onstop = null;
      await stopRecording();
      recorder = null;
      chunks = [];
    }
    stopLoop();
    stopCamera();
    pauseScroll();
    recStatus.classList.add("hidden");
    stopRecTimer();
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
  cameraBtn.addEventListener("click", toggleCamera);
  switchBtn.addEventListener("click", switchCamera);
  downloadBtn.addEventListener("click", exportVideo);

  $("btn-slower").addEventListener("click", () => setSpeed(speed - 8));
  $("btn-faster").addEventListener("click", () => setSpeed(speed + 8));
  $("btn-speed-minus").addEventListener("click", () => setSpeed(speed - 8));
  $("btn-speed-plus").addEventListener("click", () => setSpeed(speed + 8));
  $("btn-font-down").addEventListener("click", () => setFont(Number(fontEl.value) - 2));
  $("btn-font-up").addEventListener("click", () => setFont(Number(fontEl.value) + 2));
  $("btn-font-minus").addEventListener("click", () => setFont(Number(fontEl.value) - 2));
  $("btn-font-plus").addEventListener("click", () => setFont(Number(fontEl.value) + 2));

  recordBtn.addEventListener("click", () => {
    if (isRecording()) finishRecording();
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
    setPrompterFont();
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
      if (isRecording()) finishRecording();
      else startRecording();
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
  syncRecordBtn();
  syncCameraBtn();
})();
