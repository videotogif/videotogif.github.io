// 동영상 장면 캡처 — 영상에서 고른 장면을 영상 원래 해상도 그대로 PNG·JPG로 저장
// - 영상은 서버로 올라가지 않고 브라우저 안에서만 열림
// - 재생 막대(브라우저 기본 컨트롤)나 ±1초·±1장 버튼으로 장면을 고르고 '이 장면 캡처'
// - 캡처한 장면은 아래에 새것부터 쌓이고, 장면마다 저장·지우기
// - 1장 이동 간격은 처음엔 초당 30장으로 보고, 재생하면 실제 장면 간격을 재서 고침

import { bindSampleButtons } from "./try-sample.js";

const IS_EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
const T = IS_EN
  ? {
      opening: "Opening the video...",
      another: "Choose another video",
      unsupported: "This browser can't open this video. Convert it to MP4 (H.264) and try again.",
      unsupportedMac: "This browser can't open this video. Open this page in Safari and try again.",
      noDuration: "Couldn't read the length of this video. Please try another file.",
      captureFail: "Couldn't capture this frame. Play the video for a moment and try again.",
      capturing: "Capturing...",
      capture: "📸 Capture this frame",
      results: (n) => `Captured frames (${n})`,
      save: (fmt) => `Save ${fmt}`,
      remove: "Remove",
      alt: (t) => `Frame at ${t}`,
      meta: (t, w, h, fmt, size) => `${t} · ${w}×${h} · ${fmt} ${size}`,
    }
  : {
      opening: "동영상을 여는 중...",
      another: "다른 동영상 고르기",
      unsupported: "이 브라우저에서 열 수 없는 동영상입니다. MP4(H.264)로 바꿔서 다시 올려 주세요.",
      unsupportedMac: "이 브라우저에서 열 수 없는 동영상입니다. 사파리로 이 페이지를 열고 다시 올려 주세요.",
      noDuration: "이 동영상의 길이를 알 수 없습니다. 다른 파일로 해 보세요.",
      captureFail: "이 장면을 캡처하지 못했습니다. 영상을 잠깐 재생했다가 다시 눌러 보세요.",
      capturing: "캡처하는 중...",
      capture: "📸 이 장면 캡처",
      results: (n) => `캡처한 장면 (${n})`,
      save: (fmt) => `${fmt} 저장`,
      remove: "지우기",
      alt: (t) => `${t} 장면`,
      meta: (t, w, h, fmt, size) => `${t} · ${w}×${h} · ${fmt} ${size}`,
    };

const FORMAT_KEY = "vtg-vf-format";
const JPG_QUALITY = 0.92;

function ready(fn) {
  if (document.readyState !== "loading") fn();
  else document.addEventListener("DOMContentLoaded", fn, { once: true });
}

// 0:03.42 / 1:02:03.42 (시간이 있으면 시까지)
function formatTime(sec) {
  const s = Math.max(0, sec || 0);
  const cs = Math.round(s * 100); // 2.55 - 1 = 1.5499…처럼 소수 오차로 0.01초 덜 보이지 않게
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const ss = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  const two = (n) => String(n).padStart(2, "0");
  return `${h ? `${h}:${two(m)}` : two(m)}:${two(ss)}.${two(c)}`;
}

