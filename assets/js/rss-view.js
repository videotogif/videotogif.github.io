// 블로그 목록(사파리 RSS 보기) 조절: _includes/post-list.html
// - 글 찾기: 제목·요약·분류·태그에 들어 있는 글만
// - 글 길이: 0 제목만 · 1 한 줄 · 2 세 줄 · 3 요약 전부 (이 브라우저에 기억)
// - 정렬: 날짜(최신 먼저) · 제목(가나다) · 분류
// - 기간: 전체 · 최근 7일 · 이번 달 · 지난달 / 분류: 분류별로
// - 새 글: 최근 14일 안에 쓴 글 중 아직 안 연 글에 파란 점 (연 글 목록은 _layouts/post.html이 기억)
// - ?tag=태그 로 들어오면 그 태그 글만
(() => {
  const view = document.getElementById("rssView");
  if (!view) return;
  const EN = view.dataset.lang === "en";
  const list = document.getElementById("rssList");
  const items = [...list.querySelectorAll(".rss-item")];
  const total = items.length;
  const countEl = document.getElementById("rssCount");
  const newEl = document.getElementById("rssNew");
  const emptyEl = document.getElementById("rssEmpty");
  const search = document.getElementById("rssSearch");
  const length = document.getElementById("rssLength");
  const more = document.getElementById("rssMore");
  const DAY = 86400000;
  const now = new Date();

  const store = {
    get(k) {
      try {
        return window.localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        window.localStorage.setItem(k, v);
      } catch (e) {
        /* 저장 못 해도 화면은 그대로 동작 */
      }
    },
  };

  let read = [];
  try {
    read = JSON.parse(store.get("vtg-read") || "[]");
  } catch (e) {
    read = [];
  }

  // 글마다 미리 계산
  const data = items.map((li, i) => {
    const [y, m, d] = li.dataset.date.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const title = li.querySelector(".rss-item-title a").textContent.trim();
    const text = [title, li.querySelector(".rss-item-text")?.textContent || "", li.dataset.cat, li.dataset.tags.replace(/\|/g, " ")]
      .join(" ")
      .toLowerCase();
    const isNew = now - date < 14 * DAY && !read.includes(li.dataset.url);
    li.querySelector(".rss-dot").hidden = !isNew;
    li.classList.toggle("is-new", isNew);
    return { li, i, date, title, cat: li.dataset.cat, tags: li.dataset.tags.split("|"), text, isNew };
  });
  const newCount = data.filter((d) => d.isNew).length;

  const state = { q: "", sort: "date", when: "all", cat: "" };
  const tag = new URLSearchParams(window.location.search).get("tag");

  function inPeriod(date) {
    if (state.when === "week") return now - date < 7 * DAY;
    if (state.when === "month") return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    if (state.when === "lastmonth") {
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return date.getFullYear() === lm.getFullYear() && date.getMonth() === lm.getMonth();
    }
    return true;
  }

  function render() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    data.forEach((d) => {
      const ok =
        (!tag || d.tags.includes(tag)) &&
        (!state.cat || d.cat === state.cat) &&
        inPeriod(d.date) &&
        words.every((w) => d.text.includes(w));
      d.li.hidden = !ok;
      if (ok) shown++;
    });

    const sorted = [...data].sort((a, b) => {
      if (state.sort === "title") return a.title.localeCompare(b.title, EN ? "en" : "ko");
      if (state.sort === "cat") return a.cat.localeCompare(b.cat, EN ? "en" : "ko") || a.i - b.i;
      return a.i - b.i; // 원래 순서 = 최신 먼저
    });
    sorted.forEach((d) => list.appendChild(d.li));

    const filtered = shown !== total;
    if (EN) countEl.textContent = filtered ? `${shown} of ${total}` : `${total} Total`;
    else countEl.textContent = filtered ? `${total}개 중 ${shown}개` : `전체 ${total}개`;
    emptyEl.hidden = shown > 0;
  }

  // 새 글 수
  if (newCount) {
    newEl.hidden = false;
    newEl.textContent = EN ? `${newCount} New` : `새 글 ${newCount}개`;
  }

  // 태그로 들어온 경우 안내
  if (tag) {
    const note = document.getElementById("rssTagNote");
    const n = data.filter((d) => d.tags.includes(tag)).length;
    document.getElementById("rssTagLabel").textContent = EN ? `Posts tagged #${tag} (${n})` : `#${tag} 태그 글 (${n})`;
    note.hidden = false;
  }

  // 글 찾기
  search.addEventListener("input", () => {
    state.q = search.value.trim();
    render();
  });

  // 글 길이
  const LEN_TEXT = EN ? ["Titles only", "One line", "Three lines", "Full summary"] : ["제목만", "한 줄", "세 줄", "요약 전부"];
  function setLength(v) {
    view.dataset.len = String(v);
    length.setAttribute("aria-valuetext", LEN_TEXT[v]);
  }
  const savedLen = Number(store.get("vtg-rss-len"));
  if (store.get("vtg-rss-len") !== null && savedLen >= 0 && savedLen <= 3) length.value = String(savedLen);
  setLength(Number(length.value));
  length.addEventListener("input", () => {
    setLength(Number(length.value));
    store.set("vtg-rss-len", length.value);
  });

  // 정렬·기간·분류: 누른 것만 굵게(선택됨)
  view.querySelectorAll(".rss-choices[data-key]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-value]");
      if (!b) return;
      group.querySelectorAll("button[data-value]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      state[group.dataset.key] = b.dataset.value;
      render();
    });
  });

  // 링크 복사
  const copy = document.getElementById("rssCopy");
  if (copy) {
    const label = copy.textContent;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        copy.textContent = copy.dataset.done;
        setTimeout(() => (copy.textContent = label), 1800);
      } catch (e) {
        /* 클립보드를 못 쓰는 브라우저는 그대로 */
      }
    });
  }

  // 좁은 화면: '보기 설정' 펼치기
  more.addEventListener("click", () => {
    const open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", String(open));
    view.classList.toggle("options-open", open);
  });

  view.classList.add("rss-js");
  render();
})();
