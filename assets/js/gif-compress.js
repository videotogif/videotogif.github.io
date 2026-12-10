// GIF 용량 줄이기
// - GIF나 동영상을 올리고 목표(디스코드 20MB, X 15MB, 디스코드 이모지 256KB, 슬랙 이모지 128KB, 직접 입력)를 고르면
//   그 용량 안에 들어가도록 가로 크기 · 초당 장수 · 품질을 정해진 순서대로 낮추면서 실제로 만들어 보고 맞춘다.
// - 줄이는 순서
//   보통: 긴 쪽 540px까지 → 초당 10장까지 → 400px까지 → 품질 70까지 → 320px까지 → 초당 5장까지 → 240px까지 → 120px까지
//   이모지: 긴 쪽 128px에서 시작 → 초당 10장까지 → 품질 70까지 → 96px까지 → 초당 5장까지 → 64px까지 → 32px까지
// - 용량 모델 (같은 영상으로 잰 값, /blog/reduce-gif-size/): 용량은 픽셀 수에 비례, 장 수의 0.89제곱에 비례,
//   품질 100→90→80→70 = 1 → 0.90 → 0.78 → 0.68.
//   이 모델로 "얼마나 줄일지(u, 자연로그)"를 위 순서대로 나눠 쓰고, 실제로 만든 용량을 보고 u를 고쳐 간다.
// - 큰 GIF는 가운데 30%만 먼저 만들어 보고 전체 용량을 어림한 뒤(빠름), 맞을 것 같은 설정으로 전체를 만든다.
// - 용량 기준은 1MB = 1,000,000바이트, 2% 여유. 화면에 보이는 용량은 사이트의 다른 도구처럼 1MB = 1024×1024바이트.
import encode from "/assets/wasm/gifski-wasm/dist/encode.js";
import { rabbitStart, rabbitStop, rabbitDuck, rabbitResume } from "./rabbit.js";
import { bindSampleButtons } from "./try-sample.js";

const IS_EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
// 숫자 뒤 "(으)로": 끝자리를 읽는 소리에 받침이 있으면(0 십·3 삼·6 육) "으로", 없거나 ㄹ이면 "로"
const ro = (n) => ([0, 3, 6].includes(Math.abs(Math.round(n)) % 10) ? "으로" : "로");
const T = IS_EN
  ? {
      reading: "Reading the file...",
      readingFrames: (i, n) => `Reading frames (${i}/${n})`,
      another: "Choose another file",
      noDecoder: "This browser can't read GIF frames (ImageDecoder is not supported). Please use the latest Chrome or Edge.",
      notGifOrVideo: "Please choose a GIF or a video file.",
      unsupported: "This browser can't open this video. Convert it to MP4 (H.264) and try again.",
      unsupportedMac: "This browser can't open this video. Open this page in Safari and try again.",
      noDuration: "Couldn't read the length of this video. Please try another file.",
      still: "This GIF has only one frame. This tool is for animated GIFs.",
      broken: "Couldn't read this GIF. The file may be damaged.",
      videoCut: (s) => `Only the first ${s} seconds of the video are used. Trim it shorter first if you need a different part.`,
      gif: "GIF",
      video: "Video",
      frames: (n) => `${n} frames`,
      fps: (f) => `${f} fps`,
      sec: "s",
      chooseTarget: "Choose where you'll upload it first.",
      badCustom: "Enter a size between 10KB and 500MB.",
      already: (label, size) => `This GIF is already ${size}, so it fits ${label}. You can upload it as it is.`,
      working: "Finding settings that fit...",
      tryChunk: (n) => `Try ${n} · quick estimate from the middle part`,
      tryFull: (n) => `Try ${n} · full GIF`,
      est: "est.",
      fits: (label) => `Fits ${label}.`,
      noFit: (label, size) => `Even at the smallest settings it is ${size}, which doesn't fit ${label}. Shorten the GIF first and try again.`,
      trimLink: "Trim GIF",
      original: "Original",
      result: "Result",
      rowSize: "Size",
      rowFrames: "Frames",
      rowQuality: "Quality",
      rowFile: "File size",
      changed: "What changed",
      keepAll: (q) => `Same size and frames, saved again at quality ${q}.`,
      chSide: (a, b) => `Size ${a} → ${b}`,
      chFrames: (a, b) => `Frames ${a} → ${b} (same length)`,
      chQuality: (q) => `saved at quality ${q}`,
      download: "Download GIF",
      log: "How it got there",
      emojiNote: "Emoji are shown as a square. If yours isn't square, the platform shrinks it to fit.",
    }
  : {
      reading: "파일을 읽는 중...",
      readingFrames: (i, n) => `장면을 꺼내는 중 (${i}/${n})`,
      another: "다른 파일 고르기",
      noDecoder: "이 브라우저는 GIF 장면을 읽지 못합니다(ImageDecoder 미지원). 최신 크롬이나 엣지를 써 주세요.",
      notGifOrVideo: "GIF나 동영상 파일을 골라 주세요.",
      unsupported: "이 브라우저에서 열 수 없는 동영상입니다. MP4(H.264)로 바꿔서 다시 올려 주세요.",
      unsupportedMac: "이 브라우저에서 열 수 없는 동영상입니다. 사파리로 이 페이지를 열고 다시 올려 주세요.",
      noDuration: "동영상 길이를 읽지 못했습니다. 다른 파일로 해 보세요.",
      still: "장면이 하나뿐인 GIF입니다. 이 도구는 움직이는 GIF용입니다.",
      broken: "이 GIF를 읽지 못했습니다. 파일이 손상됐을 수 있습니다.",
      videoCut: (s) => `동영상은 앞 ${s}초만 씁니다. 다른 부분이 필요하면 먼저 짧게 잘라서 올려 주세요.`,
      gif: "GIF",
      video: "동영상",
      frames: (n) => `${n}장`,
      fps: (f) => `초당 ${f}장`,
      sec: "초",
      chooseTarget: "먼저 올릴 곳을 골라 주세요.",
      badCustom: "10KB에서 500MB 사이로 적어 주세요.",
      already: (label, size) => `이미 ${size}라서 ${label} 안에 들어갑니다. 그대로 올리면 됩니다.`,
      working: "맞는 설정을 찾는 중...",
      tryChunk: (n) => `${n}번째 시도 · 가운데 부분만 만들어 어림`,
      tryFull: (n) => `${n}번째 시도 · 전체 만들기`,
      est: "어림",
      fits: (label) => `${label} 안에 들어갑니다.`,
      noFit: (label, size) => `가장 작게 만들어도 ${size}라서 ${label}에 들어가지 않습니다. GIF 길이를 줄인 뒤 다시 해 보세요.`,
      trimLink: "GIF 자르기",
      original: "원본",
      result: "결과",
      rowSize: "크기",
      rowFrames: "장면",
      rowQuality: "품질",
      rowFile: "용량",
      changed: "바뀐 것",
      keepAll: (q) => `크기와 장면은 그대로 두고 품질 ${q}${ro(q)} 다시 저장했습니다.`,
      chSide: (a, b) => `크기 ${a} → ${b}`,
      chFrames: (a, b) => `장면 ${a} → ${b} (길이는 그대로)`,
      chQuality: (q) => `품질 ${q}${ro(q)} 저장`,
      download: "GIF 다운로드",
      log: "찾아간 과정",
      emojiNote: "이모지는 정사각형으로 보입니다. 정사각형이 아니면 올린 곳에서 줄여서 보여 줍니다.",
    };

