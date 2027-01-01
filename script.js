document.documentElement.classList.add("js");

const LANG = document.documentElement.lang === "en" ? "en" : "ar";
/* Site root = where this script lives, so pages in sub-folders find shared files */
const SITE_ROOT = new URL(".", document.currentScript ? document.currentScript.src : document.baseURI);
const WA = "966550197070";
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

/* ---------- Symptom picker ---------- */
const SYMPTOMS_AR = {
  cool: {
    title: "المكيف شغّال بس ما يبرد زين",
    causes: [
      "نقص في الفريون، وغالبًا وراه تسريب لازم ينصلح قبل التعبئة",
      "فلاتر وشبكة المبخر متسخة وتخنق الهواء",
      "ضعف في الكمبروسر أو الكباستر",
    ],
    todo: "نقيس ضغط الفريون، ننظف الفلاتر، ونحدد القطعة الخربانة قبل ما نغيّر أي شي.",
    msg: "السلام عليكم، المكيف شغّال بس ما يبرد زين. أبغى فني يكشف عليه.",
  },
  drip: {
    title: "المكيف يقطّر ماي من الوحدة الداخلية",
    causes: [
      "مجرى التصريف مسدود بالغبار أو الطحالب",
      "الوحدة الداخلية مركّبة بميلان غلط",
      "تجمّد على المبخر بسبب نقص فريون أو فلتر متسخ",
    ],
    todo: "نفتح مجرى التصريف ونغسله، نضبط ميلان الوحدة، ونتأكد إن الفريون مضبوط عشان ما يرجع التجمّد.",
    msg: "السلام عليكم، المكيف يقطّر ماي من الوحدة الداخلية. أبغى فني يشوفه.",
  },
  noise: {
    title: "المكيف صوته عالي أو فيه طقطقة",
    causes: [
      "مروحة متسخة أو مو متزنة",
      "براغي التثبيت مرتخية في الوحدة الداخلية أو الخارجية",
      "الكمبروسر يشتغل تحت ضغط عالي",
    ],
    todo: "نحدد مصدر الصوت بالضبط، نشد التثبيت وننظف المروحة، ونقيس ضغط التشغيل.",
    msg: "السلام عليكم، المكيف صوته عالي وفيه طقطقة. أبغى فني يكشف عليه.",
  },
  trip: {
    title: "المكيف يفصل ويرجع يشتغل",
    causes: [
      "كباستر ضعيف ما يشغّل الكمبروسر صح",
      "الوحدة الخارجية حارة زيادة: مكثف متسخ أو مكان مكتوم",
      "حساس حرارة أو لوحة تحكم فيها خلل",
    ],
    todo: "نفحص الكباستر والكهرباء الواصلة، ننظف المكثف، ونراقب تشغيل المكيف لين يستقر.",
    msg: "السلام عليكم، المكيف يفصل ويرجع يشتغل. أبغى فني يكشف عليه.",
  },
  smell: {
    title: "تطلع من المكيف ريحة غريبة",
    causes: [
      "رطوبة وعفن على المبخر وفي مجرى التصريف",
      "غبار متراكم داخل الوحدة",
      "ريحة احتراق من الكهرباء أو المروحة",
    ],
    alert: "لو الريحة ريحة احتراق: افصل المكيف من الكهرباء الحين واتصل علينا مباشرة.",
    todo: "نغسل الوحدة الداخلية والمبخر بالكامل، نعقّم مجرى التصريف، ونفحص التوصيلات الكهربائية.",
    msg: "السلام عليكم، تطلع من المكيف ريحة غريبة. أبغى فني يشوفه.",
  },
  fridge: {
    title: "الثلاجة أو غرفة التبريد ما تبرد",
    causes: [
      "تسريب أو نقص في الفريون",
      "مروحة المبخر أو المكثف واقفة",
      "خلل في الثرموستات أو في دورة إذابة الثلج",
    ],
    todo: "نقيس الضغط، نشيك المراوح والثرموستات، ونقول لك إذا البضاعة تحتاج تنتقل لين نخلص.",
    msg: "السلام عليكم، الثلاجة ما تبرد زين. أبغى فني يكشف عليها.",
  },
};

