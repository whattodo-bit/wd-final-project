// Renders the site from SHOP (content.js). Only content.js changes per business.
(function () {
  const S = window.SHOP;
  const $ = (id) => document.getElementById(id);
  const digits = (s) => String(s).replace(/\D/g, "");
  const intl = (s) => { const d = digits(s); return d.length === 10 ? "91" + d : d; };
  const waLink = (text) => `https://wa.me/${intl(S.whatsapp)}${text ? "?text=" + encodeURIComponent(text) : ""}`;

  // theme
  document.documentElement.style.setProperty("--accent", S.accent);
  document.title = `${S.name} | ${S.area}`;
  document.querySelector('meta[name="description"]').content = S.tagline;

  // text
  $("brandName").textContent = S.name;
  $("heroTitle").textContent = S.headline;
  $("heroSub").textContent = S.tagline;
  $("heroAddr").textContent = S.address;
  $("aboutTitle").textContent = S.aboutTitle;
  $("aboutText").textContent = S.about;
  $("facts").innerHTML = S.facts.map((f) => `<li>${f}</li>`).join("");
  $("priceNote").textContent = S.priceNote || "";
  $("hoursNote").textContent = S.hoursNote || "";
  $("footName").textContent = S.name;
  $("footAddr").textContent = S.address;

  // contact links
  $("callBtn").href = "tel:+" + intl(S.phone);
  $("waBtn").href = waLink(`Hi ${S.name}, I found you on your website.`);
  $("waFloat").href = $("waBtn").href;
  $("contactLines").innerHTML = `
    <a href="tel:+${intl(S.phone)}">📞 ${S.phone}</a>
    <a href="${waLink("")}" target="_blank" rel="noopener">💬 WhatsApp ${S.whatsapp}</a>
    <span>📍 ${S.address}</span>`;
  $("map").src = "https://maps.google.com/maps?q=" + encodeURIComponent(S.mapQuery || S.name + " " + S.address) + "&output=embed";

  // mobile menu
  const btn = $("menuBtn"), nav = $("nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
  }));

  // offerings with category filter
  const cats = ["All", ...new Set(S.items.map((i) => i.cat))];
  const grid = $("grid"), filters = $("filters");
  function render(cat) {
    const list = cat === "All" ? S.items : S.items.filter((i) => i.cat === cat);
    grid.innerHTML = list.map((i) => `
      <article class="card">
        ${i.img ? `<div class="card-img"><img src="${i.img}" alt="${i.name}" loading="lazy" draggable="false"></div>` : ""}
        <span class="cat">${i.cat}</span>
        <h3>${i.name}</h3>
        ${i.desc ? `<p>${i.desc}</p>` : ""}
        ${i.price ? `<span class="price">${i.price}</span>` : ""}
      </article>`).join("");
    filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.cat === cat));
  }
  filters.innerHTML = cats.map((c) => `<button role="tab" data-cat="${c}">${c}</button>`).join("");
  filters.addEventListener("click", (e) => { if (e.target.dataset.cat) render(e.target.dataset.cat); });
  if (cats.length <= 2) filters.style.display = "none";
  render("All");

  // enquiry topics
  $("topicSelect").innerHTML = S.enquiryTopics.map((t) => `<option>${t}</option>`).join("");

  // hours + live open/closed
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const now = new Date(), today = days[now.getDay()];
  $("hoursTable").innerHTML = days.slice(1).concat(days[0]).map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${d}</td><td>${h ? h.join(" – ") : "Closed"}</td></tr>`;
  }).join("");
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const h = S.hours[today], mins = now.getHours() * 60 + now.getMinutes();
  const isOpen = h && mins >= toMin(h[0]) && mins < toMin(h[1]);
  const st = $("openStatus");
  st.textContent = isOpen ? `Open now · till ${h[1]}` : "Closed right now";
  st.classList.add(isOpen ? "open" : "closed");

  // form → WhatsApp
  const form = $("enquiry");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    const f = form.elements;
    const check = (el, valid) => { el.closest("label").classList.toggle("invalid", !valid); if (!valid) ok = false; };
    check(f.name, f.name.value.trim().length > 1);
    check(f.phone, /^[6-9]\d{9}$/.test(digits(f.phone.value).slice(-10)));
    check(f.msg, f.msg.value.trim().length > 2);
    if (!ok) return;
    const text = `Hi ${S.name}!\nName: ${f.name.value.trim()}\nPhone: ${f.phone.value.trim()}\nAbout: ${f.topic.value}\n\n${f.msg.value.trim()}`;
    window.open(waLink(text), "_blank");
    $("formOk").hidden = false;
    form.reset();
  });
})();
