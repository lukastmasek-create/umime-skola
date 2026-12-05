// Injected into every page before its own scripts run. Draws the camera layer only:
// vignette, cursor, click ripples, lower-third captions and title cards.
(() => {
  if (window.top !== window) return;
  const store = window.sessionStorage;
  const saved = () => {
    try { return JSON.parse(store.getItem("__film_cursor") || "null"); } catch { return null; }
  };
  const start = saved() || { x: 960, y: 760 };
  let host = null;
  let cursor = null;
  let capEl = null;
  let cardEl = null;
  let pos = { ...start };
  let pendingCap = null;
  let pendingCard = null;

  const css = `
    #__film{position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-family:var(--film-font,system-ui)}
    #__film .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 58%,rgba(3,8,20,.42) 100%)}
    #__film .cur{position:absolute;left:0;top:0;width:34px;height:34px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55));will-change:transform}
    #__film .rip{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border:3px solid #ffc933;border-radius:50%;opacity:.9}
    #__film .cap{position:absolute;left:50%;bottom:58px;max-width:1240px;transform:translate(-50%,24px);opacity:0;
      transition:opacity .45s ease,transform .45s cubic-bezier(.2,.8,.2,1);padding:16px 34px 18px;text-align:center;
      background:rgba(12,32,54,.9);border:2px solid #ffc933;color:#fff2d4;
      clip-path:polygon(0 8px,8px 8px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 8px) calc(100% - 8px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 8px),0 calc(100% - 8px));
      box-shadow:0 18px 40px rgba(0,0,0,.45)}
    #__film .cap.on{opacity:1;transform:translate(-50%,0)}
    #__film .cap b{display:block;font-size:36px;line-height:1.25;font-weight:700;letter-spacing:.01em}
    #__film .cap i{display:block;margin-top:6px;font-style:normal;font-size:22px;line-height:1.35;color:#b4c0d6}
    #__film .card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;
      background:rgba(7,16,32,.8);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);opacity:0;transition:opacity .6s ease;text-align:center;padding:0 120px}
    #__film .card.on{opacity:1}
    #__film .card h1{margin:0;font-size:132px;line-height:1.05;color:#fff2d4;font-weight:700;
      text-shadow:0 4px 0 #0c2036,0 0 28px rgba(255,201,51,.35);letter-spacing:.02em}
    #__film .card p{margin:0;font-size:38px;color:#ffc933;font-weight:600;letter-spacing:.02em}
    #__film .card small{font-size:26px;color:#b4c0d6}
  `;

  const build = () => {
    if (host && host.isConnected) return;
    host = document.createElement("div");
    host.id = "__film";
    const font = getComputedStyle(document.body || document.documentElement).fontFamily;
    host.style.setProperty("--film-font", font);
    host.innerHTML = `<style>${css}</style><div class="vig"></div>
      <svg class="cur" viewBox="0 0 34 34"><path d="M4 2 L4 27 L10.5 21 L15 31 L19.5 29 L15 19.5 L24 19.5 Z" fill="#fff" stroke="#0c2036" stroke-width="2.2" stroke-linejoin="round"/></svg>
      <div class="cap"></div><div class="card"></div>`;
    document.documentElement.appendChild(host);
    cursor = host.querySelector(".cur");
    capEl = host.querySelector(".cap");
    cardEl = host.querySelector(".card");
    place();
    if (pendingCap) window.__cap(...pendingCap);
    if (pendingCard) window.__card(...pendingCard);
  };

  const place = () => {
    if (cursor) cursor.style.transform = `translate(${pos.x - 4}px,${pos.y - 2}px)`;
  };

  window.addEventListener("mousemove", (e) => {
    pos = { x: e.clientX, y: e.clientY };
    store.setItem("__film_cursor", JSON.stringify(pos));
    place();
  }, true);

  window.addEventListener("mousedown", (e) => {
    if (!host) return;
    const r = document.createElement("div");
    r.className = "rip";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    host.appendChild(r);
    r.animate([{ transform: "scale(.4)", opacity: .95 }, { transform: "scale(3.6)", opacity: 0 }], { duration: 620, easing: "ease-out" })
      .onfinish = () => r.remove();
  }, true);

  window.__cap = (text, sub) => {
    pendingCap = [text, sub];
    if (!capEl) return;
    if (!text) { capEl.classList.remove("on"); pendingCap = null; return; }
    capEl.innerHTML = `<b></b>${sub ? "<i></i>" : ""}`;
    capEl.querySelector("b").textContent = text;
    if (sub) capEl.querySelector("i").textContent = sub;
    requestAnimationFrame(() => capEl.classList.add("on"));
  };

  window.__card = (title, sub, small) => {
    pendingCard = title ? [title, sub, small] : null;
    if (!cardEl) return;
    if (!title) { cardEl.classList.remove("on"); return; }
    cardEl.innerHTML = `<h1></h1>${sub ? "<p></p>" : ""}${small ? "<small></small>" : ""}`;
    cardEl.querySelector("h1").textContent = title;
    if (sub) cardEl.querySelector("p").textContent = sub;
    if (small) cardEl.querySelector("small").textContent = small;
    requestAnimationFrame(() => cardEl.classList.add("on"));
  };

  document.addEventListener("DOMContentLoaded", build);
  window.addEventListener("load", build);
  setInterval(build, 400);
})();
