(() => {
  const cfg = window.GREETING_CONFIG;
  if (!cfg) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  // Replace [NAME], [NICKNAME], and [YOUR NAME] tokens if present in config strings
  const fillTokens = (str) =>
    String(str || "")
      .replaceAll("[NAME]", cfg.partnerName)
      .replaceAll("[NICKNAME]", cfg.nickname)
      .replaceAll("[YOUR NAME]", cfg.fromName);

  // ---------- 1. Populate Content from config.js ----------
  document.title = `Happy New Year 2027, ${cfg.partnerName}`;

  $("opening-title").textContent = `A surprise for ${cfg.nickname}`;
  $("opening-subtext").textContent = cfg.openingSubtext;
  $("opening-btn-label").textContent = cfg.openingButtonText;
  $("opening-from").textContent = `With love, ${cfg.fromName}`;

  $("brand-mark").textContent = "2027";
  $("hero-title").textContent = `Happy New Year 2027, ${cfg.partnerName}`;
  $("hero-subtitle").textContent = fillTokens(cfg.heroSubtitle);
  $("hero-primary-action").textContent = cfg.heroPrimaryAction;
  $("hero-secondary-action").textContent = cfg.heroSecondaryAction;
  $("hero-from").textContent = `Made for you by ${cfg.fromName}`;

  $("countdown-heading").textContent = cfg.countdownHeading;
  $("countdown-subtext").textContent = cfg.countdownSubtext;
  $("after-midnight-heading").textContent = fillTokens(cfg.afterMidnightHeading);
  $("after-midnight-message").textContent = fillTokens(cfg.afterMidnightMessage);

  $("quotes-heading").textContent = cfg.quotesHeading;
  $("quotes-subtext").textContent = cfg.quotesSubtext;

  $("gallery-heading").textContent = cfg.galleryHeading;
  $("gallery-subtext").textContent = cfg.gallerySubtext;

  $("song-title").textContent = cfg.song.title;
  $("song-artist").textContent = cfg.song.artist;

  $("letter-heading").textContent = fillTokens(cfg.letter.heading);
  $("letter-salutation").textContent = fillTokens(cfg.letter.salutation);
  const letterBody = $("letter-body");
  letterBody.innerHTML = "";
  cfg.letter.paragraphs.forEach((para) => {
    const p = document.createElement("p");
    p.textContent = fillTokens(para);
    letterBody.appendChild(p);
  });
  $("letter-closing").textContent = fillTokens(cfg.letter.closing);
  $("letter-signature").textContent = fillTokens(cfg.letter.signature);

  $("ending-heading").textContent = fillTokens(cfg.endingHeading);
  $("ending-subtext").textContent = fillTokens(cfg.endingSubtext);
  $("wish-btn-label").textContent = cfg.wishButtonText;

  $("footer-text").textContent = `Happy New Year 2027. Made with love by ${cfg.fromName}.`;

  // ---------- 2. Music Player ----------
  const audio = $("bg-audio");
  const playerToggle = $("player-toggle");
  const playerIcon = $("player-icon");
  const navAudioBtn = $("nav-audio-btn");
  const navAudioIcon = $("nav-audio-icon");
  const navAudioLabel = $("nav-audio-label");
  const seekBar = $("player-seek");
  const timeCurrent = $("time-current");
  const timeDuration = $("time-duration");
  const playerNote = $("player-note");

  let audioMissing = false;
  audio.src = cfg.song.src;

  const PLAY_PATH = "M8 5v14l11-7z";
  const PAUSE_PATH = "M6 5h4v14H6zM14 5h4v14h-4z";

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const syncAudioUI = () => {
    const playing = !audio.paused && !audio.ended;
    const path = playing ? PAUSE_PATH : PLAY_PATH;
    playerIcon.innerHTML = `<path d="${path}"/>`;
    navAudioIcon.innerHTML = `<path d="${path}"/>`;
    playerToggle.setAttribute("aria-pressed", String(playing));
    playerToggle.setAttribute("aria-label", playing ? "Pause song" : "Play song");
    navAudioBtn.setAttribute("aria-pressed", String(playing));
    navAudioBtn.setAttribute("aria-label", playing ? "Pause song" : "Play song");
    navAudioLabel.textContent = playing ? "Pause" : "Play song";
  };

  const tryPlay = () => {
    if (audioMissing) {
      playerNote.textContent = cfg.song.missingNote;
      return;
    }
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (!audioMissing) {
          playerNote.textContent = "Tap play to start the song.";
        }
        syncAudioUI();
      });
    }
  };

  const togglePlay = () => {
    if (audioMissing) {
      playerNote.textContent = cfg.song.missingNote;
      return;
    }
    if (audio.paused || audio.ended) {
      playerNote.textContent = "";
      tryPlay();
    } else {
      audio.pause();
    }
  };

  playerToggle.addEventListener("click", togglePlay);
  navAudioBtn.addEventListener("click", togglePlay);

  audio.addEventListener("play", syncAudioUI);
  audio.addEventListener("pause", syncAudioUI);
  audio.addEventListener("ended", syncAudioUI);

  audio.addEventListener("loadedmetadata", () => {
    audioMissing = false;
    timeDuration.textContent = formatTime(audio.duration);
    playerNote.textContent = "";
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    timeCurrent.textContent = formatTime(audio.currentTime);
    seekBar.value = String((audio.currentTime / audio.duration) * 100);
  });

  audio.addEventListener("error", () => {
    audioMissing = true;
    playerNote.textContent = cfg.song.missingNote;
    navAudioLabel.textContent = "No song yet";
    syncAudioUI();
  });

  seekBar.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
  });

  // ---------- 3. Opening Screen ----------
  const openingScreen = $("opening-screen");
  const tapToOpenBtn = $("tap-to-open");

  if (openingScreen && tapToOpenBtn) {
    document.body.style.overflow = "hidden";
    tapToOpenBtn.addEventListener("click", () => {
      openingScreen.classList.add("is-open");
      document.body.style.overflow = "";
      tryPlay();
      startFireworksBurst();
      window.setTimeout(() => {
        openingScreen.hidden = true;
      }, prefersReducedMotion ? 10 : 750);
    });
  }

  // ---------- 4. Countdown to 1 January 2027 (Local Device Time) ----------
  const targetMs = new Date(cfg.targetDate).getTime();
  const cdGrid = $("countdown-grid");
  const cdCelebration = $("countdown-celebration");
  const cdDays = $("cd-days");
  const cdHours = $("cd-hours");
  const cdMinutes = $("cd-minutes");
  const cdSeconds = $("cd-seconds");

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const updateCountdown = () => {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      cdGrid.hidden = true;
      cdCelebration.hidden = false;
      $("countdown-heading").textContent = "2027 is here";
      $("countdown-subtext").textContent = "The new year has officially arrived on your device.";
      return false;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);
    return true;
  };

  if (updateCountdown()) {
    const timer = window.setInterval(() => {
      if (!updateCountdown()) {
        window.clearInterval(timer);
        startFireworksBurst();
      }
    }, 1000);
  }

  // ---------- 5. Twenty Quotes Card Deck ----------
  const quotes = cfg.quotes || [];
  let quoteIndex = 0;
  const quoteCard = $("quote-card");
  const quoteText = $("quote-text");
  const quoteCount = $("quote-count");
  const prevBtn = $("prev-quote");
  const nextBtn = $("next-quote");

  const renderQuote = (index) => {
    if (!quotes.length) return;
    quoteCard.classList.add("is-switching");
    const delay = prefersReducedMotion ? 0 : 180;
    window.setTimeout(() => {
      quoteText.textContent = fillTokens(quotes[index]);
      quoteCount.textContent = `${index + 1} of ${quotes.length}`;
      quoteCard.classList.remove("is-switching");
    }, delay);
  };

  if (quotes.length) {
    quoteText.textContent = fillTokens(quotes[0]);
    quoteCount.textContent = `1 of ${quotes.length}`;
  }

  nextBtn.addEventListener("click", () => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    renderQuote(quoteIndex);
  });

  prevBtn.addEventListener("click", () => {
    quoteIndex = (quoteIndex - 1 + quotes.length) % quotes.length;
    renderQuote(quoteIndex);
  });

  // ---------- 6. Polaroid Photo Gallery + Lightbox ----------
  const grid = $("polaroid-grid");
  const lightbox = $("lightbox");
  const lightboxFrame = $("lightbox-frame");
  const lightboxCaption = $("lightbox-caption");
  const lightboxClose = $("lightbox-close");
  let lastFocusedEl = null;

  const createPlaceholder = (src, label) => {
    const wrap = document.createElement("div");
    wrap.className = "polaroid-placeholder";
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("width", "32");
    icon.setAttribute("height", "32");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.4");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5-8 8"/>`;
    const title = document.createElement("span");
    title.className = "polaroid-placeholder-title";
    title.textContent = label || "Add your photo";
    const path = document.createElement("span");
    path.className = "polaroid-placeholder-path";
    path.textContent = src.replace("./", "");
    wrap.append(icon, title, path);
    return wrap;
  };

  const openLightbox = (photo, hasImage) => {
    lastFocusedEl = document.activeElement;
    lightboxFrame.innerHTML = "";
    if (hasImage) {
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt || photo.caption;
      lightboxFrame.appendChild(img);
    } else {
      lightboxFrame.appendChild(createPlaceholder(photo.src, "Photo placeholder"));
    }
    lightboxCaption.textContent = photo.caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl) lastFocusedEl.focus();
  };

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  cfg.photos.forEach((photo, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "polaroid-btn";
    btn.setAttribute("aria-label", `Enlarge photo: ${photo.caption}`);

    const frame = document.createElement("div");
    frame.className = "polaroid-frame";

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt || photo.caption;
    img.loading = "lazy";
    img.width = 480;
    img.height = 600;

    let loaded = true;
    img.addEventListener("error", () => {
      loaded = false;
      img.remove();
      frame.appendChild(createPlaceholder(photo.src, `Memory ${idx + 1}`));
    }, { once: true });

    frame.appendChild(img);

    const caption = document.createElement("p");
    caption.className = "polaroid-caption";
    caption.textContent = photo.caption;

    btn.append(frame, caption);
    btn.addEventListener("click", () => openLightbox(photo, loaded));
    grid.appendChild(btn);
  });

  // ---------- 7. Light Pink Canvas Fireworks (Hero) ----------
  const canvas = $("fireworks-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let particles = [];
  let animId = null;

  const resizeCanvas = () => {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const fireworkColors = [
    "rgba(232, 132, 160, 0.9)",
    "rgba(244, 174, 192, 0.92)",
    "rgba(220, 102, 138, 0.85)",
    "rgba(240, 206, 178, 0.88)",
    "rgba(255, 224, 232, 0.95)"
  ];

  const spawnBurst = (cx, cy, count = 34) => {
    if (!canvas || prefersReducedMotion) return;
    const rect = canvas.getBoundingClientRect();
    const x = cx ?? rect.width * (0.18 + Math.random() * 0.64);
    const y = cy ?? rect.height * (0.16 + Math.random() * 0.38);
    const baseColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = 1.1 + Math.random() * 2.6;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        radius: 1.6 + Math.random() * 2.1,
        color: i % 4 === 0 ? "rgba(255, 240, 244, 0.95)" : baseColor
      });
    }
  };

  const startFireworksBurst = () => {
    if (prefersReducedMotion || !canvas) return;
    spawnBurst();
    window.setTimeout(() => spawnBurst(), 320);
    window.setTimeout(() => spawnBurst(), 680);
  };

  const tickFireworks = () => {
    if (!ctx || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.025;
      p.vx *= 0.985;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    animId = window.requestAnimationFrame(tickFireworks);
  };

  if (canvas && ctx && !prefersReducedMotion) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    tickFireworks();
    spawnBurst();
    window.setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 1.1) {
        spawnBurst();
      }
    }, 2600);
  }

  // ---------- 8. Make a Wish: Floating Hearts ----------
  const wishBtn = $("wish-btn");
  const wishFeedback = $("wish-feedback");
  const heartsStage = $("hearts-stage");
  let wishCount = 0;

  const releaseHearts = () => {
    const count = prefersReducedMotion ? 1 : 16;
    for (let i = 0; i < count; i++) {
      const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      heart.setAttribute("viewBox", "0 0 24 24");
      heart.setAttribute("fill", "currentColor");
      heart.setAttribute("aria-hidden", "true");
      heart.classList.add("floating-heart");
      const size = 18 + Math.random() * 20;
      heart.setAttribute("width", String(size));
      heart.setAttribute("height", String(size));
      heart.style.left = `${12 + Math.random() * 76}%`;
      heart.style.animationDelay = `${Math.random() * 0.45}s`;
      heart.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 140}px`);
      heart.innerHTML = `<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>`;
      heartsStage.appendChild(heart);
      window.setTimeout(() => heart.remove(), prefersReducedMotion ? 400 : 3400);
    }
  };

  wishBtn.addEventListener("click", () => {
    releaseHearts();
    const msgs = cfg.wishMessages || ["May 2027 be gentle and bright."];
    wishFeedback.textContent = msgs[wishCount % msgs.length];
    wishCount += 1;
  });

  // ---------- 9. Scroll Reveal ----------
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
