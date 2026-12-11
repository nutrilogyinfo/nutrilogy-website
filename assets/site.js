// Nutrilogy site script: dropdowns, hero plates, contact form.
(() => {
  const doc = document.documentElement;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', (e) => { if (!e.persisted && !location.hash) window.scrollTo(0, 0); });

  /* ---------- dropdowns (section menu) ---------- */
  const dds = [...document.querySelectorAll('[data-dd]')];
  const close = (dd, focus) => {
    const b = dd.querySelector('.dd-btn'), p = dd.querySelector('.dd-panel');
    if (b.getAttribute('aria-expanded') !== 'true') return;
    b.setAttribute('aria-expanded', 'false'); p.hidden = true;
    if (focus) b.focus();
  };
  const closeAll = (except) => dds.forEach((d) => d !== except && close(d));
  dds.forEach((dd) => {
    const b = dd.querySelector('.dd-btn'), p = dd.querySelector('.dd-panel');
    const items = () => [...p.querySelectorAll('a, button')];
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      closeAll(dd);
      if (open) { close(dd); return; }
      b.setAttribute('aria-expanded', 'true'); p.hidden = false;
    });
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (p.hidden) b.click(); items()[0]?.focus(); }
    });
    p.addEventListener('keydown', (e) => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      if (e.key === 'Tab' && ((!e.shiftKey && i === list.length - 1) || (e.shiftKey && i === 0))) close(dd);
    });
    p.addEventListener('click', (e) => { if (e.target.closest('a, button')) close(dd); });
  });
  document.addEventListener('click', (e) => { dds.forEach((d) => { if (!d.contains(e.target)) close(d); }); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dds.forEach((d) => { if (d.contains(document.activeElement)) close(d, true); else close(d); });
  });
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; closeAll(); } });

  /* ---------- hero plates ---------- */
  const canvas = document.querySelector('[data-plates]');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(doc);
    const c = (n) => css.getPropertyValue(n).trim();
    const col = { ink: c('--color-ink'), plate: c('--color-plate'), shadow: c('--color-paper-3'), rule: c('--color-rule'),
      fills: [c('--color-accent'), c('--color-accent-soft'), c('--color-paper-2'), c('--color-paper-3')] };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inner = canvas.dataset.plates === 'inner';
    let W = 0, H = 0, dpr = 1, plates = [], raf = 0, visible = true, t0 = performance.now();
    const seedSets = [[1.6, 3, 2, 1.4], [1.2, 2.5, 3, 1.6], [2, 2, 2.5, 1.5], [1.4, 3, 1.8, 2], [1.8, 2.4, 2.4, 1.4]];
    const layout = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const m = Math.min(W, H), narrow = W < 700;
      const spots = narrow
        ? [[0.08, 0.05, 0.26], [0.92, 0.95, 0.3], [0.97, 0.1, 0.14], [0.04, 0.93, 0.13]]
        : [[0.1, 0.24, 0.19], [0.88, 0.76, 0.3], [0.84, 0.17, 0.1], [0.17, 0.86, 0.11], [0.64, 0.95, 0.07]];
      const use = inner ? spots.slice(0, narrow ? 2 : 4) : spots;
      plates = use.map(([x, y, s], i) => {
        const w = seedSets[i % seedSets.length];
        return { x: x * W, y: y * H, r: s * m * (inner ? 0.9 : 1), rot: i * 1.3, spin: (i % 2 ? -1 : 1) * (0.012 + i * 0.002),
          w: w.slice(), target: w.slice(), next: 3 + i * 1.7, phase: i };
      });
    };
    const drawPlate = (p) => {
      const { x, y, r } = p;
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = col.shadow; ctx.beginPath(); ctx.arc(r * 0.06, r * 0.06, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col.plate; ctx.strokeStyle = col.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col.rule; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.stroke();
      const total = p.w.reduce((a, b) => a + b, 0), inr = r * 0.74, gap = 0.05;
      let a = p.rot;
      p.w.forEach((v, i) => {
        const span = (v / total) * Math.PI * 2;
        ctx.fillStyle = col.fills[i % col.fills.length];
        ctx.beginPath(); ctx.moveTo(Math.cos(a + span / 2) * r * 0.03, Math.sin(a + span / 2) * r * 0.03);
        ctx.arc(0, 0, inr, a + gap / 2, a + span - gap / 2); ctx.closePath(); ctx.fill();
        a += span;
      });
      ctx.restore();
    };
    const frame = (now) => {
      const dt = Math.min((now - t0) / 1000, 0.05); t0 = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      plates.forEach((p) => {
        if (!still) {
          p.rot += p.spin * dt;
          p.next -= dt;
          if (p.next <= 0) { p.target = p.w.map((v, i) => (i === 0 ? 1 : 1.4) + Math.random() * 2); p.next = 5 + Math.random() * 4; }
          p.w = p.w.map((v, i) => v + (p.target[i] - v) * Math.min(1, dt * 0.6));
        }
        drawPlate(p);
      });
      if (!still && visible) raf = requestAnimationFrame(frame);
    };
    const start = () => { cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(frame); };
    layout(); start();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); start(); }, 120); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) start(); });
  }

  /* ---------- copy helper ---------- */
  const copy = async (text, note) => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'visually-hidden';
      document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (__) { ok = false; } ta.remove();
    }
    if (note) { note.hidden = false; note.textContent = ok ? note.dataset.ok : note.dataset.fail; clearTimeout(note._t); note._t = setTimeout(() => { note.hidden = true; }, 2500); }
  };
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, document.getElementById(b.dataset.note))));

  /* ---------- contact form (mail app only) ---------- */
  const form = document.querySelector('[data-mailform]');
  if (form) {
    const done = document.querySelector('[data-done]');
    const preview = done.querySelector('[data-preview]');
    const open = done.querySelector('[data-open]');
    const to = form.dataset.to, subject = form.dataset.subject, L = JSON.parse(form.dataset.labels);
    const f = (n) => form.elements[n];
    const setErr = (el, msg) => {
      const e = document.getElementById(el.id + '-err');
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      e.textContent = msg || '';
    };
    const rules = {
      name: (v) => v.trim().length >= 2,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      phone: (v) => !v.trim() || /^\+?[0-9 ()-]{6,20}$/.test(v.trim()),
      message: (v) => v.trim().length >= 5,
    };
    const check = (n) => {
      const el = f(n);
      const ok = n === 'consent' ? el.checked : rules[n](el.value);
      setErr(el, ok ? '' : el.dataset.err);
      return ok;
    };
    // errors appear on send; while typing, a fixed field clears its own error (no layout jump on blur)
    ['name', 'email', 'phone', 'message'].forEach((n) => f(n).addEventListener('input', () => { if (f(n).getAttribute('aria-invalid') === 'true') check(n); }));
    f('consent').addEventListener('change', () => check('consent'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const order = ['name', 'email', 'phone', 'message', 'consent'];
      const bad = order.filter((n) => !check(n));
      if (bad.length) { f(bad[0]).focus(); return; }
      const body = `${f('message').value.trim()}\n\n${L.name}: ${f('name').value.trim()}\n${L.email}: ${f('email').value.trim()}` + (f('phone').value.trim() ? `\n${L.phone}: ${f('phone').value.trim()}` : '');
      const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      open.href = href;
      const full = `To: ${to}\nSubject: ${subject}\n\n${body}`;
      preview.textContent = `${subject}\n\n${body}`;
      done.querySelector('[data-copytext]').dataset.copy = full;
      form.hidden = true; done.hidden = false; done.focus();
    });
    done.querySelector('[data-copytext]').addEventListener('click', (e) => copy(e.currentTarget.dataset.copy, document.getElementById('copy-text-note')));
    done.querySelector('[data-edit]').addEventListener('click', () => { done.hidden = true; form.hidden = false; f('message').focus(); });
  }
})();
