/**
 * Personalized Student Dashboard
 * Works on direct local file:// opening AND Vercel https:// hosting.
 */
(function (Lumina) {
  'use strict';

  function getTimeGreeting() {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  function buildSvgProgressRing(percent, size = 148, stroke = 12, label = 'Accuracy') {
    const pct = Math.min(100, Math.max(0, Number(percent) || 0));
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c - (pct / 100) * c;

    return `
      <div class="ring-progress-wrap" style="width:${size}px; height:${size}px;">
        <svg class="ring-progress-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <defs>
            <linearGradient id="ringGradDash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#22d3ee" />
              <stop offset="55%" stop-color="#3b82f6" />
              <stop offset="100%" stop-color="#a855f7" />
            </linearGradient>
          </defs>
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(148, 163, 184, 0.18)" stroke-width="${stroke}" />
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#ringGradDash)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" style="transition: stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1);" />
        </svg>
        <div class="ring-progress-center">
          <strong style="font-family:var(--font-display); font-size:1.75rem; font-weight:800; line-height:1;">${pct}%</strong>
          <span style="font-size:0.74rem; color:var(--text-muted); font-weight:600; margin-top:4px;">${label}</span>
        </div>
      </div>
    `;
  }

  function renderDashboardView(container, ctx) {
    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const progress = Lumina.calculateStudentProgress(studentId);
    const acc = state.account;
    const selectedClass = state.selectedClass;
    const wing = Lumina.getWingForClass(selectedClass);
    const subjects = progress.subjectStats;
    const achievements = Lumina.getAchievementSummary(studentId);
    const unlockedBadges = achievements.filter((b) => b.unlocked);
    const nextBadge = achievements.find((b) => !b.unlocked) || achievements[0];

    const firstSubj = subjects[0] || Lumina.getSubjectsForClass(selectedClass)[0];
    const continueClass = state.lastVisited?.classNum || selectedClass;
    const continueSubjId = state.lastVisited?.subjectId || firstSubj.id;
    const continueSubj = Lumina.getSubjectMeta(continueSubjId);
    const continueChapter = Lumina.getChapterById(continueClass, continueSubjId, state.lastVisited?.chapterId);

    const attemptedChapterIds = new Set(state.attempts.map((a) => a.chapterId));
    const recommendedList = [];
    for (const s of subjects) {
      const chList = Lumina.getChaptersForClassSubject(selectedClass, s.id);
      for (const ch of chList) {
        if (!attemptedChapterIds.has(ch.id) && recommendedList.length < 3) {
          recommendedList.push({ subject: s, chapter: ch });
        }
      }
    }
    if (recommendedList.length < 3) {
      for (const s of subjects) {
        const chList = Lumina.getChaptersForClassSubject(selectedClass, s.id);
        if (chList[0] && recommendedList.length < 3 && !recommendedList.some((r) => r.chapter.id === chList[0].id)) {
          recommendedList.push({ subject: s, chapter: chList[0] });
        }
      }
    }

    const recentQuizzes = state.attempts.slice(0, 4);

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="dashboard-hero-grid">
          <div class="glass-card" style="display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-5); background: radial-gradient(circle at 88% 12%, rgba(99, 102, 241, 0.24), transparent 52%), var(--surface-glass);">
            <div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-2); margin-bottom:var(--space-4);">
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                  <span class="pill-badge pill-badge--glow">${wing.name} • Class ${selectedClass}</span>
                  <span class="pill-badge pill-badge--streak">🔥 ${progress.streak.current} Day Streak</span>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <label for="dash-quick-class" class="sr-only">Switch Active Class</label>
                  <select id="dash-quick-class" class="select-3d" style="min-height:36px; padding:0.3rem 0.75rem; font-size:0.82rem; width:auto;">
                    ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === selectedClass ? 'selected' : ''}>Class ${c} Syllabus</option>`).join('')}
                  </select>
                </div>
              </div>

              <h1 style="font-family:var(--font-display); font-size:clamp(1.75rem, 3.2vw, 2.5rem); font-weight:800; line-height:1.12; margin-bottom:8px;">
                ${getTimeGreeting()}, <span style="background:var(--grad-primary); -webkit-background-clip:text; background-clip:text; color:transparent;">${escapeHtml(acc.fullName)}!</span>
              </h1>
              <p style="color:var(--text-secondary); font-size:0.96rem; max-width:600px;">
                Ready to explore new concepts today? Choose any Class ${selectedClass} subject or jump straight back into your active learning orbit.
              </p>
            </div>

            <div class="grid-4" style="gap:var(--space-3);">
              <div class="glass-card tilt-3d" style="padding:var(--space-3) var(--space-4);">
                <span style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">QUIZZES</span>
                <strong style="display:block; font-family:var(--font-display); font-size:1.55rem; color:var(--color-electric-blue-bright);">${progress.totalQuizzes}</strong>
                <small style="font-size:0.72rem; color:var(--text-muted);">Attempted</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-3) var(--space-4);">
                <span style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">QUESTIONS</span>
                <strong style="display:block; font-family:var(--font-display); font-size:1.55rem; color:var(--color-cyan);">${progress.totalQuestionsAnswered}</strong>
                <small style="font-size:0.72rem; color:var(--text-muted);">Answered</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-3) var(--space-4);">
                <span style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">ACCURACY</span>
                <strong style="display:block; font-family:var(--font-display); font-size:1.55rem; color:var(--color-mint);">${progress.overallAccuracy}%</strong>
                <small style="font-size:0.72rem; color:var(--text-muted);">Overall Score</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-3) var(--space-4);">
                <span style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">POINTS EARNED</span>
                <strong style="display:block; font-family:var(--font-display); font-size:1.55rem; color:var(--color-yellow);">${progress.xp} XP</strong>
                <small style="font-size:0.72rem; color:var(--text-muted);">Lvl ${progress.level} • ${progress.rankTitle}</small>
              </div>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:var(--space-3);">
              <button type="button" class="btn-3d" id="btn-hero-start-quiz">
                <span>Start Quick Quiz</span>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </button>
              <button type="button" class="btn-3d btn-3d--mint" data-nav="challenge">
                <span>⚡ 15-Q Question Challenge</span>
              </button>
              <button type="button" class="btn-glass" data-nav="certificates">My Certificates (${progress.totalCertificates || 0})</button>
              <button type="button" class="btn-glass" data-nav="classes">Change Class (2–12)</button>
            </div>
          </div>

          <div class="glass-card id-stage-card">
            ${Lumina.buildHangingIdCardMarkup(acc, progress)}
          </div>
        </div>

        <!-- Dedicated 15-Question Multi-Subject Mixed Challenge Callout -->
        <div class="glass-card tilt-3d section-block" style="border:1.5px solid rgba(52, 211, 153, 0.5); background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(59, 130, 246, 0.16), rgba(168, 85, 247, 0.16)), var(--surface-glass-strong); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
          <div style="max-width:680px;">
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
              <span class="pill-badge pill-badge--streak">⚡ New • Class ${selectedClass} Question Challenge</span>
              <span class="pill-badge pill-badge--glow">🏅 Awards Progress &amp; Thinking Ability Certificate</span>
            </div>
            <h2 style="font-family:var(--font-display); font-size:clamp(1.3rem, 2.4vw, 1.65rem); font-weight:800; margin-bottom:6px;">
              15-Question Multi-Subject Mixed Challenge
            </h2>
            <p style="color:var(--text-secondary); font-size:0.9rem;">
              Select any <strong>3 or 4 subjects</strong> from your <strong>Class ${selectedClass}</strong> syllabus to tackle <strong>15 mixed class-wise questions</strong> and unlock an official cosmic certificate showcasing your <strong>Progress Marks</strong>, <strong>Progress Rate</strong>, and <strong>Thinking Ability</strong>!
            </p>
          </div>
          <button type="button" class="btn-3d btn-3d--mint btn-lg" data-nav="challenge">
            <span>Choose 3–4 Subjects &amp; Start →</span>
          </button>
        </div>

        <div class="grid-2 section-block">
          <div class="glass-card tilt-3d" style="display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-4);">
            <div style="display:flex; gap:var(--space-4); align-items:center;">
              <img src="./assets/images/space-planet-journey.jpg" alt="Continue Learning Orbit" style="width:108px; height:108px; border-radius:20px; object-fit:cover; flex-shrink:0; border:1px solid var(--border-glass-bright);" />
              <div>
                <span class="pill-badge pill-badge--glow" style="margin-bottom:6px;">Continue Learning</span>
                <h2 style="font-family:var(--font-display); font-size:1.25rem; font-weight:800; margin-bottom:4px;">
                  ${escapeHtml(continueChapter?.title || 'Numbers & Foundations')}
                </h2>
                <p style="font-size:0.85rem; color:var(--text-muted);">
                  Class ${continueClass} • ${escapeHtml(continueSubj.name)}
                </p>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn-3d btn-3d--mint btn-sm" id="btn-continue-chapter">
                Launch Chapter Quiz →
              </button>
              <button type="button" class="btn-glass btn-sm" id="btn-continue-browse">
                View All Chapters
              </button>
            </div>
          </div>

          <div class="glass-card tilt-3d" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-around; gap:var(--space-4);">
            ${buildSvgProgressRing(progress.overallAccuracy, 138, 12, 'Mastery')}
            <div style="flex:1; min-width:200px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="font-family:var(--font-display); font-size:1.05rem;">7-Day Learning Streak</strong>
                <span class="pill-badge pill-badge--streak">🔥 ${progress.streak.current}d</span>
              </div>
              <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:6px; text-align:center; margin-bottom:12px;">
                ${progress.last7Days.map((d) => `
                  <div style="padding:6px 2px; border-radius:10px; background:${d.active ? 'rgba(52, 211, 153, 0.22)' : 'var(--surface-input)'}; border:1px solid ${d.active ? 'var(--status-correct-border)' : 'var(--border-glass)'};">
                    <div style="font-size:0.65rem; color:var(--text-muted);">${d.label}</div>
                    <div style="font-size:0.82rem; font-weight:800; color:${d.active ? 'var(--color-mint)' : 'var(--text-muted)'};">${d.active ? '✓' : '·'}</div>
                  </div>
                `).join('')}
              </div>
              <button type="button" class="btn-glass btn-sm" data-nav="history" style="width:100%;">Open Progress Charts →</button>
            </div>
          </div>
        </div>

        <div class="section-block">
          <div class="section-header">
            <div>
              <h2 class="section-title">My Subjects • Class ${selectedClass}</h2>
              <p class="section-subtitle">Select any subject to browse chapters and launch 3D quizzes</p>
            </div>
            <button type="button" class="btn-glass btn-sm" data-nav="subjects">Subject Hub →</button>
          </div>

          <div class="grid-3">
            ${subjects.map((subj) => `
              <article class="glass-card tilt-3d glass-card--interactive course-card-3d dash-subject-card" data-subject="${subj.id}" style="--card-accent: ${subj.color};">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:var(--space-3);">
                  <div style="width:46px; height:46px; border-radius:14px; display:flex; align-items:center; justify-content:center; background:${subj.gradient}; color:#fff; box-shadow:0 8px 18px ${subj.glow};">
                    <span style="width:24px; height:24px; display:inline-flex;">${subj.icon}</span>
                  </div>
                  <span class="pill-badge">${subj.totalChapters} Chapters</span>
                </div>
                <h3 style="font-family:var(--font-display); font-size:1.18rem; font-weight:800; margin-bottom:4px;">${subj.name}</h3>
                <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:var(--space-4);">${subj.description}</p>
                <div style="display:flex; justify-content:space-between; font-size:0.76rem; font-weight:700; margin-bottom:6px;">
                  <span>Chapter Progress (${subj.completedChapters}/${subj.totalChapters})</span>
                  <span style="color:${subj.color};">${subj.completionPct}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${subj.completionPct}%; --bar-color:${subj.gradient}; --bar-glow:${subj.glow};"></div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>

        <div class="grid-2 section-block">
          <div class="glass-card">
            <div class="section-header" style="margin-bottom:var(--space-3);">
              <div>
                <h2 class="section-title" style="font-size:1.2rem;">Recommended Quizzes</h2>
                <p class="section-subtitle">Handpicked units for Class ${selectedClass}</p>
              </div>
            </div>
            <div style="display:grid; gap:var(--space-3);">
              ${recommendedList.map(({ subject, chapter }) => `
                <div class="glass-card tilt-3d" style="padding:var(--space-3) var(--space-4); display:flex; align-items:center; justify-content:space-between; gap:12px;">
                  <div>
                    <span style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:${subject.color};">${subject.name}</span>
                    <strong style="display:block; font-size:0.95rem;">${escapeHtml(chapter.title)}</strong>
                    <small style="color:var(--text-muted); font-size:0.76rem;">${chapter.topics.join(' • ')}</small>
                  </div>
                  <button type="button" class="btn-3d btn-sm dash-rec-btn" data-class="${selectedClass}" data-subject="${subject.id}" data-chapter="${chapter.id}">
                    Start
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="display:grid; gap:var(--space-5);">
            <div class="glass-card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h2 style="font-family:var(--font-display); font-size:1.18rem; font-weight:800;">Achievements (${unlockedBadges.length}/${achievements.length})</h2>
                <button type="button" class="btn-glass btn-sm" data-nav="achievements">All Badges →</button>
              </div>
              <div style="display:flex; align-items:center; gap:var(--space-3);">
                <div class="badge-medallion" style="width:62px; height:62px; border-radius:18px; flex-shrink:0; --badge-grad:${nextBadge.gradient};">
                  ${nextBadge.icon}
                </div>
                <div>
                  <span class="pill-badge ${nextBadge.unlocked ? 'pill-badge--glow' : ''}" style="margin-bottom:4px;">
                    ${nextBadge.unlocked ? 'Latest Unlocked' : 'Next Milestone'}
                  </span>
                  <strong style="display:block; font-size:0.98rem;">${nextBadge.title}</strong>
                  <small style="color:var(--text-muted); font-size:0.8rem;">${nextBadge.description}</small>
                </div>
              </div>
            </div>

            <div class="glass-card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h2 style="font-family:var(--font-display); font-size:1.18rem; font-weight:800;">Recent Quizzes & History</h2>
                <button type="button" class="btn-glass btn-sm" data-nav="history">Full History →</button>
              </div>
              ${recentQuizzes.length === 0 ? `
                <p style="font-size:0.86rem; color:var(--text-muted); padding:8px 0;">
                  You have not completed a quiz yet. Launch any subject quiz above to record your first score!
                </p>
              ` : `
                <div style="display:grid; gap:8px;">
                  ${recentQuizzes.slice(0, 3).map((att) => `
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:14px; background:var(--surface-input); border:1px solid var(--border-glass);">
                      <div>
                        <strong style="display:block; font-size:0.88rem;">${escapeHtml(att.chapterTitle)}</strong>
                        <small style="color:var(--text-muted); font-size:0.74rem;">Cl. ${att.classNum} • ${escapeHtml(att.subjectName)} • ${att.percentage}%</small>
                      </div>
                      <button type="button" class="btn-glass btn-sm dash-review-btn" data-attempt="${att.attemptId}">Review</button>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>
        </div>

        <!-- MY CERTIFICATES Section -->
        ${Lumina.buildDashboardCertificatesSection(studentId, 3)}

        <!-- FEEDBACK & ACHIEVEMENTS Showcase Preview -->
        ${Lumina.buildDashboardFeedbackPreviewSection ? Lumina.buildDashboardFeedbackPreviewSection(studentId) : ''}

        <div class="section-block">
          <div class="section-header">
            <div>
              <h2 class="section-title">3D Learning Environments & Visual Tour</h2>
              <p class="section-subtitle">Click any 3D portal card to jump directly to that feature or theme</p>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:var(--space-4);">
            ${Lumina.VISUAL_WORLDS_GALLERY.map((item) => `
              <button type="button" class="glass-card tilt-3d visual-world-card" data-world-route="${item.route}" style="padding:8px; text-align:left; border-bottom:3px solid ${item.accent};">
                <img src="${item.image}" alt="${escapeAttr(item.title)}" loading="lazy" style="width:100%; height:126px; object-fit:cover; border-radius:14px; margin-bottom:10px;" />
                <strong style="display:block; font-family:var(--font-display); font-size:0.92rem; margin-bottom:2px;">${escapeHtml(item.title)}</strong>
                <span style="display:block; font-size:0.75rem; color:var(--text-muted);">${escapeHtml(item.subtitle)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    Lumina.attachHangingIdInteractions(container);
    Lumina.attachCertificateActionHandlers(container, ctx);
    Lumina.hydrateFeedbackMediaElements?.(container);

    container.querySelector('#dash-quick-class')?.addEventListener('change', (e) => {
      const nextClass = Number(e.target.value);
      Lumina.setSelectedClass(studentId, nextClass);
      ctx.toast(`Switched active syllabus to Class ${nextClass}`);
      renderDashboardView(container, ctx);
    });

    const launchQuizBriefing = (cls, subjId, chapId) => {
      ctx.navigate('instructions', { class: cls, subject: subjId, chapter: chapId });
    };

    container.querySelector('#btn-hero-start-quiz')?.addEventListener('click', () => {
      if (continueChapter) {
        launchQuizBriefing(continueClass, continueSubjId, continueChapter.id);
      } else {
        ctx.navigate('subjects');
      }
    });

    container.querySelector('#btn-continue-chapter')?.addEventListener('click', () => {
      if (continueChapter) {
        launchQuizBriefing(continueClass, continueSubjId, continueChapter.id);
      }
    });

    container.querySelector('#btn-continue-browse')?.addEventListener('click', () => {
      ctx.navigate('chapters', { class: continueClass, subject: continueSubjId });
    });

    container.querySelectorAll('.dash-subject-card').forEach((card) => {
      card.addEventListener('click', () => {
        ctx.navigate('chapters', { class: selectedClass, subject: card.dataset.subject });
      });
    });

    container.querySelectorAll('.dash-rec-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        launchQuizBriefing(btn.dataset.class, btn.dataset.subject, btn.dataset.chapter);
      });
    });

    container.querySelectorAll('.dash-review-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate('review', { attempt: btn.dataset.attempt });
      });
    });

    container.querySelectorAll('.visual-world-card').forEach((card) => {
      card.addEventListener('click', () => {
        ctx.navigate(card.dataset.worldRoute);
      });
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
    buildSvgProgressRing,
    renderDashboardView
  });
})((window.Lumina = window.Lumina || {}));
