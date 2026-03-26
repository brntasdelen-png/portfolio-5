const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (nav) nav.classList.toggle('stuck', window.scrollY > 48);
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

const hamburger = document.getElementById('hamburger');
const fullnav   = document.getElementById('fullnav');
const fullnavLinks = fullnav ? Array.from(fullnav.querySelectorAll('.fullnav__link')) : [];
const fullnavFoot  = fullnav ? fullnav.querySelector('.fullnav__footer') : null;
let menuOpen = false;

function openMenu() {
  menuOpen = true;
  hamburger.classList.add('open');
  fullnav.classList.add('open');
  fullnav.removeAttribute('aria-hidden');
  document.body.style.overflow = 'hidden';
  fullnavLinks.forEach(link => { link.style.opacity = '1'; });
  if (fullnavFoot) fullnavFoot.style.opacity = '1';
}

function closeMenu() {
  menuOpen = false;
  hamburger.classList.remove('open');
  document.body.style.overflow = '';
  fullnavLinks.forEach(link => { link.style.opacity = '0'; });
  if (fullnavFoot) fullnavFoot.style.opacity = '0';
  setTimeout(() => {
    if (!menuOpen) { fullnav.classList.remove('open'); fullnav.setAttribute('aria-hidden', 'true'); }
  }, 300);
}

if (hamburger) hamburger.addEventListener('click', () => menuOpen ? closeMenu() : openMenu());
fullnavLinks.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) closeMenu(); });

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (isNaN(target)) return;
  const start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(t * t * target);
    if (t < 1) requestAnimationFrame(tick); else el.textContent = target;
  })(start);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { animateCounter(entry.target); counterObs.unobserve(entry.target); }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-target]').forEach(el => counterObs.observe(el));

const track       = document.getElementById('workTrack');
const prevBtn     = document.getElementById('workPrev');
const nextBtn     = document.getElementById('workNext');
const progressBar = document.getElementById('workProgress');
const posLabel    = document.getElementById('workPos');
const visCount    = document.getElementById('visibleCount');
const trackWrap   = track ? track.parentElement : null;

function getCardWidth() {
  const c = track ? track.querySelector('.wcard:not(.hidden)') : null;
  return c ? c.offsetWidth + 18 : 448;
}

function updateProgress() {
  if (!trackWrap || !track) return;
  const cards = track.querySelectorAll('.wcard:not(.hidden)');
  const max = Math.max(1, track.scrollWidth - trackWrap.clientWidth);
  const pct = (trackWrap.scrollLeft / max) * 100;
  const idx = Math.round(trackWrap.scrollLeft / getCardWidth());
  if (progressBar) progressBar.style.width = Math.max(100 / Math.max(cards.length, 1), pct) + '%';
  if (posLabel) posLabel.textContent = String(Math.min(idx + 1, cards.length)).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
}

if (prevBtn) prevBtn.addEventListener('click', () => { if (trackWrap) trackWrap.scrollBy({ left: -getCardWidth(), behavior: 'smooth' }); });
if (nextBtn) nextBtn.addEventListener('click', () => { if (trackWrap) trackWrap.scrollBy({ left: getCardWidth(), behavior: 'smooth' }); });
if (trackWrap) trackWrap.addEventListener('scroll', updateProgress, { passive: true });

document.querySelectorAll('.wf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    const cards = track ? Array.from(track.querySelectorAll('.wcard')) : [];
    cards.forEach(c => {
      const match = filter === 'all' || c.dataset.category === filter;
      c.classList.toggle('hidden', !match);
    });
    if (trackWrap) trackWrap.scrollLeft = 0;
    if (visCount) visCount.textContent = String(cards.filter(c => !c.classList.contains('hidden')).length).padStart(2, '0');
    updateProgress();
  });
});

const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    function validate(id, errId, msg, check) {
      const el = document.getElementById(id), err = document.getElementById(errId);
      if (!el) return;
      const fail = !el.value.trim() || (check && !check(el.value));
      el.classList.toggle('error', fail);
      if (err) err.textContent = fail ? msg : '';
      if (fail) valid = false;
    }
    validate('name', 'nameError', 'Please enter your name.');
    validate('message', 'messageError', 'Please enter a message.');
    validate('email', 'emailError', 'Enter a valid email.', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    if (!valid) return;
    const btn = form.querySelector('.btn-text');
    if (btn) btn.textContent = 'Sending\u2026';
    setTimeout(() => {
      form.reset();
      if (btn) btn.textContent = 'Send Message';
      const s = document.getElementById('formSuccess');
      if (s) { s.classList.add('visible'); setTimeout(() => s.classList.remove('visible'), 4000); }
    }, 800);
  });
}

