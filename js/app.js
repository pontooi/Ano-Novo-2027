/* ==========================================================================
   NOSSA VIRADA · 2027 — Interações do site
   01. Utilidades, estrelas, confetes e fogos de artifício
   ========================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rand = (min, max) => min + Math.random() * (max - min);
  const pad2 = (value) => String(value).padStart(2, '0');
  const CONFETTI_COLORS = ['#f6d78f', '#e3b25c', '#fff2d4', '#9bc4ff', '#f2b69b', '#ffffff', '#6c8cff', '#e9c46a'];
  const FIREWORK_COLORS = ['#f6d78f', '#ffd9a0', '#9bc4ff', '#f2b69b', '#ffffff', '#e3b25c', '#b7a4ff', '#8fd6ff'];

  function createStars(container, count) {
    if (!container) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      const size = rand(0.9, 2.3);
      const bright = i % 9 === 0;
      star.className = bright ? 'star star--bright' : 'star';
      star.style.left = `${rand(0, 100).toFixed(2)}%`;
      star.style.top = `${rand(0, 100).toFixed(2)}%`;
      star.style.width = `${(bright ? size + 0.9 : size).toFixed(2)}px`;
      star.style.height = star.style.width;
      star.style.setProperty('--tw-dur', `${rand(2.6, 6.4).toFixed(2)}s`);
      star.style.setProperty('--tw-delay', `${(-rand(0, 6)).toFixed(2)}s`);
      star.style.setProperty('--tw-min', rand(0.12, 0.3).toFixed(2));
      star.style.setProperty('--tw-max', rand(0.7, 1).toFixed(2));
      fragment.appendChild(star);
    }
    container.appendChild(fragment);
  }

  /* ---------- Confetes em canvas (tela cheia, acima do loader) ---------- */
  class Confetti {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.running = false;
      this.frame = 0;
      this.last = 0;
      this.w = 0;
      this.h = 0;
      this.tick = this.tick.bind(this);
      this.resize = this.resize.bind(this);
      this.resize();
      window.addEventListener('resize', this.resize, { passive: true });
    }

    resize() {
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(this.w * dpr));
      this.canvas.height = Math.max(1, Math.round(this.h * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    burst(options = {}) {
      if (reduceMotion) return;
      const {
        x = 0.5, y = 0.32, count = 80, spread = 140, power = 1050,
        angle = -90, gravity = 980, scalar = 1
      } = options;
      const originX = this.w * x;
      const originY = this.h * y;
      const room = 520 - this.particles.length;
      const total = Math.max(0, Math.min(count, room));
      for (let i = 0; i < total; i += 1) {
        const rad = ((angle + rand(-spread / 2, spread / 2)) * Math.PI) / 180;
        const speed = rand(0.32, 1) * power;
        const life = rand(2.2, 3.8);
        this.particles.push({
          x: originX + rand(-8, 8),
          y: originY + rand(-8, 8),
          vx: Math.cos(rad) * speed,
          vy: Math.sin(rad) * speed,
          gravity: gravity * rand(0.85, 1.12),
          drag: rand(0.982, 0.991),
          w: rand(6, 11) * scalar,
          h: rand(9, 17) * scalar,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rot: rand(0, Math.PI * 2),
          vr: rand(-10, 10),
          sway: rand(12, 36),
          phase: rand(0, Math.PI * 2),
          life,
          maxLife: life
        });
      }
      this.start();
    }

    start() {
      if (this.running || !this.particles.length) return;
      this.running = true;
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }

    tick(now) {
      const dt = Math.min((now - this.last) / 1000, 0.034);
      this.last = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0 || p.y > this.h + 60) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt + Math.sin(p.phase + (p.maxLife - p.life) * 5.5) * p.sway * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = clamp(p.life / 0.6, 0, 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 0.7 + p.phase)) + 1.5);
        ctx.restore();
      }

      if (this.particles.length) {
        this.frame = requestAnimationFrame(this.tick);
      } else {
        this.running = false;
        ctx.clearRect(0, 0, this.w, this.h);
      }
    }

    celebrate() {
      this.burst({ x: 0.5, y: 0.34, count: 115, spread: 118, power: 1180, gravity: 960, scalar: 1.08 });
      this.burst({ x: 0.06, y: 0.82, count: 58, spread: 52, power: 1220, angle: -62, gravity: 1040, scalar: 0.95 });
      this.burst({ x: 0.94, y: 0.82, count: 58, spread: 52, power: 1220, angle: -118, gravity: 1040, scalar: 0.95 });
    }
  }

  /* ---------- Fogos de artifício no hero ---------- */
  class Fireworks {
    constructor(canvas, host) {
      this.canvas = canvas;
      this.host = host;
      this.ctx = canvas.getContext('2d');
      this.rockets = [];
      this.particles = [];
      this.running = false;
      this.auto = false;
      this.autoEnabled = false;
      this.heroVisible = true;
      this.frame = 0;
      this.last = 0;
      this.nextAuto = 0;
      this.w = 1;
      this.h = 1;
      this.tick = this.tick.bind(this);
      this.resize = this.resize.bind(this);
      this.sync = this.sync.bind(this);

      this.resize();
      window.addEventListener('resize', this.resize, { passive: true });
      if ('ResizeObserver' in window) {
        this.ro = new ResizeObserver(this.resize);
        this.ro.observe(host);
      }
      if ('IntersectionObserver' in window) {
        this.io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => { this.heroVisible = entry.isIntersecting; });
          this.sync();
        }, { threshold: 0.04 });
        this.io.observe(host);
      }
      document.addEventListener('visibilitychange', this.sync);
    }

    resize() {
      const rect = this.host.getBoundingClientRect();
      this.w = Math.max(1, Math.round(rect.width));
      this.h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.last = performance.now();
      if (this.auto) this.nextAuto = this.last + 1300;
      this.frame = requestAnimationFrame(this.tick);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.frame);
      this.ctx.clearRect(0, 0, this.w, this.h);
    }

    activate() {
      this.autoEnabled = true;
      this.sync();
    }

    sync() {
      const shouldAuto = this.autoEnabled && this.heroVisible && !document.hidden && !reduceMotion;
      if (shouldAuto && !this.auto) {
        this.auto = true;
        this.nextAuto = performance.now() + 1200;
        this.start();
      } else if (!shouldAuto) {
        this.auto = false;
        if (!this.rockets.length && !this.particles.length) this.stop();
      }
    }

    addRocket(options = {}) {
      const w = this.w;
      const h = this.h;
      const x = options.x != null ? options.x : rand(0.12, 0.88) * w;
      const targetY = options.targetY != null ? options.targetY : rand(0.1, 0.46) * h;
      const gravity = 150;
      const duration = rand(0.8, 1.05);
      const travel = h + 10 - targetY;
      this.rockets.push({
        x,
        y: h + 10,
        vx: rand(-28, 28),
        vy: -(travel + 0.5 * gravity * duration * duration) / duration,
        targetY,
        gravity,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        trail: []
      });
    }

    launch(options = {}) {
      this.addRocket(options);
      this.start();
    }

    explode(x, y, primary) {
      const scale = clamp(Math.min(this.w, this.h) / 760, 0.72, 1.2);
      const count = reduceMotion ? 20 : Math.round(rand(56, 86));
      const maxSpeed = rand(175, 260) * scale;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.09, 0.09);
        const speed = (i % 7 === 0 ? rand(0.15, 0.4) : rand(0.35, 1)) * maxSpeed;
        const life = rand(0.85, 1.65) * (reduceMotion ? 0.5 : 1);
        const color = i % 5 < 2 ? primary : FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        this.particles.push({
          x, y,
          px: x, py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life,
          maxLife: life,
          color,
          size: rand(1.1, 2.4),
          gravity: 48 * scale,
          drag: rand(0.958, 0.973),
          phase: rand(0, Math.PI * 2)
        });
      }
    }

    celebrate(amount = 5) {
      for (let i = 0; i < amount; i += 1) {
        window.setTimeout(() => {
          this.launch();
        }, i * 165 + rand(0, 70));
      }
    }

    tick(now) {
      const dt = Math.min((now - this.last) / 1000, 0.034);
      this.last = now;

      if (this.auto && now >= this.nextAuto) {
        const double = Math.random() < 0.28;
        this.addRocket();
        if (double) {
          const saved = this.nextAuto;
          this.addRocket({ x: rand(0.12, 0.88) * this.w, targetY: rand(0.1, 0.5) * this.h });
          this.nextAuto = saved;
        }
        this.nextAuto = now + rand(2300, 4100);
      }

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += r.gravity * dt;

        if (r.y <= r.targetY || r.vy >= 0) {
          this.explode(r.x, Math.max(r.y, 0), r.color);
          this.rockets.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let t = 1; t < r.trail.length; t += 1) ctx.lineTo(r.trail[t].x, r.trail[t].y);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff6dd';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.px = p.x;
        p.py = p.y;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        let alpha = clamp(p.life / p.maxLife, 0, 1);
        if (p.life < 0.38) alpha *= Math.sin(p.life * 72 + p.phase) > 0 ? 1 : 0.3;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      if (this.rockets.length || this.particles.length || this.auto) {
        this.frame = requestAnimationFrame(this.tick);
      } else {
        this.running = false;
        ctx.clearRect(0, 0, this.w, this.h);
      }
    }
  }

  /* ---------- Inicialização dos efeitos ---------- */
  createStars($('#loaderStars'), window.innerWidth < 640 ? 42 : 72);
  createStars($('#heroStars'), window.innerWidth < 640 ? 46 : 88);

  const confetti = new Confetti($('#confettiCanvas'));
  const hero = $('#inicio');
  const fireworks = new Fireworks($('#fireworksCanvas'), hero);

  if (hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let pointerFrame = 0;
    let lastEvent = null;
    hero.addEventListener('pointermove', (event) => {
      if (reduceMotion) return;
      lastEvent = event;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${(lastEvent.clientX - rect.left).toFixed(1)}px`);
        hero.style.setProperty('--my', `${(lastEvent.clientY - rect.top).toFixed(1)}px`);
      });
    }, { passive: true });
  }

  window.NV = Object.assign(window.NV || {}, {
    $, $$, reduceMotion, clamp, rand, pad2,
    confetti, fireworks, hero
  });
})();
/* ==========================================================================
   02. Player de música — Fallen Down (3000m) via YouTube IFrame API
   ========================================================================== */
(() => {
  'use strict';

  const { $, clamp, pad2 } = window.NV;
  const VIDEO_ID = 'gDu-H0KVbAs';
  const VIDEO_URL = 'https://youtu.be/gDu-H0KVbAs?si=Zw5NspihKQGGCLnk';

  const playerEl = $('#musicPlayer');
  const statusEl = $('#musicStatus');
  const toggleBtn = $('#musicToggle');
  const progressEl = $('#musicProgress');
  const fillEl = $('#musicProgressFill');

  let ytPlayer = null;
  let apiRequested = false;
  let apiPlayerCreated = false;
  let isReady = false;
  let started = false;
  let playing = false;
  let hasPlayed = false;
  let needsSound = false;
  let errored = false;
  let pendingPlay = false;
  let fallbackTimer = 0;
  let progressTimer = 0;

  function setStatus(text) {
    if (!statusEl || statusEl.textContent === text) return;
    statusEl.textContent = text;
  }

  function updateToggle() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(playing));
    if (errored) {
      toggleBtn.setAttribute('aria-label', 'Abrir Fallen Down no YouTube');
    } else if (needsSound) {
      toggleBtn.setAttribute('aria-label', 'Ativar som');
    } else if (playing) {
      toggleBtn.setAttribute('aria-label', 'Pausar música');
    } else {
      toggleBtn.setAttribute('aria-label', 'Tocar música');
    }
  }

  function markPlayingUI(on) {
    playing = on;
    if (playerEl) playerEl.classList.toggle('is-playing', on);
    updateToggle();
  }

  function setNeedsSound(on) {
    needsSound = on;
    if (playerEl) playerEl.classList.toggle('needs-sound', on);
    if (on) {
      markPlayingUI(false);
      setStatus('Toque para ativar o som');
    }
    updateToggle();
  }

  function clearFallback() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = 0;
    }
  }

  // Se o navegador bloquear o som mesmo depois do clique em "Iniciar",
  // o player pulsa e pede um toque para ativar o áudio.
  function armFallback(delay = 3400) {
    clearFallback();
    fallbackTimer = window.setTimeout(() => {
      fallbackTimer = 0;
      if (started && !hasPlayed && !errored && !playing) {
        setNeedsSound(true);
      }
    }, delay);
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${pad2(s)}`;
  }

  function updateProgress() {
    if (!isReady || errored || !ytPlayer) return;
    let duration = 0;
    let current = 0;
    try {
      duration = ytPlayer.getDuration();
      current = ytPlayer.getCurrentTime();
    } catch (error) {
      return;
    }
    if (!duration || !isFinite(duration) || duration <= 0) return;
    const percent = clamp((current / duration) * 100, 0, 100);
    if (fillEl) fillEl.style.width = `${percent.toFixed(2)}%`;
    if (progressEl) {
      progressEl.setAttribute('aria-valuenow', String(Math.round(percent)));
      progressEl.setAttribute('aria-valuetext', `${formatTime(current)} de ${formatTime(duration)}`);
    }
  }

  function startProgress() {
    stopProgress();
    progressTimer = window.setInterval(updateProgress, 250);
    updateProgress();
  }

  function stopProgress() {
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = 0;
    }
  }

  function requestPlay(fromGesture) {
    if (errored) return;
    if (fromGesture) setNeedsSound(false);

    if (!isReady || !ytPlayer) {
      pendingPlay = true;
      if (!needsSound) setStatus('Carregando a música…');
      armFallback(3800);
      updateToggle();
      return;
    }

    pendingPlay = false;
    try {
      if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
      if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(74);
      ytPlayer.playVideo();
    } catch (error) {
      handleError();
      return;
    }
    if (!needsSound) setStatus('Carregando a música…');
    armFallback(fromGesture ? 3000 : 3800);
  }

  function handleError() {
    errored = true;
    pendingPlay = false;
    clearFallback();
    stopProgress();
    markPlayingUI(false);
    needsSound = false;
    if (playerEl) {
      playerEl.classList.remove('needs-sound', 'is-playing');
      playerEl.classList.add('is-error');
    }
    setStatus('Música indisponível');
    updateToggle();
  }

  function handleReady() {
    isReady = true;
    if (playerEl) playerEl.classList.remove('is-error');
    errored = false;
    if (started && (pendingPlay || !hasPlayed)) {
      requestPlay(false);
    } else {
      setStatus('Pronto pra tocar');
      updateToggle();
    }
  }

  function handleStateChange(event) {
    const state = event && event.data;
    if (state === 1) { // PLAYING
      hasPlayed = true;
      errored = false;
      pendingPlay = false;
      clearFallback();
      if (playerEl) playerEl.classList.remove('is-error');
      setNeedsSound(false);
      markPlayingUI(true);
      if (playerEl) playerEl.classList.add('is-playing');
      setStatus('Tocando agora');
      startProgress();
    } else if (state === 2) { // PAUSED
      clearFallback();
      markPlayingUI(false);
      stopProgress();
      if (hasPlayed) {
        setStatus('Música pausada');
      } else if (started) {
        setStatus(needsSound ? 'Toque para ativar o som' : 'Pronto pra tocar');
      } else {
        setStatus('Pronto pra tocar');
      }
    } else if (state === 3) { // BUFFERING
      if (hasPlayed) {
        clearFallback();
        setNeedsSound(false);
        markPlayingUI(true);
        if (playerEl) playerEl.classList.add('is-playing');
        setStatus('Tocando agora');
      } else if (started) {
        if (!needsSound) setStatus('Carregando a música…');
      }
    } else if (state === 0) { // ENDED
      try {
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      } catch (error) {
        handleError();
      }
    } else if (state === 5 || state === -1) { // CUED / unstarted
      if (!playing) {
        if (hasPlayed && started) setStatus('Música pausada');
        else if (started && !needsSound) setStatus('Carregando a música…');
      }
    }
  }

  function createPlayer() {
    if (apiPlayerCreated) return;
    apiPlayerCreated = true;
    if (!window.YT || typeof window.YT.Player !== 'function') {
      handleError();
      return;
    }
    const playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      enablejsapi: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      modestbranding: 1,
      playlist: VIDEO_ID,
      playsinline: 1,
      rel: 0
    };
    if (/^https?:$/.test(window.location.protocol)) playerVars.origin = window.location.origin;

    try {
      ytPlayer = new window.YT.Player('yt-player', {
        videoId: VIDEO_ID,
        playerVars,
        events: {
          onReady: handleReady,
          onStateChange: handleStateChange,
          onError: handleError
        }
      });
    } catch (error) {
      handleError();
    }
  }

  function loadYouTubeApi() {
    if (apiRequested) return;
    apiRequested = true;
    if (window.YT && typeof window.YT.Player === 'function') {
      createPlayer();
      return;
    }
    window.onYouTubeIframeAPIReady = createPlayer;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      if (!isReady) handleError();
    };
    document.head.appendChild(script);
  }

  function start() {
    if (started) return;
    started = true;
    if (errored) {
      updateToggle();
      return;
    }
    if (isReady) {
      requestPlay(false);
    } else {
      pendingPlay = true;
      setStatus('Carregando a música…');
      armFallback(3800);
    }
    updateToggle();
  }

  function toggle() {
    if (errored) {
      window.open(VIDEO_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!started) started = true;
    if (!isReady) {
      requestPlay(true);
      return;
    }
    if (playing) {
      clearFallback();
      try {
        ytPlayer.pauseVideo();
      } catch (error) {
        handleError();
        return;
      }
      if (hasPlayed) stopProgress();
      markPlayingUI(false);
      setStatus('Música pausada');
    } else {
      requestPlay(true);
    }
  }

  function seekFromClientX(clientX) {
    if (!isReady || errored || !ytPlayer || !progressEl) return;
    let duration = 0;
    try {
      duration = ytPlayer.getDuration();
    } catch (error) {
      return;
    }
    if (!duration || !isFinite(duration)) return;
    const rect = progressEl.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    try {
      ytPlayer.seekTo(ratio * duration, true);
    } catch (error) {
      return;
    }
    updateProgress();
  }

  if (toggleBtn) toggleBtn.addEventListener('click', toggle);

  if (progressEl) {
    progressEl.addEventListener('click', (event) => seekFromClientX(event.clientX));
    progressEl.addEventListener('keydown', (event) => {
      if (!isReady || errored || !ytPlayer) return;
      let duration = 0;
      let current = 0;
      try {
        duration = ytPlayer.getDuration();
        current = ytPlayer.getCurrentTime();
      } catch (error) {
        return;
      }
      if (!duration || !isFinite(duration)) return;
      const step = Math.max(5, duration * 0.05);
      let target = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') target = Math.min(duration - 0.5, current + step);
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') target = Math.max(0, current - step);
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = Math.max(0, duration - 1);
      if (target == null) return;
      event.preventDefault();
      try { ytPlayer.seekTo(target, true); } catch (error) { return; }
      updateProgress();
    });
  }

  // Fallback: qualquer toque/clique na página ativa o som quando ele foi bloqueado.
  document.addEventListener('pointerdown', (event) => {
    if (!needsSound || playing || errored) return;
    if (event.target instanceof Element && event.target.closest('#musicToggle')) return;
    requestPlay(true);
  }, true);

  updateToggle();
  setStatus('Quer ouvir?');
  window.setTimeout(loadYouTubeApi, 350);

  window.NV.music = {
    start,
    toggle,
    debug: () => ({
      apiRequested, apiPlayerCreated, isReady, started, playing, hasPlayed,
      needsSound, errored, pendingPlay
    })
  };
})();
/* ==========================================================================
   03. Loader de abertura (portão → barra de progresso → Feliz Ano Novo)
   ========================================================================== */
