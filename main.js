/* ════════════════════════════════════════
   ABILITY TECNOLOGIA — main.js
   Todas as interações do site
════════════════════════════════════════ */

'use strict';

// ── HELPERS ──────────────────────────────
const $  = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// ── LOADER ───────────────────────────────
window.addEventListener('load', () => {
  const loader = $('loader');
  setTimeout(() => {
    loader.classList.add('hide');
    setTimeout(() => loader.remove(), 700);
  }, 900);
});

// ── ANO NO FOOTER ─────────────────────────
$('year').textContent = new Date().getFullYear();

// ── TEMA DARK / LIGHT ─────────────────────
const html     = document.documentElement;
const themeBtn = $('theme-btn');

// Aplicar tema salvo ou padrão dark
const applyTheme = t => {
  html.dataset.theme = t;
  themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
  themeBtn.title = t === 'dark' ? 'Modo claro' : 'Modo escuro';
};

applyTheme(localStorage.getItem('ability-theme') || 'dark');

themeBtn.addEventListener('click', () => {
  const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('ability-theme', next);
});

// ── HEADER INTELIGENTE (transparente → sólido) ──
const header = $('header');

const handleScroll = () => {
  header.classList.toggle('solid', window.scrollY > 70);
};
window.addEventListener('scroll', handleScroll, { passive: true });

// ── MENU MOBILE (DRAWER) ─────────────────
const hamburger  = $('hamburger');
const drawer     = $('drawer');
const overlay    = $('mob-overlay');
const drawerClose = $('drawer-close');

const openDrawer  = () => {
  drawer.classList.add('open');
  overlay.classList.add('show');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};

const closeDrawer = () => {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

hamburger.addEventListener('click', openDrawer);
drawerClose.addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
$$('#drawer a').forEach(a => a.addEventListener('click', closeDrawer));

// Fechar com ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeDrawer();
    closeLightbox();
  }
});

// ── FILTRO DE SERVIÇOS ────────────────────
$$('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    const f = btn.dataset.f;

    $$('.srv-card').forEach(card => {
      const match = f === 'all' || card.dataset.c === f;
      card.classList.toggle('hidden', !match);
      // Animação suave ao reaparecer
      if (match) {
        card.style.animation = 'none';
        requestAnimationFrame(() => {
          card.style.animation = '';
        });
      }
    });
  });
});

// ── ABAS DO FORMULÁRIO ────────────────────
$$('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.t;
    $$('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    $$('.tab-panel').forEach(p => { p.hidden = true; });
    $(`tab-${target}`).hidden = false;
  });
});

// ── FORMULÁRIO ────────────────────────────
const form        = $('form');
const formSuccess = $('form-success');

form.addEventListener('submit', e => {
  e.preventDefault();

  // Validação simples
  const required = form.querySelectorAll('[required]');
  let valid = true;

  required.forEach(field => {
    field.style.borderColor = '';
    if (!field.value.trim()) {
      field.style.borderColor = '#cc0000';
      field.focus();
      valid = false;
    }
  });

  if (!valid) return;

  // Simular envio
  const btn = form.querySelector('[type="submit"]');
  btn.textContent = 'Enviando...';
  btn.disabled = true;

  setTimeout(() => {
    form.hidden = true;
    formSuccess.hidden = false;
  }, 1200);
});

// ── GALERIA + LIGHTBOX ────────────────────
const lightbox  = $('lightbox');
const lbClose   = $('lb-close');
const lbPh      = $('lb-ph');
const lbCaption = $('lb-caption');

const openLightbox = fig => {
  lbPh.innerHTML     = fig.querySelector('.gal-ph').innerHTML;
  lbCaption.textContent = fig.querySelector('figcaption')?.textContent || '';
  lightbox.hidden    = false;
  document.body.style.overflow = 'hidden';
};

const closeLightbox = () => {
  if (!lightbox.hidden) {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
};

$$('.gal-item').forEach(fig => {
  fig.addEventListener('click', () => openLightbox(fig));
  fig.addEventListener('keydown', e => e.key === 'Enter' && openLightbox(fig));
});

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

// ── INTERSECTION OBSERVER (reveal + contadores) ──
let countersDone = false;

// Função de contador animado
const animateCount = el => {
  const target = parseInt(el.dataset.count, 10);
  if (!target || isNaN(target)) return;
  const duration = 1600;
  const start    = performance.now();

  const tick = now => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Easing out quad
    const ease = 1 - (1 - progress) * (1 - progress);
    el.textContent = Math.floor(ease * target).toLocaleString('pt-BR');
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Delay helper para animações escalonadas
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;

    const el = entry.target;
    const delay = el.dataset.delay || (i * 80);

    setTimeout(() => {
      el.classList.add('in');

      // Ativar contadores quando a seção de números aparecer
      if (!countersDone && (el.closest('#numeros') || el.closest('#hero'))) {
        countersDone = true;
        $$('[data-count]').forEach(animateCount);
      }
    }, delay);

    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Observar todos os elementos animáveis
$$('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
  el.dataset.delay = el.dataset.delay || i * 60;
  revealObserver.observe(el);
});

// ── ACTIVE LINK NO SCROLL ─────────────────
const sections = $$('section[id]');
const navLinks = $$('#nav a, #drawer nav a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => {
      a.style.color = '';
      if (a.getAttribute('href') === `#${id}`) {
        a.style.color = 'var(--red)';
      }
    });
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ── HOVER NOS CARDS (tilt leve) ───────────
$$('.num-card, .srv-card, .base-card, .sobre-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / rect.width  * 8;
    const dy     = (e.clientY - cy) / rect.height * 8;
    card.style.transform = `translateY(-4px) rotateY(${dx}deg) rotateX(${-dy}deg)`;
    card.style.transition = 'transform .1s';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform .4s ease';
  });
});

// ── BOTÃO WA: ocultar/mostrar ao scroll ───
const waBtn = document.querySelector('.wa-btn');
let lastY   = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  waBtn.style.opacity   = y < 200 ? '0' : '1';
  waBtn.style.transform = y < 200 ? 'scale(0)' : 'scale(1)';
  lastY = y;
}, { passive: true });