const PROJECT_DATA = {
  '01': { title: 'Lumina SaaS Platform', cat: 'Web Design', pills: ['Figma','React','D3.js'], desc: 'End-to-end dashboard design for a cloud analytics platform serving 12,000+ enterprise teams.', challenge: 'The platform had 40+ data modules with no visual hierarchy. Users churned within 48 hours.', results: ['+340% retention','4.9 ★ rating','12,000+ teams','6 weeks'], meta: ['2025','Lead Designer','6 months'], link: '#' },
  '02': { title: 'Bloom Cosmetics Brand', cat: 'Branding', pills: ['Identity','Packaging','Guidelines'], desc: 'Complete brand identity — logo, typography, packaging, and 60-page brand guidelines.', challenge: 'A sustainable brand entering a saturated market needed an elevated identity.', results: ['2× Awwwards SOTD','$2M seed raised','3 retail partners','60pp brand book'], meta: ['2024','Brand Designer','4 months'], link: '#' },
  '03': { title: 'Fintrack Mobile App', cat: 'App Design', pills: ['iOS','Android','SwiftUI'], desc: 'Finance tracker with smart budgeting and intuitive data visualisation.', challenge: 'Personal finance apps have poor engagement — users open them once and delete.', results: ['180K+ downloads','4.8 ★ Play Store','Featured by Apple','68% DAU'], meta: ['2024','Product Designer','8 months'], link: '#' },
  '04': { title: 'EcoMart E-Commerce', cat: 'Web', pills: ['Shopify','Liquid','GSAP'], desc: 'Custom Shopify theme for an eco-friendly lifestyle brand.', challenge: 'Existing store converted at 0.8%. Brand storytelling was absent from the shopping flow.', results: ['+218% conversion','$1.4M year-1','3.2% CVR','PageSpeed 96'], meta: ['2025','UX + Front-End','3 months'], link: '#' },
  '05': { title: 'Nova Agency Identity', cat: 'Branding', pills: ['Logo','Motion','Print'], desc: 'Bold brand identity for a creative agency in 3 international markets.', challenge: 'Single identity that could flex across UK, US, and MENA cultural contexts.', results: ['Cannes Lions shortlist','3 markets','80pp brand book','40% growth'], meta: ['2024','Creative Director','5 months'], link: '#' },
  '06': { title: 'Pulse Fitness App', cat: 'App Design', pills: ['iOS','Android','HealthKit'], desc: 'Workout planning and progress tracking with HealthKit and Wear OS integration.', challenge: 'Make progress tracking feel motivating rather than obligatory.', results: ['320K+ users','#2 Health chart','Wear OS featured','4.9 ★'], meta: ['2025','Product Designer','7 months'], link: '#' }
};

const pmodal        = document.getElementById('pmodal');
const pmodalOverlay = document.getElementById('pmodalOverlay');
const pmodalClose   = document.getElementById('pmodalClose');
const pmodalPanel   = document.getElementById('pmodalPanel');
const pmodalPreview = document.getElementById('pmodalPreview');
let modalIsOpen = false;

function openModal(id) {
  const d = PROJECT_DATA[id];
  if (!d || !pmodal) return;
  document.getElementById('pmodalNum').textContent = id;
  document.getElementById('pmodalCat').textContent = d.cat;
  document.getElementById('pmodalTitle').textContent = d.title;
  document.getElementById('pmodalDesc').textContent = d.desc;
  document.getElementById('pmodalChallenge').textContent = d.challenge;
  document.getElementById('pmodalCta').href = d.link;
  document.getElementById('pmodalPills').innerHTML = d.pills.map(p => `<span>${p}</span>`).join('');
  document.getElementById('pmodalMeta').innerHTML = d.meta.map(m => `<span>${m}</span>`).join('');
  document.getElementById('pmodalResults').innerHTML = d.results.map(r => `<span>${r}</span>`).join('');

  const card = document.querySelector(`.wcard[data-project="${id}"]`);
  if (card) {
    const screen = card.querySelector('.wcard__screen');
    if (screen) { pmodalPreview.innerHTML = ''; pmodalPreview.appendChild(screen.cloneNode(true)); }
  }

  modalIsOpen = true;
  pmodal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  if (!modalIsOpen) return;
  modalIsOpen = false;
  pmodal.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.wcard[data-project]').forEach(card => {
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.addEventListener('click', e => { e.preventDefault(); openModal(card.dataset.project); });
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card.dataset.project); } });
});

if (pmodalClose) pmodalClose.addEventListener('click', closeModal);
if (pmodalOverlay) pmodalOverlay.addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalIsOpen) closeModal(); });

updateProgress();
