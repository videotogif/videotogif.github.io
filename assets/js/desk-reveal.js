// 소개 페이지 바탕화면
// - 넓고 높은 화면(.desk-pinned): 바탕화면 한 화면이 메뉴 막대 아래에 멈춰 있고, 스크롤한 만큼 창이 하나씩 열림.
//   창은 여기저기(위·가운데·아래 × 왼쪽·오른쪽) 열리고, 화면엔 늘 앞뒤 두 개만(서로 반대쪽이라 가리지 않음).
//   새 창이 열리면 가장 오래된 창은 아래 독으로 내려가고, 독의 아이콘을 누르면 그 창이 열려 있던 위치로 스크롤.
//   창은 저장된 자리(_data/about_desk.json)에서 열리고 스크롤해도 그 자리에서 움직이지 않음. 마지막 창('지금 바로 시작하세요')은 다른 창을 모두 독으로 보내고
//   가운데 아래에서 떠오른 뒤, 더 내리면 점점 커지며 가운데로 와서 화면을 채우면 홈으로 이동.
//   (홈에서 뒤로 오면 처음부터 보이고, 직접 끝까지 내려야만 이동)
// - data-finale="zoom"(소개 페이지)이 없으면(첫 화면 '자주 묻는 질문' 아래) 마지막 창을 본 뒤 화면 멈춤이 풀리고 그대로 아래로 내려감.
//   그때는 마지막 두 창이 남고, 스크롤 위치 복원도 브라우저 기본 그대로
// - 좁거나 낮은 화면, 또는 사람이 쓰지 않는 아주 긴 화면(1500px 넘게, 검색 엔진 렌더러 등): 창이 차례로 놓이고, 화면에 들어올 때 하나씩 열림(.js-desk)
// - 자바스크립트가 없거나 '동작 줄이기' 설정이면 모든 창이 처음부터 보임
(() => {
  const desk = document.getElementById("desk");
  if (!desk) return;
  const wins = [...desk.querySelectorAll(".desk-window")];
  if (wins.length < 2) return;
  const dockItems = [...desk.querySelectorAll(".dock-item")];
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 소개 페이지: 창의 빨간 단추(닫기)를 누르면 그 창이 사라짐(새로 고치면 다시 보임). 독의 그 창 아이콘도 함께 숨김.
  // 스크롤로 창이 열리고 닫히는 것과 상관없이 닫힌 창은 계속 닫혀 있음(.is-closed가 우선)
  desk.querySelectorAll(".win-close").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => e.stopPropagation()); // 편집 도구의 제목 막대 끌기와 겹치지 않게
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (desk.classList.contains("is-editing")) return;
      const w = btn.closest(".desk-window");
      if (!w) return;
      const i = wins.indexOf(w);
      const done = () => {
        w.classList.add("is-closed");
        w.classList.remove("is-closing");
      };
      if (reduce) done();
      else {
        w.classList.add("is-closing");
        setTimeout(done, 180);
      }
      dockItems.forEach((b) => {
        if (Number(b.dataset.win) === i) b.classList.add("is-closed");
      });
    });
  });

  if (reduce) return;

  const STEP = 0.55; // 창 하나가 열리는 데 필요한 스크롤 (화면 높이의 비율)
  const HOLD = 0.35; // 마지막 창이 떠오른 뒤 커지기 시작할 때까지 (STEP의 비율)
  const ZOOM = 1.1; // 마지막 창이 화면을 채울 때까지 필요한 스크롤 (화면 높이의 비율)
  const last = wins[wins.length - 1];
  const finale = desk.dataset.finale === "zoom"; // 마지막 창이 커지며 홈으로 (소개 페이지)
  const first = Math.max(1, Number(desk.dataset.start) || 1); // 처음부터 열려 있는 창 수 (첫 화면은 2: 왼쪽·오른쪽)
  const stage = desk.querySelector(".desk-stage");
  const home = last.querySelector(".mac-button")?.getAttribute("href") || "/";
  let armed = false; // 이 페이지에서 사용자가 직접 스크롤해서 끝 전에 있었던 적이 있어야 홈으로 이동
  let userInput = false;
  let leaving = false;
  const wide = window.matchMedia("(min-width: 900px) and (min-height: 600px) and (max-height: 1500px)");
  let pinned = false;
  let io = null;

  function headerHeight() {
    return document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
  }

  // 열린 창 수(count)에 따라 창마다 상태를 정함
  function applyPinned(count) {
    const final = finale && count >= wins.length; // 마지막 창만 남기고 모두 독으로
    const keep = final ? 1 : 2;
    wins.forEach((w, i) => {
      const opened = i < count;
      const minimized = opened && i < count - keep; // 화면엔 마지막 두 개만(마지막 단계는 하나만)
      w.classList.toggle("is-open", opened);
      w.classList.toggle("is-min", minimized);
    });
    dockItems.forEach((b) => {
      const i = Number(b.dataset.win);
      b.classList.toggle("in-dock", i < count - keep);
    });
    desk.classList.toggle("scrolled", count > 1);
    desk.classList.toggle("all-open", count >= wins.length);
  }

  // 바탕화면이 멈춘 뒤 얼마나 내려왔는지로 열린 창 수를 정함
  function update() {
    if (!pinned) return;
    const scrolled = headerHeight() - desk.getBoundingClientRect().top;
    const step = window.innerHeight * STEP;
    const count = first + Math.max(0, Math.floor(scrolled / step + 0.2));
    applyPinned(Math.min(wins.length, count));
    // 마지막 창이 떠오른 뒤부터 커지는 정도(0~1)
    const zoomStart = (wins.length - first + HOLD) * step;
    const p = Math.min(1, Math.max(0, (scrolled - zoomStart) / (window.innerHeight * ZOOM)));
    if (finale) applyZoom(count >= wins.length ? p : 0);
  }

  function applyZoom(p) {
    if (p < 0.97 && userInput) armed = true;
    if (p <= 0) {
      desk.classList.remove("zooming");
      last.style.removeProperty("transform");
      desk.style.removeProperty("--zoom");
      return;
    }
    desk.classList.add("zooming");
    desk.style.setProperty("--zoom", String(p));
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const w = last.offsetWidth;
    const h = last.offsetHeight;
    // 쉬는 자리: 독 바로 위 가운데(아래 끝 = sh - 100). 목표: 화면 가운데에서 화면을 덮을 만큼
    const restCenter = sh - 100 - h / 2;
    const fill = Math.max(sw / w, sh / h) * 1.06;
    const e = p * p; // 처음엔 천천히, 끝에 빠르게
    const dy = (sh / 2 - restCenter) * Math.min(1, p * 1.6);
    last.style.transform = `translateY(${dy}px) scale(${1 + (fill - 1) * e})`;
    if (p >= 1 && armed && !leaving && !desk.classList.contains("is-editing")) {
      leaving = true;
      window.location.assign(home);
    }
  }

  // 화면이 낮아 창 내용이 독 위에 다 안 들어가면(창 안에서 스크롤이 생기면) 그만큼 창을 위로 올림.
  // 창 안 스크롤이 생기면 마우스 휠이 창 글자만 움직이고 다음 창이 안 열리기 때문.
  // 페이지를 열 때·창 크기가 바뀔 때만 계산하므로 스크롤하는 동안 창은 움직이지 않음
  // 올려도 모자랄 만큼 낮은 화면이면 창을 조금 작게(아래 가운데 기준) 해서 창 전체가 화면 위~독 위 사이에 들어가게 함.
  function fitWindows() {
    wins.forEach((w) => {
      w.style.removeProperty("--lift");
      w.style.removeProperty("--fit");
    });
    if (!pinned) return;
    const room = stage.clientHeight - 104; // 창 아래 끝 한계(독 위)
    wins.forEach((w) => {
      if (finale && w === last) return;
      const body = w.querySelector(":scope > .win-body");
      if (!body) return;
      const cut = body.scrollHeight - body.clientHeight;
      if (cut <= 0) return;
      const top = w.offsetTop;
      if (cut <= top - 8) {
        w.style.setProperty("--lift", `${Math.ceil(cut)}px`);
        return;
      }
      const full = w.offsetHeight + cut; // 잘리지 않았을 때 창 높이
      w.style.setProperty("--lift", `${Math.ceil(top + full - room)}px`); // 아래 끝을 독 위에 맞추고
      w.style.setProperty("--fit", String(Math.max(0.6, (room - 8) / full).toFixed(3))); // 위 끝이 화면 안에 오도록 줄임
    });
  }

  // 창 i가 가장 최근에 열린 창이 되는 스크롤 위치
  function scrollToWindow(i) {
    const deskTop = desk.getBoundingClientRect().top + window.scrollY - headerHeight();
    const steps = Math.max(0, i + 1 - first);
    window.scrollTo({ top: deskTop + steps * window.innerHeight * STEP + 1, behavior: "smooth" });
  }

  function setMode() {
    pinned = wide.matches;
    desk.classList.toggle("desk-pinned", pinned);
    if (pinned) {
      if (io) {
        io.disconnect();
        io = null;
      }
      desk.classList.remove("js-desk");
      const head = headerHeight();
      desk.style.setProperty("--desk-top", `${head}px`);
      desk.style.setProperty("--desk-vw", `${document.documentElement.clientWidth}px`);
      // 소개: 마지막 창이 커지는 만큼 더 / 첫 화면: 마지막 창을 읽을 만큼만 더 멈춘 뒤 풀림
      const extra = finale ? ((wins.length - first + HOLD) * STEP + ZOOM + 0.15) * 100 : ((wins.length - first) * STEP + 0.75) * 100;
      desk.style.setProperty("--desk-height", `calc(100vh - ${head}px + ${extra}vh)`);
      fitWindows();
      update();
      return;
    }
    // 차례로 놓인 창: 화면에 들어오면 열림 (창 크기가 바뀌어 다시 불려도 감시는 하나만)
    desk.style.removeProperty("--desk-height");
    fitWindows();
    wins.forEach((w) => w.classList.remove("is-min"));
    last.style.removeProperty("transform");
    desk.classList.remove("scrolled", "all-open", "zooming");
    if (!("IntersectionObserver" in window)) return;
    if (io) io.disconnect();
    desk.classList.add("js-desk");
    wins[0].classList.add("is-open");
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-open");
          io.unobserve(e.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    wins.slice(1).forEach((w) => {
      if (!w.classList.contains("is-open")) io.observe(w);
    });
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    setMode();
    update();
  });
  dockItems.forEach((b) => b.addEventListener("click", () => scrollToWindow(Number(b.dataset.win))));

  // 사용자가 직접 움직였을 때만 홈 이동을 허용 (스크롤 위치 복원으로 끝에 와 있는 경우는 제외)
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach((t) =>
    window.addEventListener(t, () => (userInput = true), { passive: true })
  );
  // 홈에서 뒤로 왔을 때: 처음부터 다시 (소개 페이지만)
  if (finale && "scrollRestoration" in history && wide.matches) history.scrollRestoration = "manual";
  window.addEventListener("pageshow", (e) => {
    if (!finale || !e.persisted) return;
    leaving = false;
    armed = false;
    userInput = false;
    window.scrollTo(0, 0);
    update();
  });

  setMode();
  // 글꼴이 늦게 들어와 글자 높이가 바뀌면 다시 맞춤
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWindows);
  window.addEventListener("load", fitWindows);

  // 주소에 #칸이름이 있으면 그 창이 열리는 위치로
  if (location.hash && pinned) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const idx = el ? wins.indexOf(el.closest(".desk-window")) : -1;
    if (idx > 0) scrollToWindow(idx);
  }
})();
