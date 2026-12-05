'use strict';

(() => {
  const canvas = document.querySelector('canvas.particle-field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const NODE_COUNT = 64;
  const LINK_DIST = 115;
  const CURSOR_RADIUS = 160;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let mouse = { x: -9999, y: -9999, active: false };
  let palette = readPalette();

  function readPalette() {
    const isLight = document.documentElement.dataset.theme === 'light';
    return isLight
      ? {
          node: 'rgba(15, 23, 20, 0.30)',
          accent: 'rgba(13, 110, 82, 0.65)',
          lineRgb: '13, 110, 82',
          lineAlpha: 0.18,
          cursorAlpha: 0.34,
        }
      : {
          node: 'rgba(242, 245, 243, 0.34)',
          accent: 'rgba(52, 211, 153, 0.72)',
          lineRgb: '52, 211, 153',
          lineAlpha: 0.22,
          cursorAlpha: 0.38,
        };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Deterministic seed distribution mixed with gentle laminar drift
  const nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
    const angle = (i * 137.508) * (Math.PI / 180);
    const radial = ((i + 0.5) / NODE_COUNT);
    return {
      nx: 0.08 + ((Math.cos(angle) * 0.42 * radial + 0.46) % 0.9),
      ny: 0.08 + ((Math.sin(angle) * 0.42 * radial + 0.46) % 0.86),
      x: 0,
      y: 0,
      vx: (0.14 + (i % 5) * 0.035) * (i % 2 === 0 ? 1 : -0.4),
      vy: ((i % 7) - 3) * 0.035,
      r: i % 4 === 0 ? 1.85 : 1.15,
      isAccent: i % 5 === 0,
    };
  });

  function initPositions() {
    for (const n of nodes) {
      n.x = n.nx * width;
      n.y = n.ny * height;
    }
  }

  function drawFrame(stepPhysics) {
    ctx.clearRect(0, 0, width, height);

    if (stepPhysics) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;

        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 14 && dist < CURSOR_RADIUS) {
            const pull = (1 - dist / CURSOR_RADIUS) * 0.018;
            n.x += dx * pull;
            n.y += dy * pull;
          }
        }

        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = height + 12;
        if (n.y > height + 12) n.y = -12;
      }
    }

    ctx.lineWidth = 0.6;
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK_DIST * LINK_DIST) {
          const ratio = 1 - Math.sqrt(d2) / LINK_DIST;
          ctx.strokeStyle = `rgba(${palette.lineRgb}, ${(ratio * palette.lineAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (mouse.active) {
        const mdx = mouse.x - a.x;
        const mdy = mouse.y - a.y;
        const md = Math.hypot(mdx, mdy);
        if (md < CURSOR_RADIUS) {
          const ratio = 1 - md / CURSOR_RADIUS;
          ctx.strokeStyle = `rgba(${palette.lineRgb}, ${(ratio * palette.cursorAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = n.isAccent ? palette.accent : palette.node;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    if (!isVisible || document.hidden || reducedMotion.matches) {
      rafId = null;
      return;
    }
    drawFrame(true);
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (reducedMotion.matches) {
      drawFrame(false);
      return;
    }
    if (!rafId && isVisible && !document.hidden) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  const host = canvas.closest('.hero') || canvas;
  host.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ev.clientX - rect.left;
    mouse.y = ev.clientY - rect.top;
    mouse.active = true;
    if (reducedMotion.matches) drawFrame(false);
  }, { passive: true });

  host.addEventListener('mouseleave', () => {
    mouse.active = false;
    if (reducedMotion.matches) drawFrame(false);
  });

  window.addEventListener('resize', () => {
    resize();
    initPositions();
    if (reducedMotion.matches) drawFrame(false);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) start();
    }, { threshold: 0.02 });
    io.observe(canvas);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) start();
  });

  const themeObserver = new MutationObserver(() => {
    palette = readPalette();
    if (reducedMotion.matches || !isVisible) drawFrame(false);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawFrame(false);
    } else {
      start();
    }
  });

  resize();
  initPositions();
  start();
})();
