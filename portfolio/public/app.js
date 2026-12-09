(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  const escapeHtml = (value = '') =>
    String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const initials = (title) =>
    title.split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

  const FALLBACK_STACK = ['Java', 'Spring Boot', 'Spring Data JPA', 'React', 'TypeScript', 'MySQL', 'APIs REST', 'JavaScript', 'Git'];

  /* ------------------------------------------------------------------
     Fundo interativo: a imagem vira pontos azuis que reagem ao cursor.
     O "mundo" respira, recebe uma luz em órbita e partículas de dados.
     Para trocar a imagem, substitua public/img/hero.jpg.
  ------------------------------------------------------------------ */
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin((i / 1024) * Math.PI * 2);

  function initBackground() {
    const canvas = $('#bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    // Limitar o DPR reduz muito a área de pintura em telas retina sem
    // diferença perceptível para pontos pequenos.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const FRAME_MS = 1000 / 30; // teto de 30 fps: suficiente para o fundo

    let W = 0, H = 0, cell = 10, cols = 0, rows = 0;
    let lum = null, phaseA = null, phaseB = null, ox = null, oy = null, vx = null, vy = null;
    let particles = [];
    let ready = false, imageFailed = false;
    let startTime = 0, lastRender = 0, rafId = 0;
    const pointer = { x: -9999, y: -9999, last: 0, pulse: 0 };

    const COLORS = [
      'rgba(47, 122, 201, 0.38)',
      'rgba(70, 165, 240, 0.6)',
      'rgba(126, 214, 255, 0.8)',
      'rgba(220, 246, 255, 0.95)'
    ];

    function buildParticles() {
      const count = Math.min(64, Math.max(18, Math.round((W * H) / 34000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.3 + 0.4,
        speed: Math.random() * 0.22 + 0.07,
        drift: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2
      }));
    }

    function sampleImage() {
      const area = W * H;
      // Limita o total de pontos para manter o custo por quadro estável,
      // mesmo em monitores grandes / ultrawide.
      const target = W < 700 ? 2400 : 6200;
      cell = Math.max(W < 700 ? 13 : 9, Math.ceil(Math.sqrt(area / target)));
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });

      if (!imageFailed && img.complete && img.naturalWidth) {
        if (W < 800) {
          // Celular: o planeta fica na parte de cima, com zoom na rede.
          const scale = (cols * 1.9) / img.width;
          const dw = img.width * scale;
          const dh = img.height * scale;
          octx.drawImage(img, cols * 0.5 - dw * 0.62, rows * 0.3 - dh * 0.52, dw, dh);
        } else {
          const scale = Math.max(cols / img.width, rows / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          octx.drawImage(img, -(dw - cols) * 0.62, -(dh - rows) * 0.5, dw, dh);
        }
      }

      let data = null;
      try {
        data = octx.getImageData(0, 0, cols, rows).data;
      } catch {
        data = null;
      }

      const n = cols * rows;
      lum = new Float32Array(n);
      phaseA = new Uint16Array(n);
      phaseB = new Uint16Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          if (data && !imageFailed) {
            const p = i * 4;
            const l = (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114) / 255;
            const v = Math.max(0, Math.min(1, (l - 0.09) / 0.45));
            lum[i] = Math.pow(v, 1.15);
          } else {
            // Fallback procedural: um globo de pontos caso a imagem falhe.
            const dx = (x - cols * 0.62) / cols;
            const dy = (y - rows * 0.5) / rows;
            const d = Math.hypot(dx, dy);
            lum[i] = d < 0.42 ? (1 - d / 0.42) * 0.9 : 0;
          }
          phaseA[i] = (x * 73 + y * 151) & 1023;
          phaseB[i] = (x * 191 + y * 37) & 1023;
        }
      }
      buildParticles();
      ready = true;
    }

    function drawParticles(now, dt) {
      ctx.globalCompositeOperation = 'lighter';
      const active = now - pointer.last < 220;

      if (active) {
        ctx.lineWidth = 0.8;
        for (const p of particles) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d > 190) continue;
          ctx.strokeStyle = `rgba(126, 214, 255, ${(1 - d / 190) * 0.22})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      for (const p of particles) {
        p.y -= p.speed * dt * 0.06;
        p.x += p.drift * dt * 0.004;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;

        const twinkle = 0.5 + 0.5 * Math.sin(now * 0.0012 + p.phase);
        const alpha = 0.14 + twinkle * 0.2;
        ctx.fillStyle = `rgba(126, 214, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }

    }

    function draw(now) {
      if (!ready) return;

      const dt = Math.min(50, now - (draw.last || now));
      draw.last = now;

      const intro = reduceMotion ? 1 : Math.min(1, (now - startTime) / 2200);
      const active = !reduceMotion && now - pointer.last < 220;
      const t = now * 0.001;
      const R = 150 + pointer.pulse * 90;
      const R2 = R * R;
      const force = 2.4 + pointer.pulse * 3;
      const centerX = W * 0.62;
      const centerY = H * 0.5;
      const diag = Math.hypot(W, H);
      const swayA = Math.floor(now * 0.04) & 1023;
      const swayB = Math.floor(now * 0.03) & 1023;
      const lightX = centerX + Math.cos(t * 0.25) * W * 0.13;
      const lightY = centerY + Math.sin(t * 0.18) * H * 0.09;

      ctx.clearRect(0, 0, W, H);
      drawParticles(now, dt);

      ctx.globalCompositeOperation = 'lighter';
      const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];

      for (let r = 0; r < rows; r++) {
        const hy = (r + 0.5) * cell;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const l = lum[i];
          if (l < 0.055) continue;
          const hx = (c + 0.5) * cell;

          if (active) {
            const dx = hx + ox[i] - pointer.x;
            const dy = hy + oy[i] - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 1;
              const f = (1 - d / R) ** 2 * force;
              vx[i] += (dx / d) * f;
              vy[i] += (dy / d) * f;
            }
          }
          if (!reduceMotion) {
            vx[i] -= ox[i] * 0.06;
            vy[i] -= oy[i] * 0.06;
            vx[i] *= 0.84;
            vy[i] *= 0.84;
            ox[i] += vx[i];
            oy[i] += vy[i];
          }

          const x = hx + ox[i] + (reduceMotion ? 0 : SIN[(phaseA[i] + swayA) & 1023] * 2.1);
          const y = hy + oy[i] + (reduceMotion ? 0 : SIN[(phaseB[i] + swayB) & 1023] * 1.5);

          let s = 1;
          if (intro < 1) {
            const dist = Math.hypot(hx - centerX, hy - centerY) / diag;
            const st = Math.min(1, Math.max(0, (intro * 1.7 - dist * 1.25) * 2.2));
            s = 1 - (1 - st) ** 3;
          }

          // Luz que orbita o globo, dando vida à "rede".
          const ldx = x - lightX;
          const ldy = y - lightY;
          const light = Math.max(0, 1 - (ldx * ldx + ldy * ldy) / 90000) * 0.32;
          const bright = Math.min(1, l + light);
          const bucket = bright > 0.72 ? 3 : bright > 0.48 ? 2 : bright > 0.26 ? 1 : 0;

          const radius = cell * 0.44 * Math.pow(l, 0.72) * s;
          if (radius < 0.25) continue;
          const path = paths[bucket];
          path.moveTo(x + radius, y);
          path.arc(x, y, radius, 0, 6.2832);
        }
      }

      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = COLORS[b];
        ctx.fill(paths[b]);
      }

      pointer.pulse *= 0.94;
      if (!reduceMotion && pointer.pulse > 0.02) {
        ctx.strokeStyle = `rgba(126, 214, 255, ${pointer.pulse * 0.3})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, (1 - pointer.pulse) * 150 + 8, 0, 6.2832);
        ctx.stroke();
      }
    }

    const offstage = () => window.scrollY > H * 1.2;

    function loop(now) {
      rafId = 0;
      if (document.hidden || !ready) return;
      // Fora do herói o fundo praticamente não aparece: pausamos o desenho
      // até o usuário rolar de volta para cima.
      if (offstage()) return;
      if (now - lastRender < FRAME_MS) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      lastRender = now;
      draw(now);
      rafId = requestAnimationFrame(loop);
    }

    function ensureLoop() {
      if (reduceMotion || rafId) return;
      rafId = requestAnimationFrame(loop);
    }

    function setup() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sampleImage();
    }

    // O fundo escurece conforme a página desce, para o texto ficar legível.
    let fadeRaf = 0;
    const applyFade = () => {
      fadeRaf = 0;
      const p = Math.min(1, window.scrollY / (window.innerHeight * 0.55));
      const top = window.innerWidth < 800 ? 0.55 : 0.86;
      canvas.style.opacity = String(top * (1 - p * 0.84));
      if (!offstage()) ensureLoop();
    };
    const fadeOnScroll = () => {
      if (fadeRaf) return;
      fadeRaf = requestAnimationFrame(applyFade);
    };
    applyFade();
    window.addEventListener('scroll', fadeOnScroll, { passive: true });

    if (!reduceMotion) {
      window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.last = performance.now();
        ensureLoop();
      }, { passive: true });

      window.addEventListener('pointerdown', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.last = performance.now();
        pointer.pulse = 1;
        ensureLoop();
      }, { passive: true });

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) ensureLoop();
      });
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setup();
        fadeOnScroll();
        startTime = performance.now() - 2400;
        ensureLoop();
        if (reduceMotion) draw(performance.now());
      }, 150);
    });

    img.onload = () => {
      setup();
      startTime = performance.now();
      if (reduceMotion) draw(performance.now());
      else ensureLoop();
    };
    img.onerror = () => {
      imageFailed = true;
      setup();
      startTime = performance.now() - 2400;
      if (reduceMotion) draw(performance.now());
      else ensureLoop();
    };
    img.src = 'img/hero.jpg';
  }

  /* ------------------------------ Revelações ------------------------------ */
  let revealObserver = null;

  function applyStagger(root = document) {
    const parents = [];
    if (root.matches && root.matches('[data-stagger]')) parents.push(root);
    parents.push(...root.querySelectorAll('[data-stagger]'));
    parents.forEach((parent) => {
      [...parent.children].forEach((el, i) => {
        el.setAttribute('data-reveal', '');
        el.style.setProperty('--d', `${Math.min(i * 90, 450)}ms`);
      });
    });
  }

  function observeReveals(root = document) {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      $$('[data-reveal]', root).forEach((el) => el.classList.add('in'));
      if (root.matches && root.matches('[data-reveal]')) root.classList.add('in');
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    }
    $$('[data-reveal]:not(.in)', root).forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------ Projetos ------------------------------ */
  let projects = [];
  const repoStats = new Map();

  function createCover(project) {
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.dataset.pattern = project.pattern || 'grid';
    cover.innerHTML = project.image
      ? `<img src="${escapeHtml(project.image)}" alt="" loading="lazy">`
      : `<b>${escapeHtml(initials(project.title))}</b>`;
    return cover;
  }

  function renderProjects() {
    const list = $('#projects');
    if (!list) return;
    list.replaceChildren();
    projects.forEach((project, index) => {
      const item = document.createElement('li');
      item.setAttribute('data-reveal', '');
      item.style.setProperty('--d', `${Math.min(index * 110, 550)}ms`);

      const tile = document.createElement('button');
      tile.className = 'tile';
      tile.type = 'button';
      tile.setAttribute('aria-haspopup', 'dialog');
      tile.append(createCover(project));

      const cap = document.createElement('div');
      cap.className = 'tile-cap';
      cap.innerHTML = `<h3>${escapeHtml(project.title)}</h3><span>${escapeHtml((project.tags || []).slice(0, 2).join(', '))}</span>`;
      tile.append(cap);
      tile.addEventListener('click', () => openModal(index));

      item.append(tile);
      list.append(item);
    });
    observeReveals(list);
    initTilt(list);
  }

  const modal = $('#modal');
  function openModal(index) {
    const project = projects[index];
    if (!project || !modal) return;
    const body = $('#modal-body');
    const highlights = (project.highlights || []).length
      ? `<ul>${project.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
      : '';
    const links = (project.links || [])
      .map((l) => `<a class="btn primary" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a>`)
      .join('');

    body.innerHTML = `
      <div class="modal-cover"></div>
      <div class="modal-text">
        <h3 id="modal-title">${escapeHtml(project.title)}</h3>
        <div class="tags">${(project.tags || []).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>
        <p>${escapeHtml(project.summary)}</p>
        ${highlights}
        <p class="modal-meta">${escapeHtml(statsText(project.repo))}</p>
        <div class="actions">${links}</div>
      </div>`;
    $('.modal-cover', body).append(createCover(project));
    modal.showModal();
    modal.scrollTop = 0;
  }

  const modalClose = $('#modal-close');
  if (modalClose) modalClose.addEventListener('click', () => modal.close());
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  function statsText(repoName) {
    const repo = repoStats.get(repoName);
    if (!repo) return '';
    const fmt = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
    const parts = [];
    if (repo.language) parts.push(repo.language);
    if (repo.stars > 0) parts.push(repo.stars === 1 ? '1 estrela' : `${repo.stars} estrelas`);
    if (repo.pushedAt) parts.push(`atualizado em ${fmt.format(new Date(repo.pushedAt))}`);
    return parts.join(', ');
  }

  /* --------------------------- Outras seções --------------------------- */
  function renderStack(stack = []) {
    const box = $('#stack');
    if (!box) return;
    box.innerHTML = stack
      .map((g) => `<div><h3>${escapeHtml(g.group)}</h3><ul>${g.items.map((i) => `<li class="chip">${escapeHtml(i)}</li>`).join('')}</ul></div>`)
      .join('');
    applyStagger(box);
    observeReveals(box);
  }

  function renderTicker(stack = []) {
    const track = $('#ticker-track');
    if (!track) return;
    const items = stack.flatMap((g) => g.items || []);
    const list = items.length ? items : FALLBACK_STACK;
    const row = list
      .map((item) => `<span class="ticker-item">${escapeHtml(item)}<i aria-hidden="true"></i></span>`)
      .join('');
    track.innerHTML = row + row;
  }

  let toastTimer;
  function showToast(message) {
    const toast = $('#live');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function setupEmail(email) {
    if (!email) return;
    const button = $('#copy-email');
    if (!button) return;
    button.hidden = false;
    button.textContent = 'Copiar e-mail';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        button.textContent = 'E-mail copiado';
        showToast('E-mail copiado para a área de transferência');
      } catch {
        window.location.href = `mailto:${email}`;
        return;
      }
      setTimeout(() => { button.textContent = 'Copiar e-mail'; }, 2200);
    });
  }

  function setupCounters() {
    const box = $('.counters');
    if (!box) return () => false;
    let done = false;
    const run = () => {
      done = true;
      $$('[data-count]', box).forEach((el) => {
        const target = Number(el.dataset.count);
        if (reduceMotion) { el.textContent = target; return; }
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / 1400);
          el.textContent = Math.round(target * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };
    if (!('IntersectionObserver' in window)) { run(); return () => done; }
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting && !done) { run(); obs.disconnect(); }
    }, { threshold: 0.4 }).observe(box);
    return () => done;
  }

  function initSpotlight() {
    // Lê o layout no máximo uma vez por quadro, e não a cada evento.
    let pending = null;
    let raf = 0;
    document.addEventListener('pointermove', (e) => {
      pending = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const ev = pending;
        pending = null;
        if (!ev || !(ev.target instanceof Element)) return;
        const card = ev.target.closest('.about-side, .service-grid article, .tile');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${ev.clientX - rect.left}px`);
        card.style.setProperty('--my', `${ev.clientY - rect.top}px`);
      });
    }, { passive: true });
  }

  function initCursor() {
    const glow = $('.cursor-glow');
    if (!glow || !finePointer || reduceMotion) return;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const loop = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      // Para de animar quando o brilho alcança o cursor (economiza quadros).
      if (Math.abs(tx - cx) < 0.2 && Math.abs(ty - cy) < 0.2) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      glow.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    window.addEventListener('blur', () => glow.classList.remove('on'));
  }

  function initTilt(root = document) {
    if (!finePointer || reduceMotion) return;
    $$('.tile', root).forEach((tile) => {
      if (tile.dataset.tilt) return;
      tile.dataset.tilt = '1';
      tile.addEventListener('pointermove', (e) => {
        const rect = tile.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        tile.classList.add('tilting');
        tile.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-5px) scale(1.012)`;
      });
      tile.addEventListener('pointerleave', () => {
        tile.classList.remove('tilting');
        tile.style.transform = '';
      });
    });
  }

  function initRipple() {
    document.addEventListener('pointerdown', (e) => {
      if (!(e.target instanceof Element)) return;
      const target = e.target.closest('.btn, .tile, .social a');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.append(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  }

  function setupChrome() {
    const header = $('#top');
    const progress = $('#progress');
    const nav = $('#nav');
    const btn = $('#menu-btn');
    if (!header || !nav || !btn) return;

    let lastY = window.scrollY;
    let stopTimer;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      header.classList.toggle('scrolled', y > 24);

      if (!nav.classList.contains('open')) {
        if (y > 700 && y > lastY) header.classList.add('hide');
        if (y <= 700 || y < lastY) header.classList.remove('hide');
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => header.classList.remove('hide'), 280);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Fechar' : 'Menu';
      if (open) header.classList.remove('hide');
      else if (nav.contains(document.activeElement)) btn.focus();
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', (e) => {
      const open = !nav.classList.contains('open');
      setMenu(open);
      if (open && e.detail === 0) requestAnimationFrame(() => nav.querySelector('a')?.focus());
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 800 && nav.classList.contains('open')) setMenu(false);
    });

    const links = $$('#nav a');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => observer.observe(s));

    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* -------------------------------- Início -------------------------------- */
  async function init() {
    setupChrome();
    initBackground();
    initCursor();
    initSpotlight();
    initRipple();
    applyStagger(document);
    document.documentElement.classList.add('reveal-ready');
    observeReveals(document);
    const countersDone = setupCounters();
    renderTicker();
    initTilt(document);

    try {
      const response = await fetch('portfolio.json');
      const data = await response.json();
      projects = data.projects || [];
      renderTicker(data.stack || []);
      renderProjects();
      renderStack(data.stack);
      setupEmail(data.email);
      if (data.repoCountFallback) $('#repo-count').dataset.count = data.repoCountFallback;
    } catch (error) {
      $('#projects').innerHTML =
        '<li><p class="muted">Não foi possível carregar os projetos agora. Veja todos em <a href="https://github.com/pedropaulosil">github.com/pedropaulosil</a>.</p></li>';
    }

    fetch('/api/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((stats) => {
        const repos = (stats && stats.repos) || [];
        if (!repos.length) return;
        repos.forEach((repo) => repoStats.set(repo.name, repo));
        const counter = $('#repo-count');
        counter.dataset.count = repos.length;
        if (countersDone()) counter.textContent = repos.length;
      })
      .catch(() => {});
  }

  init();
})();