const SYMPTOMS_EN = {
  cool: {
    title: "The AC runs but does not cool well",
    causes: [
      "Low refrigerant, usually from a leak that must be fixed before recharging",
      "Dirty filters and evaporator coil restricting the airflow",
      "A weak compressor or capacitor",
    ],
    todo: "We measure refrigerant pressure, clean the filters, and identify the faulty part before replacing anything.",
    msg: "Hello, my AC runs but does not cool well. I need a technician to inspect it.",
  },
  drip: {
    title: "The AC is dripping water from the indoor unit",
    causes: [
      "A drain line blocked by dust or algae",
      "The indoor unit is installed at the wrong slope",
      "Ice on the evaporator from low refrigerant or a dirty filter",
    ],
    todo: "We clear and wash the drain line, correct the unit's slope, and check the refrigerant so the ice does not come back.",
    msg: "Hello, my AC is dripping water from the indoor unit. I need a technician to look at it.",
  },
  noise: {
    title: "The AC is loud or rattling",
    causes: [
      "A dirty or unbalanced fan",
      "Loose mounting screws on the indoor or outdoor unit",
      "The compressor running at high pressure",
    ],
    todo: "We find the exact source of the noise, tighten the mounts, clean the fan, and measure the operating pressure.",
    msg: "Hello, my AC is loud and rattling. I need a technician to inspect it.",
  },
  trip: {
    title: "The AC cuts out and restarts",
    causes: [
      "A weak capacitor that does not start the compressor properly",
      "An overheating outdoor unit: a dirty condenser or a poorly ventilated spot",
      "A faulty temperature sensor or control board",
    ],
    todo: "We check the capacitor and the power supply, clean the condenser, and watch the AC until it runs steadily.",
    msg: "Hello, my AC cuts out and restarts. I need a technician to inspect it.",
  },
  smell: {
    title: "A strange smell is coming from the AC",
    causes: [
      "Moisture and mold on the evaporator and in the drain line",
      "Dust built up inside the unit",
      "A burning smell from the wiring or the fan",
    ],
    alert: "If it smells like burning: unplug the AC now and call us directly.",
    todo: "We fully wash the indoor unit and evaporator, sanitize the drain line, and check the electrical connections.",
    msg: "Hello, there is a strange smell coming from my AC. I need a technician to look at it.",
  },
  fridge: {
    title: "The refrigerator or cold room is not cooling",
    causes: [
      "A refrigerant leak or low refrigerant",
      "A stopped evaporator or condenser fan",
      "A fault in the thermostat or the defrost cycle",
    ],
    todo: "We measure the pressure, check the fans and thermostat, and tell you if your stock needs to be moved until we finish.",
    msg: "Hello, my refrigerator is not cooling well. I need a technician to inspect it.",
  },
};
const SYMPTOMS = LANG === "en" ? SYMPTOMS_EN : SYMPTOMS_AR;

const chips = document.querySelectorAll(".chip");
const panel = document.querySelector(".diag-panel");
const heading = document.getElementById("diag-heading");
const causes = document.getElementById("diag-causes");
const alertBox = document.getElementById("diag-alert");
const todo = document.getElementById("diag-do");
const diagCta = document.getElementById("diag-cta");

function renderSymptom(key, animate) {
  const s = SYMPTOMS[key];
  const apply = () => {
    heading.textContent = s.title;
    causes.replaceChildren(...s.causes.map((c) => Object.assign(document.createElement("li"), { textContent: c })));
    alertBox.hidden = !s.alert;
    alertBox.textContent = s.alert || "";
    todo.textContent = s.todo;
    diagCta.href = waLink(s.msg);
    diagCta.dataset.symptom = key;
    panel.classList.remove("is-swapping");
  };
  if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  panel.classList.add("is-swapping");
  setTimeout(apply, 180);
}

if (heading) chips.forEach((chip, idx) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.setAttribute("aria-selected", String(c === chip)));
    renderSymptom(chip.dataset.sym, true);
  });
  chip.addEventListener("keydown", (e) => {
    const forward = LANG === "en" ? "ArrowRight" : "ArrowLeft";
    const back = LANG === "en" ? "ArrowLeft" : "ArrowRight";
    const step = e.key === forward ? 1 : e.key === back ? -1 : 0;
    if (!step) return;
    const next = chips[(idx + step + chips.length) % chips.length];
    next.focus();
    next.click();
  });
});
if (heading) renderSymptom("cool", false);

