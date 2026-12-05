/**
 * Qwise Class Selection, Clean Instant Demo, Subject Hub, Chapter Orbit, 15-Q Multi-Subject Question Challenge,
 * Quiz Setup (Easy / Medium / Hard ONLY) & Live 3D Quiz Engine.
 */
(function (Lumina) {
  'use strict';

  const ALLOWED_QUIZ_LENGTHS = [5, 6, 10, 15];
  const STRICT_DIFFICULTIES = ['easy', 'medium', 'hard'];
  let activeQuizTimerId = null;
  let activeQuizKeyboardHandler = null;
  let activeQuizLanguageReloader = null;

  function cleanupActiveQuizSession() {
    if (activeQuizTimerId) {
      clearInterval(activeQuizTimerId);
      activeQuizTimerId = null;
    }
    if (activeQuizKeyboardHandler) {
      window.removeEventListener('keydown', activeQuizKeyboardHandler);
      activeQuizKeyboardHandler = null;
    }
    activeQuizLanguageReloader = null;
  }

  function normalizeStrictDiff(diff) {
    const raw = String(diff || 'easy').trim().toLowerCase();
    if (raw === 'medium' || raw === 'difficult' || raw === 'intermediate') return 'medium';
    if (raw === 'hard') return 'hard';
    return 'easy';
  }

  function formatDiffLabel(diff) {
    if (!diff) return Lumina.translateDifficulty ? Lumina.translateDifficulty('easy') : 'Easy';
    if (String(diff).toLowerCase() === 'mixed' || String(diff).includes('•')) {
      return 'Easy • Medium • Hard';
    }
    const clean = normalizeStrictDiff(diff);
    if (Lumina.translateDifficulty) return Lumina.translateDifficulty(clean);
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  /* ========================================================================
     Clean, Minimal Instant Demo View (#demo)
     Displays ONLY Subject Names & the 3 Difficulty Levels (Easy, Medium, Hard)
     ======================================================================== */
  function renderInstantDemoView(container, ctx, params = {}) {
    const fallbackClass = ctx.currentAccount
      ? (Lumina.getStudentState(ctx.currentAccount.studentId)?.selectedClass || ctx.currentAccount.classNum)
      : 8;
    let selectedClass = params.class ? Math.min(12, Math.max(2, Number(params.class))) : fallbackClass;
    let selectedDifficulty = STRICT_DIFFICULTIES.includes(String(params.difficulty || '').toLowerCase())
      ? String(params.difficulty).toLowerCase()
      : 'easy';

    function render() {
      const subjects = Lumina.getSubjectsForClass(selectedClass);
      const t = Lumina.t ? Lumina.t : (_, fb) => fb;

      container.innerHTML = `
        <section class="stage-view stage-enter-3d">
          <div class="glass-card instant-demo-shell" style="max-width:980px; margin:0 auto; padding:var(--space-6);">
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-3); margin-bottom:var(--space-5);">
              <h1 style="font-family:var(--font-display); font-size:clamp(1.5rem, 2.8vw, 2rem); font-weight:800;">
                ${escapeHtml(t('instantDemo', 'Instant Demo'))}
              </h1>

              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
                <select id="demo-class-select" class="select-3d" aria-label="Select Class" style="width:auto; min-height:42px; padding:0.4rem 0.9rem;">
                  ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === selectedClass ? 'selected' : ''}>${escapeHtml(t('classLabel', 'Class'))} ${c}</option>`).join('')}
                </select>

                <div class="segmented-tabs" role="radiogroup" aria-label="Difficulty" style="width:auto;">
                  ${STRICT_DIFFICULTIES.map((d) => `
                    <button type="button" class="segmented-tab ${d === selectedDifficulty ? 'is-active' : ''}" data-demo-diff="${d}">
                      ${escapeHtml(formatDiffLabel(d))}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="instant-demo-grid" id="instant-demo-subjects-grid">
              ${subjects.map((s) => `
                <button
                  type="button"
                  class="glass-card tilt-3d glass-card--interactive instant-demo-subject-btn"
                  data-demo-subject="${escapeAttr(s.id)}"
                  style="--card-accent:${s.color};"
                >
                  <span class="instant-demo-subject-icon" style="background:${s.gradient}; box-shadow:0 8px 18px ${s.glow};">
                    ${s.icon}
                  </span>
                  <strong class="instant-demo-subject-name">
                    ${escapeHtml(Lumina.translateSubject ? Lumina.translateSubject(s.name) : s.name)}
                  </strong>
                </button>
              `).join('')}
            </div>
          </div>
        </section>
      `;

      container.querySelector('#demo-class-select')?.addEventListener('change', (e) => {
        selectedClass = Number(e.target.value);
        if (ctx.currentAccount) {
          Lumina.setSelectedClass(ctx.currentAccount.studentId, selectedClass);
          ctx.refreshTopbar();
        }
        render();
      });

      container.querySelectorAll('[data-demo-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedDifficulty = btn.dataset.demoDiff;
          render();
        });
      });

      container.querySelectorAll('[data-demo-subject]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const subjectId = btn.dataset.demoSubject;
          if (!ctx.currentAccount) {
            const demoAcc = await Lumina.ensureDemoScholarAccount();
            Lumina.setSelectedClass(demoAcc.studentId, selectedClass);
            ctx.onAuthenticated(demoAcc, '', true);
          }
          const chaps = Lumina.getChaptersForClassSubject(selectedClass, subjectId);
          ctx.navigate('quiz', {
            class: selectedClass,
            subject: subjectId,
            chapter: chaps[0]?.id || `c${selectedClass}-${subjectId}-all`,
            difficulty: selectedDifficulty,
            count: 5,
            timed: '1'
          });
        });
      });
    }

    render();
  }

  /* ========================================================================
     Page 5: Class Selection (Class 2 to Class 12)
     ======================================================================== */
  function renderClassSelectionView(container, ctx) {
    const state = Lumina.getStudentState(ctx.currentAccount.studentId);
    const currentClass = state.selectedClass;

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <h1 class="section-title">Select Your Class (Class 2 to Class 12)</h1>
            <p class="section-subtitle">${(Lumina.questionBank || []).length.toLocaleString('en-US')} unique chapter-scoped academic questions across Primary, Middle, Secondary &amp; Senior Secondary wings</p>
          </div>
          <span class="pill-badge pill-badge--glow">Active: Class ${currentClass}</span>
        </div>

        <div style="display:grid; gap:var(--space-6);">
          ${Object.values(Lumina.CLASS_WINGS).map((wing) => `
            <div class="glass-card" style="overflow:hidden;">
              <div class="grid-2" style="align-items:center; gap:var(--space-5);">
                <div>
                  <span class="pill-badge" style="border-color:${wing.accent}; color:${wing.accent}; margin-bottom:10px;">
                    Classes ${wing.classes[0]} – ${wing.classes[wing.classes.length - 1]}
                  </span>
                  <h2 style="font-family:var(--font-display); font-size:1.5rem; font-weight:800; margin-bottom:6px;">${wing.name}</h2>
                  <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:var(--space-4);">${wing.tagline}</p>

                  <div style="display:flex; flex-wrap:wrap; gap:var(--space-3);">
                    ${wing.classes.map((cls) => {
                      const subjects = Lumina.getSubjectsForClass(cls);
                      const qTotal = subjects.reduce((s, item) => s + (item.totalQuestions || 0), 0);
                      const isSelected = cls === currentClass;
                      return `
                        <button type="button" class="${isSelected ? 'btn-3d' : 'btn-glass'} class-select-btn" data-class="${cls}" style="min-width:132px; flex-direction:column; gap:2px; padding:0.75rem 1.15rem;">
                          <strong style="font-size:1.05rem;">Class ${cls}</strong>
                          <small style="font-size:0.72rem; opacity:0.85;">${subjects.length} Subjects • ${qTotal} Qs</small>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <div class="visual-3d-frame tilt-3d" style="height:195px;">
                  <img src="${wing.banner}" alt="${wing.name}" loading="lazy" />
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    container.querySelectorAll('.class-select-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.class);
        Lumina.setSelectedClass(ctx.currentAccount.studentId, chosen);
        ctx.refreshTopbar();
        ctx.navigate('subjects', { class: chosen });
      });
    });
  }

  /* ========================================================================
     Page 6: Subject Selection Hub
     ======================================================================== */
  function renderSubjectSelectionView(container, ctx, params = {}) {
    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    if (classNum !== state.selectedClass) {
      Lumina.setSelectedClass(studentId, classNum);
      ctx.refreshTopbar();
    }

    let searchQuery = '';
    let sortMode = 'all';

    const allSubjects = Lumina.getSubjectsForClass(classNum).map((subj) => {
      const subjAttempts = state.attempts.filter((a) => a.classNum === classNum && a.subjectId === subj.id);
      const lastTs = subjAttempts[0] ? new Date(subjAttempts[0].completedAt).getTime() : 0;
      const doneSet = new Set(subjAttempts.map((a) => a.chapterId));
      const pct = subj.chapterCount > 0 ? Math.round((doneSet.size / subj.chapterCount) * 100) : 0;
      const avg = subjAttempts.length > 0
        ? Math.round(subjAttempts.reduce((s, a) => s + a.percentage, 0) / subjAttempts.length)
        : null;
      return { ...subj, attemptsCount: subjAttempts.length, lastTs, pct, doneCount: doneSet.size, avg };
    });

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <nav class="breadcrumb-bar" aria-label="Breadcrumb">
          <button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>
          <span>›</span>
          <button type="button" class="breadcrumb-link" data-nav="classes">Classes 2–12</button>
          <span>›</span>
          <span style="color:var(--text-primary); font-weight:700;">Class ${classNum} Subjects</span>
        </nav>

        <div class="glass-card section-block" style="background: linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(30, 41, 96, 0.68)), url('./assets/images/sky-sanctuary-bg.jpg') center/cover;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4); margin-bottom:var(--space-4);">
            <div>
              <span class="pill-badge pill-badge--glow" style="margin-bottom:6px; color:#38bdf8;">Qwise ${(Lumina.questionBank || []).length.toLocaleString('en-US')}-Question Bank</span>
              <h1 style="font-family:var(--font-display); font-size:clamp(1.6rem, 3vw, 2.2rem); font-weight:800; color:#ffffff;">
                Class ${classNum} Subjects (${allSubjects.length})
              </h1>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              <button type="button" class="btn-3d btn-3d--mint btn-sm" data-nav="challenge">⚡ 15-Q Multi-Subject Challenge</button>
              <select id="subj-class-switcher" class="select-3d" style="width:auto; min-height:42px;">
                ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === classNum ? 'selected' : ''}>Switch to Class ${c}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:var(--space-3); align-items:center;">
            <input id="subj-search-input" class="input-3d" type="search" placeholder="Search for a subject or chapter topic..." style="flex:1; min-width:220px;" />
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn-3d btn-sm subj-filter-btn" data-sort="all">All</button>
              <button type="button" class="btn-glass btn-sm subj-filter-btn" data-sort="recent">Recent</button>
              <button type="button" class="btn-glass btn-sm subj-filter-btn" data-sort="alpha">Alphabetical</button>
            </div>
          </div>
        </div>

        <div class="grid-2" id="subjects-cards-grid"></div>
      </section>
    `;

    const gridEl = container.querySelector('#subjects-cards-grid');

    function renderGrid() {
      let list = allSubjects.filter((s) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.chapters.some((c) => c.title.toLowerCase().includes(q))
        );
      });

      if (sortMode === 'alpha') {
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortMode === 'recent') {
        list = [...list].sort((a, b) => b.lastTs - a.lastTs);
      }

      if (list.length === 0) {
        gridEl.innerHTML = `<div class="glass-card"><p style="color:var(--text-muted);">No subjects matched "${escapeHtml(searchQuery)}".</p></div>`;
        return;
      }

      gridEl.innerHTML = list.map((s) => `
        <article class="glass-card tilt-3d glass-card--interactive course-card-3d subject-open-card" data-subject="${s.id}" style="--card-accent: ${s.color}; display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-4);">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
              <div style="width:52px; height:52px; border-radius:16px; display:flex; align-items:center; justify-content:center; background:${s.gradient}; color:#ffffff; box-shadow:0 10px 22px ${s.glow};">
                <span style="width:27px; height:27px; display:inline-flex;">${s.icon}</span>
              </div>
              <span class="pill-badge">${s.avg !== null ? `Avg ${s.avg}%` : `${s.totalQuestions} Questions`}</span>
            </div>
            <h2 style="font-family:var(--font-display); font-size:1.35rem; font-weight:800; margin-bottom:4px;">${s.name}</h2>
            <p style="font-size:0.86rem; color:var(--text-secondary);">${s.description}</p>
          </div>

          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; margin-bottom:6px;">
              <span>${s.doneCount} of ${s.chapterCount} Challenge Modes Explored</span>
              <span style="color:${s.color};">${s.pct}%</span>
            </div>
            <div class="progress-track" style="margin-bottom:12px;">
              <div class="progress-fill" style="width:${s.pct}%; --bar-color:${s.gradient}; --bar-glow:${s.glow};"></div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <span class="pill-badge" style="font-size:0.72rem;">● ${s.totalQuestions} Unique Questions</span>
              <span class="pill-badge" style="font-size:0.72rem;">● ${s.attemptsCount} Quiz Attempts</span>
            </div>
          </div>
        </article>
      `).join('');

      gridEl.querySelectorAll('.subject-open-card').forEach((card) => {
        card.addEventListener('click', () => {
          ctx.navigate('chapters', { class: classNum, subject: card.dataset.subject });
        });
      });
    }

    renderGrid();

    container.querySelector('#subj-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderGrid();
    });

    container.querySelectorAll('.subj-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sortMode = btn.dataset.sort;
        container.querySelectorAll('.subj-filter-btn').forEach((b) => {
          b.className = `${b === btn ? 'btn-3d' : 'btn-glass'} btn-sm subj-filter-btn`;
        });
        renderGrid();
      });
    });

    container.querySelector('#subj-class-switcher')?.addEventListener('change', (e) => {
      ctx.navigate('subjects', { class: e.target.value });
    });
  }

  /* ========================================================================
     Page 6B: 15-Question Mixed Subject Challenge ("Question Challenge")
     Strictly Class-Wise • User Selects 3 or 4 Subjects • Awards Progress & Thinking Certificate
     ======================================================================== */
  function renderQuestionChallengeSetupView(container, ctx, params = {}) {
    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    if (classNum !== state.selectedClass) {
      Lumina.setSelectedClass(studentId, classNum);
      ctx.refreshTopbar();
    }

    const classSubjects = Lumina.getSubjectsForClass(classNum);
    const validIdSet = new Set(classSubjects.map((s) => s.id));

    const paramSubjIds = String(params.subjects || '')
      .split(',')
      .map((s) => Lumina.subjectNameToId(s.trim()))
      .filter((id) => validIdSet.has(id));

    const initialSelection = paramSubjIds.length >= 3 && paramSubjIds.length <= 4
      ? paramSubjIds
      : classSubjects.slice(0, 3).map((s) => s.id);

    const selectedIds = new Set(initialSelection);
    let timerOn = Boolean(state.settings.timerEnabled);

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <nav class="breadcrumb-bar" aria-label="Breadcrumb">
          <button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>
          <span>›</span>
          <span style="color:var(--text-primary); font-weight:700;">15-Question Mixed Subject Challenge</span>
        </nav>

        <div class="glass-card section-block" style="border:1.5px solid rgba(52, 211, 153, 0.5); background: linear-gradient(135deg, rgba(15, 23, 42, 0.82), rgba(30, 41, 96, 0.78)), url('./assets/images/cosmic-quiz-quest.jpg') center/cover;">
          <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:var(--space-4);">
            <div style="max-width:680px;">
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <span class="pill-badge pill-badge--streak">⚡ Question Challenge • Class ${classNum} Exclusive</span>
                <span class="pill-badge pill-badge--glow">🏅 Progress Rate &amp; Thinking Ability Certificate</span>
              </div>
              <h1 style="font-family:var(--font-display); font-size:clamp(1.65rem, 3.2vw, 2.35rem); font-weight:800; color:#ffffff; margin-bottom:6px;">
                Class ${classNum} Multi-Subject Question Challenge
              </h1>
              <p style="color:rgba(226, 232, 240, 0.92); font-size:0.94rem;">
                Select any <strong>3 or 4 subjects</strong> below. You will face <strong>15 mixed questions strictly from Class ${classNum}</strong> across your chosen subjects and receive an official certificate with your <strong>Progress Marks</strong>, <strong>Progress Rate</strong>, and <strong>Thinking Ability</strong>!
              </p>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; min-width:210px;">
              <label class="form-label" for="challenge-class-switcher" style="margin-bottom:0; color:#e2e8f0;">Challenge Class Level</label>
              <select id="challenge-class-switcher" class="select-3d">
                ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === classNum ? 'selected' : ''}>Class ${c} Syllabus Only</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="glass-card section-block">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:var(--space-4);">
            <div>
              <h2 style="font-family:var(--font-display); font-size:1.25rem; font-weight:800;">
                Step 1: Choose 3 or 4 Subjects from Class ${classNum}
              </h2>
              <p style="font-size:0.85rem; color:var(--text-muted);">
                Click subject cards to select or swap. Only Class ${classNum} questions from your chosen subjects will appear.
              </p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
              <span class="pill-badge pill-badge--glow" id="challenge-selection-counter">Selected: ${selectedIds.size} Subjects</span>
              <select class="select-3d" id="challenge-timer-select" style="width:auto; min-height:40px; padding:0.35rem 0.85rem; font-size:0.84rem;">
                <option value="timed" ${timerOn ? 'selected' : ''}>⏱ Timed (45s / Question)</option>
                <option value="relaxed" ${!timerOn ? 'selected' : ''}>🌿 Relaxed (No Timer)</option>
              </select>
            </div>
          </div>

          <div class="challenge-subjects-grid" id="challenge-subjects-grid" role="group" aria-label="Select 3 or 4 subjects for the Class ${classNum} Mixed Challenge"></div>

          <div id="challenge-validation-msg" style="margin-top:var(--space-4);"></div>
        </div>

        <div class="glass-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
          <div style="max-width:650px;">
            <h2 style="font-family:var(--font-display); font-size:1.12rem; font-weight:800; margin-bottom:6px;">
              What Your Challenge Certificate Will Display
            </h2>
            <ul style="display:grid; gap:6px; font-size:0.86rem; color:var(--text-secondary);">
              <li>✦ <strong>15 Mixed Class-${classNum} Questions</strong> — Interleaved across your 3 or 4 selected subjects (zero out-of-class questions).</li>
              <li>✦ <strong>Progress Marks &amp; Progress Rate</strong> — Exact score out of 15 plus growth comparison against your historical quiz trajectory.</li>
              <li>✦ <strong>Thinking Ability Evaluation</strong> — Cognitive rating across Foundational Recall, Analytical Application &amp; Critical Problem-Solving.</li>
            </ul>
          </div>

          <button type="button" class="btn-3d btn-3d--mint btn-lg" id="btn-launch-mixed-challenge">
            <span>⚡ Start 15-Question Challenge</span>
          </button>
        </div>
      </section>
    `;

    const gridEl = container.querySelector('#challenge-subjects-grid');
    const counterEl = container.querySelector('#challenge-selection-counter');
    const validationEl = container.querySelector('#challenge-validation-msg');
    const launchBtn = container.querySelector('#btn-launch-mixed-challenge');

    function computeQuotaMap() {
      const ordered = classSubjects.filter((s) => selectedIds.has(s.id));
      const map = new Map();
      if (ordered.length === 0) return map;
      const base = Math.floor(15 / ordered.length);
      let rem = 15 % ordered.length;
      ordered.forEach((s) => {
        const q = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem -= 1;
        map.set(s.id, q);
      });
      return map;
    }

    function renderSubjectTiles() {
      const quotaMap = computeQuotaMap();
      const count = selectedIds.size;
      const isValid = count >= 3 && count <= 4;

      counterEl.textContent = `Selected: ${count} Subject${count === 1 ? '' : 's'} (Pick 3 or 4)`;
      launchBtn.disabled = !isValid;

      if (!isValid) {
        validationEl.innerHTML = `
          <div class="glass-card" style="padding:var(--space-3) var(--space-4); border-color:rgba(251, 191, 36, 0.65); background:rgba(251, 191, 36, 0.12);">
            <strong style="color:var(--color-yellow-bright); font-size:0.88rem;">
              ⚠️ Please select ${count < 3 ? `${3 - count} more subject${3 - count === 1 ? '' : 's'} (minimum 3, maximum 4)` : 'at most 4 subjects'} to launch the 15-Question Mixed Challenge.
            </strong>
          </div>
        `;
      } else {
        const chosenNames = classSubjects.filter((s) => selectedIds.has(s.id)).map((s) => `${s.name} (${quotaMap.get(s.id)} Qs)`);
        validationEl.innerHTML = `
          <div class="glass-card" style="padding:var(--space-3) var(--space-4); border-color:rgba(52, 211, 153, 0.55); background:rgba(16, 185, 129, 0.11);">
            <strong style="color:var(--color-mint); font-size:0.88rem;">
              ✓ Ready! 15 Mixed Class-${classNum} Questions: ${escapeHtml(chosenNames.join('  •  '))}
            </strong>
          </div>
        `;
      }

      gridEl.innerHTML = classSubjects.map((s) => {
        const picked = selectedIds.has(s.id);
        const qShare = quotaMap.get(s.id) || 0;
        return `
          <button
            type="button"
            class="challenge-subject-tile tilt-3d ${picked ? 'is-selected' : ''}"
            data-subj-id="${escapeAttr(s.id)}"
            aria-pressed="${picked ? 'true' : 'false'}"
            style="--tile-accent:${s.color}; --tile-glow:${s.glow};"
          >
            <div style="display:flex; width:100%; align-items:center; justify-content:space-between; gap:8px;">
              <div style="width:44px; height:44px; border-radius:14px; display:flex; align-items:center; justify-content:center; background:${s.gradient}; color:#ffffff; box-shadow:0 8px 18px ${s.glow};">
                <span style="width:22px; height:22px; display:inline-flex;">${s.icon}</span>
              </div>
              <span class="challenge-check-indicator" aria-hidden="true">${picked ? '✓' : ''}</span>
            </div>

            <div>
              <strong style="display:block; font-family:var(--font-display); font-size:1.12rem; font-weight:800; color:var(--text-primary); margin-bottom:2px;">
                ${escapeHtml(s.name)}
              </strong>
              <span style="display:block; font-size:0.78rem; color:var(--text-muted); line-height:1.35;">
                ${escapeHtml(s.description)}
              </span>
            </div>

            <div style="display:flex; width:100%; align-items:center; justify-content:space-between; gap:6px; margin-top:4px;">
              <span class="pill-badge" style="font-size:0.7rem;">Class ${classNum} • ${s.totalQuestions} Pool</span>
              ${picked && isValid ? `<span class="pill-badge pill-badge--glow" style="font-size:0.7rem;">${qShare} Mixed Qs</span>` : ''}
            </div>
          </button>
        `;
      }).join('');

      gridEl.querySelectorAll('.challenge-subject-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          const id = tile.dataset.subjId;
          if (selectedIds.has(id)) {
            selectedIds.delete(id);
          } else {
            if (selectedIds.size >= 4) {
              ctx.toast('You can select 3 or 4 subjects! Deselect one subject first to swap.');
              return;
            }
            selectedIds.add(id);
          }
          renderSubjectTiles();
        });
      });
    }

    renderSubjectTiles();

    container.querySelector('#challenge-class-switcher')?.addEventListener('change', (e) => {
      ctx.navigate('challenge', { class: e.target.value });
    });

    container.querySelector('#challenge-timer-select')?.addEventListener('change', (e) => {
      timerOn = e.target.value === 'timed';
    });

    launchBtn?.addEventListener('click', () => {
      if (selectedIds.size < 3 || selectedIds.size > 4) {
        ctx.toast('Please select 3 or 4 subjects to start the 15-Question Challenge.');
        return;
      }
      const orderedIds = classSubjects.filter((s) => selectedIds.has(s.id)).map((s) => s.id);
      ctx.navigate('quiz', {
        mode: 'mixed-challenge',
        class: classNum,
        subjects: orderedIds.join(','),
        count: 15,
        timed: timerOn ? '1' : '0'
      });
    });
  }

  /* ========================================================================
     Page 7: Chapter & Full-Subject Orbit Selection
     ======================================================================== */
  function renderChapterSelectionView(container, ctx, params = {}) {
    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    const classSubjects = Lumina.getSubjectsForClass(classNum);
    const requestedSubjId = Lumina.subjectNameToId(params.subject);
    const subjectId = classSubjects.some((s) => s.id === requestedSubjId)
      ? requestedSubjId
      : classSubjects[0].id;
    const subject = Lumina.getSubjectMeta(subjectId);
    const chapters = Lumina.getChaptersForClassSubject(classNum, subjectId);

    Lumina.setLastVisited(studentId, { classNum, subjectId });

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <nav class="breadcrumb-bar" aria-label="Breadcrumb">
          <button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>
          <span>›</span>
          <button type="button" class="breadcrumb-link" id="bc-to-subjects">Class ${classNum} Subjects</button>
          <span>›</span>
          <span style="color:var(--text-primary); font-weight:700;">${subject.name}</span>
        </nav>

        <div class="glass-card section-block" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4); border-left:5px solid ${subject.color};">
          <div style="display:flex; align-items:center; gap:var(--space-4);">
            <div style="width:60px; height:60px; border-radius:18px; display:flex; align-items:center; justify-content:center; background:${subject.gradient}; color:#fff; box-shadow:0 12px 24px ${subject.glow};">
              <span style="width:30px; height:30px; display:inline-flex;">${subject.icon}</span>
            </div>
            <div>
              <span class="pill-badge pill-badge--glow" style="margin-bottom:4px;">Class ${classNum} • Chapter Orbit</span>
              <h1 style="font-family:var(--font-display); font-size:clamp(1.5rem, 2.8vw, 2rem); font-weight:800;">${subject.name} Quizzes</h1>
              <p style="font-size:0.86rem; color:var(--text-muted);">${Lumina.QUESTION_SOURCE_LABEL}</p>
            </div>
          </div>
          <img src="./assets/images/space-planet-journey.jpg" alt="Planetary Chapter Progression" style="width:150px; height:88px; object-fit:cover; border-radius:16px; border:1px solid var(--border-glass-bright);" />
        </div>

        <div class="journey-path-grid">
          ${chapters.map((ch) => {
            const chAttempts = state.attempts.filter((a) => a.chapterId === ch.id);
            const bestScore = chAttempts.length > 0 ? Math.max(...chAttempts.map((a) => a.percentage)) : null;
            const stars = bestScore === null ? 0 : bestScore >= 90 ? 3 : bestScore >= 70 ? 2 : bestScore >= 45 ? 1 : 0;

            return `
              <article class="glass-card tilt-3d planet-node-card">
                <div>
                  <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:var(--space-3);">
                    <div class="planet-orb" style="--node-color:${subject.color}; --node-glow:${subject.glow};">
                      0${ch.number}
                    </div>
                    <div style="text-align:right;">
                      <div style="font-size:1.1rem; letter-spacing:2px; color:var(--color-yellow);">
                        ${'★'.repeat(stars)}<span style="opacity:0.3;">${'★'.repeat(3 - stars)}</span>
                      </div>
                      <span class="pill-badge" style="margin-top:4px;">
                        ${bestScore !== null ? `Best: ${bestScore}%` : ch.chapterFilter === 'all' ? 'Full Pool' : 'Topic Unit'}
                      </span>
                    </div>
                  </div>

                  <h2 style="font-family:var(--font-display); font-size:1.16rem; font-weight:800; margin-bottom:8px;">
                    ${escapeHtml(ch.title)}
                  </h2>

                  <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:var(--space-4);">
                    ${ch.topics.map((t) => `<span class="pill-badge" style="font-size:0.72rem;">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </div>

                <button type="button" class="btn-3d chapter-launch-btn" data-chapter="${ch.id}" style="width:100%; background:${subject.gradient};">
                  Configure Quiz →
                </button>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

    container.querySelector('#bc-to-subjects')?.addEventListener('click', () => {
      ctx.navigate('subjects', { class: classNum });
    });

    container.querySelectorAll('.chapter-launch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate('instructions', {
          class: classNum,
          subject: subjectId,
          chapter: btn.dataset.chapter
        });
      });
    });
  }

  /* ========================================================================
     Page 8: Quiz Setup Interface
     Supports Single or Multiple Chapters, All Difficulty Modes, Preset (5/6/10/15)
     & Custom Question Counts — Start 3D Quiz Now is ALWAYS Enabled!
     ======================================================================== */
  function renderQuizInstructionsView(container, ctx, params = {}) {
    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    const classSubjects = Lumina.getSubjectsForClass(classNum);
    const requestedSubjId = Lumina.subjectNameToId(params.subject);
    const subjectId = classSubjects.some((s) => s.id === requestedSubjId) ? requestedSubjId : classSubjects[0].id;
    const subject = Lumina.getSubjectMeta(subjectId);
    const chapters = Lumina.getChaptersForClassSubject(classNum, subjectId);
    const topicChapters = chapters.filter((c) => c.chapterFilter !== 'all');
    const initialChapter = Lumina.getChapterById(classNum, subjectId, params.chapter);

    // Support single chapter, multi-chapter (params.chapters = id1|id2), or all chapters
    const selectedChapterIds = new Set();
    if (params.chapters) {
      String(params.chapters)
        .split('|')
        .map((id) => Lumina.getChapterById(classNum, subjectId, id.trim()))
        .filter((ch) => ch && ch.chapterFilter !== 'all')
        .forEach((ch) => selectedChapterIds.add(ch.id));
    } else if (initialChapter && initialChapter.chapterFilter !== 'all') {
      selectedChapterIds.add(initialChapter.id);
    } else {
      topicChapters.forEach((ch) => selectedChapterIds.add(ch.id));
    }
    if (selectedChapterIds.size === 0 && topicChapters.length > 0) {
      selectedChapterIds.add(topicChapters[0].id);
    }

    let chosenDifficulty = normalizeStrictDiff(params.difficulty || 'easy');

    const savedDefaultCount = Number(state.settings.defaultQuestionCount) || 5;
    const parsedParamCount = Number(params.count);
    let chosenCount = Number.isInteger(parsedParamCount) && parsedParamCount >= 1 && parsedParamCount <= 60
      ? parsedParamCount
      : ALLOWED_QUIZ_LENGTHS.includes(savedDefaultCount)
      ? savedDefaultCount
      : 5;

    let timerOn = Boolean(state.settings.timerEnabled);

    function getActiveChapterFilterValue() {
      if (selectedChapterIds.size === 0 || selectedChapterIds.size === topicChapters.length) {
        return 'all';
      }
      return topicChapters
        .filter((ch) => selectedChapterIds.has(ch.id))
        .map((ch) => ch.chapterFilter);
    }

    function getSelectionHeading() {
      if (selectedChapterIds.size === topicChapters.length) {
        return chapters[0].title;
      }
      const chosenChaps = topicChapters.filter((ch) => selectedChapterIds.has(ch.id));
      if (chosenChaps.length === 1) return chosenChaps[0].title;
      return `${subject.name} (${chosenChaps.map((c) => c.title).join(' + ')})`;
    }

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="glass-card" style="max-width:920px; margin:0 auto; padding:var(--space-6);">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:var(--space-4);">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <span class="pill-badge pill-badge--glow">Class ${classNum} • ${subject.name}</span>
              <span class="pill-badge pill-badge--streak">🏅 100% All-Correct Unlocks Certificate</span>
            </div>
            <button type="button" class="btn-glass btn-sm" id="btn-back-chapters">← Back to Units</button>
          </div>

          <h1 style="font-family:var(--font-display); font-size:clamp(1.55rem, 3vw, 2.15rem); font-weight:800; margin-bottom:6px;" id="inst-quiz-heading">
            ${escapeHtml(getSelectionHeading())}
          </h1>
          <p style="color:var(--text-muted); font-size:0.86rem; margin-bottom:var(--space-5);">
            ${Lumina.QUESTION_SOURCE_LABEL}
          </p>

          <!-- Scope / Chapter Dropdown + Timer -->
          <div class="grid-2" style="margin-bottom:var(--space-4);">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inst-chapter-select">Quick Chapter / Unit Switcher</label>
              <select class="select-3d" id="inst-chapter-select">
                ${chapters.map((ch) => {
                  const isSelected = ch.chapterFilter === 'all'
                    ? selectedChapterIds.size === topicChapters.length
                    : selectedChapterIds.size === 1 && selectedChapterIds.has(ch.id);
                  return `
                    <option value="${escapeAttr(ch.id)}" ${isSelected ? 'selected' : ''}>
                      ${escapeHtml(ch.title)} (${ch.questionCount} Qs)
                    </option>
                  `;
                }).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inst-timer-select">Timer &amp; Pacing</label>
              <select class="select-3d" id="inst-timer-select">
                <option value="timed" ${timerOn ? 'selected' : ''}>Timed Challenge (45s per question)</option>
                <option value="relaxed" ${!timerOn ? 'selected' : ''}>Relaxed Practice (No countdown limit)</option>
              </select>
            </div>
          </div>

          <!-- Interactive Single or Multi-Chapter Selector Chips -->
          <div class="form-group" style="margin-bottom:var(--space-5);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              <span class="form-label" style="margin-bottom:0;">Select Specific Chapter(s) (Click One or Combine Multiple)</span>
              <button type="button" class="btn-glass btn-sm" id="btn-toggle-all-chapters" style="padding:0.28rem 0.75rem; font-size:0.75rem;">
                Select All Chapters
              </button>
            </div>
            <div class="chapter-chip-grid" id="inst-chapter-chips" role="group" aria-label="Select one or more chapters">
              ${topicChapters.map((ch) => {
                const active = selectedChapterIds.has(ch.id);
                return `
                  <button type="button" class="chapter-select-chip ${active ? 'is-active' : ''}" data-chip-chap="${escapeAttr(ch.id)}" aria-pressed="${active ? 'true' : 'false'}">
                    <div>
                      <strong style="display:block; font-size:0.86rem; color:var(--text-primary);">${escapeHtml(ch.title)}</strong>
                      <small style="font-size:0.72rem; color:var(--text-muted);">${ch.questionCount} Qs • Easy / Medium / Hard</small>
                    </div>
                    <span class="chapter-chip-check" aria-hidden="true">${active ? '✓' : ''}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Difficulty Level Selection (Strictly Easy, Medium, Hard) -->
          <div class="form-group" style="margin-bottom:var(--space-5);">
            <span class="form-label">Select Difficulty Level</span>
            <div class="segmented-tabs" role="radiogroup" aria-label="Select difficulty level">
              ${[
                { id: 'easy', label: formatDiffLabel('easy') },
                { id: 'medium', label: formatDiffLabel('medium') },
                { id: 'hard', label: formatDiffLabel('hard') }
              ].map((d) => `
                <button type="button" class="segmented-tab ${d.id === chosenDifficulty ? 'is-active' : ''}" data-diff="${d.id}">
                  ${escapeHtml(d.label)}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Quiz Length Selection: 5, 6, 10, 15 Questions + Custom Count -->
          <div class="form-group" style="margin-bottom:var(--space-5);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
              <span class="form-label" style="margin-bottom:0;">Select Number of Questions</span>
              <span class="pill-badge pill-badge--glow" id="inst-pool-badge">Available: --</span>
            </div>
            <div class="quiz-length-grid" role="radiogroup" aria-label="Select number of questions">
              ${ALLOWED_QUIZ_LENGTHS.map((len) => `
                <button type="button" class="quiz-len-pill ${len === chosenCount ? 'is-active' : ''}" data-qlen="${len}">
                  <strong>${len}</strong>
                  <small>Questions</small>
                </button>
              `).join('')}
            </div>
            <div class="custom-qcount-row">
              <div>
                <strong style="font-size:0.84rem; display:block;">Want a Custom Number of Questions?</strong>
                <small style="color:var(--text-muted); font-size:0.75rem;">Pick 5, 6, 10, or 15 above, or enter any exact number (e.g. 8, 12, 20, 30):</small>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <label for="inst-custom-qcount" class="sr-only">Custom number of questions</label>
                <input
                  id="inst-custom-qcount"
                  class="input-3d"
                  type="number"
                  min="1"
                  max="60"
                  value="${chosenCount}"
                  style="width:96px; min-height:40px; padding:0.35rem 0.65rem; text-align:center; font-weight:800;"
                />
                <span style="font-size:0.82rem; font-weight:700; color:var(--text-secondary);">Questions</span>
              </div>
            </div>
          </div>

          <!-- Live Selection Summary -->
          <div id="inst-availability-notice" style="margin-bottom:var(--space-4);"></div>

          <div class="glass-card" style="background:var(--surface-input); margin-bottom:var(--space-6);">
            <h2 style="font-family:var(--font-display); font-size:1.05rem; margin-bottom:10px;">Scoring &amp; Personalized Certificate Rules</h2>
            <ul style="display:grid; gap:8px; font-size:0.86rem; color:var(--text-secondary);">
              <li>✦ <strong>Dynamic Scoring</strong> — Correct answer: <strong>+1 point</strong> | Incorrect or Skipped: <strong>0 points</strong>.</li>
              <li>✦ <strong>100% Strict Chapter &amp; Level Match</strong> — Every question comes exclusively from your selected Class ${classNum} ${subject.name} chapter(s) and difficulty level(s).</li>
              <li>✦ <strong>100% All-Correct Certificate Rule</strong> — You earn your official Qwise Certificate <strong>only when every question is answered correctly (100%)</strong>! (Or try the <button type="button" class="breadcrumb-link" data-nav="challenge" style="text-decoration:underline; font-weight:700;">15-Q Multi-Subject Challenge</button> for a Progress &amp; Thinking Certificate.)</li>
            </ul>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:var(--space-3); justify-content:flex-end;">
            <button type="button" class="btn-3d btn-3d--mint btn-lg" id="btn-begin-3d-quiz">
              <span>Start 3D Quiz Now</span>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      </section>
    `;

    const headingEl = container.querySelector('#inst-quiz-heading');
    const poolBadgeEl = container.querySelector('#inst-pool-badge');
    const noticeEl = container.querySelector('#inst-availability-notice');
    const startBtn = container.querySelector('#btn-begin-3d-quiz');
    const chapterSelectEl = container.querySelector('#inst-chapter-select');
    const toggleAllChapsBtn = container.querySelector('#btn-toggle-all-chapters');
    const customCountInput = container.querySelector('#inst-custom-qcount');

    function refreshAvailabilityState() {
      headingEl.textContent = getSelectionHeading();
      const chapterFilterVal = getActiveChapterFilterValue();

      const available = Lumina.getAvailableQuestionCount({
        studentClass: classNum,
        subject: subject.name,
        chapter: chapterFilterVal,
        difficulty: chosenDifficulty
      });

      const effectiveCount = Math.max(1, Math.min(chosenCount, available || chosenCount));
      poolBadgeEl.textContent = `${available} Unique Questions Ready`;

      // Start 3D Quiz Now is ALWAYS enabled whenever questions exist (every class/subject/chapter/difficulty has >=15!)
      startBtn.disabled = available === 0;

      if (toggleAllChapsBtn) {
        toggleAllChapsBtn.textContent =
          selectedChapterIds.size === topicChapters.length ? '✓ All Chapters Active' : 'Select All Chapters';
      }

      if (chosenCount > available && available > 0) {
        noticeEl.innerHTML = `
          <div class="glass-card" style="border-color: rgba(56, 189, 248, 0.55); background: rgba(56, 189, 248, 0.11); padding: var(--space-3) var(--space-4);">
            <strong style="display:block; color: var(--color-cyan); font-size:0.88rem;">
              ✦ Ready to Launch ${effectiveCount} Questions! (All ${available} matching questions in ${escapeHtml(getSelectionHeading())} • ${escapeHtml(formatDiffLabel(chosenDifficulty))})
            </strong>
          </div>
        `;
      } else {
        noticeEl.innerHTML = `
          <div class="glass-card" style="border-color: rgba(52, 211, 153, 0.45); background: rgba(16, 185, 129, 0.09); padding: var(--space-3) var(--space-4);">
            <strong style="display:block; color: var(--color-mint); font-size:0.86rem;">
              ✓ Ready! ${effectiveCount} Unique Questions strictly from ${escapeHtml(getSelectionHeading())} • ${escapeHtml(formatDiffLabel(chosenDifficulty))}
            </strong>
          </div>
        `;
      }
    }

    function syncControls() {
      container.querySelectorAll('[data-diff]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.diff === chosenDifficulty);
      });
      container.querySelectorAll('[data-qlen]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.qlen) === chosenCount);
      });
      if (customCountInput && Number(customCountInput.value) !== chosenCount) {
        customCountInput.value = String(chosenCount);
      }
      container.querySelectorAll('[data-chip-chap]').forEach((chip) => {
        const isAct = selectedChapterIds.has(chip.dataset.chipChap);
        chip.classList.toggle('is-active', isAct);
        chip.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        const checkEl = chip.querySelector('.chapter-chip-check');
        if (checkEl) checkEl.textContent = isAct ? '✓' : '';
      });
      if (chapterSelectEl) {
        if (selectedChapterIds.size === topicChapters.length) {
          chapterSelectEl.value = chapters[0].id;
        } else if (selectedChapterIds.size === 1) {
          chapterSelectEl.value = Array.from(selectedChapterIds)[0];
        }
      }
    }

    syncControls();
    refreshAvailabilityState();

    container.querySelector('#btn-back-chapters')?.addEventListener('click', () => {
      ctx.navigate('chapters', { class: classNum, subject: subjectId });
    });

    chapterSelectEl?.addEventListener('change', (e) => {
      const picked = Lumina.getChapterById(classNum, subjectId, e.target.value);
      selectedChapterIds.clear();
      if (!picked || picked.chapterFilter === 'all') {
        topicChapters.forEach((ch) => selectedChapterIds.add(ch.id));
      } else {
        selectedChapterIds.add(picked.id);
      }
      syncControls();
      refreshAvailabilityState();
    });

    toggleAllChapsBtn?.addEventListener('click', () => {
      selectedChapterIds.clear();
      topicChapters.forEach((ch) => selectedChapterIds.add(ch.id));
      syncControls();
      refreshAvailabilityState();
    });

    container.querySelectorAll('[data-chip-chap]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.chipChap;
        // If all chapters were selected and user clicks one specific chip, focus exclusively on that chapter first!
        if (selectedChapterIds.size === topicChapters.length && topicChapters.length > 1) {
          selectedChapterIds.clear();
          selectedChapterIds.add(id);
        } else if (selectedChapterIds.has(id)) {
          if (selectedChapterIds.size > 1) {
            selectedChapterIds.delete(id);
          } else {
            ctx.toast('At least one chapter must stay selected!');
          }
        } else {
          selectedChapterIds.add(id);
        }
        syncControls();
        refreshAvailabilityState();
      });
    });

    container.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenDifficulty = btn.dataset.diff;
        syncControls();
        refreshAvailabilityState();
      });
    });

    container.querySelectorAll('[data-qlen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenCount = Number(btn.dataset.qlen);
        syncControls();
        refreshAvailabilityState();
      });
    });

    customCountInput?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (Number.isInteger(val) && val >= 1) {
        chosenCount = Math.min(60, val);
        container.querySelectorAll('[data-qlen]').forEach((b) => {
          b.classList.toggle('is-active', Number(b.dataset.qlen) === chosenCount);
        });
        refreshAvailabilityState();
      }
    });

    container.querySelector('#inst-timer-select')?.addEventListener('change', (e) => {
      timerOn = e.target.value === 'timed';
    });

    startBtn?.addEventListener('click', () => {
      const isAllChaps = selectedChapterIds.size === topicChapters.length;
      const chosenChapList = topicChapters.filter((ch) => selectedChapterIds.has(ch.id));
      const navParams = {
        class: classNum,
        subject: subjectId,
        difficulty: chosenDifficulty,
        count: chosenCount,
        timed: timerOn ? '1' : '0'
      };
      if (isAllChaps) {
        navParams.chapter = chapters[0].id;
      } else if (chosenChapList.length === 1) {
        navParams.chapter = chosenChapList[0].id;
      } else {
        navParams.chapter = chosenChapList[0].id;
        navParams.chapters = chosenChapList.map((c) => c.id).join('|');
      }
      ctx.navigate('quiz', navParams);
    });
  }

  /* ========================================================================
     Page 9: Live 3D Quiz Interface & Submission (Standard + 15-Q Mixed Challenge)
     ======================================================================== */
  function renderQuizInterfaceView(container, ctx, params = {}) {
    cleanupActiveQuizSession();

    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    const classSubjects = Lumina.getSubjectsForClass(classNum);
    const isMixedChallenge = params.mode === 'mixed-challenge';
    const isTimed = params.timed !== '0';

    let selectionResult;
    let subject = classSubjects[0];
    let chapter = null;
    let selectedTopicChapters = [];
    let difficulty = 'easy';
    let chosenSubjectMetas = [];

    if (isMixedChallenge) {
      const rawIds = String(params.subjects || '')
        .split(',')
        .map((s) => Lumina.subjectNameToId(s.trim()))
        .filter(Boolean);
      chosenSubjectMetas = classSubjects.filter((s) => rawIds.includes(s.id)).slice(0, 4);
      if (chosenSubjectMetas.length < 3) {
        chosenSubjectMetas = classSubjects.slice(0, 3);
      }

      selectionResult = Lumina.getMixedChallengeQuestions({
        studentClass: classNum,
        subjects: chosenSubjectMetas.map((s) => s.name),
        questionCount: 15
      });
      difficulty = 'mixed';
    } else {
      const requestedSubjId = Lumina.subjectNameToId(params.subject);
      const subjectId = classSubjects.some((s) => s.id === requestedSubjId) ? requestedSubjId : classSubjects[0].id;
      subject = Lumina.getSubjectMeta(subjectId);
      chapter = Lumina.getChapterById(classNum, subjectId, params.chapter);

      if (params.chapters) {
        selectedTopicChapters = String(params.chapters)
          .split('|')
          .map((id) => Lumina.getChapterById(classNum, subjectId, id.trim()))
          .filter((ch) => ch && ch.chapterFilter !== 'all');
      }

      const chapterFilterArg = selectedTopicChapters.length > 1
        ? selectedTopicChapters.map((c) => c.chapterFilter)
        : chapter.chapterFilter;

      difficulty = normalizeStrictDiff(params.difficulty || 'easy');

      const rawCount = parseInt(params.count, 10);
      const requestedCount = Number.isInteger(rawCount) && rawCount >= 1
        ? Math.min(60, rawCount)
        : 5;

      selectionResult = Lumina.getQuizQuestions({
        studentClass: classNum,
        subject: subject.name,
        chapter: chapterFilterArg,
        difficulty,
        questionCount: requestedCount
      });
    }

    if (!selectionResult.ok) {
      container.innerHTML = `
        <section class="stage-view stage-enter-3d">
          <div class="glass-card" style="max-width:680px; margin:2rem auto; text-align:center; padding:var(--space-8);">
            <span class="pill-badge pill-badge--streak" style="margin-bottom:12px;">More Questions Coming Soon</span>
            <h1 style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:10px;">Question Pool Notice</h1>
            <p style="color:var(--text-secondary); margin-bottom:var(--space-5);">${escapeHtml(selectionResult.message)}</p>
            <button type="button" class="btn-3d" id="btn-adjust-quiz-setup">← Adjust Setup</button>
          </div>
        </section>
      `;
      container.querySelector('#btn-adjust-quiz-setup')?.addEventListener('click', () => {
        if (isMixedChallenge) {
          ctx.navigate('challenge', { class: classNum });
        } else {
          ctx.navigate('instructions', { class: classNum, subject: subject.id, chapter: chapter?.id });
        }
      });
      return;
    }

    const baseQuestions = selectionResult.questions.map((q) => ({
      ...q,
      originalQuestion: q.question,
      originalOptions: [...q.options],
      originalChapter: q.chapter
    }));
    let questions = baseQuestions.map((q) => ({ ...q, options: [...q.options] }));
    const totalQuestions = questions.length;
    const answers = new Array(totalQuestions).fill(null);
    const markedForReview = new Array(totalQuestions).fill(false);

    let currentIndex = 0;
    let isTransitioning = false;
    let isSubmitted = false;
    let useBridgeFallback = false;
    const startedAtMs = Date.now();
    let remainingSeconds = totalQuestions * 45;

    const headerTitle = isMixedChallenge
      ? `Class ${classNum} Multi-Subject Challenge (${chosenSubjectMetas.map((s) => s.name).join(' • ')})`
      : selectedTopicChapters.length > 1
      ? `${subject.name}: ${selectedTopicChapters.map((c) => c.title).join(' + ')}`
      : chapter.title;

    container.innerHTML = `
      <section class="stage-view stage-enter-3d" id="quiz-live-root">
        <div class="quiz-hud-bar">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
              <span class="pill-badge pill-badge--glow">Class ${classNum}</span>
              ${isMixedChallenge
                ? chosenSubjectMetas.map((s) => `<span class="pill-badge" style="border-color:${s.color}; color:${s.color};">${escapeHtml(s.name)}</span>`).join('')
                : `<span class="pill-badge" style="border-color:${subject.color}; color:${subject.color};">${escapeHtml(subject.name)}</span>
                   <span class="pill-badge">Difficulty: ${escapeHtml(formatDiffLabel(difficulty))}</span>`
              }
            </div>
            <h1 style="font-family:var(--font-display); font-size:clamp(1.1rem, 2.1vw, 1.42rem); font-weight:800;">
              ${escapeHtml(headerTitle)}
            </h1>
          </div>

          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="pill-badge pill-badge--streak" id="quiz-live-score" aria-live="polite">Score: 0 / ${totalQuestions}</div>
            <div class="quiz-timer-pill" id="quiz-timer-display" aria-label="Quiz timer">
              <span>⏱</span>
              <span id="quiz-timer-text">${isTimed ? formatSeconds(remainingSeconds) : 'Relaxed'}</span>
            </div>
          </div>
        </div>

        <div style="margin-bottom:var(--space-4);">
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; color:var(--text-muted); margin-bottom:6px;">
            <span id="quiz-q-counter">Question 1 of ${totalQuestions}</span>
            <span id="quiz-answered-counter">0 of ${totalQuestions} Answered</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="quiz-progress-bar" style="width:${Math.round((1 / totalQuestions) * 100)}%;"></div>
          </div>
        </div>

        <div id="quiz-translation-banner" style="margin-bottom:var(--space-3);" hidden></div>

        <div class="quiz-3d-viewport" id="quiz-3d-viewport"></div>

        <div class="glass-card" style="padding:var(--space-4); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn-glass btn-sm" id="btn-q-prev">← Previous</button>
            <button type="button" class="btn-glass btn-sm" id="btn-q-mark">⚑ Mark for Review</button>
            <button type="button" class="btn-glass btn-sm" id="btn-q-skip">Skip →</button>
          </div>

          <div class="question-palette" id="quiz-palette" aria-label="Question navigator"></div>

          <div style="display:flex; gap:10px;">
            <button type="button" class="btn-3d btn-sm" id="btn-q-next">Next Question →</button>
            <button type="button" class="btn-3d btn-3d--mint btn-sm" id="btn-q-submit">${isMixedChallenge ? 'Submit Challenge ✓' : 'Submit Quiz ✓'}</button>
          </div>
        </div>
      </section>
    `;

    const viewport = container.querySelector('#quiz-3d-viewport');
    const scoreEl = container.querySelector('#quiz-live-score');
    const qCounterEl = container.querySelector('#quiz-q-counter');
    const ansCounterEl = container.querySelector('#quiz-answered-counter');
    const progressBarEl = container.querySelector('#quiz-progress-bar');
    const paletteEl = container.querySelector('#quiz-palette');
    const prevBtn = container.querySelector('#btn-q-prev');
    const nextBtn = container.querySelector('#btn-q-next');
    const skipBtn = container.querySelector('#btn-q-skip');
    const markBtn = container.querySelector('#btn-q-mark');
    const submitBtn = container.querySelector('#btn-q-submit');
    const timerPill = container.querySelector('#quiz-timer-display');
    const timerText = container.querySelector('#quiz-timer-text');

    function computeLiveScore() {
      let correct = 0;
      let answered = 0;
      answers.forEach((ans, idx) => {
        if (ans !== null) {
          answered++;
          if (ans === questions[idx].answer) correct++;
        }
      });
      return { correct, answered, score: correct };
    }

    function updateHudAndPalette() {
      const { score, answered } = computeLiveScore();
      scoreEl.textContent = `Score: ${score} / ${totalQuestions}`;
      qCounterEl.textContent = `Question ${currentIndex + 1} of ${totalQuestions}`;
      ansCounterEl.textContent = `${answered} of ${totalQuestions} Answered`;
      progressBarEl.style.width = `${Math.round(((currentIndex + 1) / totalQuestions) * 100)}%`;

      prevBtn.disabled = currentIndex === 0;
      nextBtn.style.display = currentIndex < totalQuestions - 1 ? 'inline-flex' : 'none';
      skipBtn.style.display = currentIndex < totalQuestions - 1 && answers[currentIndex] === null ? 'inline-flex' : 'none';
      markBtn.textContent = markedForReview[currentIndex] ? '⚑ Marked for Review' : '⚑ Mark for Review';
      markBtn.style.borderColor = markedForReview[currentIndex] ? 'var(--color-yellow)' : '';

      paletteEl.innerHTML = questions.map((_, idx) => {
        const ans = answers[idx];
        const cls = [
          'palette-dot',
          idx === currentIndex ? 'is-current' : '',
          ans !== null ? (ans === questions[idx].answer ? 'is-answered-correct' : 'is-answered-wrong') : '',
          markedForReview[idx] ? 'is-review' : ''
        ].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-jump="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
      }).join('');

      paletteEl.querySelectorAll('[data-jump]').forEach((dot) => {
        dot.addEventListener('click', () => {
          const target = Number(dot.dataset.jump);
          if (target !== currentIndex) {
            transitionToQuestion(target, target > currentIndex ? 'next' : 'prev');
          }
        });
      });
    }

    function buildQuestionCardElement(idx, animClass = '') {
      const q = questions[idx];
      const chosen = answers[idx];
      const isAnswered = chosen !== null;
      const letters = ['A', 'B', 'C', 'D'];
      const qSubjMeta = Lumina.getSubjectMeta(Lumina.subjectNameToId(q.subject));
      const subjDisplay = Lumina.translateSubject ? Lumina.translateSubject(q.subject) : q.subject;
      const clsWord = Lumina.t ? Lumina.t('classLabel', 'Class') : 'Class';
      const qWord = Lumina.t ? Lumina.t('questionsLabel', 'Question') : 'Question';

      const card = document.createElement('article');
      card.className = `quiz-question-card ${animClass}`.trim();
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <span class="pill-badge">${escapeHtml(qWord)} ${idx + 1} / ${totalQuestions} • ${escapeHtml(formatDiffLabel(q.difficulty))}</span>
            <span class="pill-badge" style="border-color:${qSubjMeta.color}; color:${qSubjMeta.color};">${escapeHtml(clsWord)} ${q.class} • ${escapeHtml(subjDisplay)}</span>
            ${q.chapter ? `<span class="pill-badge pill-badge--glow">${escapeHtml(q.chapter)}</span>` : ''}
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);" data-no-translate="true">${escapeHtml(q.id)}</span>
            ${markedForReview[idx] ? `<span class="pill-badge pill-badge--streak">${escapeHtml(Lumina.t ? Lumina.t('markReview', '⚑ Marked') : '⚑ Marked')}</span>` : ''}
          </div>
        </div>

        <h2 class="quiz-question-text">${escapeHtml(q.question)}</h2>

        <div class="quiz-options-grid" role="radiogroup" aria-label="Answer choices">
          ${q.options.map((opt, optIdx) => {
            let stateClass = '';
            if (isAnswered) {
              if (optIdx === q.answer) stateClass = 'is-correct';
              else if (optIdx === chosen && chosen !== q.answer) stateClass = 'is-wrong';
            }
            return `
              <button type="button" class="quiz-option-btn ${stateClass}" data-opt="${optIdx}" ${isAnswered ? 'disabled' : ''}>
                <span class="quiz-option-letter">${letters[optIdx]}</span>
                <span style="font-weight:600; font-size:0.98rem;">${escapeHtml(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${isAnswered ? `
          <div class="quiz-explanation-box" role="status">
            <strong style="display:block; margin-bottom:2px; color:${chosen === q.answer ? 'var(--color-mint)' : 'var(--color-cyan)'};">
              ${chosen === q.answer
                ? `✦ Correct! (+1 Point) — "${escapeHtml(q.options[q.answer])}"`
                : `✦ Gentle Note: Correct answer is Option ${letters[q.answer]} — "${escapeHtml(q.options[q.answer])}"`}
            </strong>
            ${q.explanation ? `<span>${escapeHtml(q.explanation)}</span>` : ''}
          </div>
        ` : ''}
      `;

      card.querySelectorAll('.quiz-option-btn').forEach((btn) => {
        btn.addEventListener('click', () => handleSelectOption(Number(btn.dataset.opt), card));
      });

      return card;
    }

    function handleSelectOption(optIdx, cardEl) {
      if (answers[currentIndex] !== null || isSubmitted) return;
      answers[currentIndex] = optIdx;

      const q = questions[currentIndex];
      const isRight = optIdx === q.answer;
      ctx.playSound(isRight ? 'correct' : 'wrong');
      ctx.announce(isRight ? 'Correct answer! Plus 1 point.' : `Incorrect. The right answer is ${q.options[q.answer]}.`);

      const updatedCard = buildQuestionCardElement(currentIndex);
      const chosenBtn = updatedCard.querySelector(`[data-opt="${optIdx}"]`);
      if (chosenBtn) {
        chosenBtn.classList.add(isRight ? 'anim-answer-correct' : 'anim-answer-wrong');
      }
      cardEl.replaceWith(updatedCard);
      updateHudAndPalette();
    }

    function transitionToQuestion(targetIndex, direction = 'next') {
      if (isTransitioning || targetIndex < 0 || targetIndex >= totalQuestions) return;

      const reducedMotion =
        document.documentElement.dataset.motion === 'reduced' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const currentCard = viewport.querySelector('.quiz-question-card');
      currentIndex = targetIndex;

      if (reducedMotion || !currentCard) {
        viewport.innerHTML = '';
        viewport.appendChild(buildQuestionCardElement(currentIndex));
        updateHudAndPalette();
        return;
      }

      isTransitioning = true;
      ctx.playSound('flip');

      const ghost = currentCard.cloneNode(true);
      ghost.classList.remove('anim-clap-in-next', 'anim-clap-in-prev');
      ghost.classList.add('quiz-card-ghost', direction === 'next' ? 'anim-clap-out-next' : 'anim-clap-out-prev');

      const flash = document.createElement('div');
      flash.className = 'quiz-clap-flash';

      const incomingCard = buildQuestionCardElement(
        currentIndex,
        direction === 'next' ? 'anim-clap-in-next' : 'anim-clap-in-prev'
      );

      viewport.innerHTML = '';
      viewport.appendChild(flash);
      viewport.appendChild(ghost);
      viewport.appendChild(incomingCard);
      updateHudAndPalette();

      setTimeout(() => {
        ghost.remove();
        flash.remove();
        isTransitioning = false;
      }, 480);
    }

    function finalizeQuizSubmission() {
      if (isSubmitted) return;
      isSubmitted = true;
      cleanupActiveQuizSession();

      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
      let correctCount = 0;
      let wrongCount = 0;

      const items = questions.map((q, idx) => {
        const selectedIndex = answers[idx];
        const isCorrect = selectedIndex === q.answer;
        if (selectedIndex !== null) {
          if (isCorrect) correctCount++;
          else wrongCount++;
        }
        return {
          id: q.id,
          subject: q.subject,
          question: q.question,
          options: q.options,
          originalQuestion: q.originalQuestion || q.question,
          originalOptions: q.originalOptions || q.options,
          originalChapter: q.originalChapter || q.chapter,
          correctIndex: q.answer,
          selectedIndex,
          markedReview: markedForReview[idx],
          chapter: q.chapter,
          difficulty: q.difficulty
        };
      });

      let savedAttempt;
      if (isMixedChallenge) {
        const subjNames = chosenSubjectMetas.map((s) => s.name);
        savedAttempt = Lumina.saveQuizAttempt(studentId, {
          mode: 'mixed-challenge',
          selectedSubjects: subjNames,
          quizTitle: `Class ${classNum} Multi-Subject Challenge`,
          classNum,
          subjectId: 'mixed-challenge',
          subjectName: subjNames.join(', '),
          chapterId: `c${classNum}-mixed-challenge-${chosenSubjectMetas.map((s) => s.id).join('-')}`,
          chapterTitle: `15-Q Mixed Challenge (${subjNames.join(' • ')})`,
          difficulty: 'Easy • Medium • Hard',
          totalQuestions,
          correctCount,
          wrongCount,
          timeTakenSec: elapsedSec,
          items
        });
      } else {
        const displayChapterTitle = selectedTopicChapters.length > 1
          ? selectedTopicChapters.map((c) => c.title).join(' + ')
          : chapter.title;
        const quizTitle = chapter.chapterFilter === 'all' && selectedTopicChapters.length <= 1
          ? `${subject.name} Challenge`
          : `${subject.name}: ${displayChapterTitle}`;

        savedAttempt = Lumina.saveQuizAttempt(studentId, {
          mode: 'standard',
          selectedSubjects: [subject.name],
          quizTitle,
          classNum,
          subjectId: subject.id,
          subjectName: subject.name,
          chapterId: chapter.id,
          chapterTitle: displayChapterTitle,
          difficulty,
          totalQuestions,
          correctCount,
          wrongCount,
          timeTakenSec: elapsedSec,
          items
        });
      }

      // Issue certificate ONLY if eligible (100% all-correct for standard quiz, or completed 15-Q mixed-challenge)
      const issuedCert = Lumina.issueCertificateForAttempt(ctx.currentAccount, savedAttempt);

      const newlyUnlocked = Lumina.evaluateAchievements(studentId);
      ctx.setUnlockedAchievements?.(newlyUnlocked);
      if (issuedCert) {
        ctx.playSound('celebrate');
        ctx.toast(
          isMixedChallenge
            ? '🏅 Challenge Complete! Progress & Thinking Ability Certificate issued!'
            : '🎉 100% All Correct! Your official Qwise Certificate is ready!'
        );
      } else {
        ctx.toast('⚠️ Try to complete all correct to get certificate!');
      }

      ctx.refreshTopbar();
      ctx.navigate('results', { attempt: savedAttempt.attemptId }, true);
    }

    const transBannerEl = container.querySelector('#quiz-translation-banner');

    async function applyActiveQuizLanguage() {
      const langCode = Lumina.getActiveLanguageCode ? Lumina.getActiveLanguageCode() : 'en';
      if (!Lumina.translateQuizQuestionsBatch || langCode === 'en') {
        questions = baseQuestions.map((q) => ({
          ...q,
          question: q.originalQuestion,
          options: [...q.originalOptions],
          chapter: q.originalChapter
        }));
        if (transBannerEl) {
          transBannerEl.hidden = true;
          transBannerEl.innerHTML = '';
        }
        viewport.innerHTML = '';
        viewport.appendChild(buildQuestionCardElement(currentIndex));
        updateHudAndPalette();
        return;
      }

      if (transBannerEl) {
        const meta = Lumina.getActiveLanguageMeta();
        transBannerEl.hidden = false;
        transBannerEl.innerHTML = `
          <div class="glass-card" style="padding:10px 14px; border-color:rgba(56,189,248,0.45); font-size:0.84rem; color:var(--color-cyan);" data-no-translate="true">
            🌐 Translating quiz questions &amp; options into <strong>${escapeHtml(meta.native)} (${escapeHtml(meta.name)})</strong>...
          </div>
        `;
      }

      const res = await Lumina.translateQuizQuestionsBatch(baseQuestions, langCode, useBridgeFallback);
      if (isSubmitted) return;

      if (res.ok) {
        questions = res.questions;
        if (transBannerEl) {
          if (res.status === 'bridge-translated') {
            transBannerEl.hidden = false;
            transBannerEl.innerHTML = `
              <div class="glass-card" style="padding:10px 14px; border-color:rgba(52,211,153,0.45); font-size:0.82rem; color:var(--color-mint);" data-no-translate="true">
                ✓ Showing verified Devanagari companion translation for <strong>${escapeHtml(Lumina.getActiveLanguageMeta().native)}</strong>.
              </div>
            `;
          } else {
            transBannerEl.hidden = true;
            transBannerEl.innerHTML = '';
          }
        }
      } else {
        // Honest explicit translation-unavailable notice (never pretend untranslated questions are translated!)
        questions = baseQuestions.map((q) => ({ ...q, options: [...q.options] }));
        if (transBannerEl) {
          transBannerEl.hidden = false;
          transBannerEl.innerHTML = `
            <div class="glass-card" style="padding:12px 16px; border-color:rgba(251,191,36,0.65); background:rgba(251,191,36,0.12); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;" role="alert" data-no-translate="true">
              <span style="font-size:0.84rem; color:var(--color-yellow-bright);">
                ⚠️ Direct question translation for <strong>${escapeHtml(res.langName || langCode)}</strong> is currently unavailable${res.status === 'network-unavailable' ? ' while offline' : ''}. Questions are shown in reference form rather than unverified translation.
              </span>
              <div style="display:flex; gap:8px;">
                ${res.status === 'direct-endpoint-unavailable' ? `<button type="button" class="btn-3d btn-sm" id="btn-use-bridge-trans">Use Verified Devanagari Script</button>` : `<button type="button" class="btn-3d btn-sm" id="btn-retry-q-trans">Retry Translation</button>`}
                <button type="button" class="btn-glass btn-sm" id="btn-switch-en-trans">Switch to English</button>
              </div>
            </div>
          `;
          transBannerEl.querySelector('#btn-use-bridge-trans')?.addEventListener('click', () => {
            useBridgeFallback = true;
            applyActiveQuizLanguage();
          });
          transBannerEl.querySelector('#btn-retry-q-trans')?.addEventListener('click', () => {
            applyActiveQuizLanguage();
          });
          transBannerEl.querySelector('#btn-switch-en-trans')?.addEventListener('click', () => {
            Lumina.setAppLanguage('en', studentId);
          });
        }
      }

      viewport.innerHTML = '';
      viewport.appendChild(buildQuestionCardElement(currentIndex));
      updateHudAndPalette();
      Lumina.syncShellAndTranslateStage?.(container);
    }

    activeQuizLanguageReloader = () => {
      useBridgeFallback = false;
      applyActiveQuizLanguage();
    };

    viewport.appendChild(buildQuestionCardElement(0, 'anim-clap-in-next'));
    updateHudAndPalette();
    applyActiveQuizLanguage();

    if (isTimed) {
      activeQuizTimerId = setInterval(() => {
        remainingSeconds--;
        if (remainingSeconds <= 20) {
          timerPill.classList.add('is-low');
        }
        if (remainingSeconds <= 0) {
          timerText.textContent = '00:00';
          ctx.toast('Time is up! Submitting your answers.');
          finalizeQuizSubmission();
          return;
        }
        timerText.textContent = formatSeconds(remainingSeconds);
      }, 1000);
    }

    prevBtn.addEventListener('click', () => transitionToQuestion(currentIndex - 1, 'prev'));
    nextBtn.addEventListener('click', () => transitionToQuestion(currentIndex + 1, 'next'));
    skipBtn.addEventListener('click', () => transitionToQuestion(currentIndex + 1, 'next'));

    markBtn.addEventListener('click', () => {
      markedForReview[currentIndex] = !markedForReview[currentIndex];
      updateHudAndPalette();
    });

    submitBtn.addEventListener('click', () => {
      const unansweredCount = answers.filter((a) => a === null).length;
      if (unansweredCount > 0) {
        ctx.confirmModal({
          title: isMixedChallenge ? 'Submit 15-Question Mixed Challenge?' : 'Unanswered Questions — Certificate Locked!',
          message: isMixedChallenge
            ? `You still have ${unansweredCount} unanswered question(s) (0 marks each). Answer all 15 questions for your best Progress Marks & Thinking Ability score, or submit your challenge now?`
            : `You have ${unansweredCount} skipped/unanswered question(s). Remember: every question must be correct (100%) in a subject quiz to get a certificate! Submit anyway?`,
          confirmText: isMixedChallenge ? 'Submit Whole Challenge' : 'Submit Quiz Anyway',
          onConfirm: finalizeQuizSubmission
        });
      } else {
        finalizeQuizSubmission();
      }
    });

    activeQuizKeyboardHandler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      const key = e.key.toLowerCase();
      const map = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
      if (key in map && answers[currentIndex] === null) {
        const card = viewport.querySelector('.quiz-question-card');
        if (card) handleSelectOption(map[key], card);
      } else if (e.key === 'ArrowRight' && currentIndex < totalQuestions - 1) {
        transitionToQuestion(currentIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        transitionToQuestion(currentIndex - 1, 'prev');
      }
    };
    window.addEventListener('keydown', activeQuizKeyboardHandler);
  }

  function formatSeconds(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
    ALLOWED_QUIZ_LENGTHS,
    STRICT_DIFFICULTIES,
    normalizeStrictDiff,
    formatDiffLabel,
    cleanupActiveQuizSession,
    getActiveQuizLanguageReloader: () => activeQuizLanguageReloader,
    renderInstantDemoView,
    renderClassSelectionView,
    renderSubjectSelectionView,
    renderQuestionChallengeSetupView,
    renderChapterSelectionView,
    renderQuizInstructionsView,
    renderQuizInterfaceView
  });
})((window.Lumina = window.Lumina || {}));
