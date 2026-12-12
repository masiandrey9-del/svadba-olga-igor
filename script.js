/* ==========================================================================
   Свадебное приглашение: Ольга и Игорь — 10.07.2027
   ========================================================================== */

(function () {
  "use strict";

  const WEDDING_DATE_ISO = "2027-07-10T14:00:00+03:00";
  const EVENT_TITLE = "Свадьба Ольги и Игоря";
  const EVENT_LOCATION = "Ресторан «Шерри», г. Рязань, ул. Семинарская, 27";
  const EVENT_DETAILS = "14:00 — сбор гостей в ресторане «Шерри», 14:30 — праздничный стол. Будем счастливы видеть вас!";

  /* ------------------------------------------------------------------------
     1. ПЕРСОНАЛЬНЫЕ И ПАРНЫЕ ССЫЛКИ (?guest=...&pair=1)
     ------------------------------------------------------------------------ */
  const params = new URLSearchParams(window.location.search);
  const guestParam = (params.get("guest") || "").trim();
  const isPairParam = params.get("pair") === "1";

  const envGuestEl = document.getElementById("envelope-guest-name");
  const greetingTitleEl = document.getElementById("greeting-title");

  if (guestParam) {
    if (envGuestEl) envGuestEl.textContent = `Для вас, ${guestParam}`;
    if (greetingTitleEl) {
      const prefix = isPairParam || guestParam.includes(" и ") ? "Дорогие" : "Дорогой(ая)";
      greetingTitleEl.textContent = `${prefix} ${guestParam}!`;
    }
  } else if (envGuestEl) {
    envGuestEl.textContent = "Ольга и Игорь · 10.07.2027";
  }

  /* ------------------------------------------------------------------------
     2. МЯГКАЯ ФОНОВАЯ МЕЛОДИЯ + СТАРТОВЫЙ 3D-КОНВЕРТ
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let musicTimer = null;
  let isMusicPlaying = false;
  const musicToggleBtn = document.getElementById("music-toggle");

  function playSoftNote(freq, startTime, duration, gainPeak) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function startMelody() {
    if (isMusicPlaying) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const chords = [
        [261.63, 329.63, 392.0, 523.25],
        [220.0, 261.63, 329.63, 493.88],
        [174.61, 220.0, 261.63, 392.0],
        [196.0, 246.94, 293.66, 392.0]
      ];
      let step = 0;

      const schedulePhrase = () => {
        if (!isMusicPlaying || !audioCtx) return;
        const now = audioCtx.currentTime;
        const notes = chords[step % chords.length];
        notes.forEach((f, idx) => {
          playSoftNote(f, now + idx * 0.42, 2.6, 0.022);
        });
        step += 1;
      };

      isMusicPlaying = true;
      if (musicToggleBtn) musicToggleBtn.classList.add("is-playing");
      schedulePhrase();
      musicTimer = window.setInterval(schedulePhrase, 2800);
    } catch (_) {}
  }

  function stopMelody() {
    isMusicPlaying = false;
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (musicToggleBtn) musicToggleBtn.classList.remove("is-playing");
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", () => {
      if (isMusicPlaying) stopMelody();
      else startMelody();
    });
  }

  const splash = document.getElementById("envelope-splash");
  const trigger = document.getElementById("envelope-trigger");

  function openEnvelope() {
    if (!splash || splash.classList.contains("is-opening")) return;
    splash.classList.add("is-opening");
    startMelody();

    window.setTimeout(() => {
      splash.classList.add("is-opened");
      document.body.classList.remove("splash-locked");
      if (musicToggleBtn) musicToggleBtn.classList.remove("is-hidden");
    }, 880);
  }

  if (trigger) trigger.addEventListener("click", openEnvelope);

  const replayBtn = document.getElementById("replay-envelope-btn");
  if (replayBtn && splash) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      splash.classList.remove("is-opened", "is-opening");
      document.body.classList.add("splash-locked");
    });
  }

  /* ------------------------------------------------------------------------
     3. КНОПКИ КАЛЕНДАРЯ (10 ИЮЛЯ 2027, 14:00–22:00 MSK)
     ------------------------------------------------------------------------ */
  const googleCalBtn = document.getElementById("google-cal-btn");
  if (googleCalBtn) {
    const gUrl = new URL("https://calendar.google.com/calendar/render");
    gUrl.searchParams.set("action", "TEMPLATE");
    gUrl.searchParams.set("text", EVENT_TITLE);
    gUrl.searchParams.set("dates", "20270710T110000Z/20270710T190000Z");
    gUrl.searchParams.set("details", EVENT_DETAILS);
    gUrl.searchParams.set("location", EVENT_LOCATION);
    googleCalBtn.href = gUrl.toString();
  }

  const icsBtn = document.getElementById("ics-cal-btn");
  if (icsBtn) {
    icsBtn.addEventListener("click", () => {
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//OlgaAndIgorWedding//RU",
        "BEGIN:VEVENT",
        "DTSTART:20270710T110000Z",
        "DTEND:20270710T190000Z",
        `SUMMARY:${EVENT_TITLE}`,
        `DESCRIPTION:${EVENT_DETAILS}`,
        `LOCATION:${EVENT_LOCATION}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "svadba-olga-igor-10-07-2027.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  /* ------------------------------------------------------------------------
     4. ИНТЕРАКТИВНЫЕ 7 ОТТЕНКОВ ДРЕСС-КОДА
     ------------------------------------------------------------------------ */
  const swatches = document.querySelectorAll("#palette-swatches .swatch");
  const swatchCaption = document.getElementById("swatch-caption");

  swatches.forEach((btn) => {
    const activate = () => {
      swatches.forEach((s) => s.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (swatchCaption && btn.dataset.note) {
        swatchCaption.textContent = btn.dataset.note;
      }
    };
    btn.addEventListener("click", activate);
    btn.addEventListener("mouseenter", activate);
  });

  /* ------------------------------------------------------------------------
     5. ЛАЙТБОКС ДЛЯ ФОТОГРАФИЙ
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll("[data-lightbox-src]").forEach((tile) => {
    tile.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = tile.dataset.lightboxSrc || "";
      lightboxImg.alt = tile.dataset.lightboxAlt || "";
      lightbox.classList.remove("is-hidden");
    });
  });

  function closeLightbox() {
    if (lightbox) lightbox.classList.add("is-hidden");
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* ------------------------------------------------------------------------
     6. АНКЕТА ГОСТЯ
     ------------------------------------------------------------------------ */
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpSuccess = document.getElementById("rsvp-success");
  const rsvpSummary = document.getElementById("rsvp-success-summary");
  const rsvpResetBtn = document.getElementById("rsvp-reset-btn");
  const guest2Block = document.getElementById("guest-2-block");
  const guestFamilyBlock = document.getElementById("guest-family-block");
  const guest1Heading = document.getElementById("guest-1-heading");
  const guest2First = document.getElementById("guest-2-first");
  const guest2Last = document.getElementById("guest-2-last");
  const guestFamilyList = document.getElementById("guest-family-list");

  function setPartyMode(mode) {
    const isPair = mode === "pair";
    const isFamily = mode === "family";
    if (guest2Block) guest2Block.classList.toggle("is-hidden", !isPair);
    if (guestFamilyBlock) guestFamilyBlock.classList.toggle("is-hidden", !isFamily);
    if (guest2First) guest2First.required = isPair;
    if (guest2Last) guest2Last.required = isPair;
    if (guestFamilyList) guestFamilyList.required = isFamily;
    if (guest1Heading) {
      if (isPair) guest1Heading.textContent = "Данные первого гостя *";
      else if (isFamily) guest1Heading.textContent = "Ваши данные (главный контакт) *";
      else guest1Heading.textContent = "Ваши данные *";
    }
  }

  document.querySelectorAll('input[name="party_type"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) setPartyMode(radio.value);
    });
  });

  if (isPairParam) {
    const pairRadio = document.querySelector('input[name="party_type"][value="pair"]');
    if (pairRadio) {
      pairRadio.checked = true;
      setPartyMode("pair");
    }
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(rsvpForm);
      const partyType = (fd.get("party_type") || "single").toString();
      const isPair = partyType === "pair";
      const isFamily = partyType === "family";
      const g1 = `${(fd.get("guest_1_first") || "").toString().trim()} ${(fd.get("guest_1_last") || "").toString().trim()}`.trim();
      const g2 = `${(fd.get("guest_2_first") || "").toString().trim()} ${(fd.get("guest_2_last") || "").toString().trim()}`.trim();
      const familyOthers = (fd.get("guest_family_list") || "").toString().trim();
      const attendance = (fd.get("attendance") || "").toString();
      const drinks = fd.getAll("drinks").map(String);

      const payload = {
        timestamp: new Date().toISOString(),
        party_type: partyType,
        is_pair: isPair,
        guest_1: g1,
        guest_2: isPair ? g2 : null,
        family_others: isFamily ? familyOthers : null,
        attendance,
        allergy: (fd.get("allergy") || "").toString().trim(),
        drinks,
        wine_preference: (fd.get("wine_preference") || "").toString().trim()
      };

      try {
        const list = JSON.parse(localStorage.getItem("olga_igor_rsvp_demo") || "[]");
        list.push(payload);
        localStorage.setItem("olga_igor_rsvp_demo", JSON.stringify(list));
      } catch (_) {}

      if (rsvpSummary) {
        let namesLabel = g1;
        if (isPair && g2) namesLabel = `${g1} и ${g2}`;
        else if (isFamily && familyOthers) namesLabel = `${g1}, ${familyOthers}`;
        rsvpSummary.textContent = `${namesLabel}, ваш ответ («${attendance}») сохранён. До встречи 10 июля 2027 года в ресторане «Шерри»!`;
      }

      rsvpForm.classList.add("is-hidden");
      if (rsvpSuccess) rsvpSuccess.classList.remove("is-hidden");
    });
  }

  if (rsvpResetBtn && rsvpForm && rsvpSuccess) {
    rsvpResetBtn.addEventListener("click", () => {
      rsvpForm.reset();
      setPartyMode("single");
      rsvpSuccess.classList.add("is-hidden");
      rsvpForm.classList.remove("is-hidden");
    });
  }

  /* ------------------------------------------------------------------------
     7. ТАЙМЕР ОБРАТНОГО ОТСЧЁТА
     ------------------------------------------------------------------------ */
  const targetTime = new Date(WEDDING_DATE_ISO).getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(days);
    if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
    if (cdMins) cdMins.textContent = String(mins).padStart(2, "0");
    if (cdSecs) cdSecs.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     8. СКРОЛЛ-АНИМАЦИИ И ПАРАЛЛАКС
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal, .reveal-zoom");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const aperturePhoto = document.getElementById("aperture-photo");
  const floatingRsvp = document.getElementById("floating-rsvp-btn");
  const rsvpSection = document.getElementById("rsvp");
  const botanicals = document.querySelectorAll(".botanical-parallax");

  function onScroll() {
    const y = window.scrollY;

    if (aperturePhoto) {
      const rect = aperturePhoto.parentElement.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const offset = (progress - 0.5) * 60;
      aperturePhoto.style.transform = `translate3d(0, ${offset}px, 0)`;
    }

    botanicals.forEach((el) => {
      const rate = parseFloat(el.dataset.parallax || "0.1");
      const rect = el.parentElement.getBoundingClientRect();
      const shift = rect.top * rate;
      el.style.transform = `translate3d(0, ${shift}px, 0)`;
    });

    if (floatingRsvp && rsvpSection) {
      const rsvpRect = rsvpSection.getBoundingClientRect();
      const showBtn = y > window.innerHeight * 0.65 && rsvpRect.top > window.innerHeight * 0.65;
      floatingRsvp.classList.toggle("is-hidden", !showBtn);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     9. ДЕМО-ПЕРЕКЛЮЧАТЕЛЬ ССЫЛОК
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-demo-url]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-demo-url") || "?";
      window.location.href = target === "?" ? window.location.pathname : target;
    });
  });
})();
