/**
 * Arquitetura Frontend Portfólio - Marco Forti
 * Módulos: Dark/Light Mode, Mobile Drawer, Glassmorphism Dropdown, Scroll Reveal, Project Filters.
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeEngine();
  initDropdownGames();
  initMobileNav();
  initScrollReveal();
  initProjectFilters();
  initFormHandler();
});

/* ==========================================================================
   1. GERENCIADOR DE TEMA (DARK/LIGHT MODE)
   ========================================================================== */
function initThemeEngine() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  // Detecção via LocalStorage ou Preferência do Sistema Operacional
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

  let currentTheme = savedTheme || (systemPrefersLight ? 'light' : 'dark');
  applyTheme(currentTheme);

  themeToggleBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
  }
}

/* ==========================================================================
   2. DROPDOWN COM EFFECT GLASSMORPHISM (MENU JOGOS)
   ========================================================================== */
function initDropdownGames() {
  const dropdownToggle = document.getElementById('games-dropdown-toggle');
  const dropdownMenu = document.getElementById('games-dropdown');

  dropdownToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdownMenu.classList.contains('active');
    dropdownMenu.classList.toggle('active');
    dropdownToggle.setAttribute('aria-expanded', !isOpen);
  });

  // Fechar dropdown ao clicar fora do componente
  document.addEventListener('click', (e) => {
    if (!dropdownMenu.contains(e.target) && e.target !== dropdownToggle) {
      dropdownMenu.classList.remove('active');
      dropdownToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ==========================================================================
   3. MENU NAVEGAÇÃO MOBILE (DRAWER)
   ========================================================================== */
function initMobileNav() {
  const mobileBtn = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileBtn.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });

  // Fechar menu ao clicar em qualquer link de navegação
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });
}

/* ==========================================================================
   4. ANIMAÇÕES SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  const observerOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Anima apenas uma vez para ganho de performance
      }
    });
  }, observerOptions);

  revealElements.forEach(el => revealObserver.observe(el));
}

/* ==========================================================================
   5. FILTRO DINÂMICO DE PROJETOS
   ========================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || filterValue === category) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   6. PROCESSAMENTO DE FORMULÁRIO DE CONTATO
   ========================================================================== */
function initFormHandler() {
  const contactForm = document.getElementById('contact-form');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Obrigado pelo contato, Marco Forti responderá sua mensagem em breve!');
    contactForm.reset();
  });
}