// "이 예시로 해 보기" 버튼 — data-sample 에 적힌 이 사이트의 예시 파일을 받아서, 직접 올린 파일처럼 도구에 넘긴다.
// 예시 파일만 이 사이트에서 받아 오고, GIF·이미지를 만드는 과정은 직접 올릴 때와 똑같이 브라우저 안에서 일어난다.
// open(file, button): 각 도구의 "파일 열기" 함수. scrollTarget: 받는 동안 보여 줄 도구 위치
export function bindSampleButtons(open, scrollTarget) {
  document.querySelectorAll("[data-sample]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (btn.getAttribute("aria-busy") === "true") return;
      btn.setAttribute("aria-busy", "true");
      try {
        const res = await fetch(btn.dataset.sample);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const name = decodeURIComponent(btn.dataset.sample.split("/").pop() || "sample");
        if (scrollTarget) {
          // 위에 붙어 있는 메뉴(.site-header)에 가리지 않게 그 높이만큼 덜 내려간다
          const head = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
          window.scrollTo({ top: scrollTarget.getBoundingClientRect().top + window.scrollY - head - 12, behavior: "smooth" });
        }
        await open(new File([blob], name, { type: blob.type }), btn);
      } catch (e) {
        console.error("예시 파일을 불러오지 못했어요", e);
      } finally {
        btn.removeAttribute("aria-busy");
      }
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