// 올릴 곳별 기준 (블로그 글과 같은 숫자: 디스코드·X·슬랙 용량 제한 글)
const PRESETS = {
  discord: { bytes: 20e6, label: IS_EN ? "Discord 20MB" : "디스코드 20MB", tag: "discord" },
  x: { bytes: 15e6, maxFrames: 350, maxW: 1280, maxH: 1080, label: IS_EN ? "X (Twitter) 15MB" : "X(트위터) 15MB", tag: "x" },
  "discord-emoji": { bytes: 256e3, emoji: true, maxSide: 128, label: IS_EN ? "Discord emoji 256KB" : "디스코드 이모지 256KB", tag: "discord-emoji" },
  "slack-emoji": { bytes: 128e3, emoji: true, maxSide: 128, maxFrames: 50, label: IS_EN ? "Slack emoji 128KB" : "슬랙 이모지 128KB", tag: "slack-emoji" },
};

const LADDER_CHAT = [["side", 540], ["fps", 10], ["side", 400], ["q", 70], ["side", 320], ["fps", 5], ["side", 240], ["side", 120]];
const LADDER_EMOJI = [["fps", 10], ["q", 70], ["side", 96], ["fps", 5], ["side", 64], ["side", 32]];
const FPS_EXP = 0.89;
const Q_TABLE = [[70, 0.68], [80, 0.78], [90, 0.9], [100, 1]];
const MIN_DELAY_MS = 20; // GIF는 0.02초보다 짧은 장면을 오히려 0.1초로 늘려 튼다
const MAX_VIDEO_SEC = 30;
const SAFETY = 0.98; // 기준 용량의 98%를 넘지 않게
const AIM = 0.9; // 기준 용량의 90% 근처를 노림
const lowEndDevice = (() => {
  try {
    const mem = navigator.deviceMemory;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    return (typeof mem === "number" && mem <= 4) || coarse;
  } catch (e) {
    return false;
  }
})();
const BUDGET = (lowEndDevice ? 200 : 400) * 1024 * 1024; // 한 번에 굽는 장면들의 압축 전 크기

