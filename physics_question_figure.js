/* ThiNhanh — minh họa cho câu hỏi nhiệt độ lốp trước/sau bên phải. */
(function () {
  "use strict";

  const STYLE_ID = "tn-tire-temp-figure-style";
  const FIGURE_CLASS = "tn-tire-temp-figure";

  const figure = `
    <figure class="${FIGURE_CLASS}" role="group" aria-label="Sơ đồ nhiệt độ hai lốp bên phải">
      <svg viewBox="0 0 820 350" role="img" aria-labelledby="tnTireTitle tnTireDesc" xmlns="http://www.w3.org/2000/svg">
        <title id="tnTireTitle">Nhiệt độ hai lốp bên phải</title>
        <desc id="tnTireDesc">Nhìn từ trên xuống: lốp trước bên phải có nhiệt độ 275 kelvin, lốp sau bên phải có nhiệt độ 273 kelvin.</desc>
        <defs>
          <linearGradient id="tnTireBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#dceaf5"/><stop offset="1" stop-color="#b8cede"/>
          </linearGradient>
          <linearGradient id="tnTireHighlight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#13b9ae"/><stop offset="1" stop-color="#087f94"/>
          </linearGradient>
          <linearGradient id="tnTireCard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#edf8fb"/>
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="804" height="334" rx="22" fill="#f3f8fc" stroke="#d9e6ef" stroke-width="2"/>
        <text x="34" y="43" fill="#1e3b56" font-size="18" font-weight="800" letter-spacing=".7">SƠ ĐỒ NHIỆT ĐỘ HAI LỐP BÊN PHẢI</text>

        <!-- Xe nhìn từ trên xuống; đầu xe hướng lên trên -->
        <path d="M169 68 Q169 53 188 53 H278 Q297 53 297 72 L309 105 V260 Q309 291 281 304 H185 Q157 291 157 260 V105 Z"
              fill="url(#tnTireBody)" stroke="#8ea9bd" stroke-width="3"/>
        <path d="M180 112 Q183 85 205 82 H261 Q283 85 286 112 L280 147 H186 Z"
              fill="#8bb6cc" stroke="#6d9ab2" stroke-width="2"/>
        <path d="M186 164 H280 V244 Q280 262 261 267 H205 Q186 262 186 244 Z"
              fill="#eaf2f7" stroke="#9fb6c7" stroke-width="2"/>
        <path d="M190 276 H276" stroke="#809caf" stroke-width="4" stroke-linecap="round"/>
        <text x="233" y="31" text-anchor="middle" fill="#45647c" font-size="13" font-weight="800">PHÍA TRƯỚC ↑</text>
        <text x="233" y="326" text-anchor="middle" fill="#7890a4" font-size="12" font-weight="700">PHÍA SAU</text>

        <!-- Bốn lốp: hai lốp bên phải được làm nổi bật -->
        <rect x="127" y="100" width="48" height="67" rx="12" fill="#61788b" stroke="#344e63" stroke-width="2"/>
        <path d="M137 110h28 M137 121h28 M137 132h28 M137 143h28 M137 154h28" stroke="#aebdca" stroke-width="3" stroke-linecap="round"/>
        <rect x="291" y="100" width="48" height="67" rx="12" fill="url(#tnTireHighlight)" stroke="#087b82" stroke-width="2.5"/>
        <path d="M301 110h28 M301 121h28 M301 132h28 M301 143h28 M301 154h28" stroke="#c8fff3" stroke-width="3" stroke-linecap="round"/>

        <rect x="127" y="218" width="48" height="67" rx="12" fill="#61788b" stroke="#344e63" stroke-width="2"/>
        <path d="M137 228h28 M137 239h28 M137 250h28 M137 261h28 M137 272h28" stroke="#aebdca" stroke-width="3" stroke-linecap="round"/>
        <rect x="291" y="218" width="48" height="67" rx="12" fill="url(#tnTireHighlight)" stroke="#087b82" stroke-width="2.5"/>
        <path d="M301 228h28 M301 239h28 M301 250h28 M301 261h28 M301 272h28" stroke="#c8fff3" stroke-width="3" stroke-linecap="round"/>

        <text x="109" y="191" fill="#71869a" font-size="11" font-weight="700">BÊN TRÁI</text>
        <text x="315" y="191" fill="#087f83" font-size="11" font-weight="900" text-anchor="middle">BÊN PHẢI</text>

        <!-- Đường nối từ hai lốp phải đến số đo -->
        <path d="M340 133 H382" fill="none" stroke="#0a9c9b" stroke-width="3" stroke-linecap="round"/>
        <circle cx="340" cy="133" r="5" fill="#0a9c9b"/>
        <path d="M340 251 H382" fill="none" stroke="#0a9c9b" stroke-width="3" stroke-linecap="round"/>
        <circle cx="340" cy="251" r="5" fill="#0a9c9b"/>

        <rect x="390" y="81" width="388" height="103" rx="16" fill="url(#tnTireCard)" stroke="#b8d9e2" stroke-width="2"/>
        <text x="414" y="112" fill="#4b687e" font-size="14" font-weight="800">LỐP TRƯỚC BÊN PHẢI</text>
        <text x="414" y="157" fill="#087f83" font-size="35" font-weight="900">275 K</text>

        <rect x="390" y="199" width="388" height="103" rx="16" fill="url(#tnTireCard)" stroke="#b8d9e2" stroke-width="2"/>
        <text x="414" y="230" fill="#4b687e" font-size="14" font-weight="800">LỐP SAU BÊN PHẢI</text>
        <text x="414" y="275" fill="#087f83" font-size="35" font-weight="900">273 K</text>
      </svg>
      <figcaption>Quan sát hai số đo trên hình để xác định độ chênh lệch nhiệt độ.</figcaption>
    </figure>`;

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .${FIGURE_CLASS}{display:block;width:100%;max-width:760px;margin:14px auto 20px;padding:0}
      .${FIGURE_CLASS} svg{display:block;width:100%;height:auto;border-radius:16px}
      .${FIGURE_CLASS} figcaption{margin:7px 4px 0;text-align:center;color:var(--muted,#718096);font-size:12px;line-height:1.5}
      @media(max-width:600px){.${FIGURE_CLASS}{margin:10px auto 15px}.${FIGURE_CLASS} figcaption{font-size:11px}}
    `;
    document.head.appendChild(style);
  }

  function install() {
    const question = document.getElementById("questionText");
    if (!question) return false;

    addStyles();

    function update() {
      const content = (question.textContent || "").replace(/\\s+/g, " ").trim();
      const isTarget = /trước\\s+bên\\s+phải/i.test(content) && /sau\\s+bên\\s+phải/i.test(content);
      const current = document.querySelector("." + FIGURE_CLASS);

      if (!isTarget) {
        if (current) current.remove();
        return;
      }
      if (!current) question.insertAdjacentHTML("afterend", figure);
    }

    const observer = new MutationObserver(update);
    observer.observe(question, { childList: true, subtree: true, characterData: true });
    update();
    return true;
  }

  function start() {
    let tries = 0;
    const timer = setInterval(function () {
      if (install() || ++tries > 30) clearInterval(timer);
    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();