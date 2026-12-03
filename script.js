/**
 * ==============================================================================
 * PORTFÓLIO DE MARCO FORTI - DESENVOLVEDOR WEB & ARQUITETO FRONTEND
 * SCRIPT PRINCIPAL (ES6+ MODULAR, LIMPO, SEGURO E PERFORMÁTICO)
 * ==============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // Inicialização de todos os módulos da aplicação
  ThemeManager.init();
  NavigationManager.init();
  ProjectsFilter.init();
  CodeSnippetManager.init();
  MiniGameEngine.init();
  ContactFormHandler.init();
  ScrollAnimationManager.init();
  FooterManager.init();
  VisitorCounterManager.init();
});

/* ==============================================================================
   1. SISTEMA DE NOTIFICAÇÃO TOAST
   ============================================================================== */
const ToastManager = {
  container: document.getElementById('toast-container'),

  show(message, type = 'info', duration = 3500) {
    if (!this.container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconClass = type === 'success' 
      ? 'fa-solid fa-circle-check' 
      : type === 'warning'
      ? 'fa-solid fa-triangle-exclamation'
      : 'fa-solid fa-circle-info';

    toast.innerHTML = `
      <i class="${iconClass}" aria-hidden="true"></i>
      <span>${message}</span>
    `;

    this.container.appendChild(toast);

    // Remoção automática com animação suave
    setTimeout(() => {
      toast.classList.add('toast-fadeout');
      toast.addEventListener('transitionend', () => toast.remove());
    }, duration);
  }
};

/* ==============================================================================
   2. GERENCIADOR DE TEMAS (DARK / LIGHT MODE COM LOCALSTORAGE)
   ============================================================================== */
const ThemeManager = {
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  STORAGE_KEY: 'marco_forti_theme_preference',

  init() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Define o tema inicial (prioriza localStorage > detecção do SO > dark como padrão)
    const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');
    this.applyTheme(initialTheme);

    // Escuta evento do botão de alternância
    if (this.themeToggleBtn) {
      this.themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
        localStorage.setItem(this.STORAGE_KEY, newTheme);
        
        ToastManager.show(
          `Modo ${newTheme === 'dark' ? 'Escuro' : 'Claro'} ativado.`,
          'info',
          2000
        );
      });
    }

    // Escuta alterações na preferência do sistema operacional
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  },

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (this.themeToggleBtn) {
      this.themeToggleBtn.setAttribute('aria-label', `Alternar para modo ${theme === 'dark' ? 'claro' : 'escuro'}`);
    }
  }
};

/* ==============================================================================
   3. GERENCIADOR DE NAVEGAÇÃO, DROPDOWN JOGOS & DRAWER MOBILE
   ============================================================================== */