/* ---------- Parts origin ---------- */
const NOTES_AR = {
  cn: "الصيني يرجّع المكيف يشتغل بأقل تكلفة. نقول لك بصراحة كم نتوقع يعيش.",
  in: "الهندي خيار كثير من عملائنا: سعر معقول وعمر أطول من الأرخص.",
  us: "الأمريكي أغلى، بس لو المكيف جديد وتبي تريّح راسك سنين، هو الخيار.",
  used: "المستعمل نفحصه قبل التركيب، ونقترحه بس لما يكون منطقي لعمر مكيفك.",
};
const NOTES_EN = {
  cn: "Chinese parts get the AC running at the lowest cost. We tell you honestly how long we expect them to last.",
  in: "Indian parts are a choice many of our customers make: a reasonable price and a longer life than the cheapest option.",
  us: "American parts cost more, but if the AC is new and you want years of peace of mind, this is the choice.",
  used: "We test used parts before installing them, and suggest them only when they make sense for the age of your AC.",
};
const NOTES = LANG === "en" ? NOTES_EN : NOTES_AR;
const SHOW_PART = LANG === "en" ? " Before installation we show you the part and its box." : " قبل التركيب نوريك القطعة وعلبتها.";
const origins = document.querySelectorAll(".origin");
const originNote = document.getElementById("origin-note");
origins.forEach((o, idx) => {
  o.addEventListener("click", () => {
    origins.forEach((x) => x.setAttribute("aria-checked", String(x === o)));
    originNote.textContent = NOTES[o.dataset.o] + SHOW_PART;
  });
  o.addEventListener("keydown", (e) => {
    const forward = LANG === "en" ? "ArrowRight" : "ArrowLeft";
    const back = LANG === "en" ? "ArrowLeft" : "ArrowRight";
    const step = [forward, "ArrowDown"].includes(e.key) ? 1 : [back, "ArrowUp"].includes(e.key) ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = origins[(idx + step + origins.length) % origins.length];
    next.focus();
    next.click();
  });
});

/* ---------- Hero reading: one count-down when seen ---------- */
const counter = document.querySelector("[data-count-from]");
if (counter && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const from = +counter.dataset.countFrom;
  const to = +counter.dataset.countTo;
  const dur = 1600;
  counter.textContent = from;
  const run = () => setTimeout(() => {
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      counter.textContent = Math.round(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 350);
  /* The hero now sits below the problem picker: count down when the reading comes into view */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
    }, { threshold: 0.6 });
    io.observe(counter);
  } else run();
}

/* ---------- Analytics: Google Analytics 4, plus whatsapp_click / call_click events ---------- */
const GA_ID = "G-5LYTYQK1WR";
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
/* Count real visits only: coldwest.sa, or a local test opened with ?ga_test=1 */
const GA_ON = GA_ID && (/(^|\.)coldwest\.sa$/.test(location.hostname) || new URLSearchParams(location.search).has("ga_test"));
if (GA_ON) {
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(tag);
  gtag("js", new Date());
  gtag("config", GA_ID);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-track]");
  if (!a) return;
  gtag("event", a.dataset.track, { place: a.dataset.place || "", symptom: a.dataset.symptom || "", page_language: LANG });
});

/* ---------- Brand fonts, packaged per the Thmanyah licence: no font file is served ---------- */
if (document.documentElement.lang !== "en") {
  async function loadBrandFonts() {
    const res = await fetch(new URL("assets/app/brand.dat", SITE_ROOT), { priority: "low" });
    if (!res.ok) return;
    const data = new Uint8Array(await res.arrayBuffer());
    const key = [31,235,82,236,120,165,25,194,131,227,49,185,133,44,140,53,249,15,248,40,192,209,134,170,23,230,11,115,65,25,117,64];
    for (let i = 0; i < data.length; i++) data[i] ^= key[i % 32] ^ ((i * 31) & 255);
    let at = 0;
    const faces = [];
    for (const [family, weight, size] of [["Thmanyah Display",700,81988],["Thmanyah Display",500,82552],["Thmanyah Sans",400,77776],["Thmanyah Sans",500,79064],["Thmanyah Sans",700,79160]]) {
      const face = new FontFace(family, data.slice(at, at + size), { weight: String(weight), display: "swap" });
      at += size;
      faces.push(face.load());
    }
    for (const face of await Promise.all(faces)) document.fonts.add(face);
  }

  // Leave a paint between script execution and the font request.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { loadBrandFonts().catch(() => {}); });
  });
}

