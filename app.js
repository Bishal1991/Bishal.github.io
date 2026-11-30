/* ==========================================================================
   Bishal Khatri — Interactive 3D Morphing Particle Engine & Portfolio Core
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. 3D MORPHING PARTICLE UNIVERSE + SHOCKWAVES + MATRIX RAIN ENGINE
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('cosmos-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });

  const COLORS = ['#70a5fd', '#bf91f3', '#38bdae', '#7dcfff', '#f7768e'];
  const PARTICLE_COUNT = window.innerWidth < 768 ? 260 : 520;
  const FOV = 520;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let currentShape = 'torus';
  let matrixMode = false;
  let matrixDrops = [];
  const matrixChars = '01.<>/#{}[]$*+=C#NETFLUTTERDART'.split('');

  const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
  let rotX = 0;
  let rotY = 0;
  let targetRotX = 0;
  let targetRotY = 0;

  const shockwaves = [];
  const particles = [];

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Re-init matrix columns
    const cols = Math.ceil(width / 22);
    matrixDrops = Array.from({ length: cols }, () => Math.random() * -50);
  }

  // Generate 3D target coordinates for each sculptural shape
  function getShapePoint(shape, i, total) {
    const t = i / total;
    const scale = Math.min(width, height) * 0.31;

    if (shape === 'torus') {
      // 3D Trefoil Torus Knot
      const u = t * Math.PI * 2 * 3;
      const p = 2;
      const q = 3;
      const r = Math.cos(q * u) + 2.15;
      const spread = ((i % 7) - 3) * 6;
      const x = r * Math.cos(p * u) * (scale * 0.42) + spread;
      const y = r * Math.sin(p * u) * (scale * 0.42) + spread * 0.6;
      const z = -Math.sin(q * u) * (scale * 0.55) + ((i % 5) - 2) * 8;
      return { x, y, z };
    }

    if (shape === 'helix') {
      // 3D Double Helix (Software DNA)
      const strand = i % 2 === 0 ? 1 : -1;
      const isRung = i % 9 === 0;
      const angle = t * Math.PI * 10;
      const y = (t - 0.5) * scale * 2.3;
      const radius = scale * 0.52;
      if (isRung) {
        const lerp = ((i * 13) % 10) / 10 * 2 - 1;
        return {
          x: Math.cos(angle) * radius * lerp,
          y,
          z: Math.sin(angle) * radius * lerp
        };
      }
      return {
        x: Math.cos(angle) * radius * strand,
        y,
        z: Math.sin(angle) * radius * strand
      };
    }

    if (shape === 'atom') {
      // 3D Quantum Atom with nucleus + 3 tilted orbital rings
      if (i < total * 0.18) {
        const phi = Math.acos(1 - 2 * ((i + 0.5) / (total * 0.18)));
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = scale * 0.24;
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.sin(phi) * Math.sin(theta),
          z: r * Math.cos(phi)
        };
      }
      const ringIdx = i % 3;
      const angle = t * Math.PI * 2 * 6;
      const rx = scale * 1.05;
      const ry = scale * 0.38;
      let x = Math.cos(angle) * rx;
      let y = Math.sin(angle) * ry;
      let z = ((i % 5) - 2) * 5;

      // Tilt each ring
      const tilt = (ringIdx * Math.PI) / 3;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const nx = x * cosT - y * sinT;
      const ny = x * sinT + y * cosT;
      const nz = z * cosT - ny * 0.35;
      return { x: nx, y: ny, z: nz };
    }

    if (shape === 'wave') {
      // 3D Cyber Wave Terrain Grid
      const grid = Math.ceil(Math.sqrt(total));
      const gx = i % grid;
      const gz = Math.floor(i / grid);
      const nx = (gx / grid - 0.5) * 2;
      const nz = (gz / grid - 0.5) * 2;
      const dist = Math.sqrt(nx * nx + nz * nz);
      const x = nx * scale * 1.65;
      const z = nz * scale * 1.65;
      const y = Math.sin(dist * 7) * (scale * 0.34) + Math.cos(nx * 5) * 20;
      return { x, y, z };
    }

    // 'galaxy' — 3D Logarithmic Spiral Galaxy Vortex
    const arms = 4;
    const arm = i % arms;
    const radius = Math.pow(t, 0.72) * scale * 1.55;
    const spin = radius * 0.015;
    const angle = (arm * (Math.PI * 2)) / arms + spin + (Math.random() - 0.5) * 0.35;
    const y = (Math.random() - 0.5) * (scale * 0.28) * (1 - t * 0.65);
    return {
      x: Math.cos(angle) * radius,
      y,
      z: Math.sin(angle) * radius
    };
  }

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pt = getShapePoint(currentShape, i, PARTICLE_COUNT);
      particles.push({
        x: (Math.random() - 0.5) * 900,
        y: (Math.random() - 0.5) * 900,
        z: (Math.random() - 0.5) * 900,
        tx: pt.x,
        ty: pt.y,
        tz: pt.z,
        vx: 0,
        vy: 0,
        vz: 0,
        size: 1.3 + Math.random() * 2.1,
        color: COLORS[i % COLORS.length],
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function morphToShape(shape) {
    if (!['torus', 'helix', 'atom', 'wave', 'galaxy'].includes(shape)) return;
    currentShape = shape;
    for (let i = 0; i < particles.length; i++) {
      const pt = getShapePoint(shape, i, particles.length);
      particles[i].tx = pt.x;
      particles[i].ty = pt.y;
      particles[i].tz = pt.z;
    }

    // Sync HUD active button
    document.querySelectorAll('.hud-btn[data-shape]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.shape === shape);
    });
  }

  function spawnShockwave(x, y) {
    shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius: Math.min(width, height) * 0.45,
      alpha: 0.9,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }

  function drawMatrixLayer() {
    ctx.fillStyle = 'rgba(11, 13, 20, 0.14)';
    ctx.fillRect(0, 0, width, height);

    ctx.font = '14px "JetBrains Mono", monospace';
    for (let i = 0; i < matrixDrops.length; i++) {
      const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      const x = i * 22;
      const y = matrixDrops[i] * 22;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(191, 145, 243, 0.72)' : 'rgba(56, 189, 174, 0.78)';
      ctx.fillText(text, x, y);

      if (y > height && Math.random() > 0.975) {
        matrixDrops[i] = 0;
      }
      matrixDrops[i] += 0.65;
    }
  }

  let time = 0;

  function renderCosmos() {
    time += 0.008;

    if (matrixMode) {
      drawMatrixLayer();
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    // Smooth camera rotation driven by time + mouse
    targetRotY = time * 0.55 + mouse.nx * 0.65;
    targetRotX = Math.sin(time * 0.35) * 0.25 + mouse.ny * 0.45;
    rotY += (targetRotY - rotY) * 0.05;
    rotX += (targetRotX - rotX) * 0.05;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const cx = width * 0.52;
    const cy = height * 0.5;
    const projected = [];

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Spring physics toward target 3D sculpture
      const waveOffset = currentShape === 'wave' ? Math.sin(time * 3 + p.phase) * 14 : Math.sin(time * 1.6 + p.phase) * 3;
      p.vx += (p.tx - p.x) * 0.032;
      p.vy += (p.ty + waveOffset - p.y) * 0.032;
      p.vz += (p.tz - p.z) * 0.032;

      p.vx *= 0.82;
      p.vy *= 0.82;
      p.vz *= 0.82;

      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      // 3D Rotation Y then X
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;

      const depth = FOV + z2 + 260;
      if (depth <= 20) continue;

      const scale = FOV / depth;
      let sx = cx + x1 * scale;
      let sy = cy + y2 * scale;

      // Mouse gravitational repulsion
      if (mouse.active) {
        const dx = sx - mouse.x;
        const dy = sy - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 22500 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (150 - dist) / 150;
          sx += (dx / dist) * force * 34;
          sy += (dy / dist) * force * 34;
        }
      }

      // Shockwave ripple push
      for (let s = 0; s < shockwaves.length; s++) {
        const sw = shockwaves[s];
        const dx = sx - sw.x;
        const dy = sy - sw.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dist - sw.radius) < 38 && dist > 1) {
          const impulse = (1 - Math.abs(dist - sw.radius) / 38) * 28 * sw.alpha;
          sx += (dx / dist) * impulse;
          sy += (dy / dist) * impulse;
        }
      }

      const alpha = Math.max(0.12, Math.min(0.95, scale * 1.15));
      projected.push({ sx, sy, scale, alpha, size: p.size * scale, color: p.color, z: z2 });
    }

    // Draw subtle synaptic connections among front particles
    const maxConnect = Math.min(projected.length, 150);
    ctx.lineWidth = 0.65;
    for (let i = 0; i < maxConnect; i++) {
      const a = projected[i];
      for (let j = i + 1; j < maxConnect; j += 3) {
        const b = projected[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < 6400) {
          const lineAlpha = (1 - d2 / 6400) * 0.22 * Math.min(a.alpha, b.alpha);
          ctx.strokeStyle = `rgba(112, 165, 253, ${lineAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // Draw particles
    for (let i = 0; i < projected.length; i++) {
      const pt = projected[i];
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, Math.max(0.7, pt.size), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Update & render neon shockwaves
    for (let s = shockwaves.length - 1; s >= 0; s--) {
      const sw = shockwaves[s];
      sw.radius += 11;
      sw.alpha *= 0.94;

      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (sw.alpha < 0.03 || sw.radius > sw.maxRadius) {
        shockwaves.splice(s, 1);
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderCosmos);
    }
  }

  resizeCanvas();
  initParticles();
  renderCosmos();

  window.addEventListener('resize', () => {
    resizeCanvas();
    morphToShape(currentShape);
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.nx = (e.clientX / width - 0.5) * 2;
    mouse.ny = (e.clientY / height - 0.5) * 2;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  // Click anywhere for a neon shockwave
  window.addEventListener('click', (e) => {
    if (e.target.closest('input, button, a')) return;
    spawnShockwave(e.clientX, e.clientY);
  });

  // HUD Manual Morph Controls
  document.querySelectorAll('.hud-btn[data-shape]').forEach(btn => {
    btn.addEventListener('click', () => {
      morphToShape(btn.dataset.shape);
      spawnShockwave(width / 2, height / 2);
      showToast(`3D Field morphed -> ${btn.dataset.shape.toUpperCase()}`);
    });
  });

  const matrixBtn = document.getElementById('btn-matrix-toggle');
  function toggleMatrixMode(forceState) {
    matrixMode = typeof forceState === 'boolean' ? forceState : !matrixMode;
    matrixBtn.classList.toggle('matrix-on', matrixMode);
    showToast(matrixMode ? 'Neon Matrix Mode: ENABLED' : 'Neon Matrix Mode: OFF');
  }
  matrixBtn.addEventListener('click', () => toggleMatrixMode());

  /* ------------------------------------------------------------------------
     2. CUSTOM MAGNETIC CURSOR (DESKTOP ONLY)
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let ringX = 0;
  let ringY = 0;

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
    }, { passive: true });

    const animateRing = () => {
      ringX += (mouse.x - ringX) * 0.16;
      ringY += (mouse.y - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };
    animateRing();

    document.querySelectorAll('a, button, .tilt-card, input').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
    });
  }

  /* ------------------------------------------------------------------------
     3. 3D PERSPECTIVE TILT CARDS & MAGNETIC BUTTONS
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      const maxTilt = parseFloat(card.dataset.tiltMax || '7');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = (x / rect.width) - 0.5;
        const py = (y / rect.height) - 0.5;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    document.querySelectorAll('.magnetic').forEach(btn => {
      const strength = parseFloat(btn.dataset.magnetic || '0.25');
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. TYPEWRITER + CYBER-CIPHER TEXT SCRAMBLE
     ------------------------------------------------------------------------ */
  const typewriterEl = document.getElementById('typewriter-text');
  const phrases = [
    'Software Engineer',
    'Building Cross-Platform Apps in Flutter',
    'Architecting Scalable .NET Backends',
    'Turning Ideas into Clean, Fast Code'
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function tickTypewriter() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      charIdx++;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tickTypewriter, 1900);
        return;
      }
      setTimeout(tickTypewriter, 52);
    } else {
      charIdx--;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tickTypewriter, 350);
        return;
      }
      setTimeout(tickTypewriter, 28);
    }
  }
  tickTypewriter();

  const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*';
  function scrambleElement(el) {
    if (prefersReducedMotion || el.dataset.scrambled === 'true') return;
    el.dataset.scrambled = 'true';
    const finalText = el.dataset.text || el.textContent;
    let frame = 0;
    const totalFrames = finalText.length * 2.2;

    const timer = setInterval(() => {
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ') {
          out += ' ';
        } else if (i < frame / 2.2) {
          out += finalText[i];
        } else {
          out += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
      }
      el.textContent = out;
      frame++;
      if (frame >= totalFrames) {
        el.textContent = finalText;
        clearInterval(timer);
      }
    }, 26);
  }

  /* ------------------------------------------------------------------------
     5. SCROLL REVEAL, SECTION MORPHING, SKILL BARS & COUNTERS
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');

      // Scramble headings inside revealed block
      if (entry.target.classList.contains('scramble-text')) {
        scrambleElement(entry.target);
      }
      entry.target.querySelectorAll('.scramble-text').forEach(scrambleElement);

      // Animate neon bars inside revealed block
      entry.target.querySelectorAll('.neon-bar-fill[data-width]').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });

      // Animate counters
      entry.target.querySelectorAll('.stat-num[data-count]').forEach(counter => {
        if (counter.dataset.counted) return;
        counter.dataset.counted = 'true';
        const target = parseInt(counter.dataset.count, 10);
        let cur = 0;
        const step = Math.max(1, Math.ceil(target / 30));
        const iv = setInterval(() => {
          cur = Math.min(target, cur + step);
          counter.textContent = String(cur);
          if (cur >= target) clearInterval(iv);
        }, 28);
      });
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Auto-morph 3D background & highlight nav link as user scrolls sections
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      const shape = entry.target.dataset.shape;
      if (shape && shape !== currentShape) {
        morphToShape(shape);
      }
      navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.section === id);
      });
    });
  }, { threshold: 0.42 });

  sections.forEach(sec => sectionObserver.observe(sec));

  // Scroll Progress Bar & Navbar State
  const scrollProgress = document.getElementById('scroll-progress');
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${pct}%`;
    navbar.classList.toggle('scrolled', scrollTop > 30);
  }, { passive: true });

  // Mobile Nav Drawer
  const menuBtn = document.getElementById('nav-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ------------------------------------------------------------------------
     6. SKILL CATEGORY FILTER
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('#skill-filters .filter-btn');
  const skillCards = document.querySelectorAll('#skills-grid .skill-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      skillCards.forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden-card', !match);
        if (match) {
          card.classList.add('visible');
          card.querySelectorAll('.neon-bar-fill[data-width]').forEach(bar => {
            bar.style.width = bar.dataset.width;
          });
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. INTERACTIVE DEVELOPER TERMINAL
     ------------------------------------------------------------------------ */
  const termOutput = document.getElementById('terminal-output');
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');

  function appendTermLine(html) {
    const div = document.createElement('div');
    div.className = 'term-line';
    div.innerHTML = html;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    appendTermLine(`<span class="term-user">bishal@dev:~$</span> ${escapeHtml(raw.trim())}`);

    if (cmd === 'help') {
      appendTermLine(`<span class="term-accent">Available commands:</span>`);
      appendTermLine(`  <span class="term-cmd">whoami</span>        — About Bishal Khatri`);
      appendTermLine(`  <span class="term-cmd">skills</span>        — Core tech stack (.NET &amp; Flutter)`);
      appendTermLine(`  <span class="term-cmd">projects</span>      — Featured builds &amp; repos`);
      appendTermLine(`  <span class="term-cmd">contact</span>       — LinkedIn, GitHub &amp; Email`);
      appendTermLine(`  <span class="term-cmd">morph &lt;shape&gt;</span> — torus | helix | atom | wave | galaxy`);
      appendTermLine(`  <span class="term-cmd">matrix</span>        — Toggle Neon Matrix Rain mode`);
      appendTermLine(`  <span class="term-cmd">clear</span>         — Clear terminal output`);
      return;
    }

    if (cmd === 'whoami') {
      appendTermLine(`Bishal Khatri — <span class="term-accent">Software Engineer</span>`);
      appendTermLine(`Currently mastering <span class="term-cmd">.NET (C#)</span> &amp; <span class="term-cmd">Flutter (Dart)</span>.`);
      appendTermLine(`Focused on clean architecture, mobile apps, and scalable APIs.`);
      return;
    }

    if (cmd === 'skills') {
      appendTermLine(`<span class="term-accent">Backend:</span>  .NET, ASP.NET Core, C#, REST APIs, SQL`);
      appendTermLine(`<span class="term-accent">Mobile:</span>   Flutter, Dart, Cross-Platform UI &amp; Animations`);
      appendTermLine(`<span class="term-accent">Tooling:</span>  Git, GitHub, VS Code, Visual Studio`);
      return;
    }

    if (cmd === 'projects') {
      appendTermLine(`1. <span class="term-cmd">Newzen Mitjyu (project-c)</span> — Flutter + Backend cross-platform app`);
      appendTermLine(`2. <span class="term-cmd">.NET Clean API Lab</span>        — Modern ASP.NET Core architecture`);
      appendTermLine(`3. <span class="term-cmd">Tokyo Night 3D Portfolio</span>  — You're standing inside it!`);
      return;
    }

    if (cmd === 'contact' || cmd === 'social') {
      appendTermLine(`LinkedIn : <span class="term-cmd">linkedin.com/in/bishal-khatri-641a9a306</span>`);
      appendTermLine(`GitHub   : <span class="term-cmd">github.com/Bishal1991</span>`);
      appendTermLine(`Email    : <span class="term-cmd">bk9506346@gmail.com</span>`);
      return;
    }

    if (cmd.startsWith('morph ')) {
      const shape = cmd.replace('morph ', '').trim();
      if (['torus', 'helix', 'atom', 'wave', 'galaxy'].includes(shape)) {
        morphToShape(shape);
        spawnShockwave(width / 2, height / 2);
        appendTermLine(`Morphed 3D particle universe to <span class="term-cmd">${shape.toUpperCase()}</span>.`);
      } else {
        appendTermLine(`Unknown shape. Try: <span class="term-cmd">torus, helix, atom, wave, galaxy</span>.`);
      }
      return;
    }

    if (cmd === 'matrix') {
      toggleMatrixMode();
      appendTermLine(`Neon Matrix Rain is now <span class="term-cmd">${matrixMode ? 'ON' : 'OFF'}</span>.`);
      return;
    }

    if (cmd === 'clear') {
      termOutput.innerHTML = '';
      appendTermLine(`<span class="term-muted">Terminal cleared. Type 'help' for commands.</span>`);
      return;
    }

    appendTermLine(`Command not found: <span class="term-accent">${escapeHtml(cmd)}</span>. Type <span class="term-cmd">help</span>.`);
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = '';
  });

  document.querySelectorAll('#terminal-chips .term-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      runCommand(chip.dataset.cmd);
    });
  });

  /* ------------------------------------------------------------------------
     8. COPY EMAIL & TOAST NOTIFICATION
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  const copyEmailBtn = document.getElementById('copy-email-btn');
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email} to clipboard!`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
})();
