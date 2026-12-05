/**
 * Gamification, 3D Achievement Badges, Student Profile & Settings Views
 * Works on direct local file:// opening AND Vercel https:// hosting.
 */
(function (Lumina) {
  'use strict';

  const ACHIEVEMENTS_CATALOG = [
    {
      id: 'first-quiz',
      title: 'First Launch',
      description: 'Complete your very first subject quiz.',
      xpReward: 50,
      gradient: 'linear-gradient(180deg, #38bdf8, #2563eb)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>`,
      check: (state) => state.attempts.length >= 1
    },
    {
      id: 'perfect-score',
      title: 'Flawless Nova',
      description: 'Achieve a 100% perfect score on any quiz.',
      xpReward: 100,
      gradient: 'linear-gradient(180deg, #fde047, #d97706)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
      check: (state) => state.attempts.some((a) => a.percentage === 100)
    },
    {
      id: 'five-quizzes',
      title: 'High-Five Scholar',
      description: 'Complete 5 quizzes across any classes or subjects.',
      xpReward: 120,
      gradient: 'linear-gradient(180deg, #a78bfa, #6d28d9)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
      check: (state) => state.attempts.length >= 5
    },
    {
      id: 'math-master',
      title: 'Mathematics Master',
      description: 'Complete 3 Mathematics quizzes or score 85%+ in 2 Math quizzes.',
      xpReward: 150,
      gradient: 'linear-gradient(180deg, #60a5fa, #1d4ed8)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
      check: (state) => {
        const m = state.attempts.filter((a) => a.subjectId === 'mathematics');
        return m.length >= 3 || m.filter((a) => a.percentage >= 85).length >= 2;
      }
    },
    {
      id: 'science-explorer',
      title: 'Science Explorer',
      description: 'Complete 3 Science quizzes or score 85%+ in 2 Science quizzes.',
      xpReward: 150,
      gradient: 'linear-gradient(180deg, #34d399, #059669)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>`,
      check: (state) => {
        const s = state.attempts.filter((a) => a.subjectId === 'science');
        return s.length >= 3 || s.filter((a) => a.percentage >= 85).length >= 2;
      }
    },
    {
      id: 'language-virtuoso',
      title: 'Language Virtuoso',
      description: 'Score 80% or above in English, Hindi, or Sanskrit.',
      xpReward: 100,
      gradient: 'linear-gradient(180deg, #f472b6, #db2777)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
      check: (state) =>
        state.attempts.some(
          (a) => ['english', 'hindi', 'sanskrit'].includes(a.subjectId) && a.percentage >= 80
        )
    },
    {
      id: 'speed-sprinter',
      title: 'Lightning Thinker',
      description: 'Finish a quiz in under 60 seconds with at least 80% score.',
      xpReward: 110,
      gradient: 'linear-gradient(180deg, #22d3ee, #0891b2)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      check: (state) => state.attempts.some((a) => a.timeTakenSec > 0 && a.timeTakenSec <= 60 && a.percentage >= 80)
    },
    {
      id: 'consistent-learner',
      title: 'Consistent Learner',
      description: 'Reach a 3-day learning streak or complete 8 total quizzes.',
      xpReward: 140,
      gradient: 'linear-gradient(180deg, #fb7185, #e11d48)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
      check: (state) => (state.streak?.longest || 0) >= 3 || state.attempts.length >= 8
    },
    {
      id: 'seven-day-streak',
      title: 'Seven-Day Learning Streak',
      description: 'Maintain an unbroken 7-day daily quiz learning streak.',
      xpReward: 250,
      gradient: 'linear-gradient(180deg, #fbbf24, #ea580c)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`,
      check: (state) => (state.streak?.longest || 0) >= 7
    },
    {
      id: 'dav-polymath',
      title: 'DAV Polymath',
      description: 'Attempt quizzes across 4 or more distinct subjects.',
      xpReward: 180,
      gradient: 'linear-gradient(180deg, #818cf8, #4f46e5)',
      icon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
      check: (state) => new Set(state.attempts.map((a) => a.subjectId)).size >= 4
    }
  ];

  function evaluateAchievements(studentId) {
    const state = Lumina.getStudentState(studentId);
    if (!state) return [];

    const unlockedMap = state.unlockedAchievements || {};
    const newlyUnlocked = [];
    let bonusXp = 0;

    for (const ach of ACHIEVEMENTS_CATALOG) {
      if (!unlockedMap[ach.id] && ach.check(state)) {
        newlyUnlocked.push(ach);
        bonusXp += ach.xpReward;
      }
    }

    if (newlyUnlocked.length > 0) {
      Lumina.addBonusXpAndSaveAchievements(
        studentId,
        newlyUnlocked.map((a) => a.id),
        bonusXp
      );
    }

    return newlyUnlocked;
  }

  function getAchievementSummary(studentId) {
    const state = Lumina.getStudentState(studentId);
    const unlockedMap = state?.unlockedAchievements || {};
    return ACHIEVEMENTS_CATALOG.map((ach) => ({
      ...ach,
      unlocked: Boolean(unlockedMap[ach.id]),
      unlockedAt: unlockedMap[ach.id] || null
    }));
  }

  function buildHangingIdCardMarkup(account, progress) {
    const avatar = Lumina.getAvatarById(account.avatarId);
    const strapColor = account.strapColor || '#3b5bdb';

    return `
      <div class="lanyard-rig" style="--strap-color: ${strapColor};">
        <div class="lanyard-pendulum lanyard-idle-swing" id="hanging-id-pendulum" tabindex="0" role="button" aria-label="Interactive 3D Student ID Card for ${escapeHtml(account.fullName)}. Click or press Enter to swing or flip.">
          <div class="lanyard-strap-wrap">
            <div class="lanyard-strap"></div>
          </div>
          <div class="lanyard-connector">
            <div class="lanyard-d-ring"></div>
            <div class="lanyard-metal-clip"></div>
            <div class="lanyard-acrylic-tab"></div>
          </div>
          <div class="id-card-scene">
            <div class="id-card-flipper" id="id-card-flipper">
              <div class="id-card-face id-card-face--front">
                <div class="id-card-inner">
                  <div class="id-slot-punch"></div>
                  <div class="id-top-zone">
                    <div class="id-deco-stripes"></div>
                    <span class="id-school-tag">${escapeHtml(account.schoolName || 'DAV Model Academy')}</span>
                    <div class="id-avatar-orb">
                      <div class="id-avatar-orb-inner" style="background: ${avatar.bg};">
                        ${avatar.svg}
                      </div>
                    </div>
                  </div>
                  <div class="id-blue-band">
                    <div class="id-code-block">
                      <span>STUDENT ID</span>
                      <strong>${escapeHtml(account.cardCode)}</strong>
                    </div>
                    <div class="id-student-meta">
                      <div class="id-student-name" title="${escapeAttr(account.fullName)}">${escapeHtml(account.fullName)}</div>
                      <div class="id-student-class">Class ${account.classNum} • Sec ${escapeHtml(account.section || 'A')}</div>
                    </div>
                  </div>
                  <div class="id-navy-footer">
                    <span>LVL ${progress.level} • ${progress.xp} XP</span>
                    <span class="id-holo-seal" title="Verified Scholar Hologram"></span>
                  </div>
                  <div class="id-holo-glare"></div>
                </div>
              </div>

              <div class="id-card-face id-card-face--back">
                <div class="id-card-inner">
                  <div class="id-back-content">
                    <div>
                      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <span style="font-size:0.68rem; font-weight:800; letter-spacing:0.1em; color:#38bdf8;">SCHOLAR CREDENTIAL</span>
                        <span style="font-size:0.7rem; color:#94a3b8;">@${escapeHtml(account.username)}</span>
                      </div>
                      <div style="background: rgba(255,255,255,0.06); border-radius:12px; padding:10px; font-size:0.76rem; display:grid; gap:6px;">
                        <div style="display:flex; justify-content:space-between;"><span>Rank:</span><strong style="color:#fde047;">${progress.rankTitle}</strong></div>
                        <div style="display:flex; justify-content:space-between;"><span>Quizzes:</span><strong>${progress.totalQuizzes} Completed</strong></div>
                        <div style="display:flex; justify-content:space-between;"><span>Accuracy:</span><strong style="color:#34d399;">${progress.overallAccuracy}%</strong></div>
                        <div style="display:flex; justify-content:space-between;"><span>Streak:</span><strong style="color:#fb7185;">🔥 ${progress.streak.current} Day(s)</strong></div>
                      </div>
                    </div>
                    <div>
                      <div class="id-barcode" aria-hidden="true"></div>
                      <div style="text-align:center; font-family:var(--font-mono); font-size:0.66rem; color:#94a3b8; margin-top:6px;">
                        ${escapeHtml(account.cardCode)} • QWISE-3D
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 8px; margin-top: 12px;">
          <button type="button" class="btn-glass btn-sm" id="btn-flip-id-card">↻ Flip ID Card</button>
          <button type="button" class="btn-glass btn-sm" id="btn-swing-id-card">✨ Swing</button>
        </div>
      </div>
    `;
  }

  function attachHangingIdInteractions(container) {
    const pendulum = container.querySelector('#hanging-id-pendulum');
    const flipper = container.querySelector('#id-card-flipper');
    const flipBtn = container.querySelector('#btn-flip-id-card');
    const swingBtn = container.querySelector('#btn-swing-id-card');

    if (!pendulum || !flipper) return;

    const triggerSwing = () => {
      pendulum.classList.remove('lanyard-idle-swing', 'is-swinging');
      void pendulum.offsetWidth;
      pendulum.classList.add('is-swinging');
      setTimeout(() => {
        pendulum.classList.remove('is-swinging');
        pendulum.classList.add('lanyard-idle-swing');
      }, 1460);
    };

    pendulum.addEventListener('pointermove', (e) => {
      const rect = pendulum.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pendulum.classList.remove('lanyard-idle-swing');
      pendulum.style.transform = `rotateZ(${(-nx * 5).toFixed(2)}deg) rotateY(${(nx * 16).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg)`;
    });

    pendulum.addEventListener('pointerleave', () => {
      pendulum.style.transform = '';
      pendulum.classList.add('lanyard-idle-swing');
    });

    pendulum.addEventListener('click', () => {
      flipper.classList.toggle('is-flipped');
    });

    pendulum.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipper.classList.toggle('is-flipped');
      }
    });

    flipBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      flipper.classList.toggle('is-flipped');
    });

    swingBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSwing();
    });
  }

  function renderAchievementsView(container, ctx) {
    const studentId = ctx.currentAccount.studentId;
    evaluateAchievements(studentId);
    const progress = Lumina.calculateStudentProgress(studentId);
    const badges = getAchievementSummary(studentId);
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="grid-2 section-block" style="align-items: stretch;">
          <div class="glass-card" style="display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <span class="pill-badge pill-badge--streak" style="margin-bottom: var(--space-3);">🏆 Trophy & XP Vault</span>
              <h1 style="font-family: var(--font-display); font-size: clamp(1.7rem, 3vw, 2.35rem); font-weight: 800; margin-bottom: 8px;">
                Level ${progress.level} • ${progress.rankTitle}
              </h1>
              <p style="color: var(--text-secondary); font-size: 0.94rem; margin-bottom: var(--space-5);">
                Earn XP from every quiz and unlock 3D crystal medallions calculated directly from your real learning milestones.
              </p>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:700; margin-bottom:8px;">
                <span>${progress.xp} Total XP</span>
                <span style="color: var(--color-cyan);">${progress.currentLevelXp} / ${progress.xpForNextLevel} XP to Level ${progress.level + 1}</span>
              </div>
              <div class="progress-track" style="height: 14px; margin-bottom: var(--space-4);">
                <div class="progress-fill" style="width: ${progress.levelProgressPct}%;"></div>
              </div>
              <div class="grid-3" style="gap: var(--space-3);">
                <div class="glass-card" style="padding: 12px; text-align:center;">
                  <strong style="font-size:1.35rem; font-family:var(--font-display); color:var(--color-yellow);">${unlockedCount}/${badges.length}</strong>
                  <span style="display:block; font-size:0.75rem; color:var(--text-muted);">Badges Unlocked</span>
                </div>
                <div class="glass-card" style="padding: 12px; text-align:center;">
                  <strong style="font-size:1.35rem; font-family:var(--font-display); color:var(--color-coral);">🔥 ${progress.streak.current}</strong>
                  <span style="display:block; font-size:0.75rem; color:var(--text-muted);">Current Streak</span>
                </div>
                <div class="glass-card" style="padding: 12px; text-align:center;">
                  <strong style="font-size:1.35rem; font-family:var(--font-display); color:var(--color-mint);">${progress.streak.longest}d</strong>
                  <span style="display:block; font-size:0.75rem; color:var(--text-muted);">Best Streak</span>
                </div>
              </div>
            </div>
          </div>

          <div class="visual-3d-frame glass-card tilt-3d" style="padding: 8px;">
            <img src="./assets/images/milo-gamified-badges.jpg" alt="3D Gamified Achievement Medallions" style="border-radius: 18px; height: 100%; max-height: 320px; object-fit: cover;" />
            <div class="visual-frame-caption" style="border-radius: 0 0 18px 18px;">
              <span class="pill-badge pill-badge--glow">3D Reward System</span>
              <h3 style="font-family:var(--font-display); font-size:1.1rem; margin-top:4px;">Unlock Every Medallion Through Genuine Practice</h3>
            </div>
          </div>
        </div>

        <div class="section-header">
          <div>
            <h2 class="section-title">All Achievement Medallions</h2>
            <p class="section-subtitle">Hover over any 3D badge to tilt and inspect</p>
          </div>
          <button type="button" class="btn-3d btn-sm" data-nav="subjects">Take a Quiz to Earn XP →</button>
        </div>

        <div class="grid-3">
          ${badges.map((b) => `
            <article class="glass-card tilt-3d badge-card-3d ${b.unlocked ? '' : 'is-locked'}">
              <div class="badge-medallion" style="--badge-grad: ${b.gradient};">
                ${b.icon}
              </div>
              <div>
                <h3 style="font-family:var(--font-display); font-size:1.1rem; font-weight:800; margin-bottom:4px;">${b.title}</h3>
                <p style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:10px;">${b.description}</p>
                <span class="pill-badge ${b.unlocked ? 'pill-badge--glow' : ''}">
                  ${b.unlocked ? `✓ Unlocked • +${b.xpReward} XP` : `🔒 Locked • +${b.xpReward} XP`}
                </span>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderProfileView(container, ctx) {
    const state = Lumina.getStudentState(ctx.currentAccount.studentId);
    const progress = Lumina.calculateStudentProgress(ctx.currentAccount.studentId);
    const acc = state.account;
    let chosenAvatar = acc.avatarId;
    let chosenStrap = acc.strapColor || '#3b5bdb';

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <h1 class="section-title">Student Profile & 3D ID Studio</h1>
            <p class="section-subtitle">Customize your hanging physical student pass and academic details</p>
          </div>
        </div>

        <div class="dashboard-hero-grid">
          <form class="glass-card" id="profile-edit-form">
            <h2 style="font-family:var(--font-display); font-size:1.25rem; margin-bottom:var(--space-4);">Scholar Identity Details</h2>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="pr-name">Full Name</label>
                <input class="input-3d" id="pr-name" type="text" maxlength="40" value="${escapeAttr(acc.fullName)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Unique Login Username</label>
                <input class="input-3d" type="text" value="@${escapeAttr(acc.username)}" disabled />
              </div>
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label class="form-label" for="pr-class">Primary Class</label>
                <select class="select-3d" id="pr-class">
                  ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === acc.classNum ? 'selected' : ''}>Class ${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="pr-sec">Section</label>
                <input class="input-3d" id="pr-sec" type="text" maxlength="2" value="${escapeAttr(acc.section || 'A')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="pr-school">School Name</label>
                <input class="input-3d" id="pr-school" type="text" maxlength="48" value="${escapeAttr(acc.schoolName)}" />
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">3D Avatar Emblem</span>
              <div class="avatar-picker-grid">
                ${Lumina.AVATAR_CATALOG.map((av) => `
                  <button type="button" class="avatar-choice ${av.id === chosenAvatar ? 'is-selected' : ''}" data-avatar="${av.id}" title="${av.label}">
                    ${av.svg}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">Lanyard Strap Colour</span>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                ${[
                  { c: '#3b5bdb', n: 'Royal Blue' },
                  { c: '#7c3aed', n: 'Cosmic Violet' },
                  { c: '#0891b2', n: 'Cyber Cyan' },
                  { c: '#e11d48', n: 'Coral Rose' },
                  { c: '#059669', n: 'Emerald Mint' },
                  { c: '#d97706', n: 'Amber Gold' }
                ].map((s) => `
                  <button type="button" class="btn-glass btn-sm profile-strap-btn" data-strap="${s.c}" style="border-color: ${s.c === chosenStrap ? '#ffffff' : 'var(--border-glass)'};">
                    <span style="width:14px; height:14px; border-radius:50%; background:${s.c};"></span>
                    <span>${s.n}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="pr-photo-upload">Optional Custom Profile Picture (Used on Feedback Cards)</label>
              <input class="input-3d" id="pr-photo-upload" type="file" accept="image/png,image/jpeg,image/webp" style="padding:0.45rem;" />
            </div>

            <button type="submit" class="btn-3d btn-3d--mint" style="margin-top:var(--space-4);">Save Profile & Refresh 3D ID Card</button>
          </form>

          <div class="glass-card id-stage-card">
            ${buildHangingIdCardMarkup(acc, progress)}
          </div>
        </div>
      </section>
    `;

    attachHangingIdInteractions(container);

    container.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenAvatar = btn.dataset.avatar;
        container.querySelectorAll('.avatar-choice').forEach((b) => b.classList.toggle('is-selected', b === btn));
      });
    });

    container.querySelectorAll('.profile-strap-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenStrap = btn.dataset.strap;
        const rig = container.querySelector('.lanyard-rig');
        if (rig) rig.style.setProperty('--strap-color', chosenStrap);
        container.querySelectorAll('.profile-strap-btn').forEach((b) => {
          b.style.borderColor = b === btn ? '#ffffff' : 'var(--border-glass)';
        });
      });
    });

    container.querySelector('#profile-edit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      let profilePhotoMediaId = acc.profilePhotoMediaId || '';
      const photoFile = container.querySelector('#pr-photo-upload')?.files?.[0];
      if (photoFile && Lumina.saveMediaBlob) {
        const savedMedia = await Lumina.saveMediaBlob(acc.studentId, photoFile, 'avatar');
        if (savedMedia?.mediaId) profilePhotoMediaId = savedMedia.mediaId;
      }
      const updated = Lumina.updateStudentProfile(acc.studentId, {
        fullName: container.querySelector('#pr-name').value,
        classNum: Number(container.querySelector('#pr-class').value),
        section: container.querySelector('#pr-sec').value,
        schoolName: container.querySelector('#pr-school').value,
        avatarId: chosenAvatar,
        profilePhotoMediaId,
        strapColor: chosenStrap
      });
      ctx.refreshAccount(updated);
      ctx.toast('Student profile & 3D ID Card updated!');
      renderProfileView(container, ctx);
    });
  }

  function renderSettingsView(container, ctx) {
    const state = Lumina.getStudentState(ctx.currentAccount.studentId);
    const settings = state.settings;
    const allAccounts = Lumina.getAllAccounts();

    const themes = [
      { id: 'nebula', name: 'Nebula Violet (Default)', desc: 'Deep cosmic glass with electric blue & violet aura', preview: './assets/images/hero-holo-desk.jpg' },
      { id: 'sky-sanctuary', name: 'Sky Sanctuary', desc: 'Scenic moonlit cloud backdrop & frosted dark glass', preview: './assets/images/sky-sanctuary-bg.jpg' },
      { id: 'cyber-hud', name: 'Cyber HUD Neon', desc: 'High-contrast dark obsidian glass with neon cyan rings', preview: './assets/images/cyber-hud-analytics.jpg' },
      { id: 'pearl-aurora', name: 'Pearl Aurora (Light)', desc: 'Soft pastel daylight glass with crisp navy typography', preview: './assets/images/pastel-glass-dashboard.jpg' }
    ];

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <h1 class="section-title">Application Settings & 3D Worlds</h1>
            <p class="section-subtitle">Personalize themes, accessibility motion, quiz defaults, and accounts</p>
          </div>
        </div>

        <div class="glass-card section-block" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
          <div>
            <h2 style="font-family:var(--font-display); font-size:1.2rem; margin-bottom:4px;" data-no-translate="true">🌐 Language / भाषा (23 Indian Languages)</h2>
            <p style="font-size:0.86rem; color:var(--text-muted);">Translates all application screens, navigation, quiz questions, and answers immediately</p>
          </div>
          ${Lumina.buildLanguageDropdownMarkup ? Lumina.buildLanguageDropdownMarkup('settings') : ''}
        </div>

        <div class="glass-card section-block">
          <h2 style="font-family:var(--font-display); font-size:1.2rem; margin-bottom:var(--space-4);">Choose Your 3D Visual Environment</h2>
          <div class="grid-4">
            ${themes.map((t) => `
              <button type="button" class="glass-card tilt-3d theme-pick-card" data-theme-pick="${t.id}" style="padding:8px; text-align:left; border-width:2px; border-color:${settings.theme === t.id ? 'var(--color-cyan)' : 'var(--border-glass)'};">
                <img src="${t.preview}" alt="${t.name}" style="width:100%; height:110px; object-fit:cover; border-radius:14px; margin-bottom:10px;" />
                <strong style="display:block; font-size:0.9rem; margin-bottom:3px;">${t.name}</strong>
                <span style="font-size:0.76rem; color:var(--text-muted); display:block;">${t.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid-2 section-block">
          <div class="glass-card">
            <h2 style="font-family:var(--font-display); font-size:1.2rem; margin-bottom:var(--space-4);">Quiz & Accessibility Preferences</h2>

            <div style="display:grid; gap:var(--space-4);">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:12px; cursor:pointer;">
                <span>
                  <strong style="display:block; font-size:0.92rem;">Reduced Motion Mode</strong>
                  <small style="color:var(--text-muted);">Replaces 3D card folds & swings with gentle instant fades</small>
                </span>
                <input type="checkbox" id="set-reduced-motion" ${settings.reducedMotion ? 'checked' : ''} style="width:22px; height:22px; accent-color:var(--color-cyan);" />
              </label>

              <label style="display:flex; justify-content:space-between; align-items:center; gap:12px; cursor:pointer;">
                <span>
                  <strong style="display:block; font-size:0.92rem;">Gentle Synth Sound Chimes</strong>
                  <small style="color:var(--text-muted);">Soft musical feedback on quiz answers & celebrations</small>
                </span>
                <input type="checkbox" id="set-sound" ${settings.soundEffects ? 'checked' : ''} style="width:22px; height:22px; accent-color:var(--color-cyan);" />
              </label>

              <label style="display:flex; justify-content:space-between; align-items:center; gap:12px; cursor:pointer;">
                <span>
                  <strong style="display:block; font-size:0.92rem;">Countdown Quiz Timer</strong>
                  <small style="color:var(--text-muted);">Enable timed challenge mode during quizzes</small>
                </span>
                <input type="checkbox" id="set-timer" ${settings.timerEnabled ? 'checked' : ''} style="width:22px; height:22px; accent-color:var(--color-cyan);" />
              </label>

              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label" for="set-qcount">Default Questions Per Quiz</label>
                <select class="select-3d" id="set-qcount">
                  ${[5, 6, 10, 15].map((n) => `<option value="${n}" ${Number(settings.defaultQuestionCount) === n ? 'selected' : ''}>${n} Questions per Quiz</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="glass-card" style="display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-4);">
            <div>
              <h2 style="font-family:var(--font-display); font-size:1.2rem; margin-bottom:var(--space-3);">Switch Student or Manage Data</h2>
              <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:var(--space-3);">
                Each student's quiz history and achievements stay strictly separate on this browser.
              </p>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:var(--space-4);">
                ${allAccounts.map((a) => `
                  <button type="button" class="btn-glass btn-sm switch-account-btn" data-username="${escapeAttr(a.username)}" ${a.studentId === ctx.currentAccount.studentId ? 'disabled' : ''}>
                    ${a.studentId === ctx.currentAccount.studentId ? '● Active: ' : '⇄ '}${escapeHtml(a.fullName)} (Cl. ${a.classNum})
                  </button>
                `).join('')}
                <button type="button" class="btn-glass btn-sm" id="btn-new-scholar">+ Add Another Student</button>
              </div>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn-glass btn-sm" id="btn-export-json">⬇ Export My Progress (JSON)</button>
              <button type="button" class="btn-glass btn-sm" id="btn-reset-progress" style="border-color: rgba(251,113,133,0.5); color: var(--color-coral);">Reset Quiz History</button>
              <button type="button" class="btn-3d btn-3d--coral btn-sm" id="btn-logout-settings">Log Out</button>
            </div>
          </div>
        </div>
      </section>
    `;

    Lumina.attachLanguageDropdownHandlers?.(container, ctx.currentAccount.studentId);

    container.querySelectorAll('.theme-pick-card').forEach((card) => {
      card.addEventListener('click', () => {
        const theme = card.dataset.themePick;
        Lumina.updateStudentSettings(ctx.currentAccount.studentId, { theme });
        ctx.applyThemeAndMotion();
        ctx.toast(`Switched visual theme to ${theme.replace('-', ' ')}!`);
        renderSettingsView(container, ctx);
      });
    });

    const saveToggle = () => {
      const reducedMotion = container.querySelector('#set-reduced-motion').checked;
      const soundEffects = container.querySelector('#set-sound').checked;
      const timerEnabled = container.querySelector('#set-timer').checked;
      const defaultQuestionCount = Number(container.querySelector('#set-qcount').value);
      Lumina.updateStudentSettings(ctx.currentAccount.studentId, {
        reducedMotion,
        soundEffects,
        timerEnabled,
        defaultQuestionCount
      });
      ctx.applyThemeAndMotion();
      ctx.toast('Preferences saved!');
    };

    ['#set-reduced-motion', '#set-sound', '#set-timer', '#set-qcount'].forEach((sel) => {
      container.querySelector(sel)?.addEventListener('change', saveToggle);
    });

    container.querySelectorAll('.switch-account-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.logoutToRoute('login', { username: btn.dataset.username });
      });
    });

    container.querySelector('#btn-new-scholar')?.addEventListener('click', () => {
      ctx.logoutToRoute('signup');
    });

    container.querySelector('#btn-export-json')?.addEventListener('click', () => {
      const json = Lumina.exportStudentData(ctx.currentAccount.studentId);
      if (!json) return;
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ctx.currentAccount.username}-lumina-progress.json`;
      a.click();
      URL.revokeObjectURL(url);
      ctx.toast('Progress JSON downloaded!');
    });

    container.querySelector('#btn-reset-progress')?.addEventListener('click', () => {
      ctx.confirmModal({
        title: 'Reset Your Quiz History?',
        message: `This will clear quiz attempts, XP, and badges for ${ctx.currentAccount.fullName} only. Your account & ID card will remain intact.`,
        confirmText: 'Yes, Reset My Progress',
        onConfirm: () => {
          Lumina.resetStudentProgress(ctx.currentAccount.studentId);
          ctx.refreshTopbar();
          ctx.toast('Your quiz progress has been reset.');
          renderSettingsView(container, ctx);
        }
      });
    });

    container.querySelector('#btn-logout-settings')?.addEventListener('click', () => {
      ctx.logoutToRoute('welcome');
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  Object.assign(Lumina, {
    ACHIEVEMENTS_CATALOG,
    evaluateAchievements,
    getAchievementSummary,
    buildHangingIdCardMarkup,
    attachHangingIdInteractions,
    renderAchievementsView,
    renderProfileView,
    renderSettingsView
  });
})((window.Lumina = window.Lumina || {}));
