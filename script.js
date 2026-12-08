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
  SnowEffectManager.init();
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
    if (typeof SnowEffectManager !== 'undefined') {
      SnowEffectManager.scheduleRefresh(320);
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

        if (typeof SnowEffectManager !== 'undefined') {
          SnowEffectManager.scheduleRefresh(300);
        }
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
            if (typeof SnowEffectManager !== 'undefined') {
              entry.target.addEventListener('transitionend', (ev) => {
                if (ev.target === entry.target && ev.propertyName === 'transform') {
                  SnowEffectManager.scheduleRefresh(60);
                }
              }, { once: true });
              SnowEffectManager.scheduleRefresh(1100);
            }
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

/* ==============================================================================
   11. EFEITO DE NEVE FINA CONTÍNUA COM ACÚMULO EM SUPERFÍCIES E INTERAÇÃO MOUSE
   ============================================================================== */
const SnowEffectManager = {
  STORAGE_KEY: 'marco_forti_snow_enabled',
  BIN_SIZE: 4,
  MAX_PUFFS: 100,

  canvas: null,
  ctx: null,
  toggleBtn: null,
  headerEl: null,

  width: 0,
  height: 0,
  dpr: 1,
  headerHeight: 74,

  enabled: true,
  isRunning: false,
  isLightTheme: false,
  reducedMotion: false,
  animationId: null,
  lastTime: 0,
  elapsedTime: 0,
  windOffset: 0,

  flakes: [],
  puffs: [],
  surfaces: [],
  surfaceCache: new Map(),
  elementIds: new WeakMap(),
  nextElementId: 1,

  refreshTimer: null,
  mouse: {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
    lastMoveTime: 0
  },

  init() {
    this.canvas = document.getElementById('snow-canvas');
    this.toggleBtn = document.getElementById('snow-toggle-btn');
    this.headerEl = document.getElementById('main-header');

    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.syncThemeState();

    // Carrega preferência salva (ligado por padrão)
    const saved = this.getSavedPreference();
    this.enabled = saved === null ? true : saved === 'true';

    this.setupToggleButton();
    this.setupThemeObserver();
    this.setupEventListeners();

    this.resize();
    this.createFlakes();
    this.refreshSurfaces();

    // Re-sincroniza superfícies após fontes, animações iniciais e layout estabilizarem
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.refreshSurfaces());
    }
    window.addEventListener('load', () => this.refreshSurfaces(), { once: true });
    setTimeout(() => this.refreshSurfaces(), 1150);

    this.updateToggleUI();

    if (this.enabled) {
      this.canvas.classList.remove('snow-hidden');
      this.start();
    } else {
      this.canvas.classList.add('snow-hidden');
    }
  },

  getSavedPreference() {
    try {
      return localStorage.getItem(this.STORAGE_KEY);
    } catch {
      return null;
    }
  },

  savePreference(value) {
    try {
      localStorage.setItem(this.STORAGE_KEY, String(value));
    } catch {
      // Ignora em contextos com storage restrito
    }
  },

  syncThemeState() {
    this.isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
  },

  setupThemeObserver() {
    const observer = new MutationObserver(() => this.syncThemeState());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  },

  setupToggleButton() {
    if (!this.toggleBtn) return;

    this.toggleBtn.addEventListener('click', () => {
      this.enabled = !this.enabled;
      this.savePreference(this.enabled);
      this.updateToggleUI();

      if (this.enabled) {
        this.canvas.classList.remove('snow-hidden');
        this.refreshSurfaces();
        this.start();
        ToastManager.show('Efeito de neve ativado.', 'info', 2000);
      } else {
        this.canvas.classList.add('snow-hidden');
        this.stop();
        if (this.ctx) {
          this.ctx.clearRect(0, 0, this.width, this.height);
        }
        ToastManager.show('Efeito de neve desativado.', 'info', 2000);
      }
    });
  },

  updateToggleUI() {
    if (!this.toggleBtn) return;
    this.toggleBtn.classList.toggle('active', this.enabled);
    this.toggleBtn.setAttribute('aria-pressed', String(this.enabled));
    this.toggleBtn.setAttribute(
      'aria-label',
      this.enabled ? 'Desativar efeito de neve' : 'Ativar efeito de neve'
    );
    this.toggleBtn.title = this.enabled ? 'Desativar neve' : 'Ativar neve';
  },

  setupEventListeners() {
    let resizeTimeout = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.resize();
        this.createFlakes();
        this.refreshSurfaces();
      }, 140);
    });

    // Atualiza visibilidade de elementos fixos condicionais (ex: botão voltar ao topo)
    let scrollCheckTimer = null;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollCheckTimer);
      scrollCheckTimer = setTimeout(() => {
        if (this.enabled) this.refreshFixedSurfacesOnly();
      }, 180);
    }, { passive: true });

    // Interação com mouse / ponteiro (soprar flocos e derrubar neve acumulada)
    window.addEventListener('pointermove', (e) => {
      if (!this.enabled) return;
      const now = performance.now();
      const nx = e.clientX;
      const ny = e.clientY;

      if (this.mouse.active) {
        const dx = nx - this.mouse.x;
        const dy = ny - this.mouse.y;
        this.mouse.vx = this.mouse.vx * 0.45 + dx * 0.55;
        this.mouse.vy = this.mouse.vy * 0.45 + dy * 0.55;
      } else {
        this.mouse.vx = 0;
        this.mouse.vy = 0;
      }

      this.mouse.x = nx;
      this.mouse.y = ny;
      this.mouse.active = true;
      this.mouse.lastMoveTime = now;

      this.brushAccumulatedSnow(nx, ny, this.mouse.vx, this.mouse.vy);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      this.mouse.active = false;
      this.mouse.vx = 0;
      this.mouse.vy = 0;
    });

    // Pausa animação quando a aba fica em segundo plano
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stop();
      } else if (this.enabled) {
        this.lastTime = performance.now();
        this.start();
      }
    });
  },

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.headerEl) {
      this.headerHeight = this.headerEl.getBoundingClientRect().height || 74;
    }
  },

  createFlakes() {
    // Densidade calibrada para neve fina e contínua em qualquer largura de tela
    const baseCount = Math.round(Math.min(400, Math.max(130, this.width * 0.25)));
    const targetCount = this.reducedMotion ? Math.round(baseCount * 0.45) : baseCount;

    this.flakes = [];
    for (let i = 0; i < targetCount; i++) {
      this.flakes.push(this.spawnFlake(true));
    }
  },

  spawnFlake(randomY = false) {
    // 3 camadas de profundidade para realismo e distribuição uniforme
    const roll = Math.random();
    const layer = roll < 0.28 ? 0 : (roll < 0.72 ? 1 : 2);

    let r;
    let vy;
    let alpha;

    if (layer === 0) {
      // Fundo: poeira de neve bem fininha
      r = 0.65 + Math.random() * 0.45;
      vy = 0.42 + Math.random() * 0.35;
      alpha = 0.36 + Math.random() * 0.22;
    } else if (layer === 1) {
      // Meio: neve fina principal
      r = 0.95 + Math.random() * 0.65;
      vy = 0.72 + Math.random() * 0.52;
      alpha = 0.58 + Math.random() * 0.26;
    } else {
      // Frente: flocos suaves levemente maiores
      r = 1.4 + Math.random() * 0.75;
      vy = 1.0 + Math.random() * 0.58;
      alpha = 0.76 + Math.random() * 0.22;
    }

    if (this.reducedMotion) {
      vy *= 0.6;
    }

    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -4 - Math.random() * 24,
      r,
      vy,
      vx: (Math.random() - 0.5) * 0.25,
      swayAmp: 0.16 + Math.random() * 0.38,
      swayFreq: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      alpha,
      layer
    };
  },

  getElementId(el) {
    let id = this.elementIds.get(el);
    if (!id) {
      id = this.nextElementId++;
      this.elementIds.set(el, id);
    }
    return id;
  },

  scheduleRefresh(delay = 120) {
    clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.refreshSurfaces();
    }, delay);
  },

  isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (parseFloat(style.opacity) < 0.35) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 12 && rect.height > 8;
  },

  upsertSurface(key, cfg) {
    const usableWidth = Math.max(8, cfg.width - cfg.insetX * 2);
    const binCount = Math.max(3, Math.ceil(usableWidth / this.BIN_SIZE) + 1);
    const existing = this.surfaceCache.get(key);

    let heights;
    let hasSnow = false;

    if (existing && existing.heights) {
      if (existing.heights.length === binCount) {
        heights = existing.heights;
        hasSnow = existing.hasSnow;
      } else {
        // Reamostra suavemente o acúmulo se a largura mudou no resize
        heights = new Float32Array(binCount);
        const oldLen = existing.heights.length;
        for (let i = 0; i < binCount; i++) {
          const srcIdx = Math.min(oldLen - 1, Math.floor((i / binCount) * oldLen));
          heights[i] = Math.min(cfg.maxHeight, existing.heights[srcIdx]);
          if (heights[i] > 0.05) hasSnow = true;
        }
      }
    } else {
      heights = new Float32Array(binCount);
    }

    const surface = {
      key,
      isFixed: cfg.isFixed,
      isHeaderLip: Boolean(cfg.isHeaderLip),
      isText: Boolean(cfg.isText),
      x: cfg.x + cfg.insetX,
      y: cfg.y,
      width: usableWidth,
      maxHeight: cfg.maxHeight,
      captureChance: cfg.captureChance,
      taperBins: cfg.taperBins,
      heights,
      hasSnow
    };

    this.surfaceCache.set(key, surface);
    return surface;
  },

  collectTextLineSurfaces(el, options, scrollX, scrollY, outList) {
    if (!this.isElementVisible(el)) return;

    const computed = window.getComputedStyle(el);
    const fontSize = parseFloat(computed.fontSize) || 16;
    // Ajusta levemente para baixo do topo da line-box, pousando sobre o topo das letras
    const ascenderOffset = Math.max(1.5, Math.min(7, fontSize * 0.14));

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const rawRects = [];
    let node;

    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const clientRects = range.getClientRects();
      for (let i = 0; i < clientRects.length; i++) {
        const r = clientRects[i];
        if (r.width > 10 && r.height > 6) {
          rawRects.push(r);
        }
      }
    }

    if (!rawRects.length) return;

    // Agrupa fragmentos inline (spans, strong, gradient-text) que pertencem à mesma linha visual
    const lines = [];
    for (let i = 0; i < rawRects.length; i++) {
      const r = rawRects[i];
      let matched = null;
      for (let j = 0; j < lines.length; j++) {
        if (Math.abs(lines[j].top - r.top) <= Math.max(6, fontSize * 0.35)) {
          matched = lines[j];
          break;
        }
      }

      if (matched) {
        matched.left = Math.min(matched.left, r.left);
        matched.right = Math.max(matched.right, r.right);
        matched.top = Math.min(matched.top, r.top);
      } else {
        lines.push({
          left: r.left,
          right: r.right,
          top: r.top
        });
      }
    }

    const elId = this.getElementId(el);
    lines.forEach((line, idx) => {
      const lineWidth = line.right - line.left;
      if (lineWidth < 18) return;

      outList.push(
        this.upsertSurface(`txt-${elId}-${idx}`, {
          isFixed: false,
          isText: true,
          x: line.left + scrollX,
          y: line.top + scrollY + ascenderOffset,
          width: lineWidth,
          maxHeight: options.maxHeight,
          insetX: 2,
          captureChance: options.captureChance,
          taperBins: 2
        })
      );
    });
  },

  refreshFixedSurfacesOnly() {
    const nonFixed = this.surfaces.filter(s => !s.isFixed);
    const fixed = this.collectFixedSurfaces();
    this.surfaces = [...fixed, ...nonFixed];
  },

  collectFixedSurfaces() {
    const fixedList = [];

    if (this.headerEl) {
      const hRect = this.headerEl.getBoundingClientRect();
      this.headerHeight = hRect.height || 74;

      // Fina borda de neve acumulada na linha inferior da barra de menu fixa
      if (hRect.width > 0) {
        fixedList.push(
          this.upsertSurface('fixed-header-lip', {
            isFixed: true,
            isHeaderLip: true,
            x: 0,
            y: hRect.bottom - 1,
            width: this.width,
            maxHeight: 3.4,
            insetX: 0,
            captureChance: 0.14,
            taperBins: 1
          })
        );
      }

      // Itens da barra de menu: logo, links e botões
      const headerItems = this.headerEl.querySelectorAll('.logo, .nav-link, .snow-toggle, .toggle-track');
      headerItems.forEach((el) => {
        if (!this.isElementVisible(el)) return;
        const r = el.getBoundingClientRect();
        const elId = this.getElementId(el);
        const topOffset = el.classList.contains('nav-link') ? 3 : 1;
        fixedList.push(
          this.upsertSurface(`fixed-hdr-${elId}`, {
            isFixed: true,
            x: r.left,
            y: r.top + topOffset,
            width: r.width,
            maxHeight: 4.5,
            insetX: Math.min(6, r.width * 0.15),
            captureChance: 0.34,
            taperBins: 2
          })
        );
      });

      // Dropdown aberto de Jogos Dev
      const dropdownWrapper = document.getElementById('games-dropdown-container');
      const dropdownPanel = document.getElementById('games-glass-menu');
      if (dropdownWrapper?.classList.contains('open') && dropdownPanel) {
        const dr = dropdownPanel.getBoundingClientRect();
        if (dr.width > 40) {
          fixedList.push(
            this.upsertSurface('fixed-games-dropdown', {
              isFixed: true,
              x: dr.left,
              y: dr.top + 1,
              width: dr.width,
              maxHeight: 6.5,
              insetX: 10,
              captureChance: 0.45,
              taperBins: 3
            })
          );
        }
      }
    }

    // Botão flutuante WhatsApp e Voltar ao Topo
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (this.isElementVisible(whatsappBtn)) {
      const wr = whatsappBtn.getBoundingClientRect();
      fixedList.push(
        this.upsertSurface('fixed-whatsapp', {
          isFixed: true,
          x: wr.left,
          y: wr.top + 2,
          width: wr.width,
          maxHeight: 5.5,
          insetX: 11,
          captureChance: 0.48,
          taperBins: 3
        })
      );
    }

    const backToTop = document.getElementById('back-to-top-btn');
    if (backToTop?.classList.contains('visible') && this.isElementVisible(backToTop)) {
      const br = backToTop.getBoundingClientRect();
      fixedList.push(
        this.upsertSurface('fixed-backtotop', {
          isFixed: true,
          x: br.left,
          y: br.top + 2,
          width: br.width,
          maxHeight: 5,
          insetX: 10,
          captureChance: 0.45,
          taperBins: 3
        })
      );
    }

    return fixedList;
  },

  refreshSurfaces() {
    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const nextSurfaces = [...this.collectFixedSurfaces()];

    // 1. Imagens, Cards, Containers, Botões e Rodapé
    const boxSpecs = [
      { selector: 'footer.main-footer', maxHeight: 13.5, insetX: 0, captureChance: 0.85, taperBins: 1 },
      { selector: '.footer-bottom', maxHeight: 6, insetX: 0, captureChance: 0.52, taperBins: 2 },
      { selector: '.card-media-wrapper, .game-cover-box', maxHeight: 9.5, insetX: 12, captureChance: 0.50, taperBins: 3 },
      { selector: '.ide-card, .code-showcase-card', maxHeight: 9, insetX: 12, captureChance: 0.48, taperBins: 3 },
      { selector: '.service-card, .skill-category-card, .services-cta', maxHeight: 8.5, insetX: 12, captureChance: 0.46, taperBins: 3 },
      { selector: '.contact-info-panel, .contact-form-panel', maxHeight: 8.5, insetX: 12, captureChance: 0.45, taperBins: 3 },
      { selector: '.floating-stat-card, .contact-quick-card', maxHeight: 6, insetX: 10, captureChance: 0.38, taperBins: 3 },
      { selector: '.btn, .filter-btn', maxHeight: 5.5, insetX: 8, captureChance: 0.40, taperBins: 2 },
      { selector: '.status-pill, .section-tag, .tech-pill', maxHeight: 4.5, insetX: 9, captureChance: 0.30, taperBins: 2 }
    ];

    const seenElements = new Set();

    boxSpecs.forEach((spec) => {
      const elements = document.querySelectorAll(spec.selector);
      elements.forEach((el) => {
        // Ignora elementos dentro do modal de jogo ou drawer mobile fechado
        if (el.closest('#game-modal') || el.closest('#mobile-drawer')) return;
        if (seenElements.has(el) || !this.isElementVisible(el)) return;
        seenElements.add(el);

        const rect = el.getBoundingClientRect();
        const elId = this.getElementId(el);
        const safeInset = Math.min(spec.insetX, rect.width * 0.18);

        nextSurfaces.push(
          this.upsertSurface(`box-${elId}`, {
            isFixed: false,
            x: rect.left + scrollX,
            y: rect.top + scrollY + 1,
            width: rect.width,
            maxHeight: spec.maxHeight,
            insetX: safeInset,
            captureChance: spec.captureChance,
            taperBins: spec.taperBins
          })
        );
      });
    });

    // 2. Textos e Títulos (linha por linha com Range.getClientRects)
    const textSpecs = [
      { selector: 'h1.hero-title', maxHeight: 5.0, captureChance: 0.34 },
      { selector: 'h2.section-title', maxHeight: 4.4, captureChance: 0.30 },
      { selector: 'h3.service-title, h3.card-title, h3.game-title, h3.category-title, h3.panel-title, h4.footer-heading', maxHeight: 3.4, captureChance: 0.25 },
      { selector: 'p.hero-subtitle, p.section-subtitle, p.brand-tagline', maxHeight: 2.5, captureChance: 0.18 }
    ];

    textSpecs.forEach((spec) => {
      const elements = document.querySelectorAll(spec.selector);
      elements.forEach((el) => {
        if (el.closest('#game-modal') || el.closest('#mobile-drawer')) return;
        this.collectTextLineSurfaces(el, spec, scrollX, scrollY, nextSurfaces);
      });
    });

    this.surfaces = nextSurfaces;
  },

  depositSnow(surface, binIndex, amount) {
    const heights = surface.heights;
    const len = heights.length;
    if (binIndex < 0 || binIndex >= len) return;

    const getEdgeCap = (idx) => {
      const distEdge = Math.min(idx, len - 1 - idx);
      if (distEdge >= surface.taperBins) return surface.maxHeight;
      const ratio = (distEdge + 0.35) / (surface.taperBins + 0.35);
      return surface.maxHeight * ratio;
    };

    const addToBin = (idx, val) => {
      if (idx < 0 || idx >= len) return;
      const cap = getEdgeCap(idx);
      if (heights[idx] < cap) {
        heights[idx] = Math.min(cap, heights[idx] + val);
        surface.hasSnow = true;
      }
    };

    // Distribuição suave (pico no ponto de impacto + leve espalhamento nos vizinhos)
    addToBin(binIndex, amount * 0.62);
    addToBin(binIndex - 1, amount * 0.24);
    addToBin(binIndex + 1, amount * 0.24);

    // Relaxamento de ângulo de repouso (forma montinhos suaves e orgânicos)
    const start = Math.max(0, binIndex - 3);
    const end = Math.min(len - 2, binIndex + 3);
    const maxSlope = surface.isText ? 0.85 : 1.15;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = start; i <= end; i++) {
        const diff = heights[i] - heights[i + 1];
        if (diff > maxSlope) {
          const transfer = (diff - maxSlope) * 0.35;
          heights[i] -= transfer;
          heights[i + 1] = Math.min(getEdgeCap(i + 1), heights[i + 1] + transfer);
        } else if (diff < -maxSlope) {
          const transfer = (-diff - maxSlope) * 0.35;
          heights[i + 1] -= transfer;
          heights[i] = Math.min(getEdgeCap(i), heights[i] + transfer);
        }
      }
    }
  },

  brushAccumulatedSnow(mx, my, mvx, mvy) {
    const speed = Math.hypot(mvx, mvy);
    if (speed < 1.5) return;

    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const brushRadiusX = 32;

    for (let sIdx = 0; sIdx < this.surfaces.length; sIdx++) {
      const s = this.surfaces[sIdx];
      if (!s.hasSnow) continue;

      const viewX = s.isFixed ? s.x : s.x - scrollX;
      const viewY = s.isFixed ? s.y : s.y - scrollY;

      // Ignora superfícies fora da área próxima ao cursor
      if (my < viewY - s.maxHeight - 20 || my > viewY + 14) continue;
      if (mx < viewX - brushRadiusX || mx > viewX + s.width + brushRadiusX) continue;
      if (!s.isFixed && viewY < this.headerHeight) continue;

      const startBin = Math.max(0, Math.floor((mx - brushRadiusX - viewX) / this.BIN_SIZE));
      const endBin = Math.min(s.heights.length - 1, Math.ceil((mx + brushRadiusX - viewX) / this.BIN_SIZE));

      let anyRemaining = false;
      for (let i = startBin; i <= endBin; i++) {
        if (s.heights[i] <= 0.15) continue;

        const binX = viewX + i * this.BIN_SIZE;
        const dist = Math.abs(binX - mx);
        if (dist > brushRadiusX) continue;

        const falloff = 1 - dist / brushRadiusX;
        const removed = Math.min(s.heights[i], s.heights[i] * 0.55 * falloff + 0.45 * falloff);
        s.heights[i] = Math.max(0, s.heights[i] - removed);

        // Solta partículas de neve sopradas ao derrubar o acúmulo
        if (removed > 0.25 && this.puffs.length < this.MAX_PUFFS && Math.random() < 0.65) {
          this.puffs.push({
            x: binX + (Math.random() - 0.5) * 4,
            y: viewY - s.heights[i] - Math.random() * 2,
            r: 0.9 + Math.random() * 1.15,
            vx: Math.max(-4.5, Math.min(4.5, mvx * 0.22 + (Math.random() - 0.5) * 1.6)),
            vy: -0.6 - Math.random() * 1.5 + Math.min(0.8, mvy * 0.08),
            alpha: 0.78 + Math.random() * 0.2,
            life: 1.0
          });
        }
      }

      // Verifica se ainda restou neve nesta superfície
      for (let k = 0; k < s.heights.length; k++) {
        if (s.heights[k] > 0.06) {
          anyRemaining = true;
          break;
        }
      }
      s.hasSnow = anyRemaining;
    }
  },

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animationId = requestAnimationFrame((ts) => this.loop(ts));
  },

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  },

  loop(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    const dt = Math.min(0.05, Math.max(0.004, rawDt));
    const dtScale = dt * 60;
    this.elapsedTime += dt;

    // Brisa global suave variando organicamente com o tempo
    this.windOffset = Math.sin(this.elapsedTime * 0.28) * 0.28 + Math.sin(this.elapsedTime * 0.73) * 0.12;

    // Decaimento suave da velocidade do mouse quando para de mexer
    if (timestamp - this.mouse.lastMoveTime > 90) {
      this.mouse.vx *= 0.85;
      this.mouse.vy *= 0.85;
    }

    this.updateAndRender(dtScale);

    this.animationId = requestAnimationFrame((ts) => this.loop(ts));
  },

  updateAndRender(dtScale) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const scrollX = window.scrollX || window.pageXOffset || 0;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    ctx.clearRect(0, 0, w, h);

    // Filtra apenas superfícies visíveis na viewport atual para máxima performance
    const visibleSurfaces = [];
    for (let i = 0; i < this.surfaces.length; i++) {
      const s = this.surfaces[i];
      const viewX = s.isFixed ? s.x : s.x - scrollX;
      const viewY = s.isFixed ? s.y : s.y - scrollY;

      if (viewY < -24 || viewY > h + 24) continue;
      if (viewX + s.width < -20 || viewX > w + 20) continue;

      visibleSurfaces.push({ s, viewX, viewY });
    }

    // --- 1. DESENHA ACÚMULO DE NEVE NAS SUPERFÍCIES DE PÁGINA (CLIPADO ABAIXO DO HEADER FIXO) ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, this.headerHeight, w, Math.max(0, h - this.headerHeight));
    ctx.clip();

    for (let i = 0; i < visibleSurfaces.length; i++) {
      const item = visibleSurfaces[i];
      if (!item.s.isFixed && item.s.hasSnow) {
        this.drawSurfaceSnow(ctx, item.s, item.viewX, item.viewY);
      }
    }
    ctx.restore();

    // --- 2. DESENHA ACÚMULO DE NEVE NOS ELEMENTOS FIXOS (MENU, DROPDOWN, BOTÕES FLUTUANTES) ---
    for (let i = 0; i < visibleSurfaces.length; i++) {
      const item = visibleSurfaces[i];
      if (item.s.isFixed && item.s.hasSnow) {
        this.drawSurfaceSnow(ctx, item.s, item.viewX, item.viewY);
      }
    }

    // --- 3. ATUALIZA E DESENHA FLOCOS CAINDO CONTINUAMENTE ---
    const mouseRadius = 96;
    const mouseRadiusSq = mouseRadius * mouseRadius;
    const mouseActive = this.mouse.active;

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      const prevY = f.y;

      const sway = Math.sin(this.elapsedTime * f.swayFreq + f.phase) * f.swayAmp;
      let targetVx = this.windOffset * (0.5 + f.layer * 0.35) + sway;

      // Sopra os flocos próximos ao cursor
      if (mouseActive) {
        const dx = f.x - this.mouse.x;
        const dy = f.y - this.mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < mouseRadiusSq && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / mouseRadius);
          const pushX = (dx / dist) * force * 0.55 + this.mouse.vx * force * 0.045;
          const pushY = (dy / dist) * force * 0.22 + this.mouse.vy * force * 0.02;
          f.vx += pushX * dtScale;
          f.y += pushY * dtScale;
        }
      }

      f.vx += (targetVx - f.vx) * Math.min(1, 0.06 * dtScale);
      f.x += f.vx * dtScale;
      f.y += f.vy * dtScale;

      // Wrap horizontal contínuo
      if (f.x < -8) f.x = w + 6;
      else if (f.x > w + 8) f.x = -6;

      // Colisão com superfícies visíveis (camadas média e frontal acumulam)
      let landed = false;
      if (f.layer > 0 && f.y > 4 && f.y < h) {
        for (let j = 0; j < visibleSurfaces.length; j++) {
          const { s, viewX, viewY } = visibleSurfaces[j];

          // Não acumula em elementos de página escondidos atrás do header fixo
          if (!s.isFixed && viewY <= this.headerHeight + 1) continue;
          if (f.x < viewX || f.x > viewX + s.width) continue;

          const binIdx = Math.min(
            s.heights.length - 1,
            Math.max(0, Math.floor((f.x - viewX) / this.BIN_SIZE))
          );
          const surfaceTopY = viewY - s.heights[binIdx];

          if (prevY <= surfaceTopY + 1.5 && f.y >= surfaceTopY - 0.8) {
            if (Math.random() < s.captureChance) {
              const depositAmount = s.isText
                ? (0.28 + f.r * 0.16)
                : (0.42 + f.r * 0.24);
              this.depositSnow(s, binIdx, depositAmount);
              landed = true;
              break;
            }
          }
        }
      }

      if (landed || f.y > h + 8) {
        const fresh = this.spawnFlake(false);
        this.flakes[i] = fresh;
        continue;
      }

      this.drawFlake(ctx, f.x, f.y, f.r, f.alpha);
    }

    // --- 4. ATUALIZA E DESENHA PARTÍCULAS DERRUBADAS PELO MOUSE ---
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i];
      p.vy += 0.065 * dtScale; // gravidade suave
      p.vx *= Math.pow(0.97, dtScale);
      p.x += p.vx * dtScale;
      p.y += p.vy * dtScale;
      p.life -= 0.014 * dtScale;

      if (p.life <= 0 || p.y > h + 10) {
        this.puffs.splice(i, 1);
        continue;
      }

      this.drawFlake(ctx, p.x, p.y, p.r, p.alpha * p.life);
    }
  },

  drawFlake(ctx, x, y, r, alpha) {
    if (this.isLightTheme) {
      // No modo claro: leve contorno azulado-gelo + núcleo branco para visibilidade nítida
      ctx.beginPath();
      ctx.arc(x, y, r + 0.35, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(120, 165, 214, ${(alpha * 0.58).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
      ctx.fill();
    } else {
      // No modo escuro: flocos brancos luminosos e delicados
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(241, 248, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
  },

  drawSurfaceSnow(ctx, surface, viewX, viewY) {
    const heights = surface.heights;
    const len = heights.length;
    const binSize = this.BIN_SIZE;
    const overhang = surface.isText ? 0.5 : (surface.isHeaderLip ? 0.6 : 1.5);

    // Encontra segmentos contínuos que realmente possuem neve (> 0.08px)
    let segStart = -1;
    for (let i = 0; i <= len; i++) {
      const hasVal = i < len && heights[i] > 0.08;
      if (hasVal && segStart === -1) {
        segStart = Math.max(0, i - 1);
      } else if (!hasVal && segStart !== -1) {
        const segEnd = Math.min(len - 1, i);
        this.drawSnowSegment(ctx, surface, viewX, viewY, segStart, segEnd, binSize, overhang);
        segStart = -1;
      }
    }
  },

  drawSnowSegment(ctx, surface, viewX, viewY, startIdx, endIdx, binSize, overhang) {
    const heights = surface.heights;
    const baseY = viewY + overhang;
    const xStart = viewX + startIdx * binSize;
    const xEnd = viewX + Math.min(surface.width, endIdx * binSize);

    let peak = 0;
    for (let i = startIdx; i <= endIdx; i++) {
      if (heights[i] > peak) peak = heights[i];
    }
    if (peak < 0.12) return;

    ctx.beginPath();
    ctx.moveTo(xStart, viewY);

    // Curva orgânica superior com pontos médios (quadraticCurveTo)
    let prevX = xStart;
    let prevY = viewY - heights[startIdx];
    ctx.lineTo(prevX, prevY);

    for (let i = startIdx + 1; i <= endIdx; i++) {
      const currX = viewX + Math.min(surface.width, i * binSize);
      const currY = viewY - heights[i];
      const midX = (prevX + currX) * 0.5;
      const midY = (prevY + currY) * 0.5;
      ctx.quadraticCurveTo(prevX, prevY, midX, midY);
      prevX = currX;
      prevY = currY;
    }

    ctx.lineTo(xEnd, viewY - heights[endIdx]);
    ctx.lineTo(xEnd, viewY);
    // Base suavemente arredondada para "abraçar" a superfície sem degraus duros nas pontas
    const midBottomX = (xStart + xEnd) * 0.5;
    ctx.quadraticCurveTo(midBottomX, baseY, xStart, viewY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, viewY - peak - 1, 0, baseY);
    if (this.isLightTheme) {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.65, 'rgba(232, 244, 255, 0.95)');
      grad.addColorStop(1, 'rgba(196, 222, 248, 0.88)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(116, 160, 208, 0.45)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.6, 'rgba(232, 244, 255, 0.90)');
      grad.addColorStop(1, 'rgba(196, 226, 252, 0.72)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }
};
