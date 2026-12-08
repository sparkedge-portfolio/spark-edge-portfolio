document.addEventListener("DOMContentLoaded", () => {
  /* -----------------------------------------
     Test Contact Config (Swap to client's details later)
  ----------------------------------------- */
  // PLACEHOLDER-TEST: Web3Forms access key tied to the TESTING inbox sparkedge.np@gmail.com.
  // Before delivery: the client creates his own key at web3forms.com (with his inquiry email) and it replaces this one.
  const WEB3FORMS_KEY = "74d85624-446e-4215-831c-85ff5c9f4b5c";
  // PLACEHOLDER-TEST: replace with client's real WhatsApp number before delivery (977 + number)
  const TEST_WHATSAPP = "9779845082551";

  // PLACEHOLDER: paste the Google Sheet "Publish to web" CSV link between the quotes (see SETUP-GUIDE.md)
  const PORTFOLIO_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQhGicj_TVgiKg6qVbIc3QZONCxx8dT5xZPxu73L5c7uVm_pxKpzmrP8O2t8Cv0Lxkjk9UZhM1IPA08/pub?gid=0&single=true&output=csv";
  const CATEGORY_INFO = {
    residential: { label: "Residential", service: "Architectural Design & 3D Elevation" },
    commercial:  { label: "Commercial",  service: "Commercial Design & 3D Elevation" },
    interior:    { label: "Interior",    service: "Interior Design" },
    site:        { label: "Site",        service: "Construction & Site Work" },
    render:      { label: "3D & Lumion", service: "3D Visualization & Lumion Render" }
  };

  /* -----------------------------------------
     1. Sticky Header & Active Nav Link
  ----------------------------------------- */
  const header = document.getElementById("header");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  const updateHeaderOnScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }

    let currentSection = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentSection = sec.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  };

  window.addEventListener("scroll", updateHeaderOnScroll);
  updateHeaderOnScroll();

  /* -----------------------------------------
     2. Mobile Navigation Toggle
  ----------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* -----------------------------------------
     3. Hero Project Slider
  ----------------------------------------- */
  const slides = document.querySelectorAll(".hero-slide");
  const dotsContainer = document.getElementById("heroDots");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");
  let currentSlide = 0;
  let slideTimer;

  slides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.className = `hero-dot ${idx === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(idx);
      resetTimer();
    });
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll(".hero-dot");

  function goToSlide(index) {
    slides[currentSlide].classList.remove("active");
    dots[currentSlide].classList.remove("active");
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hovering = false;
  function resetTimer() {
    clearInterval(slideTimer);
    if (!calm && !hovering && !document.hidden) {
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), 6500);
    }
  }
  // Pause the slideshow while the visitor hovers or touches it, or when the tab is hidden
  const heroEl = document.getElementById("home");
  ["pointerenter", "touchstart"].forEach((t) => heroEl.addEventListener(t, () => { hovering = true; resetTimer(); }, { passive: true }));
  heroEl.addEventListener("pointerleave", () => { hovering = false; resetTimer(); });
  heroEl.addEventListener("touchend", () => setTimeout(() => { hovering = false; resetTimer(); }, 4000), { passive: true });
  document.addEventListener("visibilitychange", resetTimer);

  prevBtn.addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    resetTimer();
  });

  nextBtn.addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    resetTimer();
  });

  resetTimer();

  /* -----------------------------------------
     4. Portfolio (loaded from the Google Sheet) + Filter
  ----------------------------------------- */
  const grid = document.getElementById("portfolioGrid");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  function addCard(p) {
    const info = CATEGORY_INFO[p.category];
    const card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = p.category;
    card.dataset.title = p.title;
    card.dataset.location = p.location;
    card.dataset.service = info.service;
    card.dataset.desc = p.description || `${info.service} by Spark-Edge Engineering & Architect.`;

    const wrap = document.createElement("div");
    wrap.className = "project-img-wrap";
    const img = document.createElement("img");
    img.src = p.imagePath.split("/").map(encodeURIComponent).join("/");
    img.alt = p.title;
    img.loading = "lazy";
    img.addEventListener("error", () => card.remove()); // photo not published yet = no card
    const badge = document.createElement("span");
    badge.className = "project-cat";
    badge.textContent = info.label;
    wrap.append(img, badge);

    const box = document.createElement("div");
    box.className = "project-info";
    const h3 = document.createElement("h3");
    h3.textContent = p.title;
    const loc = document.createElement("p");
    loc.textContent = p.location;
    box.append(h3, loc);

    card.append(wrap, box);
    grid.appendChild(card);
  }

  async function loadPortfolio() {
    let photos = [];
    try {
      if (!PORTFOLIO_CSV_URL) throw new Error("no link set");
      const res = await fetch(PORTFOLIO_CSV_URL);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const rows = parseCSV(await res.text());
      const head = (rows.shift() || []).map((x) => x.trim());
      photos = rows
        .map((r) => Object.fromEntries(head.map((k, i) => [k, (r[i] || "").trim()])))
        .filter((p) => p.id && CATEGORY_INFO[p.category] && p.title && /^assets\/projects\/[a-z0-9-]+\/[a-z0-9]+\.jpg$/.test(p.imagePath))
        .sort((a, b) => Number(b.order) - Number(a.order));
    } catch (err) { /* fall through to the friendly note */ }

    photos.forEach(addCard);
    if (!photos.length) {
      const note = document.createElement("p");
      note.textContent = "Projects are being added. Please check back soon, or see our work on Facebook.";
      grid.appendChild(note);
    }
    const present = new Set(photos.map((p) => p.category));
    if (present.size) {
      filterBtns.forEach((btn) => {
        if (btn.dataset.filter !== "all" && !present.has(btn.dataset.filter)) btn.style.display = "none";
      });
    }
  }
  loadPortfolio();

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      grid.querySelectorAll(".project-card").forEach((card) => {
        card.classList.toggle("hidden", !(filter === "all" || card.dataset.category === filter));
      });
    });
  });

  /* -----------------------------------------
     5. Portfolio Lightbox Modal
  ----------------------------------------- */
  const modal = document.getElementById("projectModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalLocation = document.getElementById("modalLocation");
  const modalService = document.getElementById("modalService");
  const modalDesc = document.getElementById("modalDesc");
  const modalInquire = document.getElementById("modalInquire");

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".project-card");
    if (!card) return;
    const img = card.querySelector("img");
    modalImg.src = img.src;
    modalImg.alt = img.alt;
    modalTitle.textContent = card.dataset.title;
    modalLocation.textContent = card.dataset.location;
    modalService.textContent = card.dataset.service;
    modalDesc.textContent = card.dataset.desc;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });

  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  modalInquire.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });

  /* -----------------------------------------
     6. Real Email (Web3Forms) & WhatsApp Inquiry
  ----------------------------------------- */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  const whatsappBtn = document.getElementById("whatsappBtn");

  // Hidden spam trap: people never see or tick it, simple bots do
  const trap = document.createElement("input");
  trap.type = "checkbox"; trap.name = "botcheck"; trap.tabIndex = -1; trap.autocomplete = "off"; trap.style.display = "none";
  contactForm.appendChild(trap);

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formStatus.classList.remove("error");

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim() || "Not provided";
    const service = document.getElementById("service").value;
    const message = document.getElementById("message").value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    formStatus.textContent = "";

    try {
      const payload = {
        access_key: WEB3FORMS_KEY,
        subject: `New Inquiry (${service}) - Spark-Edge Website`,
        from_name: "Spark-Edge Website",
        name: name,
        phone: phone,
        service: service,
        message: message,
        botcheck: trap.checked
      };
      if (email !== "Not provided") payload.email = email; // visitor's email becomes the reply-to address
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && String(result.success) !== "false") {
        formStatus.textContent = `Thank you, ${name}! We have received your inquiry and will contact you soon.`;
        contactForm.reset();
      } else {
        throw new Error("Submission failed");
      }
    } catch (err) {
      formStatus.classList.add("error");
      formStatus.textContent = "We could not send your message right now. Please try again, or use the WhatsApp button or call us.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Email Inquiry";
    }
  });

  whatsappBtn.addEventListener("click", () => {
    const name = document.getElementById("name").value.trim() || "Client";
    const phone = document.getElementById("phone").value.trim() || "Not provided";
    const service = document.getElementById("service").value;
    const message = document.getElementById("message").value.trim() || "I would like to discuss a project.";

    const text = `Hello Spark-Edge,%0A*Name:* ${encodeURIComponent(name)}%0A*Phone:* ${encodeURIComponent(phone)}%0A*Service:* ${encodeURIComponent(service)}%0A*Details:* ${encodeURIComponent(message)}`;
    window.open(`https://wa.me/${TEST_WHATSAPP}?text=${text}`, "_blank");
  });

  /* -----------------------------------------
     6b. Process timeline line fills as you scroll
  ----------------------------------------- */
  const steps = document.getElementById("steps");
  if (steps) {
    const fill = () => {
      const r = steps.getBoundingClientRect();
      steps.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height)).toFixed(3));
    };
    window.addEventListener("scroll", fill, { passive: true });
    fill();
  }

  /* -----------------------------------------
     7. Dynamic Copyright Year
  ----------------------------------------- */
  document.getElementById("year").textContent = new Date().getFullYear();
});
