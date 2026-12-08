// Gift popup: visitor picks Scratch Card or Spin the Wheel, wins an offer valid for 10 hours.
(function () {
  const S = window.SHOP;
  const PRIZES = [
    { label: "FREE delivery", short: "Free\ndelivery", code: "FREEDEL" },
    { label: "10% OFF your order", short: "10%\nOFF", code: "FB10" },
    { label: "FREE fresh juice", short: "Free\njuice", code: "JUICE" },
    { label: "₹50 OFF on ₹500+", short: "₹50\nOFF", code: "FB50" },
    { label: "FREE dozen bananas on ₹400+", short: "Free\nbananas", code: "BANANA" },
    { label: "15% OFF fruit baskets", short: "15% off\nbaskets", code: "BASKET15" },
  ];
  const COLORS = ["#2f6b3a", "#e8a33d", "#c4472f", "#4f8a3c", "#d9772b", "#7a9a2e"];
  const KEY = "fb_gift_v1", HOURS = 10;
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
  };
  const digits = (s) => String(s).replace(/\D/g, "");
  const wa = (t) => `https://wa.me/91${digits(S.whatsapp).slice(-10)}?text=${encodeURIComponent(t)}`;

  // ---------- markup ----------
  const wrap = document.createElement("div");
  wrap.innerHTML = `
  <button class="gift-tab" id="giftTab" aria-label="Open your gift">🎁 Your gift</button>
  <div class="gift-overlay" id="giftOverlay" hidden>
    <div class="gift-modal" role="dialog" aria-modal="true" aria-labelledby="giftTitle">
      <button class="gift-close" id="giftClose" aria-label="Close">×</button>
      <div id="giftBody"></div>
    </div>
  </div>`;
  document.body.appendChild(wrap);
  const overlay = document.getElementById("giftOverlay"), body = document.getElementById("giftBody");
  const open = () => { overlay.hidden = false; render(); };
  const close = () => { overlay.hidden = true; clearInterval(timer); };
  document.getElementById("giftTab").onclick = open;
  document.getElementById("giftClose").onclick = close;
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) close(); });

  let timer;
  function render() {
    const saved = store.get();
    if (saved && saved.expires > Date.now()) return showWin(PRIZES[saved.i], saved.expires);
    body.innerHTML = `
      <p class="gift-eyebrow">A gift from ${S.name}</p>
      <h3 id="giftTitle">Try your luck 🍊</h3>
      <p class="gift-sub">Pick a game and win an offer. Order within <b>${HOURS} hours</b> to use it.</p>
      <div class="gift-choices">
        <button class="gift-choice" data-g="scratch"><span>🪙</span>Scratch card<small>Scratch to reveal</small></button>
        <button class="gift-choice" data-g="spin"><span>🎡</span>Spin the wheel<small>One free spin</small></button>
      </div>`;
    body.querySelectorAll(".gift-choice").forEach((b) => b.onclick = () => (b.dataset.g === "spin" ? spin() : scratch()));
  }

  function win(i) {
    const expires = Date.now() + HOURS * 3600 * 1000;
    store.set({ i, expires });
    setTimeout(() => showWin(PRIZES[i], expires), 700);
  }

  function showWin(p, expires) {
    body.innerHTML = `
      <p class="gift-eyebrow">You won 🎉</p>
      <h3 id="giftTitle" class="gift-prize">${p.label}</h3>
      <p class="gift-code">Code: <b>${p.code}</b></p>
      <p class="gift-sub">Offer ends in</p>
      <p class="gift-timer" id="giftTimer">--:--:--</p>
      <a class="btn btn-solid gift-cta" target="_blank" rel="noopener"
         href="${wa(`Hi ${S.name}! I won "${p.label}" (code ${p.code}) on your website. I'd like to place an order.`)}">Order on WhatsApp</a>
      <p class="gift-fine">One offer per customer. Valid on orders placed on WhatsApp before the timer ends.</p>`;
    const el = document.getElementById("giftTimer");
    const tick = () => {
      const ms = Math.max(0, expires - Date.now());
      const h = Math.floor(ms / 3.6e6), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      el.textContent = [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
      if (!ms) clearInterval(timer);
    };
    clearInterval(timer); tick(); timer = setInterval(tick, 1000);
  }

  // ---------- spin the wheel ----------
  function spin() {
    const n = PRIZES.length, seg = 360 / n;
    const stops = PRIZES.map((_, i) => `${COLORS[i]} ${i * seg}deg ${(i + 1) * seg}deg`).join(",");
    const labels = PRIZES.map((p, i) =>
      `<span class="wheel-label" style="transform:rotate(${i * seg + seg / 2}deg) translateY(-88px)">${p.short.replace("\n", "<br>")}</span>`).join("");
    body.innerHTML = `
      <p class="gift-eyebrow">Spin the wheel</p>
      <h3 id="giftTitle">Where will it stop?</h3>
      <div class="wheel-box">
        <div class="wheel-pointer"></div>
        <div class="wheel" id="wheel" style="background:conic-gradient(${stops})">${labels}</div>
      </div>
      <button class="btn btn-solid" id="spinBtn">Spin!</button>`;
    document.getElementById("spinBtn").onclick = function () {
      this.disabled = true; this.textContent = "Spinning…";
      const i = Math.floor(Math.random() * n);
      const target = 360 * 6 + (360 - (i * seg + seg / 2));
      const wheel = document.getElementById("wheel");
      wheel.style.transform = `rotate(${target}deg)`;
      wheel.addEventListener("transitionend", () => win(i), { once: true });
    };
  }

  // ---------- scratch card ----------
  function scratch() {
    const i = Math.floor(Math.random() * PRIZES.length), p = PRIZES[i];
    body.innerHTML = `
      <p class="gift-eyebrow">Scratch card</p>
      <h3 id="giftTitle">Scratch the card with your finger or mouse</h3>
      <div class="scratch-box">
        <div class="scratch-prize">🎁<br>${p.label}</div>
        <canvas id="scratchCanvas" width="280" height="160"></canvas>
      </div>
      <p class="gift-sub" id="scratchHint">Scratch about half the card to reveal it</p>`;
    const cv = document.getElementById("scratchCanvas"), ctx = cv.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 280, 160);
    g.addColorStop(0, "#b9b9b9"); g.addColorStop(0.5, "#e2e2e2"); g.addColorStop(1, "#a8a8a8");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 280, 160);
    ctx.fillStyle = "#666"; ctx.font = "600 18px Work Sans, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SCRATCH HERE", 140, 86);
    ctx.globalCompositeOperation = "destination-out";
    let down = false, done = false;
    const pos = (e) => {
      const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e;
      return [(t.clientX - r.left) * (280 / r.width), (t.clientY - r.top) * (160 / r.height)];
    };
    const draw = (e) => {
      if (!down || done) return; e.preventDefault();
      const [x, y] = pos(e); ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
    };
    const check = () => {
      if (done) return;
      const d = ctx.getImageData(0, 0, 280, 160).data; let clear = 0;
      for (let k = 3; k < d.length; k += 16) if (d[k] === 0) clear++;
      if (clear / (d.length / 16) > 0.4) { done = true; cv.style.transition = "opacity .4s"; cv.style.opacity = 0; win(i); }
    };
    cv.addEventListener("mousedown", (e) => { down = true; draw(e); });
    cv.addEventListener("touchstart", (e) => { down = true; draw(e); }, { passive: false });
    cv.addEventListener("mousemove", draw);
    cv.addEventListener("touchmove", draw, { passive: false });
    ["mouseup", "mouseleave", "touchend"].forEach((ev) => cv.addEventListener(ev, () => { down = false; check(); }));
  }

  // auto-open once per visit after 3 s (unless an offer is already running and was seen)
  let seen = false; try { seen = sessionStorage.getItem("fb_seen"); sessionStorage.setItem("fb_seen", 1); } catch (e) {}
  if (!seen) setTimeout(open, 3000);
})();
