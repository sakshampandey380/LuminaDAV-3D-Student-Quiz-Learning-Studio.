/**
 * Qwise 3D — Main Application Orchestrator
 * Runs identically when double-clicked locally (file://) OR hosted live on Vercel (https://).
 */
(function (Lumina) {
  'use strict';

  const THEME_CYCLE = ['nebula', 'sky-sanctuary', 'cyber-hud', 'pearl-aurora'];

  class LuminaQuizApp {
    constructor() {
      this.currentAccount = Lumina.restoreSession();
      this.lastUnlockedAchievements = [];
      this.audioCtx = null;

      this.shellEl = document.getElementById('app-shell');
      this.stageEl = document.getElementById('app-stage');
      this.topbarActionsEl = document.getElementById('topbar-actions');
      this.topbarCenterEl = document.getElementById('topbar-center');
      this.sidebarProfileEl = document.getElementById('sidebar-profile-summary');
      this.srAnnouncerEl = document.getElementById('sr-announcer');
      this.toastStackEl = document.getElementById('toast-stack');

      this.applyThemeAndMotion();
      this.initGlobalDelegation();
      this.init3DTiltAndParallax();
      this.initParticleCanvas();
      this.initSearchPalette();

      this.router = new Lumina.Router({
        onRoute: (route, params) => this.handleRoute(route, params)
      });

      Lumina.onLanguageChanged = () => {
        this.refreshTopbar();
        const reloader = Lumina.getActiveQuizLanguageReloader?.();
        if (this.router.currentRoute === 'quiz' && typeof reloader === 'function') {
          reloader();
        } else {
          this.handleRoute(this.router.currentRoute, this.router.currentParams);
        }
      };

      this.refreshTopbar();

      if (!window.location.hash && this.currentAccount) {
        this.router.navigate('dashboard', {}, true);
      } else {
        this.router.start();
      }
    }

    getContext() {
      return {
        currentAccount: this.currentAccount,
        setUnlockedAchievements: (list) => {
          this.lastUnlockedAchievements = Array.isArray(list) ? list : [];
        },
        consumeUnlockedAchievements: () => {
          const list = Array.isArray(this.lastUnlockedAchievements) ? this.lastUnlockedAchievements : [];
          this.lastUnlockedAchievements = [];
          return list;
        },
        navigate: (route, params, replace) => this.router.navigate(route, params, replace),
        onAuthenticated: (account, welcomeMsg, skipRedirect = false) => {
          this.currentAccount = account;
          this.applyThemeAndMotion();
          this.refreshTopbar();
          if (welcomeMsg) this.toast(welcomeMsg);
          if (!skipRedirect) {
            this.router.navigate('dashboard');
          }
        },
        refreshAccount: (updated) => {
          if (updated) this.currentAccount = updated;
          this.refreshTopbar();
        },
        refreshTopbar: () => this.refreshTopbar(),
        applyThemeAndMotion: () => this.applyThemeAndMotion(),
        logoutToRoute: (targetRoute = 'welcome', params = {}) => {
          Lumina.cleanupActiveQuizSession();
          Lumina.clearSession();
          this.currentAccount = null;
          this.refreshTopbar();
          this.toast('You have been logged out safely.');
          this.router.navigate(targetRoute, params);
        },
        toast: (msg) => this.toast(msg),
        announce: (msg) => this.announce(msg),
        playSound: (kind) => this.playSound(kind),
        confirmModal: (opts) => this.confirmModal(opts)
      };
    }

    applyThemeAndMotion() {
      let theme = 'nebula';
      let reducedMotion = false;

      if (this.currentAccount) {
        const st = Lumina.getStudentState(this.currentAccount.studentId);
        if (st) {
          theme = st.settings.theme || 'nebula';
          reducedMotion = Boolean(st.settings.reducedMotion);
        }
      } else {
        const globalSet = Lumina.getGlobalSettings();
        theme = globalSet.theme || 'nebula';
        reducedMotion = Boolean(globalSet.reducedMotion);
      }

      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
    }

    cycleTheme() {
      const current = document.documentElement.getAttribute('data-theme') || 'nebula';
      const next = THEME_CYCLE[(THEME_CYCLE.indexOf(current) + 1) % THEME_CYCLE.length];
      Lumina.updateStudentSettings(this.currentAccount?.studentId || null, { theme: next });
      this.applyThemeAndMotion();
      this.toast(`Theme switched to ${next.replace('-', ' ')}`);
    }

    refreshTopbar() {
      if (this.currentAccount) {
        this.currentAccount = Lumina.getAccountById(this.currentAccount.studentId);
      }

      const isAuth = Boolean(this.currentAccount);
      this.shellEl.classList.toggle('is-authenticated', isAuth);

      if (!isAuth) {
        this.topbarCenterEl.style.visibility = 'hidden';
        this.topbarActionsEl.innerHTML = `
          ${Lumina.buildLanguageDropdownMarkup ? Lumina.buildLanguageDropdownMarkup('topbar') : ''}
          <button type="button" class="btn-glass btn-sm" data-nav="demo">${escapeHtml(Lumina.t ? Lumina.t('instantDemo', 'Instant Demo') : 'Instant Demo')}</button>
          <button type="button" class="btn-glass btn-sm" data-nav="contact">${escapeHtml(Lumina.t ? Lumina.t('contactUs', 'Contact Us') : 'Contact Us')}</button>
          <button type="button" class="btn-glass btn-sm" id="topbar-theme-btn" title="Switch 3D Visual Theme">🎨</button>
          <button type="button" class="btn-glass btn-sm" data-nav="login">${escapeHtml(Lumina.t ? Lumina.t('logIn', 'Log In') : 'Log In')}</button>
          <button type="button" class="btn-3d btn-sm" data-nav="signup">${escapeHtml(Lumina.t ? Lumina.t('signUp', 'Sign Up') : 'Sign Up')}</button>
        `;
        if (this.sidebarProfileEl) this.sidebarProfileEl.innerHTML = '';
      } else {
        this.topbarCenterEl.style.visibility = 'visible';
        const progress = Lumina.calculateStudentProgress(this.currentAccount.studentId);
        const av = Lumina.getAvatarById(this.currentAccount.avatarId);

        this.topbarActionsEl.innerHTML = `
          ${Lumina.buildLanguageDropdownMarkup ? Lumina.buildLanguageDropdownMarkup('topbar') : ''}
          <span class="pill-badge pill-badge--streak topbar-streak-pill" title="Daily Learning Streak" data-no-translate="true">🔥 ${progress.streak.current}d</span>
          <span class="pill-badge pill-badge--glow topbar-xp-pill" title="Total XP & Level" data-no-translate="true">Lvl ${progress.level} • ${progress.xp} XP</span>
          <button type="button" class="btn-glass btn-sm" id="topbar-theme-btn" title="Switch 3D Visual Theme" aria-label="Switch visual theme" style="padding:0.4rem 0.65rem;">🎨</button>
          <button type="button" class="btn-glass btn-sm" data-nav="profile" style="padding:4px 8px;" aria-label="Open Student Profile" data-no-translate="true">
            <span style="width:26px; height:26px; display:inline-flex;">${av.svg}</span>
            <span class="topbar-profile-name">${escapeHtml(this.currentAccount.fullName.split(' ')[0])}</span>
          </button>
        `;

        if (this.sidebarProfileEl) {
          const activeClass = Lumina.getStudentState(this.currentAccount.studentId)?.selectedClass || this.currentAccount.classNum;
          const clsLabel = Lumina.t ? Lumina.t('classLabel', 'Class') : 'Class';
          const logoutLabel = Lumina.t ? Lumina.t('logOut', 'Log Out / Switch Scholar') : 'Log Out / Switch Scholar';
          this.sidebarProfileEl.innerHTML = `
            <div class="glass-card" style="padding:12px; display:flex; align-items:center; gap:10px; margin-bottom:10px;">
              <span style="width:36px; height:36px; flex-shrink:0;">${av.svg}</span>
              <div style="overflow:hidden;">
                <strong style="display:block; font-size:0.86rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" data-no-translate="true">${escapeHtml(this.currentAccount.fullName)}</strong>
                <small style="color:var(--text-muted); font-size:0.74rem;" data-no-translate="true">${escapeHtml(clsLabel)} ${activeClass} • ${escapeHtml(this.currentAccount.cardCode)}</small>
              </div>
            </div>
            <button type="button" class="btn-glass btn-sm" id="sidebar-logout-btn" style="width:100%;">${escapeHtml(logoutLabel)}</button>
          `;
          this.sidebarProfileEl.querySelector('#sidebar-logout-btn')?.addEventListener('click', () => {
            this.getContext().logoutToRoute('welcome');
          });
        }
      }

      Lumina.attachLanguageDropdownHandlers?.(this.topbarActionsEl, this.currentAccount?.studentId || null);

      this.topbarActionsEl.querySelector('#topbar-theme-btn')?.addEventListener('click', () => {
        this.cycleTheme();
      });
    }

    updateNavHighlighting(route) {
      const navGroupMap = {
        dashboard: 'dashboard',
        classes: 'classes',
        demo: 'demo',
        subjects: 'subjects',
        challenge: 'challenge',
        chapters: 'subjects',
        instructions: 'subjects',
        quiz: 'subjects',
        results: 'history',
        review: 'history',
        history: 'history',
        certificates: 'certificates',
        achievements: 'achievements',
        feedback: 'feedback',
        profile: 'profile',
        contact: 'contact',
        settings: 'settings'
      };
      const activeKey = navGroupMap[route] || route;

      document.querySelectorAll('[data-nav-item]').forEach((el) => {
        const isMatch = el.dataset.navItem === activeKey;
        el.classList.toggle('is-active', isMatch);
        if (isMatch) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
    }

    handleRoute(route, params) {
      if (route !== 'quiz') {
        Lumina.cleanupActiveQuizSession();
      }

      if (!Lumina.PUBLIC_ROUTES.has(route) && !this.currentAccount) {
        this.router.navigate('welcome', {}, true);
        return;
      }

      if (route === 'welcome' && this.currentAccount) {
        this.router.navigate('dashboard', {}, true);
        return;
      }

      this.refreshTopbar();
      this.updateNavHighlighting(route);

      const ctx = this.getContext();
      switch (route) {
        case 'welcome':
          Lumina.renderWelcomeView(this.stageEl, ctx);
          break;
        case 'signup':
          Lumina.renderSignUpView(this.stageEl, ctx);
          break;
        case 'login':
          Lumina.renderLoginView(this.stageEl, ctx, params);
          break;
        case 'demo':
          Lumina.renderInstantDemoView(this.stageEl, ctx, params);
          break;
        case 'dashboard':
          Lumina.renderDashboardView(this.stageEl, ctx);
          break;
        case 'classes':
          Lumina.renderClassSelectionView(this.stageEl, ctx);
          break;
        case 'subjects':
          Lumina.renderSubjectSelectionView(this.stageEl, ctx, params);
          break;
        case 'challenge':
          Lumina.renderQuestionChallengeSetupView(this.stageEl, ctx, params);
          break;
        case 'chapters':
          Lumina.renderChapterSelectionView(this.stageEl, ctx, params);
          break;
        case 'instructions':
          Lumina.renderQuizInstructionsView(this.stageEl, ctx, params);
          break;
        case 'quiz':
          Lumina.renderQuizInterfaceView(this.stageEl, ctx, params);
          break;
        case 'results':
          Lumina.renderQuizResultsView(this.stageEl, ctx, params);
          break;
        case 'review':
          Lumina.renderAnswerReviewView(this.stageEl, ctx, params);
          break;
        case 'history':
          Lumina.renderHistoryView(this.stageEl, ctx);
          break;
        case 'certificates':
          Lumina.renderCertificatesGalleryView(this.stageEl, ctx);
          break;
        case 'achievements':
          Lumina.renderAchievementsView(this.stageEl, ctx);
          break;
        case 'feedback':
          Lumina.renderFeedbackAchievementsView(this.stageEl, ctx);
          break;
        case 'profile':
          Lumina.renderProfileView(this.stageEl, ctx);
          break;
        case 'contact':
          Lumina.renderContactUsView(this.stageEl, ctx);
          break;
        case 'settings':
          Lumina.renderSettingsView(this.stageEl, ctx);
          break;
        default:
          Lumina.renderDashboardView(this.stageEl, ctx);
      }

      Lumina.syncShellAndTranslateStage?.(this.stageEl);
      this.announce(`Navigated to ${route} page`);
    }

    initGlobalDelegation() {
      document.addEventListener('click', (e) => {
        const navTarget = e.target.closest('[data-nav]');
        if (navTarget) {
          e.preventDefault();
          const route = navTarget.dataset.nav;
          if (route) this.router.navigate(route);
        }
      });

      document.getElementById('brand-home-trigger')?.addEventListener('click', () => {
        this.router.navigate(this.currentAccount ? 'dashboard' : 'welcome');
      });
    }

    init3DTiltAndParallax() {
      document.addEventListener('pointermove', (e) => {
        if (document.documentElement.dataset.motion === 'reduced') return;

        const px = ((e.clientX / window.innerWidth) - 0.5) * -14;
        const py = ((e.clientY / window.innerHeight) - 0.5) * -14;
        document.documentElement.style.setProperty('--parallax-x', `${px.toFixed(1)}px`);
        document.documentElement.style.setProperty('--parallax-y', `${py.toFixed(1)}px`);

        const card = e.target.closest('.tilt-3d');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = (((y / rect.height) - 0.5) * -9).toFixed(2);
        const ry = (((x / rect.width) - 0.5) * 9).toFixed(2);
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
        card.style.setProperty('--glare-x', `${Math.round((x / rect.width) * 100)}%`);
        card.style.setProperty('--glare-y', `${Math.round((y / rect.height) * 100)}%`);
      });
    }

    initParticleCanvas() {
      const canvas = document.getElementById('particle-canvas');
      if (!canvas) return;
      const c = canvas.getContext('2d');
      let w = (canvas.width = window.innerWidth);
      let h = (canvas.height = window.innerHeight);

      const particles = Array.from({ length: 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.1 + 0.7,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        alpha: Math.random() * 0.55 + 0.15
      }));

      window.addEventListener('resize', () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      });

      const tick = () => {
        if (!document.hidden && document.documentElement.dataset.motion !== 'reduced') {
          c.clearRect(0, 0, w, h);
          const isLight = document.documentElement.dataset.theme === 'pearl-aurora';
          for (const p of particles) {
            p.x = (p.x + p.vx + w) % w;
            p.y = (p.y + p.vy + h) % h;
            c.beginPath();
            c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            c.fillStyle = isLight
              ? `rgba(99, 102, 241, ${p.alpha * 0.5})`
              : `rgba(147, 197, 253, ${p.alpha})`;
            c.fill();
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    initSearchPalette() {
      const modal = document.getElementById('search-modal');
      const openBtn = document.getElementById('open-search-btn');
      const closeBtn = document.getElementById('close-search-btn');
      const input = document.getElementById('global-search-input');
      const resultsBox = document.getElementById('global-search-results');

      if (!modal || !input || !resultsBox) return;

      const openSearch = () => {
        if (!this.currentAccount) return;
        modal.hidden = false;
        input.value = '';
        renderMatches('');
        setTimeout(() => input.focus(), 30);
      };

      const closeSearch = () => {
        modal.hidden = true;
      };

      const renderMatches = (q) => {
        const state = Lumina.getStudentState(this.currentAccount.studentId);
        const cls = state?.selectedClass || 8;
        const term = q.trim().toLowerCase();
        const items = [];

        for (const s of Lumina.getSubjectsForClass(cls)) {
          if (!term || s.name.toLowerCase().includes(term)) {
            items.push({
              label: `${s.name} (Class ${cls})`,
              sub: `${s.chapterCount} Chapters`,
              action: () => this.router.navigate('chapters', { class: cls, subject: s.id })
            });
          }
          for (const ch of Lumina.getChaptersForClassSubject(cls, s.id)) {
            if (term && (ch.title.toLowerCase().includes(term) || ch.topics.some((t) => t.toLowerCase().includes(term)))) {
              items.push({
                label: ch.title,
                sub: `Class ${cls} • ${s.name} Quiz`,
                action: () => this.router.navigate('instructions', { class: cls, subject: s.id, chapter: ch.id })
              });
            }
          }
        }

        for (const cNum of Lumina.CLASS_LIST) {
          if (term && `class ${cNum}`.includes(term)) {
            items.push({
              label: `Switch to Class ${cNum} Syllabus`,
              sub: 'Class Selection',
              action: () => this.router.navigate('subjects', { class: cNum })
            });
          }
        }

        const limited = items.slice(0, 8);
        resultsBox.innerHTML = limited.length === 0
          ? `<p style="color:var(--text-muted); font-size:0.88rem; padding:12px;">No matching subjects or chapters found.</p>`
          : limited.map((it, i) => `
              <button type="button" class="btn-glass search-hit-btn" data-idx="${i}" style="width:100%; justify-content:space-between; border-radius:14px;">
                <strong>${escapeHtml(it.label)}</strong>
                <small style="color:var(--text-muted);">${escapeHtml(it.sub)} →</small>
              </button>
            `).join('');

        resultsBox.querySelectorAll('.search-hit-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const picked = limited[Number(btn.dataset.idx)];
            closeSearch();
            picked?.action();
          });
        });
      };

      openBtn?.addEventListener('click', openSearch);
      closeBtn?.addEventListener('click', closeSearch);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeSearch();
      });
      input.addEventListener('input', () => renderMatches(input.value));

      window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          if (this.currentAccount) {
            e.preventDefault();
            modal.hidden ? openSearch() : closeSearch();
          }
        } else if (e.key === 'Escape') {
          closeSearch();
          document.getElementById('confirm-modal')?.setAttribute('hidden', '');
          document.getElementById('cert-viewer-modal')?.setAttribute('hidden', '');
        }
      });
    }

    confirmModal({ title, message, confirmText = 'Confirm', onConfirm }) {
      const modal = document.getElementById('confirm-modal');
      if (!modal) {
        if (window.confirm(message)) onConfirm?.();
        return;
      }
      document.getElementById('confirm-modal-title').textContent = title;
      document.getElementById('confirm-modal-msg').textContent = message;
      const okBtn = document.getElementById('confirm-modal-ok');
      const cancelBtn = document.getElementById('confirm-modal-cancel');
      okBtn.textContent = confirmText;
      modal.hidden = false;

      const cleanup = () => {
        modal.hidden = true;
        okBtn.onclick = null;
        cancelBtn.onclick = null;
      };
      okBtn.onclick = () => {
        cleanup();
        onConfirm?.();
      };
      cancelBtn.onclick = cleanup;
    }

    toast(message) {
      if (!this.toastStackEl) return;
      const item = document.createElement('div');
      item.className = 'toast-item toast-enter';
      item.innerHTML = `<span style="color:var(--color-cyan);">✦</span><span>${escapeHtml(message)}</span>`;
      this.toastStackEl.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transition = 'opacity 0.25s ease';
        setTimeout(() => item.remove(), 260);
      }, 3200);
    }

    announce(message) {
      if (this.srAnnouncerEl) {
        this.srAnnouncerEl.textContent = message;
      }
    }

    playSound(kind) {
      if (this.currentAccount) {
        const st = Lumina.getStudentState(this.currentAccount.studentId);
        if (st && !st.settings.soundEffects) return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.audioCtx) this.audioCtx = new AudioCtx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        if (kind === 'correct') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.23);
        } else if (kind === 'wrong') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(280, now);
          osc.frequency.exponentialRampToValueAtTime(220, now + 0.16);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          osc.start(now);
          osc.stop(now + 0.21);
        } else if (kind === 'flip') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(480, now + 0.07);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (kind === 'celebrate') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.09);
          osc.frequency.setValueAtTime(783.99, now + 0.18);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
          osc.start(now);
          osc.stop(now + 0.37);
        }
      } catch {
        // Ignore Web Audio autoplay blocks safely
      }
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function boot() {
    window.__DAV_QUIZ_BOOTED__ = true;
    Lumina.instance = new LuminaQuizApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})((window.Lumina = window.Lumina || {}));
