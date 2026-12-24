// Small helpers for the whole site: mobile menu, header line, reveal-on-scroll,
// project filters and the contact form.

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');
if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  });
}

// Thin line under the header once you scroll
const header = document.querySelector('.site-header');
addEventListener('scroll', () => header && header.classList.toggle('scrolled', scrollY > 10), { passive: true });

// Fade sections in as they come into view
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Project filters (projects page)
const chips = document.querySelectorAll('.chip');
chips.forEach((chip) => chip.addEventListener('click', () => {
  chips.forEach((c) => c.setAttribute('aria-pressed', c === chip));
  const f = chip.dataset.filter;
  document.querySelectorAll('[data-tags]').forEach((card) => {
    card.hidden = f !== 'all' && !card.dataset.tags.split(' ').includes(f);
  });
  // hide a client's heading when none of its projects match
  document.querySelectorAll('.client-group').forEach((g) => {
    g.hidden = !g.querySelector('[data-tags]:not([hidden])');
  });
}));

// Contact form: opens the visitor's email app with the message filled in
const form = document.querySelector('#contact-form');
if (form) {
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const d = new FormData(form);
    const subject = `Introduction — ${d.get('name')}${d.get('organisation') ? ' (' + d.get('organisation') + ')' : ''}`;
    const body = [
      `Name: ${d.get('name')}`,
      `Email: ${d.get('email')}`,
      d.get('organisation') ? `Organisation: ${d.get('organisation')}` : '',
      `Interested in: ${d.get('topic')}`,
      '',
      d.get('message'),
    ].filter((l) => l !== '').join('\n');
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.querySelector('.sent').hidden = false;
  });
}

// Fade the page to the dark palette once the closing section comes into view
const cta = document.querySelector('.cta-grid');
if (cta) {
  new IntersectionObserver(([entry]) => {
    document.documentElement.classList.toggle('dark-end', entry.isIntersecting || entry.boundingClientRect.top < 0);
  }, { rootMargin: '0px 0px -35% 0px' }).observe(cta.closest('.cta'));
}

// Respect people who prefer less movement: stop background videos
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
}

// Carousels (one social post with several slides): arrows and dots follow the swipe
document.querySelectorAll('.carousel').forEach((c) => {
  const track = c.querySelector('.carousel-track');
  const slides = track.children.length;
  const prev = c.querySelector('.prev'), next = c.querySelector('.next');
  const dots = c.querySelectorAll('.carousel-dots span');
  const update = () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((d, n) => d.classList.toggle('on', n === i));
    prev.hidden = i === 0; next.hidden = i === slides - 1;
  };
  track.addEventListener('scroll', update, { passive: true });
  prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: track.clientWidth, behavior: 'smooth' }));
});

// Reels: play on hover (computer) or tap (phone), pause when you leave
document.querySelectorAll('.reel').forEach((r) => {
  const v = r.querySelector('video');
  const play = () => { v.play(); r.classList.add('playing'); };
  const stop = () => { v.pause(); r.classList.remove('playing'); };
  r.addEventListener('mouseenter', play);
  r.addEventListener('mouseleave', stop);
  r.addEventListener('click', () => (v.paused ? play() : stop()));
});

// Before/after sliders: move the dividing line with the hidden range control
document.querySelectorAll('.compare').forEach((c) => {
  const r = c.querySelector('input[type=range]');
  r.addEventListener('input', () => c.style.setProperty('--pos', r.value + '%'));
});
