// 소개 페이지 로컬 편집 도구 (127.0.0.1·localhost 미리보기에서만 불러옴, _includes/about-desk.html)
// - 편집 모드를 켜면: 점선 테두리 글자를 눌러 바로 고치기, 창 제목 막대를 끌어 옮기기, 오른쪽 아래 모서리를 끌어 폭 바꾸기
//   (창 옮기기는 화면이 멈춰 있는 넓은 화면에서만. 화면엔 앞뒤 두 창만 같이 보이니 스크롤하며 차례로 맞추면 됨)
// - 저장: 미리보기 서버의 /api/about-save 로 보내면 _data/about_desk.json 을 고치고 사이트를 다시 만듦
// - 엔터는 같은 칸 안에서 줄바꿈, 붙여 넣기는 글자만
(() => {
  const desk = document.getElementById("desk");
  if (!desk) return;
  const lang = desk.dataset.lang || "ko";
  const EN = lang === "en";
  const L = EN
    ? {
        title: "Edit",
        toggle: "Edit mode",
        help: "Click dashed text to edit it. Drag a title bar to move a window, drag its bottom-right corner to resize. Scroll to reach the next pair of windows.",
        save: "Save",
        revert: "Discard",
        saving: "Saving and rebuilding…",
        saved: "Saved. The preview is updated.",
        failed: "Couldn't save: ",
        dirty: "Unsaved changes",
      }
    : {
        title: "편집",
        toggle: "편집 모드",
        help: "점선 테두리 글자를 누르면 바로 고칠 수 있습니다. 창 제목 막대를 끌면 옮겨지고, 오른쪽 아래 모서리를 끌면 폭이 바뀝니다. 스크롤하면 다음 두 창이 나옵니다.",
        save: "저장",
        revert: "되돌리기",
        saving: "저장하고 사이트를 다시 만드는 중…",
        saved: "저장했습니다. 미리보기에도 반영됐습니다.",
        failed: "저장하지 못했습니다: ",
        dirty: "저장하지 않은 변경이 있습니다",
      };

  // ---------- 편집 창(팔레트) ----------
  const pal = document.createElement("div");
  pal.className = "edit-palette";
  pal.innerHTML = `
    <div class="win-titlebar"><span>${L.title}</span></div>
    <div class="edit-palette-body">
      <label><input type="checkbox" class="edit-toggle"> ${L.toggle}</label>
      <p>${L.help}</p>
      <p class="edit-status" aria-live="polite"></p>
      <div class="edit-buttons">
        <button type="button" class="edit-revert">${L.revert}</button>
        <button type="button" class="edit-save" disabled>${L.save}</button>
      </div>
    </div>`;
  document.body.appendChild(pal);
  const toggle = pal.querySelector(".edit-toggle");
  const saveBtn = pal.querySelector(".edit-save");
  const status = pal.querySelector(".edit-status");
  let dirty = false;

  function setDirty(v) {
    dirty = v;
    saveBtn.disabled = !v;
    if (v) status.textContent = L.dirty;
  }

  const editables = () => [...desk.querySelectorAll("[data-edit]")];
  const movables = () => [...desk.querySelectorAll(".desk-window[data-pos]")];

  function setEditing(on) {
    desk.classList.toggle("is-editing", on);
    editables().forEach((el) => {
      if (on) el.setAttribute("contenteditable", "true");
      else el.removeAttribute("contenteditable");
    });
    movables().forEach((w) => {
      let h = w.querySelector(":scope > .edit-resize");
      if (on && !h) {
        h = document.createElement("span");
        h.className = "edit-resize";
        h.setAttribute("aria-hidden", "true");
        w.appendChild(h);
      } else if (!on && h) h.remove();
    });
  }
  toggle.addEventListener("change", () => setEditing(toggle.checked));

  // ---------- 글자 고치기 ----------
  desk.addEventListener("input", (e) => {
    if (e.target.closest("[data-edit]")) setDirty(true);
  });
  desk.addEventListener("keydown", (e) => {
    if (!desk.classList.contains("is-editing")) return;
    // 엔터(또는 Shift+엔터)는 같은 칸 안에서 줄바꿈(<br>). 기본 동작은 칸을 새로 만들어 저장이 꼬이므로 대신 처리
    if (e.key === "Enter" && !e.isComposing && e.target.closest("[data-edit]")) {
      e.preventDefault();
      document.execCommand("insertLineBreak");
    }
  });
  desk.addEventListener("paste", (e) => {
    if (!e.target.closest("[data-edit]")) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, text);
  });
  // 편집 중에는 링크·단추를 눌러도 이동하지 않음
  desk.addEventListener(
    "click",
    (e) => {
      if (desk.classList.contains("is-editing") && e.target.closest("a, button.dock-item") && e.target.closest("[data-edit], .desk-window")) {
        e.preventDefault();
      }
    },
    true
  );

  // ---------- 창 옮기기·폭 바꾸기 (화면 멈춤 모드에서만) ----------
  const stage = desk.querySelector(".desk-stage");
  let drag = null;

  desk.addEventListener("pointerdown", (e) => {
    if (!desk.classList.contains("is-editing") || !desk.classList.contains("desk-pinned")) return;
    const win = e.target.closest(".desk-window[data-pos]");
    if (!win) return;
    const resize = e.target.closest(".edit-resize");
    const bar = e.target.closest(".win-titlebar");
    if (!resize && !bar) return;
    e.preventDefault(); // 제목 글자 위에서 눌러도 바로 글자 고치기로 가지 않고, 끌면 창이 움직임
    drag = {
      win,
      resize: !!resize,
      moved: false,
      target: e.target.closest("[data-edit]"),
      x0: e.clientX,
      y0: e.clientY,
      left: win.offsetLeft,
      top: win.offsetTop,
      width: win.offsetWidth,
    };
    win.setPointerCapture(e.pointerId);
  });

  desk.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    if (drag.resize) {
      const w = Math.max(320, Math.min(sw * 0.48, drag.width + dx));
      drag.win.style.setProperty("--w", `${Math.round(w)}px`);
    } else {
      const left = Math.max(0, Math.min(sw - drag.win.offsetWidth, drag.left + dx));
      const top = Math.max(0, Math.min(sh - 120, drag.top + dy));
      drag.win.style.setProperty("--x", `${((left / sw) * 100).toFixed(1)}%`);
      drag.win.style.setProperty("--y", `${((top / sh) * 100).toFixed(1)}%`);
    }
    setDirty(true);
  });

  // 끌지 않고 제목 글자를 누르기만 했으면 그 자리에서 글자 고치기
  const endDrag = (e) => {
    if (drag && !drag.moved && drag.target && e.type === "pointerup") {
      const el = drag.target;
      el.focus();
      const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
      if (r && el.contains(r.startContainer)) {
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
    drag = null;
  };
  desk.addEventListener("pointerup", endDrag);
  desk.addEventListener("pointercancel", endDrag);

  // ---------- 저장 ----------
  function collect() {
    const text = {};
    editables().forEach((el) => {
      text[el.dataset.edit] = el.innerHTML
        .replace(/\s*contenteditable="true"/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
    });
    const positions = {};
    movables().forEach((w) => {
      const num = (v) => parseFloat(getComputedStyle(w).getPropertyValue(v)) || 0;
      positions[w.dataset.pos] = { x: num("--x"), y: num("--y"), w: Math.round(num("--w")) };
    });
    return { lang, text, positions };
  }

  saveBtn.addEventListener("click", async () => {
    saveBtn.disabled = true;
    status.textContent = L.saving;
    try {
      const res = await fetch("/api/about-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(collect()),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || `HTTP ${res.status}`);
      dirty = false;
      status.textContent = L.saved;
    } catch (err) {
      status.textContent = L.failed + err.message;
      saveBtn.disabled = false;
    }
  });

  pal.querySelector(".edit-revert").addEventListener("click", () => window.location.reload());
})();
