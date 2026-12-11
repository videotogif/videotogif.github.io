// "해 보기" 버튼(data-try) — 예시 파일을 넣지 않고, 이 페이지의 올리기 상자로 이동해서 내 파일을 고르게 한다.
// 이동한 뒤 올리기 상자에 초점을 주고 잠깐 테두리를 반짝여서 어디에 올리면 되는지 보이게 한다.
// open: 예전에 예시 파일을 넘기던 자리(지금은 쓰지 않음). scrollTarget: 이 페이지의 올리기 상자
export function bindSampleButtons(open, scrollTarget) {
  if (!scrollTarget) return;
  document.querySelectorAll("[data-try]").forEach((btn) => {
    btn.addEventListener("click", () => {
      // 위에 붙어 있는 메뉴(.site-header)에 가리지 않게 그 높이만큼 덜 내려간다
      const head = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
      window.scrollTo({ top: scrollTarget.getBoundingClientRect().top + window.scrollY - head - 12, behavior: "smooth" });
      if (scrollTarget.tabIndex >= 0) scrollTarget.focus({ preventScroll: true });
      scrollTarget.classList.remove("try-flash");
      void scrollTarget.offsetWidth; // 같은 버튼을 다시 눌러도 반짝임이 다시 시작되게
      scrollTarget.classList.add("try-flash");
      setTimeout(() => scrollTarget.classList.remove("try-flash"), 1600);
    });
  });
}

// 무거운 예시 GIF: 처음엔 첫 장면(JPG)만 보여 주고, 누르면 그 자리에서 GIF를 불러와 재생한다
function bindGifPosters() {
  document.querySelectorAll("button.ex-poster[data-gif]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const poster = btn.querySelector("img");
      const gif = document.createElement("img");
      gif.src = btn.dataset.gif;
      gif.alt = poster?.alt || "";
      if (poster?.width) gif.width = poster.width;
      if (poster?.height) gif.height = poster.height;
      btn.replaceWith(gif);
    });
  });
}
bindGifPosters();
