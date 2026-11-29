/**
 * Quiz History & Pure SVG / CSS Academic Progress Analytics
 * Works on direct local file:// opening AND Vercel https:// hosting.
 */
(function (Lumina) {
  'use strict';

  function buildScoreTrajectorySvg(attempts) {
    const chronological = [...attempts].slice(0, 12).reverse();
    if (chronological.length === 0) {
      return `
        <div style="height:190px; display:flex; align-items:center; justify-content:center; color:var(--text-muted); font-size:0.9rem;">
          Complete your first quiz to illuminate your live SVG score trajectory!
        </div>
      `;
    }

    const w = 540;
    const h = 190;
    const padX = 36;
    const padY = 24;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    const points = chronological.map((att, i) => {
      const x = chronological.length === 1
        ? padX + plotW / 2
        : padX + (i / (chronological.length - 1)) * plotW;
      const y = padY + plotH - (att.percentage / 100) * plotH;
      return { x, y, pct: att.percentage, label: att.subjectName };
    });

    const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = points.length > 1
      ? `M ${points[0].x.toFixed(1)} ${padY + plotH} L ${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} L ${points[points.length - 1].x.toFixed(1)} ${padY + plotH} Z`
      : '';

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:195px; overflow:visible;" role="img" aria-label="Quiz score progress line chart">
        <defs>
          <linearGradient id="hudLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#22d3ee" />
            <stop offset="50%" stop-color="#3b82f6" />
            <stop offset="100%" stop-color="#a855f7" />
          </linearGradient>
          <linearGradient id="hudAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        ${[0, 25, 50, 75, 100].map((val) => {
          const y = (padY + plotH - (val / 100) * plotH).toFixed(1);
          return `
            <line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="rgba(148,163,184,0.16)" stroke-dasharray="4 4" />
            <text x="4" y="${Number(y) + 4}" fill="currentColor" opacity="0.55" font-size="10">${val}%</text>
          `;
        }).join('')}

        ${areaPath ? `<path d="${areaPath}" fill="url(#hudAreaGrad)" />` : ''}
        ${points.length > 1 ? `<polyline fill="none" stroke="url(#hudLineGrad)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="${polyline}" />` : ''}

        ${points.map((p, idx) => `
          <g>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#22d3ee" stroke="#0f172a" stroke-width="2">
              <title>Quiz #${idx + 1} (${p.label}): ${p.pct}%</title>
            </circle>
            <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">${p.pct}%</text>
          </g>
        `).join('')}
      </svg>
    `;
  }

  function renderHistoryView(container, ctx) {
    const studentId = ctx.currentAccount.studentId;
    const progress = Lumina.calculateStudentProgress(studentId);
    const allAttempts = Lumina.getQuizHistory(studentId);

    const filters = {
      subject: 'all',
      classNum: 'all',
      dateRange: 'all',
      performance: 'all'
    };

    const subjectAccuracyRows = Object.values(Lumina.SUBJECT_CATALOG).map((subj) => {
      const list = allAttempts.filter((a) => a.subjectId === subj.id);
      const avg = list.length > 0
        ? Math.round(list.reduce((s, a) => s + a.percentage, 0) / list.length)
        : 0;
      return { ...subj, count: list.length, avg };
    });

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <span class="pill-badge pill-badge--glow" style="margin-bottom:6px;">Academic Telemetry & Analytics</span>
            <h1 class="section-title">Quiz History & Progress Charts</h1>
            <p class="section-subtitle">Track score trajectory, subject-wise accuracy, and completed quiz logs</p>
          </div>
          <img src="./assets/images/cyber-hud-analytics.jpg" alt="HUD Analytics Preview" style="width:146px; height:76px; object-fit:cover; border-radius:14px; border:1px solid var(--border-glass-bright);" />
        </div>

        <div class="grid-2 section-block">
          <div class="glass-card tilt-3d">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <h2 style="font-family:var(--font-display); font-size:1.15rem; font-weight:800;">Score Progress Over Time</h2>
              <span class="pill-badge">Last ${Math.min(12, allAttempts.length)} Quizzes</span>
            </div>
            ${buildScoreTrajectorySvg(allAttempts)}
          </div>

          <div class="glass-card tilt-3d">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <h2 style="font-family:var(--font-display); font-size:1.15rem; font-weight:800;">Subject-Wise Accuracy</h2>
              <span class="pill-badge pill-badge--streak">🔥 ${progress.streak.current}d Streak</span>
            </div>
            <div style="display:grid; gap:10px;">
              ${subjectAccuracyRows.map((row) => `
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; margin-bottom:4px;">
                    <span>${row.name} <small style="color:var(--text-muted);">(${row.count} quiz${row.count === 1 ? '' : 'zes'})</small></span>
                    <span style="color:${row.color};">${row.avg}%</span>
                  </div>
                  <div class="progress-track" style="height:8px;">
                    <div class="progress-fill" style="width:${row.avg}%; --bar-color:${row.gradient}; --bar-glow:${row.glow};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="glass-card section-block">
          <div class="grid-4">
            <div>
              <label class="form-label" for="hist-subj">Subject</label>
              <select class="select-3d" id="hist-subj">
                <option value="all">All Subjects</option>
                ${Object.values(Lumina.SUBJECT_CATALOG).map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" for="hist-class">Class</label>
              <select class="select-3d" id="hist-class">
                <option value="all">All Classes (2–12)</option>
                ${Lumina.CLASS_LIST.map((c) => `<option value="${c}">Class ${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" for="hist-date">Date Range</label>
              <select class="select-3d" id="hist-date">
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="hist-perf">Performance</label>
              <select class="select-3d" id="hist-perf">
                <option value="all">All Scores</option>
                <option value="excellent">Excellent (80%–100%)</option>
                <option value="good">Good (50%–79%)</option>
                <option value="practice">Needs Practice (&lt;50%)</option>
              </select>
            </div>
          </div>
        </div>

        <div id="history-results-list" style="display:grid; gap:var(--space-3);"></div>
      </section>
    `;

    const listEl = container.querySelector('#history-results-list');

    function renderFilteredList() {
      const rows = Lumina.getQuizHistory(studentId, filters);
      if (rows.length === 0) {
        listEl.innerHTML = `
          <div class="glass-card" style="text-align:center; padding:var(--space-8);">
            <p style="color:var(--text-muted); margin-bottom:var(--space-4);">No quiz attempts match the selected filters yet.</p>
            <button type="button" class="btn-3d btn-sm" data-nav="subjects">Start a Subject Quiz</button>
          </div>
        `;
        return;
      }

      listEl.innerHTML = rows.map((att) => {
        const dt = new Date(att.completedAt).toLocaleString([], {
          dateStyle: 'medium',
          timeStyle: 'short'
        });
        const mins = Math.floor(att.timeTakenSec / 60);
        const secs = att.timeTakenSec % 60;
        const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
        const statusCol = att.percentage >= 80 ? 'var(--color-mint)' : att.percentage >= 50 ? 'var(--color-cyan)' : 'var(--color-yellow)';

        return `
          <article class="glass-card tilt-3d" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4); padding:var(--space-4) var(--space-5);">
            <div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
                <span class="pill-badge">Class ${att.classNum}</span>
                <span class="pill-badge">${escapeHtml(att.subjectName)}</span>
                <span class="pill-badge" style="color:${statusCol};">${att.status}</span>
              </div>
              <h3 style="font-family:var(--font-display); font-size:1.1rem; font-weight:800;">${escapeHtml(att.chapterTitle)}</h3>
              <small style="color:var(--text-muted); font-size:0.78rem;">${dt} • Time: ${timeStr} • Difficulty: ${escapeHtml(att.difficulty)}</small>
            </div>

            <div style="display:flex; align-items:center; gap:var(--space-4); flex-wrap:wrap;">
              <div style="text-align:right;">
                <strong style="display:block; font-family:var(--font-display); font-size:1.35rem; color:${statusCol};">${att.percentage}%</strong>
                <small style="color:var(--text-muted); font-size:0.76rem;">${att.score}/${att.maxScore} pts • ${att.accuracy}% acc</small>
              </div>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn-glass btn-sm hist-review-btn" data-attempt="${att.attemptId}">Review</button>
                <button type="button" class="btn-3d btn-sm hist-retry-btn" data-mode="${att.mode || 'standard'}" data-class="${att.classNum}" data-subject="${att.subjectId}" data-chapter="${att.chapterId}">Retry</button>
              </div>
            </div>
          </article>
        `;
      }).join('');

      listEl.querySelectorAll('.hist-review-btn').forEach((btn) => {
        btn.addEventListener('click', () => ctx.navigate('review', { attempt: btn.dataset.attempt }));
      });
      listEl.querySelectorAll('.hist-retry-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.mode === 'mixed-challenge') {
            ctx.navigate('challenge', { class: btn.dataset.class });
          } else {
            ctx.navigate('instructions', {
              class: btn.dataset.class,
              subject: btn.dataset.subject,
              chapter: btn.dataset.chapter
            });
          }
        });
      });
    }

    renderFilteredList();

    ['subj', 'class', 'date', 'perf'].forEach((key) => {
      container.querySelector(`#hist-${key}`)?.addEventListener('change', (e) => {
        if (key === 'subj') filters.subject = e.target.value;
        if (key === 'class') filters.classNum = e.target.value;
        if (key === 'date') filters.dateRange = e.target.value;
        if (key === 'perf') filters.performance = e.target.value;
        renderFilteredList();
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

  Object.assign(Lumina, {
    renderHistoryView
  });
})((window.Lumina = window.Lumina || {}));