const sizeText = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)}MB` : `${Math.max(1, Math.round(bytes / 1024))}KB`;

ready(() => {
  const $ = (id) => document.getElementById(id);
  const upload = $("vfUploadSection");
  const input = $("vfInput");
  const uploadText = $("vfUploadText");
  const message = $("vfMessage");
  const work = $("vfWork");
  const video = $("vfVideo");
  const timeOut = $("vfTime");
  const captureBtn = $("vfCaptureBtn");
  const results = $("vfResults");
  const resultsTitle = $("vfResultsTitle");
  const list = $("vfList");
  const formatButtons = document.querySelectorAll(".vf-format [data-format]");
  const stepButtons = document.querySelectorAll(".vf-step[data-step]");
  if (!upload || !input || !video || !captureBtn || !list) return;

  let videoUrl = null;
  let fileBase = "video";
  let duration = 0;
  let fps = 30; // 1장 이동 간격 = 1 / fps
  let format = "png";
  let capturing = false;
  let job = 0;

  try {
    const saved = localStorage.getItem(FORMAT_KEY);
    if (saved === "png" || saved === "jpg") format = saved;
  } catch (e) {
    /* 저장소를 못 써도 PNG로 동작 */
  }
  renderFormat();

  function showMessage(text) {
    if (!message) return;
    message.textContent = text || "";
    message.hidden = !text;
  }

  // ---------- 파일 올리기 ----------
  upload.addEventListener("click", () => input.click());
  upload.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      input.click();
    }
  });
  upload.addEventListener("dragover", (e) => {
    e.preventDefault();
    upload.classList.add("dragover");
  });
  upload.addEventListener("dragleave", (e) => {
    e.preventDefault();
    upload.classList.remove("dragover");
  });
  upload.addEventListener("drop", (e) => {
    e.preventDefault();
    upload.classList.remove("dragover");
    const file = e.dataTransfer?.files?.[0];
    if (file) openVideo(file);
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (file) openVideo(file);
    input.value = ""; // 같은 파일을 다시 골라도 열리게
  });
  bindSampleButtons((file) => openVideo(file), upload);

  function unsupportedText() {
    const ua = navigator.userAgent || "";
    const isIPad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const isMac = /Macintosh|Mac OS X/.test(ua) && !isIPad && !/iPhone|iPad|iPod/.test(ua);
    const isSafari = /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Whale|SamsungBrowser/.test(ua);
    return isMac && !isSafari ? T.unsupportedMac : T.unsupported;
  }

  // 길이 정보가 없는 영상(일부 WebM)은 끝으로 보내서 길이를 알아낸다
  function probeDuration() {
    return new Promise((resolve) => {
      let done = false;
      const finish = (d) => {
        if (done) return;
        done = true;
        video.removeEventListener("durationchange", onChange);
        video.currentTime = 0;
        resolve(d);
      };
      const onChange = () => {
        if (isFinite(video.duration) && video.duration > 0) finish(video.duration);
      };
      video.addEventListener("durationchange", onChange);
      video.currentTime = 1e101;
      setTimeout(() => finish(isFinite(video.duration) ? video.duration : 0), 4000);
    });
  }

  async function openVideo(file) {
    const my = ++job;
    showMessage("");
    fileBase = (file.name || "video").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "_") || "video";
    fps = 30;
    fpsFromPlayback = false;
    shownAt = null;
    captureBtn.disabled = true;
    if (uploadText) uploadText.textContent = T.opening;
    upload.classList.add("loading");
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    video.src = videoUrl;
    const opened = await new Promise((resolve) => {
      video.addEventListener("loadeddata", () => resolve(true), { once: true });
      video.addEventListener("error", () => resolve(false), { once: true });
    });
    if (my !== job) return;
    upload.classList.remove("loading");
    if (uploadText) uploadText.textContent = T.another;
    // 파일은 열려도 화면(코덱)을 못 읽는 영상은 가로·세로가 0으로 나온다
    if (!opened || !video.videoWidth || !video.videoHeight) {
      if (work) work.hidden = true;
      showMessage(unsupportedText());
      return;
    }
    duration = video.duration;
    if (!isFinite(duration) || duration <= 0) duration = await probeDuration();
    if (my !== job) return;
    if (!duration) {
      if (work) work.hidden = true;
      showMessage(T.noDuration);
      return;
    }
    if (work) work.hidden = false;
    captureBtn.disabled = false;
    renderTime();
    watchFrameRate();
    measureFrameRate(videoUrl);
    setTimeout(() => work?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }

  // ---------- 장면 고르기 ----------
  function renderTime() {
    if (timeOut) timeOut.textContent = `${formatTime(video.currentTime)} / ${formatTime(duration)}`;
  }
  video.addEventListener("timeupdate", renderTime);
  video.addEventListener("seeked", renderTime);

  // ---------- 1장 이동 간격 재기 (requestVideoFrameCallback을 지원하는 브라우저에서만) ----------
  const HAS_RVFC = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
  let fpsFromPlayback = false; // 사용자가 재생해서 잰 값이 있으면 그걸 우선
  let shownAt = null; // 지금 화면에 보이는 장면의 시작 시각(초). 모르면 null
  // 흔한 초당 장수: 잰 값이 1% 안으로 가까우면 이 값으로 맞춤 (잰 시각이 반올림돼 있어 59.999처럼 나오므로)
  const COMMON_FPS = [23.976, 24, 25, 29.97, 30, 48, 50, 59.94, 60, 90, 100, 119.88, 120, 144, 240];

  // 장면 간격들의 가운데 값 → 초당 장수
  function fpsFrom(deltas) {
    const sorted = deltas.slice().sort((a, b) => a - b);
    const raw = Math.min(240, Math.max(1, 1 / sorted[Math.floor(sorted.length / 2)]));
    const near = COMMON_FPS.reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
    return Math.abs(near - raw) / near < 0.01 ? near : raw;
  }

  // 그려지는 장면마다 바로 앞 장면과의 시간 차를 넘겨 줌(연달아 그려진 장면만). cb가 false를 돌려주면 멈춤
  // onShown이 있으면 그려진 장면의 시작 시각도 넘겨 줌
  function onFrameGaps(el, my, cb, onShown) {
    let last = null;
    const onFrame = (now, m) => {
      if (my !== job) return;
      if (onShown) onShown(m.mediaTime);
      if (last && m.presentedFrames - last.presentedFrames === 1) {
        const d = m.mediaTime - last.mediaTime;
        if (d > 0.004 && d < 0.25 && cb(d) === false) return;
      }
      last = m;
      el.requestVideoFrameCallback(onFrame);
    };
    el.requestVideoFrameCallback(onFrame);
  }

  // 사용자가 재생하는 동안 계속 재서 고침
  function watchFrameRate() {
    if (!HAS_RVFC) return;
    const deltas = [];
    onFrameGaps(
      video,
      job,
      (d) => {
        deltas.push(d);
        if (deltas.length > 40) deltas.shift();
        if (deltas.length >= 5) {
          fps = fpsFrom(deltas);
          fpsFromPlayback = true;
        }
      },
      (t) => (shownAt = t)
    );
  }

  // 영상을 열자마자, 보이지 않는 복사본을 소리 없이 잠깐 재생해서 잰다 (재생 전에도 1장 버튼이 맞게)
  function measureFrameRate(url) {
    if (!HAS_RVFC) return;
    const my = job;
    const probe = document.createElement("video");
    probe.muted = true;
    probe.playsInline = true;
    probe.preload = "auto";
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
    document.body.appendChild(probe);
    const deltas = [];
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      probe.pause();
      probe.removeAttribute("src");
      probe.load();
      probe.remove();
      if (my === job && !fpsFromPlayback && deltas.length >= 3) fps = fpsFrom(deltas);
    };
    onFrameGaps(probe, my, (d) => {
      deltas.push(d);
      if (deltas.length >= 12) {
        finish();
        return false;
      }
    });
    probe.src = url;
    probe.play().catch(finish);
    setTimeout(finish, 3000);
  }

  function step(kind) {
    if (!duration) return;
    video.pause();
    const end = Math.max(0, duration - 0.001);
    let t = video.currentTime;
    if (kind === "-1s") t -= 1;
    else if (kind === "+1s") t += 1;
    else {
      // 지금 장면의 시작 시각을 기준으로, 옆 장면의 가운데로 옮긴다 (경계에서 같은 장면에 머무는 일을 막음)
      const frame = 1 / fps;
      const start = shownAt !== null && t >= shownAt - 1e-3 && t - shownAt < frame ? shownAt : Math.floor(t * fps + 1e-3) / fps;
      t = start + (kind === "+1f" ? 1.5 : -0.5) * frame;
    }
    video.currentTime = Math.min(end, Math.max(0, t));
  }
  stepButtons.forEach((btn) => btn.addEventListener("click", () => step(btn.dataset.step)));

  // ---------- 저장 형식 ----------
  function renderFormat() {
    formatButtons.forEach((btn) => {
      const on = btn.dataset.format === format;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }
  formatButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      format = btn.dataset.format === "jpg" ? "jpg" : "png";
      renderFormat();
      try {
        localStorage.setItem(FORMAT_KEY, format);
      } catch (e) {
        /* 기억하지 못해도 이번에는 그대로 동작 */
      }
    })
  );

  // ---------- 캡처 ----------
  async function capture() {
    if (capturing || !video.videoWidth) return;
    capturing = true;
    const label = captureBtn.textContent;
    captureBtn.disabled = true;
    captureBtn.textContent = T.capturing;
    try {
      video.pause();
      if (video.seeking) await new Promise((r) => video.addEventListener("seeked", r, { once: true }));
      const w = video.videoWidth;
      const h = video.videoHeight;
      const at = video.currentTime;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(video, 0, 0, w, h);
      const type = format === "jpg" ? "image/jpeg" : "image/png";
      const blob = await new Promise((r) => canvas.toBlob(r, type, format === "jpg" ? JPG_QUALITY : undefined));
      canvas.width = canvas.height = 0;
      if (!blob) throw new Error("toBlob failed");
      addResult(blob, at, w, h);
      showMessage("");
    } catch (e) {
      console.error(e);
      showMessage(T.captureFail);
    } finally {
      capturing = false;
      captureBtn.disabled = false;
      captureBtn.textContent = label || T.capture;
    }
  }
  captureBtn.addEventListener("click", capture);

  function addResult(blob, at, w, h) {
    const ext = format === "jpg" ? "jpg" : "png";
    const fmt = ext.toUpperCase();
    const url = URL.createObjectURL(blob);
    const time = formatTime(at);
    const name = `${fileBase}_${time.replace(/[:.]/g, "-")}.${ext}`;

    const fig = document.createElement("figure");
    fig.className = "vf-shot";
    const img = document.createElement("img");
    img.src = url;
    img.alt = T.alt(time);
    img.width = w;
    img.height = h;
    const cap = document.createElement("figcaption");
    const meta = document.createElement("span");
    meta.className = "vf-shot-meta";
    meta.textContent = T.meta(time, w, h, fmt, sizeText(blob.size));
    const actions = document.createElement("span");
    actions.className = "vf-shot-actions";
    const dl = document.createElement("a");
    dl.className = "px-dl";
    dl.href = url;
    dl.download = name;
    dl.textContent = T.save(fmt);
    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "vf-shot-remove";
    rm.textContent = T.remove;
    rm.addEventListener("click", () => {
      fig.remove();
      URL.revokeObjectURL(url);
      renderResults();
    });
    actions.append(dl, rm);
    cap.append(meta, actions);
    fig.append(img, cap);
    list.prepend(fig);
    renderResults();
    // 첫 장면일 때만 결과로 살짝 내려 줌 (여러 장 연달아 캡처할 때 화면이 튀지 않게)
    if (list.children.length === 1) setTimeout(() => fig.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }

  function renderResults() {
    const n = list.children.length;
    if (results) results.hidden = n === 0;
    if (resultsTitle) resultsTitle.textContent = T.results(n);
  }

  // 페이지 전역 드래그 방지 (상자 밖에 떨어뜨려도 파일이 열리지 않게)
  document.addEventListener("dragover", (e) => e.preventDefault());
  document.addEventListener("drop", (e) => e.preventDefault());
});