(() => {
  'use strict';

  const { $, clamp, reduceMotion, confetti, fireworks } = window.NV;
  const loader = $('#loader');
  const gate = $('#loaderGate');
  const startBtn = $('#startBtn');
  const inner = $('.loader__inner', loader);
  const completeEl = $('#loaderComplete');
  const percentEl = $('#loaderPercent');
  const barEl = $('#loaderBar');
  const fillEl = $('#loaderBarFill');
  const statusEl = $('#loaderStatus');
  const site = $('#site');
  const player = $('#musicPlayer');
  const heroTitle = $('#heroTitle');

  let started = false;
  let finished = false;
  let revealed = false;

  const TIMELINE = [
    { t: 0.00, v: 0,  s: 'Acendendo as luzes…' },
    { t: 0.13, v: 15, s: 'Abrindo o álbum de 2026…' },
    { t: 0.31, v: 39, s: 'Revelando as fotos…' },
    { t: 0.48, v: 58, s: 'Afinando Fallen Down…' },
    { t: 0.66, v: 77, s: 'Guardando os desejos no céu…' },
    { t: 0.84, v: 93, s: 'Contando os últimos segundos…' },
    { t: 1.00, v: 100, s: 'Tudo pronto para a virada ✦' }
  ];
  const DURATION = reduceMotion ? 2400 : 4800;

  function lockSite(locked) {
    if (site) {
      site.inert = locked;
      if (locked) site.setAttribute('aria-hidden', 'true');
      else site.removeAttribute('aria-hidden');
    }
    if (player) {
      player.inert = locked;
      if (locked) player.setAttribute('aria-hidden', 'true');
      else player.removeAttribute('aria-hidden');
    }
  }

  function setProgress(value, label) {
    const safe = clamp(Math.round(value), 0, 100);
    if (percentEl) percentEl.textContent = String(safe);
    if (fillEl) fillEl.style.width = `${safe}%`;
    if (barEl) barEl.setAttribute('aria-valuenow', String(safe));
    if (statusEl && label && statusEl.textContent !== label) statusEl.textContent = label;
  }

  function finishLoading() {
    if (finished) return;
    finished = true;
    setProgress(100, 'Tudo pronto para a virada ✦');
    loader.classList.remove('is-loading');
    loader.classList.add('is-complete');
    if (completeEl) completeEl.removeAttribute('aria-hidden');

    confetti.celebrate();
    window.setTimeout(() => {
      confetti.burst({ x: 0.5, y: 0.42, count: 64, spread: 86, power: 900, gravity: 900, scalar: 0.9 });
    }, 520);
    window.setTimeout(() => {
      confetti.burst({ x: 0.2, y: 0.2, count: 42, spread: 100, power: 720, gravity: 820, scalar: 0.85 });
      confetti.burst({ x: 0.8, y: 0.2, count: 42, spread: 100, power: 720, gravity: 820, scalar: 0.85 });
    }, 1300);

    window.setTimeout(revealSite, reduceMotion ? 2500 : 4000);
  }

  function runProgress() {
    setProgress(0, TIMELINE[0].s);
    const startedAt = performance.now();

    function frame(now) {
      const t = clamp((now - startedAt) / DURATION, 0, 1);
      let a = TIMELINE[0];
      let b = TIMELINE[TIMELINE.length - 1];
      for (let i = 0; i < TIMELINE.length - 1; i += 1) {
        if (t >= TIMELINE[i].t && t <= TIMELINE[i + 1].t) {
          a = TIMELINE[i];
          b = TIMELINE[i + 1];
          break;
        }
      }
      const span = b.t - a.t || 1;
      const local = clamp((t - a.t) / span, 0, 1);
      const eased = local < 0.5
        ? 2 * local * local
        : 1 - Math.pow(-2 * local + 2, 2) / 2;
      const value = t >= 1 ? 100 : a.v + (b.v - a.v) * eased;
      setProgress(value, a.s);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        finishLoading();
      }
    }

    requestAnimationFrame(frame);
  }

  function revealSite() {
    if (revealed) return;
    revealed = true;
    loader.classList.add('is-leaving');
    document.body.classList.remove('is-locked');
    document.body.classList.add('is-loaded');
    lockSite(false);
    fireworks.activate();

    if (heroTitle) {
      heroTitle.setAttribute('tabindex', '-1');
      window.setTimeout(() => heroTitle.focus({ preventScroll: true }), 900);
    }
    window.setTimeout(() => {
      loader.hidden = true;
      loader.setAttribute('aria-hidden', 'true');
    }, 1200);
  }

  function startExperience() {
    if (started) return;
    started = true;
    if (window.NV.music) window.NV.music.start();

    gate.classList.add('is-leaving');
    gate.setAttribute('aria-hidden', 'true');
    loader.classList.add('is-loading');
    window.setTimeout(() => {
      if (inner) inner.focus({ preventScroll: true });
    }, 120);
    runProgress();
  }

  lockSite(true);
  if (completeEl) completeEl.setAttribute('aria-hidden', 'true');
  if (inner) inner.setAttribute('tabindex', '-1');
  if (startBtn) startBtn.addEventListener('click', startExperience);
  window.setTimeout(() => {
    if (!started && startBtn && !document.body.classList.contains('is-loaded')) {
      startBtn.focus({ preventScroll: true });
    }
  }, 120);

  // Mantém o foco dentro da abertura enquanto o site ainda está bloqueado.
  document.addEventListener('keydown', (event) => {
    if (revealed || event.key !== 'Tab') return;
    event.preventDefault();
    if (!started && startBtn) startBtn.focus({ preventScroll: true });
    else if (inner) inner.focus({ preventScroll: true });
  });

  window.NV.loader = {
    debug: () => ({ started, finished, revealed })
  };
})();