const NavigationManager = {
  header: document.getElementById('main-header'),
  scrollProgressBar: document.getElementById('scroll-progress'),
  backToTopBtn: document.getElementById('back-to-top-btn'),

  // Dropdown Jogos Dev
  gamesDropdownContainer: document.getElementById('games-dropdown-container'),
  gamesDropdownToggle: document.getElementById('games-dropdown-toggle'),
  gamesGlassMenu: document.getElementById('games-glass-menu'),

  // Mobile Drawer
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  mobileDrawer: document.getElementById('mobile-drawer'),
  mobileBackdrop: document.getElementById('mobile-backdrop'),
  mobileCloseBtn: document.getElementById('mobile-close-btn'),
  drawerLinks: document.querySelectorAll('.drawer-link'),

  // Navegação
  navLinks: document.querySelectorAll('.nav-link:not(.dropdown-toggle)'),
  sections: document.querySelectorAll('section[id]'),

  init() {
    this.setupDropdown();
    this.setupMobileDrawer();
    this.setupScrollSpy();
    this.setupScrollProgress();
    this.setupBackToTop();
  },

  /* Dropdown Semi-Transparente Jogos Dev */
  setupDropdown() {
    if (!this.gamesDropdownToggle || !this.gamesDropdownContainer) return;

    // Toggle ao clicar
    this.gamesDropdownToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = this.gamesDropdownContainer.classList.contains('open');
      this.toggleDropdown(!isOpen);
    });

    // Fechar ao clicar fora
    document.addEventListener('click', (e) => {
      if (!this.gamesDropdownContainer.contains(e.target)) {
        this.toggleDropdown(false);
      }
    });

    // Fechar ao pressionar tecla Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.toggleDropdown(false);
        this.closeMobileDrawer();
      }
    });

    // Fechar ao clicar em algum link interno do dropdown
    const dropdownLinks = this.gamesGlassMenu?.querySelectorAll('a');
    dropdownLinks?.forEach(link => {
      link.addEventListener('click', () => {
        this.toggleDropdown(false);
      });
    });
  },

  toggleDropdown(open) {
    if (!this.gamesDropdownContainer) return;
    if (open) {
      this.gamesDropdownContainer.classList.add('open');
      this.gamesDropdownToggle.setAttribute('aria-expanded', 'true');
    } else {
      this.gamesDropdownContainer.classList.remove('open');
      this.gamesDropdownToggle.setAttribute('aria-expanded', 'false');
    }
  },

  /* Drawer de Navegação Mobile */
  setupMobileDrawer() {
    if (!this.mobileMenuBtn || !this.mobileDrawer) return;

    this.mobileMenuBtn.addEventListener('click', () => {
      const isOpen = this.mobileDrawer.classList.contains('open');
      isOpen ? this.closeMobileDrawer() : this.openMobileDrawer();
    });

    this.mobileCloseBtn?.addEventListener('click', () => this.closeMobileDrawer());
    this.mobileBackdrop?.addEventListener('click', () => this.closeMobileDrawer());

    // Fechar drawer ao navegar para uma seção
    this.drawerLinks.forEach(link => {
      link.addEventListener('click', () => this.closeMobileDrawer());
    });
  },

  openMobileDrawer() {
    this.mobileDrawer.classList.add('open');
    this.mobileBackdrop.classList.add('open');
    this.mobileMenuBtn.classList.add('active');
    this.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // Impede rolagem de fundo
  },

  closeMobileDrawer() {
    this.mobileDrawer.classList.remove('open');
    this.mobileBackdrop.classList.remove('open');
    this.mobileMenuBtn.classList.remove('active');
    this.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  },

  /* Barra de Progresso Superior e Botão Voltar ao Topo */
  setupScrollProgress() {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progressPercent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

      if (this.scrollProgressBar) {
        this.scrollProgressBar.style.width = `${progressPercent}%`;
      }

      // Controle de visibilidade do botão Voltar ao Topo
      if (this.backToTopBtn) {
        if (scrollTop > 350) {
          this.backToTopBtn.classList.add('visible');
        } else {
          this.backToTopBtn.classList.remove('visible');
        }
      }
    }, { passive: true });
  },

  setupBackToTop() {
    if (!this.backToTopBtn) return;
    this.backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  },

  /* ScrollSpy com Destaque do Link Ativo no Menu */
  setupScrollSpy() {
    window.addEventListener('scroll', () => {
      let currentSection = '';
      const scrollPosition = window.scrollY + 180;

      this.sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPosition >= top && scrollPosition < top + height) {
          currentSection = section.getAttribute('id');
        }
      });

      this.navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
          link.classList.add('active');
        }
      });
    }, { passive: true });
  }
};

/* ==============================================================================
   4. FILTRO DINÂMICO DE PROJETOS E ARQUITETURA
   ============================================================================== */
const ProjectsFilter = {
  filterBtns: document.querySelectorAll('.filter-btn'),
  projectCards: document.querySelectorAll('.project-card'),

  init() {
    if (!this.filterBtns.length || !this.projectCards.length) return;

    this.filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        const filterValue = targetBtn.getAttribute('data-filter');

        // Atualiza estado ativo dos botões
        this.filterBtns.forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');

        // Filtra os cards com animação suave
        this.projectCards.forEach(card => {
          const category = card.getAttribute('data-category');

          if (filterValue === 'all' || category === filterValue) {
            card.style.display = 'flex';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 30);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(15px)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 250);
          }
        });
      });
    });
  }
};

