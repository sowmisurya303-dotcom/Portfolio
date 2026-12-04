(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vh = () => innerHeight;

  /* One photo per section (Unsplash License), matched to the section's topic.
     Order must match the sections in index.html. */
  const PHOTOS = [
    'https://images.unsplash.com/photo-1746792613213-c154e2891449', // hero: laptop, coffee and plant on a wooden desk
    'https://images.unsplash.com/photo-1654372066425-d0a1eccb2549', // about: desk in front of a window with a computer
    'https://images.unsplash.com/photo-1524234107056-1c1f48f64ab8', // skills: closeup of a circuit board
    'https://images.unsplash.com/photo-1775519520461-6b6e068d9250', // projects: server racks hosting the honeypot
    'https://images.unsplash.com/photo-1638636241638-aef5120c5153', // certifications: framed diploma with a gold seal
    'https://images.unsplash.com/photo-1759061002482-23763849bef8', // journey: pine forest road at sunset
    'https://images.unsplash.com/photo-1758261785784-4d361922628a'  // contact: city skyline at night over the water
  ];

  /* ---------- nav ---------- */
  const nav = $('#nav'), toggle = $('#menuToggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- each section gets its own photo that scrolls with it ---------- */
  const sections = $$('main > section');
  const N = sections.length;
  const bgs = sections.map((s, i) => {
    const bg = document.createElement('div');
    bg.className = 'sec-bg';
    bg.setAttribute('aria-hidden', 'true');
    if (PHOTOS[i]) bg.style.backgroundImage = `url("${PHOTOS[i]}?auto=format&fit=crop&w=2400&q=80")`;
    s.insertBefore(bg, s.firstChild);
    return bg;
  });

  /* ---------- reveal cards in 3D as they enter ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- portrait tilt ---------- */
  const stage = $('#stage'), med = $('#medallion');
  if (fine && !reduce) {
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      med.style.setProperty('--ry', `${(px - 0.5) * 22}deg`);
      med.style.setProperty('--rx', `${(0.5 - py) * 14}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      med.style.setProperty('--ry', '-10deg'); med.style.setProperty('--rx', '4deg');
    });
  }

  /* ---------- scroll state ---------- */
  const progress = $('#progress'), secIndex = $('#secIndex');
  const certSec = $('#certifications'), certItems = $$('#certList li');
  const certCount = $('#certCount'), certTitle = $('#certTitle'), certSub = $('#certSub'), certBar = $('#certBar');
  let lastCert = -1, lastIdx = -1;

  function frame() {
    const H = vh();
    let active = 0;
    sections.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top < H * 0.5) active = i;
      // photo moves in depth with its section: rises, recedes and tilts as it crosses the screen
      const p = clamp((r.top + r.height / 2 - H / 2) / (H / 2), -1, 1);
      const bg = bgs[i];
      const side = i % 2 ? 1 : -1;
      bg.style.transform = `translate3d(0, ${p * -90}px, ${-Math.abs(p) * 160}px) scale(${1.1 + Math.abs(p) * 0.04}) rotateX(${p * -3}deg) rotateY(${side * p * 9}deg)`;
      bg.style.setProperty('--glare', String(-p * 60));
      // the whole section turns into depth as it leaves the centre of the screen
      s.style.transform = `rotateX(${-p * 5}deg) translateZ(${-Math.abs(p) * 140}px)`;
      s.style.opacity = String(1 - Math.abs(p) * 0.3);
    });

    if (active !== lastIdx) {
      lastIdx = active;
      secIndex.textContent = `${String(active + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    }
    const max = document.documentElement.scrollHeight - H;
    progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;

    // certification list follows the pinned section
    const r = certSec.getBoundingClientRect();
    const cp = clamp(-r.top / Math.max(1, r.height - H));
    const idx = clamp(Math.round(cp * (certItems.length - 1)), 0, certItems.length - 1);
    if (idx !== lastCert) {
      lastCert = idx;
      const li = certItems[idx];
      certItems.forEach((x, n) => x.classList.toggle('on', n === idx));
      certCount.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(certItems.length).padStart(2, '0')}`;
      certTitle.textContent = li.dataset.t;
      certSub.textContent = li.dataset.s;
    }
    certBar.style.width = `${cp * 100}%`;
  }

  if (!reduce) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); }
    }, { passive: true });
    addEventListener('resize', frame);
  }
  frame();
})();