/* ==========================================================================
   04. Lightbox das fotos (dialog nativo, teclado e swipe)
   ========================================================================== */
(() => {
  'use strict';

  const { $, $$, pad2 } = window.NV;
  const dialog = $('#lightbox');
  const img = $('#lightboxImg');
  const captionEl = $('#lightboxCaption');
  const counterEl = $('#lightboxCounter');
  const closeBtn = $('#lightboxClose');
  const prevBtn = $('#lightboxPrev');
  const nextBtn = $('#lightboxNext');
  const figure = $('.lightbox__figure', dialog);
  if (!dialog || !img) return;

  const photos = $$('.moment')
    .map((el) => {
      const thumb = el.querySelector('img');
      return {
        id: Number(el.dataset.photo),
        full: el.dataset.full || '',
        caption: el.dataset.caption || '',
        alt: thumb ? thumb.alt : ''
      };
    })
    .filter((photo) => photo.full)
    .sort((a, b) => a.id - b.id);

  const indexById = new Map(photos.map((photo, i) => [photo.id, i]));
  let current = 0;
  let lastTrigger = null;
  let touchStart = null;
  const preloaded = new Set();

  function preload(offset) {
    const photo = photos[(current + offset + photos.length) % photos.length];
    if (!photo || preloaded.has(photo.full)) return;
    preloaded.add(photo.full);
    const image = new Image();
    image.src = photo.full;
  }

  function render(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    img.classList.add('is-loading');
    img.src = photo.full;
    const baseAlt = photo.alt || 'Foto da nossa turma';
    img.alt = `${baseAlt} (foto ${current + 1} de ${photos.length})`;
    if (captionEl) captionEl.textContent = photo.caption;
    if (counterEl) counterEl.textContent = `${pad2(current + 1)} / ${pad2(photos.length)}`;
    if (img.complete && img.naturalWidth > 0) img.classList.remove('is-loading');
    preload(1);
    preload(-1);
  }

  function openLightbox(index, trigger) {
    lastTrigger = trigger || null;
    render(index);
    document.documentElement.classList.add('has-modal');
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!dialog.open) return;
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      handleClosed();
    }
  }

  function handleClosed() {
    document.documentElement.classList.remove('has-modal');
    img.classList.remove('is-loading');
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  $$('.polaroid, .moment').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const index = indexById.get(Number(trigger.dataset.photo));
      if (index == null) return;
      openLightbox(index, trigger);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => render(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => render(current + 1));

  img.addEventListener('load', () => img.classList.remove('is-loading'));
  img.addEventListener('error', () => img.classList.remove('is-loading'));

  dialog.addEventListener('close', handleClosed);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeLightbox();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      render(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      render(current + 1);
    } else if (event.key === 'Escape') {
      // O cancelamento nativo do <dialog> já fecha e dispara "close".
    }
  });

  if (figure) {
    figure.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      touchStart = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    figure.addEventListener('pointerup', (event) => {
      if (!touchStart) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        render(current + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
    figure.addEventListener('pointercancel', () => { touchStart = null; }, { passive: true });
  }

  window.NV.lightbox = {
    open: (id) => {
      const index = indexById.get(Number(id));
      if (index != null) openLightbox(index, null);
    },
    close: closeLightbox,
    debug: () => ({ open: dialog.open, current, total: photos.length })
  };
})();
/* ==========================================================================
   05. Céu de desejos (localStorage, sem innerHTML com texto do usuário)
   ========================================================================== */
(() => {
  'use strict';

  const { $, $$, clamp, confetti } = window.NV;
  const STORAGE_KEY = 'nossa-virada-2027-desejos';
  const MAX_LENGTH = 70;
  const MAX_USER_WISHES = 24;
  const DEFAULT_HINT = 'Máximo de 70 caracteres. Fica salvo só neste navegador.';
  const DEFAULT_WISHES = [
    'saúde e paz pra quem a gente ama',
    'mais rolês com a nossa turma',
    'coragem pra viver coisas novas',
    'um 2027 leve e cheio de luz'
  ];

  const form = $('#wishForm');
  const input = $('#wishInput');
  const hint = $('#wishHint');
  const list = $('#wishList');
  const countEl = $('#wishCount');
  const sky = $('.wish-sky');
  if (!form || !input || !list) return;

  let userWishes = loadWishes();
  let feedbackLocked = false;

  function clean(text) {
    return String(text).replace(/\s+/g, ' ').trim();
  }

  function loadWishes() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => typeof item === 'string')
        .map(clean)
        .filter(Boolean)
        .map((item) => item.slice(0, MAX_LENGTH))
        .slice(0, MAX_USER_WISHES);
    } catch (error) {
      return [];
    }
  }

  function saveWishes() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userWishes));
    } catch (error) {
      // Sem localStorage (modo privado restrito): os desejos valem só nesta visita.
    }
  }

  function setHint(text, state) {
    if (!hint) return;
    hint.textContent = text;
    hint.classList.toggle('is-error', state === 'error');
    hint.classList.toggle('is-success', state === 'success');
  }

  function shakeInput() {
    input.classList.remove('is-shake');
    // Força o navegador a reiniciar a animação.
    void input.offsetWidth;
    input.classList.add('is-shake');
  }

  function updateCount() {
    const total = DEFAULT_WISHES.length + userWishes.length;
    if (countEl) countEl.textContent = `${total} ${total === 1 ? 'desejo' : 'desejos'}`;
  }

  function buildWish(text, isUser, index, isNew) {
    const item = document.createElement('li');
    item.className = `wish${isUser ? ' wish--user' : ''}${isNew ? ' is-new' : ''}`;
    const rotation = ((index * 37) % 9 - 4) * 0.42;
    item.style.setProperty('--r', `${rotation.toFixed(2)}deg`);

    const star = document.createElement('span');
    star.className = 'wish__star';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '✦';
    item.appendChild(star);

    const label = document.createElement('span');
    label.className = 'wish__text';
    label.textContent = text;
    item.appendChild(label);

    if (isUser) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'wish__remove';
      remove.dataset.index = String(index);
      remove.setAttribute('aria-label', `Remover desejo: ${text}`);
      remove.title = 'Remover desejo';
      remove.textContent = '×';
      item.appendChild(remove);
    }
    return item;
  }

  function renderWishes(newWish) {
    list.textContent = '';
    const fragment = document.createDocumentFragment();
    DEFAULT_WISHES.forEach((text, index) => {
      fragment.appendChild(buildWish(text, false, index, false));
    });
    userWishes.forEach((text, index) => {
      const isNew = newWish != null && index === userWishes.length - 1 && text === newWish;
      fragment.appendChild(buildWish(text, true, index, isNew));
    });
    list.appendChild(fragment);
    updateCount();
  }

  function celebrateWish() {
    if (!sky || !confetti) return;
    const rect = sky.getBoundingClientRect();
    if (rect.width === 0) return;
    const x = clamp((rect.left + rect.width * 0.5) / window.innerWidth, 0.12, 0.88);
    const y = clamp((rect.top + rect.height * 0.32) / window.innerHeight, 0.15, 0.8);
    confetti.burst({ x, y, count: 38, spread: 100, power: 560, gravity: 680, scalar: 0.7 });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const wish = clean(input.value);

    if (!wish) {
      setHint('Escreva um desejo antes de pendurar ✦', 'error');
      feedbackLocked = true;
      shakeInput();
      input.focus({ preventScroll: true });
      return;
    }
    if (wish.length > MAX_LENGTH) {
      setHint(`O desejo pode ter no máximo ${MAX_LENGTH} caracteres.`, 'error');
      feedbackLocked = true;
      shakeInput();
      return;
    }
    if (DEFAULT_WISHES.includes(wish) || userWishes.includes(wish)) {
      setHint('Esse desejo já está no céu ✦', 'error');
      feedbackLocked = true;
      shakeInput();
      return;
    }
    if (userWishes.length >= MAX_USER_WISHES) {
      setHint('O céu tá cheio! Remova algum desejo pra adicionar outro.', 'error');
      feedbackLocked = true;
      shakeInput();
      return;
    }

    userWishes.push(wish);
    saveWishes();
    input.value = '';
    renderWishes(wish);
    feedbackLocked = true;
    setHint('Desejo pendurado no céu ✦', 'success');
    celebrateWish();
  });

  input.addEventListener('input', () => {
    feedbackLocked = false;
    input.classList.remove('is-shake');
    const length = input.value.length;
    if (length === 0) setHint(DEFAULT_HINT, '');
    else setHint(`${MAX_LENGTH - length} ${MAX_LENGTH - length === 1 ? 'caractere restante' : 'caracteres restantes'}.`, '');
  });

  list.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('.wish__remove') : null;
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= userWishes.length) return;
    userWishes.splice(index, 1);
    saveWishes();
    renderWishes();
    feedbackLocked = true;
    setHint('Desejo removido do céu.', 'success');
    input.focus({ preventScroll: true });
  });

  $$('.chip', form.parentElement || document).forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.wish || '';
      input.focus({ preventScroll: true });
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });

  renderWishes();
  setHint(DEFAULT_HINT, '');

  window.NV.wishes = {
    debug: () => ({ userWishes: userWishes.slice(), total: DEFAULT_WISHES.length + userWishes.length })
  };
})();