/* ==============================================================================
   5. COPIAR TRECHOS DE CÓDIGO (SNIPPETS ARCHITECTURE)
   ============================================================================== */
const CodeSnippetManager = {
  copyButtons: document.querySelectorAll('.copy-code-btn'),

  init() {
    this.copyButtons.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const targetId = btn.getAttribute('data-target');
        const codeElement = document.getElementById(targetId);

        if (!codeElement) return;

        try {
          await navigator.clipboard.writeText(codeElement.innerText);

          // Feedback no próprio botão
          const originalHTML = btn.innerHTML;
          btn.innerHTML = '<i class="fa-solid fa-check"></i><span>Copiado!</span>';
          btn.style.borderColor = 'var(--accent-emerald)';
          btn.style.color = 'var(--accent-emerald)';

          ToastManager.show('Código copiado para a área de transferência!', 'success');

          setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.borderColor = '';
            btn.style.color = '';
          }, 2200);

        } catch (err) {
          ToastManager.show('Falha ao copiar código.', 'warning');
        }
      });
    });
  }
};

/* ==============================================================================
   6. MOTOR DE MINI-JOGOS DEV (CANVAS 2D INTERATIVO NO BROWSER)
   ============================================================================== */
const MiniGameEngine = {
  modal: document.getElementById('game-modal'),
  modalTitle: document.getElementById('modal-game-title'),
  closeBtn: document.getElementById('modal-close-btn'),
  canvas: document.getElementById('game-canvas'),
  screenOverlay: document.getElementById('game-screen-overlay'),
  overlayTitle: document.getElementById('game-overlay-title'),
  overlayInstructions: document.getElementById('game-overlay-instructions'),
  startActionBtn: document.getElementById('game-start-action-btn'),
  scoreEl: document.getElementById('game-score'),
  highscoreEl: document.getElementById('game-highscore'),

  ctx: null,
  animationId: null,
  currentGameType: 'canvas-runner',
  isRunning: false,
  score: 0,
  highScore: 0,

  // Variáveis do Endless Runner
  runner: {
    x: 60,
    y: 240,
    width: 32,
    height: 38,
    velocityY: 0,
    gravity: 0.85,
    jumpPower: -13.5,
    isGrounded: true,
    color: '#06b6d4',
    trail: []
  },
  obstacles: [],
  obstacleSpeed: 5,
  obstacleTimer: 0,
  floorY: 278,

  init() {
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    // Carrega recorde do localStorage
    this.highScore = parseInt(localStorage.getItem('marco_forti_runner_highscore') || '0', 10);
    this.updateHUD();

    // Eventos do Modal
    this.closeBtn?.addEventListener('click', () => this.closeModal());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeModal();
    });

    // Iniciar jogo
    this.startActionBtn?.addEventListener('click', () => this.startGame());

    // Controles por teclado
    window.addEventListener('keydown', (e) => {
      if (!this.modal?.classList.contains('open')) return;

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (!this.isRunning) {
          this.startGame();
        } else {
          this.jump();
        }
      }

      if (e.key === 'Escape') {
        this.closeModal();
      }
    });

    // Controles por toque/clique no canvas
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!this.isRunning) {
        this.startGame();
      } else {
        this.jump();
      }
    });
  },

  open(title, gameType) {
    this.currentGameType = gameType;
    this.modalTitle.textContent = `Games Lab: ${title}`;
    this.overlayTitle.textContent = title;
    
    if (gameType === 'canvas-runner') {
      this.overlayInstructions.textContent = 'Desvie dos obstáculos neon! Pressione [ESPAÇO] ou clique na tela para pular.';
    } else if (gameType === 'dungeon-crawler') {
      this.overlayInstructions.textContent = 'Simulação em tempo real do motor de física e saltos reflexivos. Pressione [ESPAÇO] para testar a mecânica.';
    } else {
      this.overlayInstructions.textContent = 'Mecânica sensorial de reflexos. Pressione [ESPAÇO] ou clique para sincronizar os impulsos.';
    }

    this.modal.classList.add('open');
    this.modal.setAttribute('aria-hidden', 'false');
    this.screenOverlay.style.display = 'flex';
    this.isRunning = false;
    this.resetState();
    this.drawInitialFrame();
  },

  closeModal() {
    this.modal.classList.remove('open');
    this.modal.setAttribute('aria-hidden', 'true');
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  },

  resetState() {
    this.score = 0;
    this.obstacles = [];
    this.obstacleSpeed = 5;
    this.obstacleTimer = 0;
    this.runner.y = this.floorY - this.runner.height;
    this.runner.velocityY = 0;
    this.runner.isGrounded = true;
    this.runner.trail = [];
    this.updateHUD();
  },

  startGame() {
    this.resetState();
    this.screenOverlay.style.display = 'none';
    this.isRunning = true;
    this.gameLoop();
  },

  jump() {
    if (this.runner.isGrounded) {
      this.runner.velocityY = this.runner.jumpPower;
      this.runner.isGrounded = false;
    }
  },

  updateHUD() {
    if (this.scoreEl) this.scoreEl.textContent = String(this.score).padStart(4, '0');
    if (this.highscoreEl) this.highscoreEl.textContent = String(this.highScore).padStart(4, '0');
  },

  gameLoop() {
    if (!this.isRunning) return;

    this.update();
    this.render();

    this.animationId = requestAnimationFrame(() => this.gameLoop());
  },

  update() {
    // Física do corredor
    this.runner.velocityY += this.runner.gravity;
    this.runner.y += this.runner.velocityY;

    // Colisão com o solo
    if (this.runner.y >= this.floorY - this.runner.height) {
      this.runner.y = this.floorY - this.runner.height;
      this.runner.velocityY = 0;
      this.runner.isGrounded = true;
    }

    // Trilha de partículas estilo neon
    if (Math.random() > 0.4) {
      this.runner.trail.push({
        x: this.runner.x + 4,
        y: this.runner.y + this.runner.height - 8,
        size: Math.random() * 4 + 2,
        alpha: 0.8
      });
    }

    this.runner.trail.forEach(p => {
      p.x -= this.obstacleSpeed * 0.7;
      p.alpha -= 0.04;
    });
    this.runner.trail = this.runner.trail.filter(p => p.alpha > 0);

    // Geração de obstáculos
    this.obstacleTimer++;
    if (this.obstacleTimer > 85 + Math.random() * 40) {
      this.obstacleTimer = 0;
      const height = 28 + Math.random() * 26;
      this.obstacles.push({
        x: this.canvas.width + 20,
        y: this.floorY - height,
        width: 22,
        height: height,
        color: '#f43f5e'
      });
    }

    // Atualização de obstáculos e colisão
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= this.obstacleSpeed;

      // Detecção de Colisão AABB (Axis-Aligned Bounding Box)
      if (
        this.runner.x < obs.x + obs.width &&
        this.runner.x + this.runner.width > obs.x &&
        this.runner.y < obs.y + obs.height &&
        this.runner.y + this.runner.height > obs.y
      ) {
        this.gameOver();
        return;
      }

      // Pontuação ao ultrapassar
      if (obs.x + obs.width < 0) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        this.updateHUD();

        // Incrementa velocidade gradativamente para desafio
        if (this.score % 50 === 0 && this.obstacleSpeed < 11) {
          this.obstacleSpeed += 0.5;
        }
      }
    }
  },

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Limpeza de tela com fundo escuro tecnológico
    ctx.fillStyle = '#0a0d16';
    ctx.fillRect(0, 0, w, h);

    // Grid holográfico de fundo no Canvas
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Linha do Chão Neon
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#06b6d4';
    ctx.beginPath();
    ctx.moveTo(0, this.floorY);
    ctx.lineTo(w, this.floorY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Trilha Neon do Personagem
    this.runner.trail.forEach(p => {
      ctx.fillStyle = `rgba(6, 182, 212, ${p.alpha})`;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });

    // Personagem (Cibernético com Gradiente & Glow)
    const runnerGrad = ctx.createLinearGradient(
      this.runner.x, 
      this.runner.y, 
      this.runner.x, 
      this.runner.y + this.runner.height
    );
    runnerGrad.addColorStop(0, '#38bdf8');
    runnerGrad.addColorStop(1, '#8b5cf6');

    ctx.fillStyle = runnerGrad;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#38bdf8';
    ctx.fillRect(this.runner.x, this.runner.y, this.runner.width, this.runner.height);

    // Olhos / Visor Cibernético
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(this.runner.x + 18, this.runner.y + 8, 8, 4);

    // Obstáculos (Torres de Energia Vermelha)
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#f43f5e';
    this.obstacles.forEach(obs => {
      ctx.fillStyle = obs.color;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      
      // Detalhe interno do obstáculo
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(obs.x + 4, obs.y + 4, obs.width - 8, 4);
    });

    ctx.shadowBlur = 0;
  },

  drawInitialFrame() {
    this.resetState();
    this.render();
  },

  gameOver() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);

    // Atualiza Recorde se superado
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('marco_forti_runner_highscore', this.highScore);
      this.updateHUD();
      ToastManager.show(`Novo Recorde Conquistado: ${this.highScore} pts!`, 'success');
    }

    this.overlayTitle.textContent = 'Fim de Jogo!';
    this.overlayInstructions.textContent = `Pontuação Final: ${this.score} pontos. Tente novamente!`;
    this.startActionBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Jogar Novamente';
    this.screenOverlay.style.display = 'flex';
  }
};

