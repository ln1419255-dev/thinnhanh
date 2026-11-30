/* ThiNhanh — illustration for the ideal-gas oxygen-in-lungs question. */
(function () {
  "use strict";
  const STYLE_ID = "tn-lung-oxygen-figure-style";
  const FIGURE_CLASS = "tn-lung-oxygen-figure";

  const figure = [
    '<figure class="' + FIGURE_CLASS + '" role="group" aria-label="Sơ đồ mô hình không khí trong phổi">',
    '<svg viewBox="0 0 820 350" role="img" aria-labelledby="tnLungTitle tnLungDesc" xmlns="http://www.w3.org/2000/svg">',
    '<title id="tnLungTitle">Mô hình không khí trong phổi</title>',
    '<desc id="tnLungDesc">Hình minh họa hai lá phổi và các phân tử oxygen. Dữ kiện: thể tích 5,7 lít, áp suất 101 kilopascal, nhiệt độ 37 độ C, oxygen chiếm 21 phần trăm số phân tử không khí.</desc>',
    '<defs>',
    '<linearGradient id="tnLungBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3fbff"/><stop offset="1" stop-color="#e9f5fb"/></linearGradient>',
    '<linearGradient id="tnLungFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3ad"/><stop offset="1" stop-color="#ec7d89"/></linearGradient>',
    '</defs>',
    '<rect x="8" y="8" width="804" height="334" rx="22" fill="url(#tnLungBg)" stroke="#d5e7f0" stroke-width="2"/>',
    '<text x="34" y="43" fill="#1e3b56" font-size="18" font-weight="800">MÔ HÌNH KHÔNG KHÍ TRONG PHỔI</text>',
    '<path d="M221 77 V133 M221 133 C204 145 185 159 171 181 M221 133 C238 145 257 159 271 181" fill="none" stroke="#3f7894" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>',
    '<path d="M221 117 V78" stroke="#3f7894" stroke-width="22" stroke-linecap="round"/>',
    '<path d="M211 139 C177 135 146 160 130 199 C111 243 127 289 164 300 C193 309 211 278 213 246 Z" fill="url(#tnLungFill)" stroke="#d66e7c" stroke-width="3"/>',
    '<path d="M231 139 C265 135 296 160 312 199 C331 243 315 289 278 300 C249 309 231 278 229 246 Z" fill="url(#tnLungFill)" stroke="#d66e7c" stroke-width="3"/>',
    '<path d="M219 144 C193 161 176 184 163 212 M219 144 C245 161 262 184 275 212 M163 212 L151 243 M163 212 L188 234 M275 212 L287 243 M275 212 L250 234" fill="none" stroke="#fff0ed" stroke-width="7" stroke-linecap="round"/>',
    '<g font-family="Arial,sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#087f8b">',
    '<g fill="#fff" stroke="#078d9b" stroke-width="2"><circle cx="155" cy="192" r="18"/><circle cx="190" cy="255" r="18"/><circle cx="278" cy="184" r="18"/><circle cx="250" cy="263" r="18"/></g>',
    '<text x="155" y="197">O₂</text><text x="190" y="260">O₂</text><text x="278" y="189">O₂</text><text x="250" y="268">O₂</text></g>',
    '<text x="221" y="326" fill="#6b8498" text-anchor="middle" font-size="12" font-weight="700">Hình minh họa, không theo tỉ lệ</text>',
    '<rect x="365" y="68" width="416" height="234" rx="18" fill="#fff" stroke="#cfe2ec" stroke-width="2"/>',
    '<text x="392" y="103" fill="#3e5d75" font-size="14" font-weight="800">DỮ KIỆN ĐỀ BÀI</text>',
    '<rect x="390" y="121" width="167" height="61" rx="12" fill="#edf8fb"/><text x="408" y="146" fill="#6b8296" font-size="12" font-weight="700">Thể tích không khí</text><text x="408" y="169" fill="#087f8b" font-size="21" font-weight="900">5,7 lít</text>',
    '<rect x="574" y="121" width="180" height="61" rx="12" fill="#edf8fb"/><text x="592" y="146" fill="#6b8296" font-size="12" font-weight="700">Áp suất</text><text x="592" y="169" fill="#087f8b" font-size="21" font-weight="900">101 kPa</text>',
    '<rect x="390" y="194" width="167" height="61" rx="12" fill="#edf8fb"/><text x="408" y="219" fill="#6b8296" font-size="12" font-weight="700">Nhiệt độ</text><text x="408" y="242" fill="#087f8b" font-size="21" font-weight="900">37°C</text>',
    '<rect x="574" y="194" width="180" height="61" rx="12" fill="#e9f8f3"/><text x="592" y="219" fill="#5e7f78" font-size="12" font-weight="700">Tỉ lệ phân tử O₂</text><text x="592" y="242" fill="#12856f" font-size="21" font-weight="900">21%</text>',
    '<text x="392" y="281" fill="#607d92" font-size="12" font-weight="700">Nₐ = 6,02 × 10²³ mol⁻¹</text>',
    '</svg><figcaption>Dùng các dữ kiện trong hình và phương trình trạng thái khí lí tưởng để tính số phân tử O₂.</figcaption></figure>'
  ].join("");

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "." + FIGURE_CLASS + "{display:block;width:100%;max-width:760px;margin:14px auto 20px;padding:0}" +
      "." + FIGURE_CLASS + " svg{display:block;width:100%;height:auto;border-radius:16px}" +
      "." + FIGURE_CLASS + " figcaption{margin:7px 4px 0;text-align:center;color:var(--muted,#718096);font-size:12px;line-height:1.5}" +
      "@media(max-width:600px){." + FIGURE_CLASS + "{margin:10px auto 15px}." + FIGURE_CLASS + " figcaption{font-size:11px}}";
    document.head.appendChild(style);
  }

  function start() {
    let attempts = 0;
    const timer = setInterval(function () {
      const question = document.getElementById("questionText");
      if (question) {
        clearInterval(timer);
        addStyles();
        function update() {
          const content = (question.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          const target = content.includes("số phân tử oxygen có trong phổi");
          const current = document.querySelector("." + FIGURE_CLASS);
          if (!target) {
            if (current) current.remove();
          } else if (!current) {
            question.insertAdjacentHTML("afterend", figure);
          }
        }
        const observer = new MutationObserver(update);
        observer.observe(question, { childList: true, subtree: true, characterData: true });
        update();
      } else if (++attempts > 40) {
        clearInterval(timer);
      }
    }, 200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();