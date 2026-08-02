// ═══════════════════════════════════════════════════════════
//  ForgeDigital.Labs — Premium Interactive Script
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {

  // ── Year ──────────────────────────────────────────────────
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ── Custom Cursor ─────────────────────────────────────────
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');
  if (cursor && cursorRing) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    const animateCursor = () => {
      cursor.style.left     = mx - 6  + 'px';
      cursor.style.top      = my - 6  + 'px';
      rx += (mx - rx) * .12;
      ry += (my - ry) * .12;
      cursorRing.style.left = rx - 20 + 'px';
      cursorRing.style.top  = ry - 20 + 'px';
      requestAnimationFrame(animateCursor);
    };
    animateCursor();
    document.querySelectorAll('a,button').forEach(el => {
      el.addEventListener('mouseenter', () => { cursor.style.transform = 'scale(2.5)'; cursorRing.style.width = '60px'; cursorRing.style.height = '60px'; });
      el.addEventListener('mouseleave', () => { cursor.style.transform = 'scale(1)'; cursorRing.style.width = '40px'; cursorRing.style.height = '40px'; });
    });
  }

  // ── Particle Canvas ───────────────────────────────────────
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const colors = ['#3b82f6','#7c3aed','#06b6d4','#a78bfa'];
    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x  = Math.random() * W;
        this.y  = Math.random() * H;
        this.r  = Math.random() * 1.5 + .3;
        this.vx = (Math.random() - .5) * .4;
        this.vy = (Math.random() - .5) * .4;
        this.c  = colors[Math.floor(Math.random() * colors.length)];
        this.a  = Math.random() * .6 + .2;
      }
      update() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.c;
        ctx.globalAlpha = this.a;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 120; i++) particles.push(new Particle());
    // Draw connections
    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#3b82f6';
            ctx.globalAlpha = (1 - dist / 120) * 0.08;
            ctx.lineWidth = .5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
    };
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });
      drawLines();
      requestAnimationFrame(loop);
    };
    loop();
  }

  // ── Navbar Scroll ─────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar && navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ── Mobile Menu ───────────────────────────────────────────
  const toggle = document.getElementById('mobile-toggle');
  const menu   = document.getElementById('mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => menu.classList.toggle('open'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  // ── Smooth Scroll (iframe-safe) ───────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  // ── Scroll Reveal ─────────────────────────────────────────
  const reveals = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(el => { if (el.isIntersecting) { el.target.classList.add('visible'); revealObs.unobserve(el.target); } });
  }, { threshold: .12 });
  reveals.forEach(el => revealObs.observe(el));

  // ── Counter Animation ─────────────────────────────────────
  const counters = document.querySelectorAll('[data-count]');
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const target = +el.getAttribute('data-count');
      let current  = 0;
      const step   = target / 60;
      const timer  = setInterval(() => {
        current += step;
        if (current >= target) { el.textContent = target + '+'; clearInterval(timer); }
        else el.textContent = Math.floor(current);
      }, 25);
      countObs.unobserve(el);
    });
  }, { threshold: .5 });
  counters.forEach(el => countObs.observe(el));

  // ── Inquiry Form — formsubmit.co AJAX (no redirect) ───────
  const form      = document.getElementById('inquiry-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnText   = document.getElementById('btn-text');
  const btnIcon   = document.getElementById('btn-icon');
  const status    = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      submitBtn.disabled   = true;
      btnText.textContent  = 'Sending…';
      btnIcon.className    = 'fa-solid fa-spinner fa-spin';
      status.style.display = 'none';

      const payload = {
        Name:            form.name.value.trim(),
        Company:         form.company.value.trim() || 'N/A',
        Email:           form.email.value.trim(),
        Phone:           form.phone.value.trim(),
        'Service Needed': form.projectType.value,
        Budget:          form.budget.value,
        Requirement:     form.requirement.value.trim()
      };

      try {
        const res  = await fetch('https://formsubmit.co/ajax/foragedigital5@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success === 'true' || data.success === true) {
          status.textContent = '✅ Inquiry sent! Our team will contact you within 2–4 hours.';
          status.style.cssText = 'display:block;background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);color:#4ade80;border-radius:12px;padding:1rem;text-align:center;font-weight:600;margin-top:1rem';
          form.reset();
        } else throw new Error();
      } catch {
        status.textContent = '📧 First-time setup: Check foragedigital5@gmail.com for a one-time verification from formsubmit.co, then resubmit.';
        status.style.cssText = 'display:block;background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.25);color:#fbbf24;border-radius:12px;padding:1rem;text-align:center;font-weight:600;margin-top:1rem';
      } finally {
        submitBtn.disabled  = false;
        btnText.textContent = 'Submit Inquiry';
        btnIcon.className   = 'fa-solid fa-paper-plane';
      }
    });
  }

});