// Exposição global para chamadas via atributos onclick do HTML
window.openGameModal = function(title, gameType) {
  MiniGameEngine.open(title, gameType);
};

/* ==============================================================================
   7. FORMULÁRIO DE CONTATO COM VALIDAÇÃO E FEEDBACK VISUAL
   ============================================================================== */
const ContactFormHandler = {
  form: document.getElementById('contact-form'),
  nameInput: document.getElementById('form-name'),
  emailInput: document.getElementById('form-email'),
  subjectSelect: document.getElementById('form-subject'),
  messageInput: document.getElementById('form-message'),
  submitBtn: document.getElementById('form-submit-btn'),

  init() {
    if (!this.form) return;

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.validate()) {
        this.submit();
      }
    });

    // Limpeza de erros em tempo real
    [this.nameInput, this.emailInput, this.subjectSelect, this.messageInput].forEach(field => {
      field?.addEventListener('input', () => {
        field.parentElement.classList.remove('has-error');
      });
    });
  },

  validate() {
    let isValid = true;

    // Validação Nome
    if (!this.nameInput.value.trim()) {
      this.showError(this.nameInput);
      isValid = false;
    } else {
      this.clearError(this.nameInput);
    }

    // Validação E-mail com Regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.emailInput.value.trim())) {
      this.showError(this.emailInput);
      isValid = false;
    } else {
      this.clearError(this.emailInput);
    }

    // Validação Assunto
    if (!this.subjectSelect.value) {
      this.showError(this.subjectSelect);
      isValid = false;
    } else {
      this.clearError(this.subjectSelect);
    }

    // Validação Mensagem (mínimo 10 caracteres)
    if (this.messageInput.value.trim().length < 10) {
      this.showError(this.messageInput);
      isValid = false;
    } else {
      this.clearError(this.messageInput);
    }

    return isValid;
  },

  showError(element) {
    element.parentElement.classList.add('has-error');
  },

  clearError(element) {
    element.parentElement.classList.remove('has-error');
  },

  submit() {
    const name = this.nameInput.value.trim();
    const email = this.emailInput.value.trim();
    const selectedOption = this.subjectSelect.options[this.subjectSelect.selectedIndex];
    const subjectLabel = selectedOption ? selectedOption.text : this.subjectSelect.value;
    const message = this.messageInput.value.trim();

    const whatsappNumber = '5514998129779';
    const whatsappText = [
      'Olá Marco! Vim pelo seu portfólio e gostaria de conversar:',
      '',
      `*Nome:* ${name}`,
      `*E-mail:* ${email}`,
      `*Assunto:* ${subjectLabel}`,
      `*Mensagem:* ${message}`
    ].join('\n');

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

    // Abre de forma síncrona dentro do evento submit para evitar bloqueio de pop-up
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      window.location.href = whatsappUrl;
    }

    ToastManager.show(
      `Obrigado, ${name}! Redirecionando sua mensagem para o WhatsApp.`,
      'success',
      4500
    );

    this.form.reset();
  }
};