/* ==========================================================================
   06. Contagem regressiva para 01/01/2027 00:00 (horário local)
   ========================================================================== */
(() => {
  'use strict';

  const { $, pad2, confetti, fireworks, reduceMotion } = window.NV;
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const clock = $('#countdownClock');
  const els = {
    days: $('#cdDays'),
    hours: $('#cdHours'),
    minutes: $('#cdMinutes'),
    seconds: $('#cdSeconds')
  };
  const note = $('#countdownNote');
  const heroCountdown = $('#heroCountdown');
  let celebrated = false;

  function setNumber(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function updateCountdown() {
    const diff = target - Date.now();

    if (diff <= 0) {
      setNumber(els.days, '00');
      setNumber(els.hours, '00');
      setNumber(els.minutes, '00');
      setNumber(els.seconds, '00');
      if (note) note.textContent = 'A virada chegou! Que 2027 seja leve, brilhante e cheio de gente boa. ✦';
      if (heroCountdown) heroCountdown.textContent = 'A virada chegou — Feliz Ano Novo 2027!';
      if (clock) clock.setAttribute('aria-label', 'A virada chegou. Feliz Ano Novo 2027!');
      if (!celebrated) {
        celebrated = true;
        if (confetti) confetti.celebrate();
        const loaderState = window.NV.loader ? window.NV.loader.debug() : null;
        if (fireworks && loaderState && loaderState.revealed) fireworks.celebrate(reduceMotion ? 2 : 6);
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setNumber(els.days, pad2(days));
    setNumber(els.hours, pad2(hours));
    setNumber(els.minutes, pad2(minutes));
    setNumber(els.seconds, pad2(seconds));

    if (clock) {
      clock.setAttribute('aria-label', `Faltam ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos para 2027`);
    }

    if (heroCountdown) {
      let text;
      if (days >= 2) text = `Faltam ${days} dias para a virada`;
      else if (days === 1) text = 'Falta 1 dia para a virada';
      else if (hours >= 2) text = `Faltam ${hours} horas para a virada`;
      else if (hours === 1) text = 'Falta 1 hora para a virada';
      else if (minutes >= 2) text = `Faltam ${minutes} minutos para a virada`;
      else if (minutes === 1) text = 'Falta 1 minuto para a virada';
      else text = 'É quase meia-noite…';
      if (heroCountdown.textContent !== text) heroCountdown.textContent = text;
    }
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
})();

/* ==========================================================================
   07. Revelação ao rolar, botão de fogos e pequenos ajustes
   ========================================================================== */
(() => {
  'use strict';

  const { $, $$, confetti, fireworks, reduceMotion } = window.NV;

  // Revelação progressiva das seções ao entrar na viewport.
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Botão "Soltar fogos" do hero.
  const fireworksBtn = $('#fireworksBtn');
  if (fireworksBtn) {
    fireworksBtn.addEventListener('click', () => {
      const count = reduceMotion ? 2 : 6;
      fireworks.celebrate(count);
      const rect = fireworksBtn.getBoundingClientRect();
      confetti.burst({
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
        count: 46,
        spread: 85,
        power: 760,
        gravity: 920,
        scalar: 0.82
      });
    });
  }
})();
/* ==========================================================================
   08. Player compacto no hero (tablet/celular) e barra completa ao rolar
   ========================================================================== */
(() => {
  'use strict';

  const { $ } = window.NV;
  const player = $('#musicPlayer');
  const hero = $('#inicio');
  if (!player || !hero) return;

  let frame = 0;

  function update() {
    frame = 0;
    const heroBottom = hero.getBoundingClientRect().bottom;
    const compactViewport = window.innerWidth <= 1080;
    const threshold = window.innerHeight * (window.innerWidth <= 760 ? 0.5 : 0.45);
    player.classList.toggle('player--mini', compactViewport && heroBottom > threshold);
  }

  function requestUpdate() {
    if (frame) return;
    frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();

  window.NV.playerMode = {
    debug: () => ({ mini: player.classList.contains('player--mini') })
  };
})();
