/**
 * Qwise Class Selection, Subject Hub, Chapter Orbit, Quiz Setup (5/6/10/15 Qs & easy/difficult/hard)
 * & Live 3D Quiz Engine with Inward Fold / Clap / Ghost-Trail Transition & Automatic Certificate Issuance.
 */
(function (Lumina) {
  'use strict';

  const ALLOWED_QUIZ_LENGTHS = [5, 6, 10, 15];
  let activeQuizTimerId = null;
  let activeQuizKeyboardHandler = null;

  function cleanupActiveQuizSession() {
    if (activeQuizTimerId) {
      clearInterval(activeQuizTimerId);
      activeQuizTimerId = null;
    }
    if (activeQuizKeyboardHandler) {
      window.removeEventListener('keydown', activeQuizKeyboardHandler);
      activeQuizKeyboardHandler = null;
    }
  }

  function formatDiffLabel(diff) {
    if (!diff || diff === 'all') return 'All Difficulties';
    return diff.charAt(0).toUpperCase() + diff.slice(1);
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
            <p class="section-subtitle">1,200 unique academic questions across Primary, Middle, Secondary & Senior Secondary wings</p>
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
              <span class="pill-badge pill-badge--glow" style="margin-bottom:6px; color:#38bdf8;">Qwise 1,200-Question Bank</span>
              <h1 style="font-family:var(--font-display); font-size:clamp(1.6rem, 3vw, 2.2rem); font-weight:800; color:#ffffff;">
                Class ${classNum} Subjects (${allSubjects.length})
              </h1>
            </div>
            <select id="subj-class-switcher" class="select-3d" style="width:auto; min-height:42px;">
              ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === classNum ? 'selected' : ''}>Switch to Class ${c}</option>`).join('')}
            </select>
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
     Page 8: Quiz Setup Interface (Difficulty: easy/difficult/hard & Length: 5/6/10/15)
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
    let chapter = Lumina.getChapterById(classNum, subjectId, params.chapter);

    const rawDiffParam = String(params.difficulty || 'easy').toLowerCase();
    let chosenDifficulty = ['easy', 'difficult', 'hard', 'all'].includes(rawDiffParam) ? rawDiffParam : 'easy';

    const savedDefaultCount = Number(state.settings.defaultQuestionCount) || 5;
    let chosenCount = ALLOWED_QUIZ_LENGTHS.includes(Number(params.count))
      ? Number(params.count)
      : ALLOWED_QUIZ_LENGTHS.includes(savedDefaultCount)
      ? savedDefaultCount
      : 5;

    let timerOn = Boolean(state.settings.timerEnabled);

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="glass-card" style="max-width:900px; margin:0 auto; padding:var(--space-6);">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:var(--space-4);">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <span class="pill-badge pill-badge--glow">Class ${classNum} • ${subject.name}</span>
              <span class="pill-badge pill-badge--streak">🏅 Certificate Eligible</span>
            </div>
            <button type="button" class="btn-glass btn-sm" id="btn-back-chapters">← Back to Units</button>
          </div>

          <h1 style="font-family:var(--font-display); font-size:clamp(1.6rem, 3vw, 2.2rem); font-weight:800; margin-bottom:6px;" id="inst-quiz-heading">
            ${escapeHtml(chapter.title)}
          </h1>
          <p style="color:var(--text-muted); font-size:0.86rem; margin-bottom:var(--space-5);">
            ${Lumina.QUESTION_SOURCE_LABEL}
          </p>

          <!-- Scope / Chapter Selector -->
          <div class="grid-2" style="margin-bottom:var(--space-5);">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inst-chapter-select">Quiz Scope / Chapter</label>
              <select class="select-3d" id="inst-chapter-select">
                ${chapters.map((ch) => `
                  <option value="${escapeAttr(ch.id)}" ${ch.id === chapter.id ? 'selected' : ''}>
                    ${escapeHtml(ch.title)} (${ch.questionCount} Qs)
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inst-timer-select">Timer & Pacing</label>
              <select class="select-3d" id="inst-timer-select">
                <option value="timed" ${timerOn ? 'selected' : ''}>Timed Challenge (45s per question)</option>
                <option value="relaxed" ${!timerOn ? 'selected' : ''}>Relaxed Practice (No countdown limit)</option>
              </select>
            </div>
          </div>

          <!-- Difficulty Level Selection -->
          <div class="form-group" style="margin-bottom:var(--space-5);">
            <span class="form-label">Select Difficulty Level</span>
            <div class="segmented-tabs" role="radiogroup" aria-label="Select difficulty level">
              ${[
                { id: 'easy', label: 'Easy' },
                { id: 'difficult', label: 'Difficult' },
                { id: 'hard', label: 'Hard' },
                { id: 'all', label: 'All Levels (Full Subject)' }
              ].map((d) => `
                <button type="button" class="segmented-tab ${d.id === chosenDifficulty ? 'is-active' : ''}" data-diff="${d.id}">
                  ${d.label}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Quiz Length Selection: 5, 6, 10, 15 Questions -->
          <div class="form-group" style="margin-bottom:var(--space-5);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="form-label" style="margin-bottom:0;">Select Number of Questions</span>
              <span class="pill-badge" id="inst-pool-badge">Available: --</span>
            </div>
            <div class="quiz-length-grid" role="radiogroup" aria-label="Select number of questions">
              ${ALLOWED_QUIZ_LENGTHS.map((len) => `
                <button type="button" class="quiz-len-pill ${len === chosenCount ? 'is-active' : ''}" data-qlen="${len}">
                  <strong>${len}</strong>
                  <small>Questions</small>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Friendly Availability / Scoring Briefing -->
          <div id="inst-availability-notice" style="margin-bottom:var(--space-4);"></div>

          <div class="glass-card" style="background:var(--surface-input); margin-bottom:var(--space-6);">
            <h2 style="font-family:var(--font-display); font-size:1.05rem; margin-bottom:10px;">Scoring & Personalized Certificate Rules</h2>
            <ul style="display:grid; gap:8px; font-size:0.86rem; color:var(--text-secondary);">
              <li>✦ <strong>Dynamic Scoring</strong> — Correct answer: <strong>+1 point</strong> | Incorrect or Skipped: <strong>0 points</strong>.</li>
              <li>✦ <strong>Strict Class & Subject Accuracy</strong> — Questions come exclusively from Class ${classNum} ${subject.name} without repeating.</li>
              <li>✦ <strong>Official Personalized Certificate</strong> — Completing and submitting the quiz automatically generates a downloadable cosmic PDF certificate in your name!</li>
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

    function refreshAvailabilityState() {
      headingEl.textContent = chapter.title;
      const available = Lumina.getAvailableQuestionCount({
        studentClass: classNum,
        subject: subject.name,
        chapter: chapter.chapterFilter,
        difficulty: chosenDifficulty
      });

      poolBadgeEl.textContent = `${available} Unique Questions Ready`;

      if (available < chosenCount) {
        startBtn.disabled = true;
        noticeEl.innerHTML = `
          <div class="glass-card" style="border-color: rgba(251, 191, 36, 0.6); background: rgba(251, 191, 36, 0.11); padding: var(--space-4);">
            <strong style="display:block; color: var(--color-yellow-bright); margin-bottom:4px;">
              ✦ More Questions Are Being Added for This Exact Filter
            </strong>
            <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:10px;">
              Class ${classNum} ${escapeHtml(subject.name)} (${escapeHtml(chapter.title)} • ${formatDiffLabel(chosenDifficulty)}) currently has <strong>${available}</strong> unique questions, and Qwise never mixes other classes or difficulty levels silently.
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${available >= 5 ? `<button type="button" class="btn-glass btn-sm" id="quick-fix-5q">Use 5 Questions</button>` : ''}
              <button type="button" class="btn-3d btn-sm" id="quick-fix-full-pool">Switch to Complete ${escapeHtml(subject.name)} Pool (All Levels)</button>
            </div>
          </div>
        `;
        noticeEl.querySelector('#quick-fix-5q')?.addEventListener('click', () => {
          chosenCount = 5;
          syncPills();
          refreshAvailabilityState();
        });
        noticeEl.querySelector('#quick-fix-full-pool')?.addEventListener('click', () => {
          chapter = chapters[0];
          container.querySelector('#inst-chapter-select').value = chapter.id;
          chosenDifficulty = 'all';
          syncPills();
          refreshAvailabilityState();
        });
      } else {
        startBtn.disabled = false;
        noticeEl.innerHTML = '';
      }
    }

    function syncPills() {
      container.querySelectorAll('[data-diff]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.diff === chosenDifficulty);
      });
      container.querySelectorAll('[data-qlen]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.qlen) === chosenCount);
      });
    }

    refreshAvailabilityState();

    container.querySelector('#btn-back-chapters')?.addEventListener('click', () => {
      ctx.navigate('chapters', { class: classNum, subject: subjectId });
    });

    container.querySelector('#inst-chapter-select')?.addEventListener('change', (e) => {
      chapter = Lumina.getChapterById(classNum, subjectId, e.target.value);
      refreshAvailabilityState();
    });

    container.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenDifficulty = btn.dataset.diff;
        syncPills();
        refreshAvailabilityState();
      });
    });

    container.querySelectorAll('[data-qlen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenCount = Number(btn.dataset.qlen);
        syncPills();
        refreshAvailabilityState();
      });
    });

    container.querySelector('#inst-timer-select')?.addEventListener('change', (e) => {
      timerOn = e.target.value === 'timed';
    });

    startBtn?.addEventListener('click', () => {
      ctx.navigate('quiz', {
        class: classNum,
        subject: subjectId,
        chapter: chapter.id,
        difficulty: chosenDifficulty,
        count: chosenCount,
        timed: timerOn ? '1' : '0'
      });
    });
  }

  /* ========================================================================
     Page 9: Live 3D Quiz Interface & Submission
     ======================================================================== */
  function renderQuizInterfaceView(container, ctx, params = {}) {
    cleanupActiveQuizSession();

    const studentId = ctx.currentAccount.studentId;
    const state = Lumina.getStudentState(studentId);
    const classNum = params.class ? Math.min(12, Math.max(2, Number(params.class))) : state.selectedClass;
    const classSubjects = Lumina.getSubjectsForClass(classNum);
    const requestedSubjId = Lumina.subjectNameToId(params.subject);
    const subjectId = classSubjects.some((s) => s.id === requestedSubjId) ? requestedSubjId : classSubjects[0].id;
    const subject = Lumina.getSubjectMeta(subjectId);
    const chapter = Lumina.getChapterById(classNum, subjectId, params.chapter);

    const rawDiff = String(params.difficulty || 'easy').toLowerCase();
    const difficulty = ['easy', 'difficult', 'hard', 'all'].includes(rawDiff) ? rawDiff : 'easy';
    const requestedCount = ALLOWED_QUIZ_LENGTHS.includes(Number(params.count))
      ? Number(params.count)
      : 5;
    const isTimed = params.timed !== '0';

    const selectionResult = Lumina.getQuizQuestions({
      studentClass: classNum,
      subject: subject.name,
      chapter: chapter.chapterFilter,
      difficulty,
      questionCount: requestedCount
    });

    if (!selectionResult.ok) {
      container.innerHTML = `
        <section class="stage-view stage-enter-3d">
          <div class="glass-card" style="max-width:680px; margin:2rem auto; text-align:center; padding:var(--space-8);">
            <span class="pill-badge pill-badge--streak" style="margin-bottom:12px;">More Questions Coming Soon</span>
            <h1 style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:10px;">Question Pool Notice</h1>
            <p style="color:var(--text-secondary); margin-bottom:var(--space-5);">${escapeHtml(selectionResult.message)}</p>
            <button type="button" class="btn-3d" id="btn-adjust-quiz-setup">← Adjust Quiz Setup</button>
          </div>
        </section>
      `;
      container.querySelector('#btn-adjust-quiz-setup')?.addEventListener('click', () => {
        ctx.navigate('instructions', { class: classNum, subject: subjectId, chapter: chapter.id });
      });
      return;
    }

    const questions = selectionResult.questions;
    const totalQuestions = questions.length;
    const answers = new Array(totalQuestions).fill(null);
    const markedForReview = new Array(totalQuestions).fill(false);

    let currentIndex = 0;
    let isTransitioning = false;
    let isSubmitted = false;
    const startedAtMs = Date.now();
    let remainingSeconds = totalQuestions * 45;

    container.innerHTML = `
      <section class="stage-view stage-enter-3d" id="quiz-live-root">
        <div class="quiz-hud-bar">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
              <span class="pill-badge pill-badge--glow">Class ${classNum}</span>
              <span class="pill-badge" style="border-color:${subject.color}; color:${subject.color};">${subject.name}</span>
              <span class="pill-badge">Difficulty: ${escapeHtml(formatDiffLabel(difficulty))}</span>
            </div>
            <h1 style="font-family:var(--font-display); font-size:clamp(1.15rem, 2.2vw, 1.45rem); font-weight:800;">
              ${escapeHtml(chapter.title)}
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
            <button type="button" class="btn-3d btn-3d--mint btn-sm" id="btn-q-submit">Submit Quiz ✓</button>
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

      const card = document.createElement('article');
      card.className = `quiz-question-card ${animClass}`.trim();
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="pill-badge">Question ${idx + 1} of ${totalQuestions} • ${formatDiffLabel(q.difficulty)}</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);">${escapeHtml(q.id)}</span>
            ${markedForReview[idx] ? '<span class="pill-badge pill-badge--streak">⚑ Marked for Review</span>' : ''}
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
          question: q.question,
          options: q.options,
          correctIndex: q.answer,
          selectedIndex,
          markedReview: markedForReview[idx],
          chapter: q.chapter,
          difficulty: q.difficulty
        };
      });

      const quizTitle = chapter.chapterFilter === 'all'
        ? `${subject.name} Challenge`
        : `${subject.name}: ${chapter.title}`;

      const savedAttempt = Lumina.saveQuizAttempt(studentId, {
        quizTitle,
        classNum,
        subjectId,
        subjectName: subject.name,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        difficulty: formatDiffLabel(difficulty),
        totalQuestions,
        correctCount,
        wrongCount,
        timeTakenSec: elapsedSec,
        items
      });

      // Automatically issue personalized certificate upon completed quiz submission
      Lumina.issueCertificateForAttempt(ctx.currentAccount, savedAttempt);

      const newlyUnlocked = Lumina.evaluateAchievements(studentId);
      ctx.setUnlockedAchievements?.(newlyUnlocked);
      ctx.playSound('celebrate');
      ctx.refreshTopbar();
      ctx.navigate('results', { attempt: savedAttempt.attemptId }, true);
    }

    viewport.appendChild(buildQuestionCardElement(0, 'anim-clap-in-next'));
    updateHudAndPalette();

    if (isTimed) {
      activeQuizTimerId = setInterval(() => {
        remainingSeconds--;
        if (remainingSeconds <= 20) {
          timerPill.classList.add('is-low');
        }
        if (remainingSeconds <= 0) {
          timerText.textContent = '00:00';
          ctx.toast('Time is up! Submitting your quiz answers.');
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
          title: 'Submit Quiz & Issue Certificate?',
          message: `You have ${unansweredCount} skipped/unanswered question(s) (0 points each). Submit now to view your results and receive your personalized certificate?`,
          confirmText: 'Submit My Quiz',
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
    cleanupActiveQuizSession,
    renderClassSelectionView,
    renderSubjectSelectionView,
    renderChapterSelectionView,
    renderQuizInstructionsView,
    renderQuizInterfaceView
  });
})((window.Lumina = window.Lumina || {}));