/* ==============================================================================
   8. ANIMAÇÃO SCROLL REVEAL COM INTERSECTION OBSERVER
   ============================================================================== */
const ScrollAnimationManager = {
  revealElements: document.querySelectorAll('.reveal-on-scroll'),

  init() {
    if (!this.revealElements.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target); // Revela uma única vez
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      });

      this.revealElements.forEach(el => observer.observe(el));
    } else {
      // Fallback para navegadores legados sem suporte a IntersectionObserver
      this.revealElements.forEach(el => el.classList.add('is-revealed'));
    }
  }
};

/* ==============================================================================
   9. GERENCIADOR DO RODAPÉ (DATA DINÂMICA)
   ============================================================================== */
const FooterManager = {
  init() {
    const currentYear = new Date().getFullYear();
    const copyrightYearEl = document.getElementById('copyright-year');
    const currentYearEl = document.getElementById('current-year');

    if (copyrightYearEl) copyrightYearEl.textContent = currentYear;
    if (currentYearEl) currentYearEl.textContent = currentYear;
  }
};

/* ==============================================================================
   10. CONTADOR DE VISITAS VISÍVEL (ABACUS API + CONTROLE POR SESSÃO)
   ============================================================================== */
const VisitorCounterManager = {
  API_BASE: 'https://abacus.jasoncameron.dev',
  NAMESPACE: 'marcoforti93-portfolio',
  KEY: 'visitas',
  SESSION_FLAG: 'marco_forti_visit_counted',

  async init() {
    const countEl = document.getElementById('visitor-count');
    if (!countEl) return;

    const alreadyCounted = this.isSessionCounted();
    const primaryAction = alreadyCounted ? 'get' : 'hit';

    try {
      let value = await this.fetchCount(primaryAction);

      // Caso o contador ainda não exista ao usar /get, inicializa com /hit
      if (value === null && primaryAction === 'get') {
        value = await this.fetchCount('hit');
      }

      if (typeof value === 'number' && Number.isFinite(value)) {
        if (!alreadyCounted) {
          this.markSessionCounted();
        }
        countEl.textContent = value.toLocaleString('pt-BR');
      } else {
        countEl.textContent = '--';
      }
    } catch {
      countEl.textContent = '--';
    }
  },

  async fetchCount(action) {
    const url = `${this.API_BASE}/${action}/${this.NAMESPACE}/${this.KEY}`;
    const response = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data?.value === 'number' ? data.value : null;
  },

  isSessionCounted() {
    try {
      return sessionStorage.getItem(this.SESSION_FLAG) === '1';
    } catch {
      return false;
    }
  },

  markSessionCounted() {
    try {
      sessionStorage.setItem(this.SESSION_FLAG, '1');
    } catch {
      // Ignora caso o navegador bloqueie sessionStorage (ex: modo privado restrito)
    }
  }
};