/* ---------- Floating badges: commercial register + Google rating ---------- */
(() => {
  const badge = document.querySelector("[data-gbadge]");
  if (!badge) return;
  const pills = [...badge.querySelectorAll(".gbadge-pill")];
  const cardOf = (pill) => document.getElementById(pill.getAttribute("aria-controls"));
  const openCard = () => pills.map(cardOf).find((c) => c && !c.hidden);

  const closeAll = (refocusPill) => {
    pills.forEach((p) => { cardOf(p).hidden = true; p.setAttribute("aria-expanded", "false"); });
    if (refocusPill) refocusPill.focus({ preventScroll: true });
    syncAway();
  };
  const open = (pill) => {
    closeAll();
    const card = cardOf(pill);
    card.hidden = false;
    pill.setAttribute("aria-expanded", "true");
    badge.classList.remove("is-away");
    card.querySelector(".gbadge-close").focus({ preventScroll: true });
  };
  pills.forEach((pill) => {
    pill.addEventListener("click", () => (cardOf(pill).hidden ? open(pill) : closeAll()));
    cardOf(pill).querySelector(".gbadge-close").addEventListener("click", () => closeAll(pill));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const c = openCard();
    if (c) closeAll(pills.find((p) => cardOf(p) === c));
  });
  document.addEventListener("click", (e) => { if (!badge.contains(e.target) && openCard()) closeAll(); });

  /* Copy the commercial register number */
  badge.querySelectorAll("[data-copy]").forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); }
      catch {
        const n = badge.querySelector("[data-cr]");
        const r = document.createRange(); r.selectNodeContents(n);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        return;
      }
      btn.textContent = btn.dataset.done;
      setTimeout(() => (btn.textContent = label), 1800);
    });
  });

  /* Step aside while the reviews section or the footer is on screen, or a button is underneath */
  const watched = [document.querySelector(".reviews"), document.querySelector(".site-footer")].filter(Boolean);
  const onScreen = new Set();
  let covering = false;
  function syncAway() { badge.classList.toggle("is-away", !openCard() && (covering || onScreen.size > 0)); }

  const buttons = [...document.querySelectorAll("main .btn")];
  let queued = false;
  const checkButtons = () => {
    queued = false;
    if (openCard()) return;
    const gap = 8;
    const b = badge.getBoundingClientRect(); // the wrapper itself never moves, only the pills inside it
    covering = buttons.some((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.top < b.bottom + gap && r.bottom > b.top - gap && r.left < b.right + gap && r.right > b.left - gap;
    });
    syncAway();
  };
  const queueCheck = () => { if (!queued) { queued = true; requestAnimationFrame(checkButtons); } };
  if (buttons.length) {
    addEventListener("scroll", queueCheck, { passive: true });
    addEventListener("resize", queueCheck);
    addEventListener("load", queueCheck);
    // The contact bar moves the badge up or down when it slides in or out.
    document.querySelector("[data-callbar]")?.addEventListener("transitionend", queueCheck);
    queueCheck();
  }
  if ("IntersectionObserver" in window && watched.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? onScreen.add(en.target) : onScreen.delete(en.target)));
      syncAway();
    }, { threshold: 0.15 });
    watched.forEach((el) => io.observe(el));
  }
})();

/* ---------- Ad landing pages: contact bar ---------- */
(() => {
  const bar = document.querySelector("[data-callbar]");
  if (!bar) return;
  // The WhatsApp message follows the section on screen: ductwork or installation.
  const wa = bar.querySelector("[data-duct-href]");
  const duct = document.getElementById("ductwork");
  if (wa && duct) {
    const label = wa.querySelector("span");
    const own = { href: wa.href, symptom: wa.dataset.symptom, text: label.textContent };
    const setDuct = (on) => {
      wa.href = on ? wa.dataset.ductHref : own.href;
      wa.dataset.symptom = on ? "ductwork" : own.symptom;
      label.textContent = on ? "معاينة مجانية للدكت" : own.text;
    };
    setDuct(location.hash === "#ductwork");
    if ("IntersectionObserver" in window) {
      // Clients and reviews are skipped on purpose: they keep the last message.
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) setDuct(en.target === duct); });
      }, { rootMargin: "-50% 0px -50% 0px" });
      document.querySelectorAll("main > section:not(.clients):not(.reviews)").forEach((el) => io.observe(el));
    }
  }
  // The first screen already has both buttons: show the bar once they scroll away.
  const cta = document.querySelector(".svc-hero .cta-row");
  if (!cta || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => bar.classList.toggle("is-away", e.isIntersecting)).observe(cta);
})();

/* ---------- Clients strip: logos slide from right to left ---------- */
document.querySelectorAll(".clients-grid").forEach((list) => {
  if (!("IntersectionObserver" in window)) return;
  const strip = document.createElement("div");
  strip.className = "clients-strip";
  const copy = list.cloneNode(true);
  copy.classList.add("clients-copy");
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("img").forEach((img) => { img.alt = ""; });
  list.before(strip);
  strip.append(list, copy);
  // Runs only near the screen, and loads every logo first so none pops in mid-slide.
  new IntersectionObserver(([entry]) => {
    strip.classList.toggle("is-near", entry.isIntersecting);
    if (entry.isIntersecting) strip.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
  }, { rootMargin: "400px 0px" }).observe(strip);
});