const fmtBytes = (b) => (b >= 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(1)}MB` : `${Math.max(1, Math.round(b / 1024))}KB`);
const qFactor = (q) => {
  if (q <= Q_TABLE[0][0]) return Q_TABLE[0][1];
  for (let k = 1; k < Q_TABLE.length; k++) {
    const [q1, f1] = Q_TABLE[k - 1];
    const [q2, f2] = Q_TABLE[k];
    if (q <= q2) return f1 + ((f2 - f1) * (q - q1)) / (q2 - q1);
  }
  return 1;
};
const qFromFactor = (f) => {
  for (let k = 1; k < Q_TABLE.length; k++) {
    const [q1, f1] = Q_TABLE[k - 1];
    const [q2, f2] = Q_TABLE[k];
    if (f <= f2) return q1 + ((q2 - q1) * (f - f1)) / (f2 - f1);
  }
  return 100;
};

function ready(fn) {
  if (document.readyState !== "loading") fn();
  else document.addEventListener("DOMContentLoaded", fn, { once: true });
}

ready(() => {
  const upload = document.getElementById("gcUploadSection");
  const input = document.getElementById("gcInput");
  const uploadText = document.getElementById("gcUploadText");
  const message = document.getElementById("gcMessage");
  const work = document.getElementById("gcWork");
  const infoOut = document.getElementById("gcInfo");
  const targetButtons = document.querySelectorAll(".gc-target[data-target]");
  const customRow = document.getElementById("gcCustom");
  const customValue = document.getElementById("gcCustomValue");
  const customUnit = document.getElementById("gcCustomUnit");
  const goBtn = document.getElementById("gcGo");
  const status = document.getElementById("gcStatus");
  const result = document.getElementById("gcResult");
  if (!upload || !input || !work || !goBtn) return;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const tmp = document.createElement("canvas");
  const tctx = tmp.getContext("2d");
  const tmp2 = document.createElement("canvas");
  const tctx2 = tmp2.getContext("2d");
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";

  let src = null; // { kind, name, size, w, h, vw?, vh?, frames: [{ ms, t? }], total, decoder? }
  let target = null; // 고른 기준
  let job = 0;
  let busy = false;
  let resultUrl = null;
  let videoUrl = null;

  // ---------- 파일 올리기 ----------
  upload.addEventListener("click", () => !busy && input.click());
  upload.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !busy) {
      e.preventDefault();
      input.click();
    }
  });
  upload.addEventListener("dragover", (e) => {
    e.preventDefault();
    upload.classList.add("dragover");
  });
  upload.addEventListener("dragleave", () => upload.classList.remove("dragover"));
  upload.addEventListener("drop", (e) => {
    e.preventDefault();
    upload.classList.remove("dragover");
    const file = e.dataTransfer?.files?.[0];
    if (file && !busy) openFile(file);
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    input.value = "";
    if (file && !busy) openFile(file);
  });
  bindSampleButtons(async (file, btn) => {
    if (busy) return;
    await openFile(file);
    const t = btn?.dataset.target;
    if (src && t && PRESETS[t]) {
      selectTarget(t);
      run();
    }
  }, upload);

  function showMessage(text) {
    if (!message) return;
    message.textContent = text || "";
    message.hidden = !text;
  }

  function unsupportedText() {
    const ua = navigator.userAgent || "";
    const isIPad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const isMac = /Macintosh|Mac OS X/.test(ua) && !isIPad && !/iPhone|iPad|iPod/.test(ua);
    const isSafari = /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Whale|SamsungBrowser/.test(ua);
    return isMac && !isSafari ? T.unsupportedMac : T.unsupported;
  }

  async function openFile(file) {
    const my = ++job;
    showMessage("");
    clearResult();
    if (src?.decoder) src.decoder.close();
    src = null;
    work.hidden = true;
    const isGif = file.type === "image/gif" || /\.gif$/i.test(file.name || "");
    const isVideo = !isGif && ((file.type || "").startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name || ""));
    if (!isGif && !isVideo) {
      showMessage(T.notGifOrVideo);
      return;
    }
    busy = true;
    upload.classList.add("loading");
    if (uploadText) uploadText.textContent = T.reading;
    rabbitStart();
    let loaded = null;
    let note = "";
    try {
      if (isGif) loaded = await loadGif(file, my);
      else ({ loaded, note } = await loadVideo(file, my));
    } catch (e) {
      console.error(e);
      if (my === job) showMessage(typeof e === "string" ? e : isGif ? T.broken : unsupportedText());
    } finally {
      rabbitStop();
      if (my === job) {
        busy = false;
        upload.classList.remove("loading");
        if (uploadText) uploadText.textContent = T.another;
      }
    }
    if (my !== job || !loaded) return;
    src = loaded;
    src.name = (file.name || "gif").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "_") || "gif";
    showMessage(note);
    renderInfo();
    work.hidden = false;
    setTimeout(() => work.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }

  async function loadGif(file, my) {
    if (!("ImageDecoder" in window)) throw T.noDecoder;
    const data = new Uint8Array(await file.arrayBuffer());
    const decoder = new ImageDecoder({ data, type: "image/gif" });
    await decoder.tracks.ready;
    await decoder.completed.catch(() => {});
    const n = decoder.tracks.selectedTrack.frameCount;
    if (n < 2) {
      decoder.close();
      throw T.still;
    }
    const frames = [];
    let w = 0;
    let h = 0;
    for (let i = 0; i < n; i++) {
      if (my !== job) {
        decoder.close();
        return null;
      }
      const { image } = await decoder.decode({ frameIndex: i });
      if (i === 0) {
        w = image.displayWidth;
        h = image.displayHeight;
      }
      // 장면 시간(마이크로초). 없거나 0.02초 미만이면 브라우저들이 실제로 트는 0.1초
      let ms = image.duration ? image.duration / 1000 : 100;
      if (ms < MIN_DELAY_MS) ms = 100;
      frames.push({ ms: Math.max(10, Math.round(ms / 10) * 10) });
      image.close();
      if (uploadText && i % 10 === 0) uploadText.textContent = T.readingFrames(i + 1, n);
    }
    return { kind: "gif", size: file.size, w, h, frames, total: frames.reduce((t, f) => t + f.ms, 0), decoder };
  }

  async function loadVideo(file, my) {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    video.src = videoUrl;
    // 가로·세로를 알면 바로 진행(첫 장면은 아래에서 옮겨 보며 확인). 오래 걸려도 15초까지만 기다림
    const opened = await new Promise((resolve) => {
      const done = (ok) => {
        clearTimeout(timer);
        video.removeEventListener("loadedmetadata", onMeta);
        video.removeEventListener("error", onError);
        resolve(ok);
      };
      const onMeta = () => done(true);
      const onError = () => done(false);
      const timer = setTimeout(() => done(video.readyState >= 1), 15000);
      video.addEventListener("loadedmetadata", onMeta);
      video.addEventListener("error", onError);
    });
    if (!opened || !video.videoWidth || !video.videoHeight) throw unsupportedText();
    await seek(0.001);
    let duration = video.duration;
    if (!isFinite(duration) || duration <= 0) duration = await probeDuration();
    if (!duration) throw T.noDuration;
    let note = "";
    if (duration > MAX_VIDEO_SEC) {
      duration = MAX_VIDEO_SEC;
      note = T.videoCut(MAX_VIDEO_SEC);
    }
    // 10초까지는 초당 20장, 더 길면 초당 10장 간격으로 장면을 씀. 긴 쪽은 이 사이트 변환기처럼 최대 900px.
    // 장면을 미리 꺼내 두지 않고, 만들 때마다 그 시각으로 옮겨서 바로 그림(메모리를 거의 안 씀)
    const step = duration <= 10 ? 50 : 100;
    const long = Math.max(video.videoWidth, video.videoHeight);
    const scale = Math.min(1, 900 / long);
    const w = Math.max(1, Math.round(video.videoWidth * scale));
    const h = Math.max(1, Math.round(video.videoHeight * scale));
    const n = Math.max(2, Math.floor((duration * 1000) / step));
    const frames = [];
    for (let k = 0; k < n; k++) frames.push({ ms: step, t: Math.min(duration - 0.001, (k * step) / 1000 + 0.001) });
    if (my !== job) return { loaded: null, note };
    return { loaded: { kind: "video", size: file.size, w, h, vw: video.videoWidth, vh: video.videoHeight, frames, total: n * step }, note };
  }

  function seek(t) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        video.removeEventListener("seeked", finish);
        resolve();
      };
      video.addEventListener("seeked", finish);
      video.currentTime = t;
      setTimeout(finish, 3000);
    });
  }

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

  const srcFps = () => (src.frames.length * 1000) / src.total;
  const fpsLabel = (f) => (Math.abs(f - Math.round(f)) < 0.05 ? String(Math.round(f)) : f.toFixed(1));

  function renderInfo() {
    if (!infoOut || !src) return;
    const isGif = src.kind === "gif";
    const parts = isGif
      ? [T.gif, `${src.w}×${src.h}`, T.frames(src.frames.length), `${(src.total / 1000).toFixed(1)}${T.sec}`, fmtBytes(src.size)]
      : [T.video, `${src.vw}×${src.vh}`, `${(src.total / 1000).toFixed(1)}${T.sec}`];
    infoOut.textContent = `${T.original}: ${parts.join(" · ")}`;
  }

  // ---------- 기준 고르기 ----------
  function selectTarget(key) {
    targetButtons.forEach((btn) => {
      const on = btn.dataset.target === key;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    if (customRow) customRow.hidden = key !== "custom";
    target = key;
    if (key === "custom") customValue?.focus();
  }
  targetButtons.forEach((btn) => btn.addEventListener("click", () => !busy && selectTarget(btn.dataset.target)));
  customValue?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") run();
  });

  function currentTarget() {
    if (!target) return null;
    if (target !== "custom") return PRESETS[target];
    const v = parseFloat(customValue?.value || "");
    const unit = customUnit?.value === "KB" ? 1e3 : 1e6;
    const bytes = v * unit;
    if (!isFinite(bytes) || bytes < 10e3 || bytes > 500e6) return null;
    const label = `${v}${customUnit?.value === "KB" ? "KB" : "MB"}`;
    return { bytes, label, tag: label };
  }

  // ---------- 설정 계산 ----------
  // 긴 쪽 길이 → 가로·세로
  function dims(side) {
    const long = Math.max(src.w, src.h);
    const s = Math.min(1, side / long);
    return { w: Math.max(1, Math.round(src.w * s)), h: Math.max(1, Math.round(src.h * s)) };
  }

  // 초당 장수 → 장면 간격(0.01초 단위). 원본보다 촘촘하면 원본 그대로(null)
  function stepFor(fps) {
    if (fps >= srcFps() * 0.97) return null;
    return Math.max(MIN_DELAY_MS, Math.round(100 / fps) * 10);
  }

  // 재생 순서 [{ i: 원본 장면 번호, ms }]. step이 있으면 그 간격의 격자로 장면을 골라서 길이는 그대로
  function buildPlan(step) {
    const fr = src.frames;
    if (!step) return fr.map((f, i) => ({ i, ms: f.ms }));
    const out = [];
    let k = 0;
    let start = 0;
    for (let t = 0; t < src.total; t += step) {
      while (k < fr.length - 1 && start + fr[k].ms <= t) {
        start += fr[k].ms;
        k += 1;
      }
      const last = out[out.length - 1];
      if (last && last.i === k) last.ms += step;
      else out.push({ i: k, ms: step });
    }
    const over = out.reduce((t, e) => t + e.ms, 0) - src.total;
    const last = out[out.length - 1];
    if (over > 0 && last.ms - over >= MIN_DELAY_MS) last.ms -= over;
    if (out.length < 2) return fr.map((f, i) => ({ i, ms: f.ms }));
    return out;
  }

  function baseParams(tg) {
    const long = Math.max(src.w, src.h);
    let side = long;
    if (tg.maxSide) side = Math.min(side, tg.maxSide);
    if (tg.maxW || tg.maxH) {
      const s = Math.min(1, (tg.maxW || Infinity) / src.w, (tg.maxH || Infinity) / src.h);
      side = Math.min(side, Math.floor(long * s));
    }
    let fps = srcFps();
    if (tg.maxFrames && src.frames.length > tg.maxFrames) {
      let step = Math.max(MIN_DELAY_MS, Math.ceil(src.total / tg.maxFrames / 10) * 10);
      while (buildPlan(step).length > tg.maxFrames) step += 10;
      fps = 1000 / step;
    }
    // 압축 전 크기가 예산을 넘지 않게 가로 크기부터 줄임
    const n = buildPlan(stepFor(fps)).length;
    const { w, h } = dims(side);
    const maxPix = BUDGET / (4 * n);
    if (w * h > maxPix) side = Math.floor(side * Math.sqrt(maxPix / (w * h)));
    return { side, fps, q: 90 };
  }

  const stepCost = (kind, from, to) =>
    kind === "side" ? 2 * Math.log(from / to) : kind === "fps" ? FPS_EXP * Math.log(from / to) : Math.log(qFactor(from) / qFactor(to));

  function makeLadder(tg) {
    const base = baseParams(tg);
    const steps = [];
    const p = { ...base };
    for (const [kind, to] of tg.emoji ? LADDER_EMOJI : LADDER_CHAT) {
      if (p[kind] <= to) continue;
      steps.push({ kind, from: p[kind], to, cost: stepCost(kind, p[kind], to) });
      p[kind] = to;
    }
    return { base, steps, uMax: steps.reduce((t, s) => t + s.cost, 0) };
  }

  // 줄일 양 u만큼 순서대로 낮춘 설정
  function paramsAt(ladder, u) {
    const p = { ...ladder.base };
    let rem = Math.max(0, u);
    for (const s of ladder.steps) {
      if (rem <= 1e-9) break;
      if (rem >= s.cost) {
        p[s.kind] = s.to;
        rem -= s.cost;
        continue;
      }
      if (s.kind === "side") p.side = s.from * Math.exp(-rem / 2);
      else if (s.kind === "fps") p.fps = s.from * Math.exp(-rem / FPS_EXP);
      else p.q = qFromFactor(qFactor(s.from) * Math.exp(-rem));
      rem = 0;
    }
    return { side: Math.max(8, Math.round(p.side)), fps: p.fps, q: Math.round(p.q) };
  }

  // u = 0일 때 용량 어림: GIF는 원본 용량에서, 동영상은 픽셀·장면당 0.5바이트(이 사이트 예시 영상 실측 0.37~0.6)
  function estimateBase(ladder) {
    const { w, h } = dims(ladder.base.side);
    const n = buildPlan(stepFor(ladder.base.fps)).length;
    if (src.kind === "gif") {
      return src.size * ((w * h) / (src.w * src.h)) * Math.pow(n / src.frames.length, FPS_EXP);
    }
    return 0.5 * w * h * n;
  }

  // ---------- 만들기 ----------
  // 큰 비율로 줄일 때 계단 현상이 없도록 절반씩 줄여 그림
  function drawScaled(source, sw, sh, w, h) {
    let cur = source;
    let cw = sw;
    let ch = sh;
    let flip = false;
    while (cw > w * 2 && ch > h * 2) {
      const nw = Math.round(cw / 2);
      const nh = Math.round(ch / 2);
      const c = flip ? tmp2 : tmp;
      const cx = flip ? tctx2 : tctx;
      c.width = nw; // 크기를 정하면 비워짐
      c.height = nh;
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = "high";
      cx.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
      cur = c;
      cw = nw;
      ch = nh;
      flip = !flip;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cur, 0, 0, cw, ch, 0, 0, w, h);
  }

  async function frameImage(i) {
    if (src.kind === "gif") {
      const { image } = await src.decoder.decode({ frameIndex: i });
      return { img: image, w: src.w, h: src.h, close: () => image.close() };
    }
    // 동영상: 그 장면 시각으로 옮겨서 화면 그대로 그림
    await seek(src.frames[i].t);
    return { img: video, w: src.vw, h: src.vh, close: () => {} };
  }

  // 설정 하나로 실제로 만들어 봄. part면 가운데 30%만 만들고 전체 용량을 어림
  async function attempt(p, part, my) {
    const { w, h } = dims(p.side);
    const step = stepFor(p.fps);
    const plan = buildPlan(step);
    let use = plan;
    if (part && plan.length > 24) {
      const m = Math.max(12, Math.round(plan.length * 0.3));
      const a = Math.floor((plan.length - m) / 2);
      use = plan.slice(a, a + m);
    }
    canvas.width = w;
    canvas.height = h;
    const datas = [];
    for (const e of use) {
      if (my !== job) return null;
      const f = await frameImage(e.i);
      drawScaled(f.img, f.w, f.h, w, h);
      f.close();
      datas.push(ctx.getImageData(0, 0, w, h));
    }
    await rabbitDuck();
    let buf;
    try {
      buf = await encode({ frames: datas, width: w, height: h, quality: p.q, frameDurations: use.map((e) => e.ms) });
    } finally {
      rabbitResume();
    }
    const factor = plan.length / use.length;
    return { w, h, frames: plan.length, q: p.q, size: buf.byteLength * factor, exact: use === plan, buf: use === plan ? buf : null };
  }

  // 다음에 해 볼 u: 최근 두 점의 기울기(없으면 모델대로 1)로, 이미 알게 된 범위 안에서
  function nextU(points, aimBytes, lo, hi, uMax) {
    const a = points[points.length - 1];
    let slope = 1;
    for (let k = points.length - 2; k >= 0; k--) {
      const b = points[k];
      if (Math.abs(a.u - b.u) > 0.02) {
        slope = (Math.log(b.size) - Math.log(a.size)) / (a.u - b.u);
        break;
      }
    }
    slope = Math.min(3, Math.max(0.3, slope));
    let u = a.u + Math.log(a.size / aimBytes) / slope;
    u = Math.min(uMax, Math.max(0, u));
    if (u <= lo || u >= hi) u = isFinite(hi) ? (Math.max(lo, 0) + hi) / 2 : Math.min(uMax, Math.max(lo, 0) + 0.5);
    return u;
  }

  async function run() {
    if (busy || !src) return;
    const tg = currentTarget();
    if (!tg) {
      showMessage(target === "custom" ? T.badCustom : T.chooseTarget);
      return;
    }
    showMessage("");
    clearResult();
    const ladder = makeLadder(tg);
    const limit = tg.bytes * SAFETY;
    const aim = tg.bytes * AIM;

    // 이미 들어가고 다른 기준(장 수·크기)도 맞으면 다시 만들 필요 없음
    const needsChange = ladder.base.side < Math.max(src.w, src.h) || buildPlan(stepFor(ladder.base.fps)).length < src.frames.length;
    if (src.kind === "gif" && src.size <= limit && !needsChange) {
      showResult({ tg, already: true });
      return;
    }

    const my = ++job;
    busy = true;
    goBtn.disabled = true;
    upload.classList.add("loading");
    rabbitStart();
    const log = [];
    const setStatus = (text) => {
      if (!status) return;
      status.hidden = false;
      status.innerHTML = "";
      const head = document.createElement("div");
      head.className = "progress-message";
      head.innerHTML = '<div class="spinner"></div>';
      const msg = document.createElement("div");
      msg.className = "message";
      msg.textContent = text;
      head.appendChild(msg);
      status.appendChild(head);
      if (log.length) status.appendChild(renderLog(log));
    };
    setStatus(T.working);

    let best = null; // 들어간 것 중 u가 가장 작은 것
    let smallest = null; // 가장 작게 나온 것(못 들어갈 때 보여 줌)
    let lo = -Infinity; // 넘친 u 중 가장 큰 것
    let hi = Infinity; // 들어간 u 중 가장 작은 것
    const tried = new Map();
    let n = 0;
    const est0 = estimateBase(ladder);
    let u = Math.min(ladder.uMax, Math.max(0, Math.log(est0 / aim)));

    try {
      const p0 = paramsAt(ladder, 0);
      const d0 = dims(p0.side);
      const heavy = buildPlan(stepFor(p0.fps)).length * d0.w * d0.h > 4e6;

      // 1단계: 큰 GIF는 가운데 부분만 만들어 보며 u를 좁힘 (최대 3번)
      if (heavy) {
        const pts = [];
        for (let k = 0; k < 3; k++) {
          const p = paramsAt(ladder, u);
          n += 1;
          setStatus(T.working);
          const r = await attempt(p, true, my);
          if (!r) return;
          pts.push({ u, size: r.size });
          log.push({ label: r.exact ? T.tryFull(n) : T.tryChunk(n), r, fits: r.size <= limit });
          if (r.exact) {
            tried.set(key(r), r);
            if (r.size <= limit) {
              if (!best || u < best.u) best = { u, r };
              hi = Math.min(hi, u);
            } else lo = Math.max(lo, u);
          }
          const ratio = r.size / aim;
          if (ratio > 0.93 && ratio < 1.04) break;
          if (u <= 0 && r.size < aim) break;
          if (u >= ladder.uMax && r.size > aim) break;
          u = nextU(pts, aim, -Infinity, Infinity, ladder.uMax);
        }
      }

      // 2단계: 전체를 만들어 확인 (최대 3번)
      const pts = [];
      for (let k = 0; k < 3; k++) {
        const p = paramsAt(ladder, u);
        let r = tried.get(key({ ...dims(p.side), frames: buildPlan(stepFor(p.fps)).length, q: p.q }));
        if (!r) {
          n += 1;
          setStatus(T.working);
          r = await attempt(p, false, my);
          if (!r) return;
          tried.set(key(r), r);
          log.push({ label: T.tryFull(n), r, fits: r.size <= limit });
        }
        pts.push({ u, size: r.size });
        if (!smallest || r.size < smallest.r.size) smallest = { u, r };
        if (r.size <= limit) {
          if (!best || u < best.u) best = { u, r };
          hi = Math.min(hi, u);
          if (r.size >= tg.bytes * 0.75 || u <= 0) break; // 충분히 가깝거나 이미 가장 좋은 설정
        } else {
          lo = Math.max(lo, u);
          if (u >= ladder.uMax) break; // 가장 작게 해도 넘침
        }
        if (k === 2) break;
        const nu = nextU(pts, aim, lo, hi, ladder.uMax);
        if (Math.abs(nu - u) < 0.01) break;
        u = nu;
      }
      // 끝까지 못 넣었으면 가장 작은 설정으로 한 번 더 (아직 안 해 봤다면)
      if (!best && lo < ladder.uMax) {
        const p = paramsAt(ladder, ladder.uMax);
        let r = tried.get(key({ ...dims(p.side), frames: buildPlan(stepFor(p.fps)).length, q: p.q }));
        if (!r) {
          n += 1;
          setStatus(T.working);
          r = await attempt(p, false, my);
          if (!r) return;
          log.push({ label: T.tryFull(n), r, fits: r.size <= limit });
        }
        if (!smallest || r.size < smallest.r.size) smallest = { u: ladder.uMax, r };
        if (r.size <= limit) best = { u: ladder.uMax, r };
      }
      if (my !== job) return;
      showResult({ tg, best: best?.r, smallest: smallest?.r, log });
    } catch (e) {
      console.error(e);
      if (my === job) showMessage(String(e?.message || e));
      if (status) status.hidden = true;
    } finally {
      rabbitStop();
      if (my === job) {
        busy = false;
        goBtn.disabled = false;
        upload.classList.remove("loading");
      }
    }
  }
  goBtn.addEventListener("click", run);

  const key = (r) => `${r.w}x${r.h}|${r.frames}|${r.q}`;

  // ---------- 결과 ----------
  function clearResult() {
    if (status) {
      status.hidden = true;
      status.innerHTML = "";
    }
    if (result) {
      result.hidden = true;
      result.innerHTML = "";
    }
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = null;
  }

  function renderLog(log) {
    const ol = document.createElement("ol");
    ol.className = "gc-log";
    for (const e of log) {
      const li = document.createElement("li");
      const size = `${e.r.exact ? "" : `${T.est} `}${fmtBytes(e.r.size)}`;
      li.textContent = `${e.label}: ${e.r.w}×${e.r.h} · ${T.frames(e.r.frames)} · ${T.rowQuality} ${e.r.q} → ${size}`;
      li.classList.toggle("gc-log-ok", !!e.fits);
      ol.appendChild(li);
    }
    return ol;
  }

  function showResult({ tg, already, best, smallest, log }) {
    if (status) {
      status.hidden = true;
      status.innerHTML = "";
    }
    if (!result) return;
    result.innerHTML = "";
    result.hidden = false;
    const verdict = document.createElement("p");
    verdict.className = "gc-verdict";
    if (already) {
      verdict.textContent = T.already(tg.label, fmtBytes(src.size));
      verdict.classList.add("ok");
      result.appendChild(verdict);
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const r = best || smallest;
    if (!r) return;
    if (best) {
      verdict.textContent = `✅ ${T.fits(tg.label)}`;
      verdict.classList.add("ok");
    } else {
      verdict.classList.add("bad");
      verdict.append(`${T.noFit(tg.label, fmtBytes(r.size))} `);
      const a = document.createElement("a");
      a.href = IS_EN ? "/en/gif-trim/" : "/gif-trim/";
      a.textContent = `${T.trimLink} →`;
      verdict.appendChild(a);
    }
    result.appendChild(verdict);

    if (r.buf) {
      resultUrl = URL.createObjectURL(new Blob([r.buf], { type: "image/gif" }));
      const fig = document.createElement("figure");
      fig.className = "gc-figure";
      const img = document.createElement("img");
      img.src = resultUrl;
      img.alt = T.result;
      img.width = r.w;
      img.height = r.h;
      if (tg.emoji) img.classList.add("gc-small");
      fig.appendChild(img);
      result.appendChild(fig);
    }

    // 원본과 비교
    const srcFrames = src.frames.length;
    const isGif = src.kind === "gif";
    const rows = [
      [T.rowSize, isGif ? `${src.w}×${src.h}` : `${src.vw}×${src.vh}`, `${r.w}×${r.h}`],
      [T.rowFrames, isGif ? `${T.frames(srcFrames)} · ${T.fps(fpsLabel(srcFps()))}` : "-", `${T.frames(r.frames)} · ${T.fps(fpsLabel((r.frames * 1000) / src.total))}`],
      [T.rowQuality, "-", String(r.q)],
      [T.rowFile, isGif ? fmtBytes(src.size) : "-", fmtBytes(r.size)],
    ];
    const wrap = document.createElement("div");
    wrap.className = "table-scroll";
    const table = document.createElement("table");
    table.className = "level-table gc-table";
    const thead = table.createTHead().insertRow();
    for (const t of ["", T.original, T.result]) {
      const th = document.createElement("th");
      th.textContent = t;
      thead.appendChild(th);
    }
    const tb = table.createTBody();
    for (const row of rows) {
      const tr = tb.insertRow();
      row.forEach((c) => (tr.insertCell().textContent = c));
    }
    wrap.appendChild(table);
    result.appendChild(wrap);

    // 바뀐 것은 GIF를 올렸을 때만(동영상은 원래 GIF가 없음)
    if (isGif) {
      const changes = [];
      if (r.w !== src.w || r.h !== src.h) changes.push(T.chSide(`${src.w}×${src.h}`, `${r.w}×${r.h}`));
      if (r.frames !== srcFrames) changes.push(T.chFrames(srcFrames, r.frames));
      // 원본 GIF의 품질은 알 수 없으므로, 몇으로 저장했는지만 알려 줌
      const ch = document.createElement("p");
      ch.className = "gc-changes";
      ch.textContent = `${T.changed}: ${changes.length ? [...changes, T.chQuality(r.q)].join(" · ") : T.keepAll(r.q)}`;
      result.appendChild(ch);
    }
    if (tg.emoji && r.w !== r.h) {
      const note = document.createElement("p");
      note.className = "gc-changes";
      note.textContent = T.emojiNote;
      result.appendChild(note);
    }

    if (r.buf && best) {
      const a = document.createElement("a");
      a.className = "px-dl";
      a.href = resultUrl;
      a.download = `${src.name}_${tg.tag}.gif`;
      a.textContent = T.download;
      const dl = document.createElement("div");
      dl.className = "px-downloads";
      dl.appendChild(a);
      result.appendChild(dl);
    }

    if (log?.length) {
      const det = document.createElement("details");
      det.className = "gc-details";
      const sum = document.createElement("summary");
      sum.textContent = T.log;
      det.appendChild(sum);
      det.appendChild(renderLog(log));
      result.appendChild(det);
    }
    setTimeout(() => result.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }

  // 페이지 전역 드래그 방지
  document.addEventListener("dragover", (e) => e.preventDefault());
  document.addEventListener("drop", (e) => e.preventDefault());
});
