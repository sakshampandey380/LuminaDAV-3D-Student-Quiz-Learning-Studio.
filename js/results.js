/**
 * Qwise Quiz Results (1-pt Dynamic Scoring + Personalized 3D Certificate Preview)
 * & Detailed Answer Review Views.
 */
(function (Lumina) {
  'use strict';

  function getMotivationalFeedback(pct) {
    if (pct === 100) {
      return {
        headline: 'Phenomenal Mastery! Perfect Score!',
        sub: 'Every single concept clicked into place — keep shining, scholar!',
        badge: '🌟 Flawless Star'
      };
    }
    if (pct >= 80) {
      return {
        headline: 'Excellent Work!',
        sub: 'You demonstrated strong conceptual clarity across this challenge.',
        badge: '🚀 High Achiever'
      };
    }
    if (pct >= 50) {
      return {
        headline: 'Great Effort!',
        sub: 'You are building solid momentum — reviewing your answers will take you even higher!',
        badge: '✨ Rising Builder'
      };
    }
    return {
      headline: 'You\'re Getting Stronger — Keep Practicing!',
      sub: 'Every great scholar learns step by step. Download your completion certificate below and keep exploring!',
      badge: '🌱 Curious Explorer'
    };
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function renderQuizResultsView(container, ctx, params = {}) {
    const studentId = ctx.currentAccount.studentId;
    const attempt = Lumina.getAttemptById(studentId, params.attempt);

    if (!attempt) {
      container.innerHTML = `
        <section class="stage-view stage-enter-3d">
          <div class="glass-card" style="text-align:center; padding:var(--space-8);">
            <h1 style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:12px;">No Recent Quiz Found</h1>
            <button type="button" class="btn-3d" data-nav="subjects">Choose a Subject Quiz</button>
          </div>
        </section>
      `;
      return;
    }

    // Ensure certificate exists for this completed attempt
    const cert =
      Lumina.getCertificateByAttemptId(studentId, attempt.attemptId) ||
      Lumina.issueCertificateForAttempt(ctx.currentAccount, attempt);

    const msg = getMotivationalFeedback(attempt.percentage);
    const unlockedNow = ctx.consumeUnlockedAchievements ? ctx.consumeUnlockedAchievements() : [];

    const chapters = Lumina.getChaptersForClassSubject(attempt.classNum, attempt.subjectId);
    const currIdx = chapters.findIndex((c) => c.id === attempt.chapterId);
    let nextRec = null;
    if (currIdx !== -1 && currIdx + 1 < chapters.length) {
      nextRec = { classNum: attempt.classNum, subjectId: attempt.subjectId, chapterId: chapters[currIdx + 1].id };
    } else {
      const subjects = Lumina.getSubjectsForClass(attempt.classNum);
      const nextSubj = subjects.find((s) => s.id !== attempt.subjectId) || subjects[0];
      const nextChaps = Lumina.getChaptersForClassSubject(attempt.classNum, nextSubj.id);
      nextRec = { classNum: attempt.classNum, subjectId: nextSubj.id, chapterId: nextChaps[0].id };
    }

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="glass-card" style="max-width:980px; margin:0 auto; padding:var(--space-6);">
          <div style="text-align:center; margin-bottom:var(--space-6);">
            <span class="pill-badge pill-badge--streak" style="margin-bottom:10px;">${msg.badge} • +${attempt.earnedXp} XP Earned</span>
            <h1 style="font-family:var(--font-display); font-size:clamp(1.8rem, 3.5vw, 2.55rem); font-weight:800; margin-bottom:6px;">
              ${msg.headline}
            </h1>
            <p style="color:var(--text-secondary); font-size:0.98rem; max-width:580px; margin:0 auto;">
              ${msg.sub}
            </p>
            <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:8px; margin-top:12px;">
              <span class="pill-badge pill-badge--glow">Class ${attempt.classNum}</span>
              <span class="pill-badge">${escapeHtml(attempt.subjectName)}</span>
              <span class="pill-badge">Difficulty: ${escapeHtml(attempt.difficulty)}</span>
              <span class="pill-badge">Total Questions: ${attempt.totalQuestions}</span>
            </div>
          </div>

          <div class="grid-2" style="align-items:center; margin-bottom:var(--space-6);">
            <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
              ${Lumina.buildSvgProgressRing(attempt.percentage, 186, 15, 'Percentage')}
              <strong style="font-family:var(--font-display); font-size:1.35rem;">
                Final Score: ${attempt.score} / ${attempt.totalQuestions}
              </strong>
              <small style="color:var(--text-muted); font-size:0.82rem;">Time Taken: ${formatDuration(attempt.timeTakenSec)}</small>
            </div>

            <div class="grid-2" style="gap:var(--space-3);">
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">TOTAL QUESTIONS</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-electric-blue-bright);">${attempt.totalQuestions}</strong>
                <small style="color:var(--text-muted);">Selected Length</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">CORRECT ANSWERS</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-mint);">${attempt.correctCount}</strong>
                <small style="color:var(--text-muted);">+${attempt.correctCount} Point(s)</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">INCORRECT ANSWERS</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-coral);">${attempt.wrongCount}</strong>
                <small style="color:var(--text-muted);">0 Points</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">SKIPPED QUESTIONS</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-yellow);">${attempt.skippedCount}</strong>
                <small style="color:var(--text-muted);">0 Points</small>
              </div>
            </div>
          </div>

          ${unlockedNow.length > 0 ? `
            <div class="glass-card" style="background: rgba(251, 191, 36, 0.12); border-color: rgba(251, 191, 36, 0.5); margin-bottom:var(--space-6);">
              <strong style="display:block; font-family:var(--font-display); font-size:1.05rem; color:var(--color-yellow-bright); margin-bottom:8px;">
                🎉 New 3D Achievement Unlocked!
              </strong>
              <div style="display:flex; flex-wrap:wrap; gap:12px;">
                ${unlockedNow.map((b) => `
                  <div class="pill-badge pill-badge--streak">🏆 ${escapeHtml(b.title)} (+${b.xpReward} XP)</div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div style="display:flex; flex-wrap:wrap; gap:var(--space-3); justify-content:center;">
            <button type="button" class="btn-3d" id="res-review-btn">Review Answers</button>
            <button type="button" class="btn-3d btn-3d--violet" id="res-retry-btn">Try Again</button>
            <button type="button" class="btn-3d btn-3d--mint" id="res-next-btn">Next Recommended Quiz →</button>
            <button type="button" class="btn-glass" data-nav="dashboard">Return to Dashboard</button>
          </div>
        </div>

        <!-- Personalized 3D Certificate Preview & Download/Share Section -->
        <div style="max-width:980px; margin:0 auto;">
          ${Lumina.buildCertificatePreviewSection(cert)}
        </div>
      </section>
    `;

    Lumina.attachCertificateActionHandlers(container, ctx);

    container.querySelector('#res-review-btn')?.addEventListener('click', () => {
      ctx.navigate('review', { attempt: attempt.attemptId });
    });

    container.querySelector('#res-retry-btn')?.addEventListener('click', () => {
      ctx.navigate('instructions', {
        class: attempt.classNum,
        subject: attempt.subjectId,
        chapter: attempt.chapterId,
        difficulty: String(attempt.difficulty || 'easy').toLowerCase(),
        count: attempt.totalQuestions
      });
    });

    container.querySelector('#res-next-btn')?.addEventListener('click', () => {
      ctx.navigate('instructions', {
        class: nextRec.classNum,
        subject: nextRec.subjectId,
        chapter: nextRec.chapterId
      });
    });
  }

  function renderAnswerReviewView(container, ctx, params = {}) {
    const attempt = Lumina.getAttemptById(ctx.currentAccount.studentId, params.attempt);
    if (!attempt) {
      ctx.navigate('history');
      return;
    }

    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <span class="pill-badge pill-badge--glow" style="margin-bottom:6px;">Class ${attempt.classNum} • ${escapeHtml(attempt.subjectName)} • ${escapeHtml(attempt.difficulty)}</span>
            <h1 class="section-title">Answer Review: ${escapeHtml(attempt.chapterTitle)}</h1>
            <p class="section-subtitle">Final Score: ${attempt.score}/${attempt.totalQuestions} (${attempt.percentage}%) • Time: ${formatDuration(attempt.timeTakenSec)}</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-glass btn-sm" id="rev-back-results">← Results & Certificate</button>
            <button type="button" class="btn-3d btn-sm" id="rev-retry-quiz">Practice Again</button>
          </div>
        </div>

        <div style="display:grid; gap:var(--space-4);">
          ${attempt.items.map((item, idx) => {
            const isSkipped = item.selectedIndex === null || item.selectedIndex === undefined;
            const isRight = item.selectedIndex === item.correctIndex;
            const badgeLabel = isSkipped ? 'Skipped (0 pt)' : isRight ? '✓ Correct (+1 pt)' : 'Incorrect (0 pt)';
            const borderCol = isSkipped ? 'var(--color-yellow)' : isRight ? 'var(--status-correct)' : 'var(--status-wrong)';

            return `
              <article class="glass-card" style="border-left:4px solid ${borderCol};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
                  <span class="pill-badge">Question ${idx + 1} of ${attempt.totalQuestions} ${item.id ? `• ${escapeHtml(item.id)}` : ''}</span>
                  <span class="pill-badge" style="border-color:${borderCol};">${badgeLabel}</span>
                </div>
                <h2 style="font-family:var(--font-display); font-size:1.12rem; font-weight:700; margin-bottom:var(--space-3);">
                  ${escapeHtml(item.question)}
                </h2>

                <div class="grid-2" style="gap:10px;">
                  ${item.options.map((opt, oIdx) => {
                    const isCorrectOpt = oIdx === item.correctIndex;
                    const isChosenWrong = oIdx === item.selectedIndex && !isCorrectOpt;
                    const bg = isCorrectOpt
                      ? 'var(--status-correct-bg)'
                      : isChosenWrong
                      ? 'var(--status-wrong-bg)'
                      : 'var(--surface-input)';
                    const bd = isCorrectOpt
                      ? 'var(--status-correct-border)'
                      : isChosenWrong
                      ? 'var(--status-wrong-border)'
                      : 'var(--border-glass)';

                    return `
                      <div style="padding:10px 14px; border-radius:12px; background:${bg}; border:1.5px solid ${bd}; font-size:0.9rem; display:flex; align-items:center; gap:10px;">
                        <strong>${letters[oIdx]}.</strong>
                        <span>${escapeHtml(opt)}</span>
                        ${isCorrectOpt ? '<span style="margin-left:auto; font-weight:800; color:var(--color-mint);">✓ Correct</span>' : ''}
                        ${isChosenWrong ? '<span style="margin-left:auto; font-weight:700; color:var(--color-coral);">Your Choice</span>' : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

    container.querySelector('#rev-back-results')?.addEventListener('click', () => {
      ctx.navigate('results', { attempt: attempt.attemptId });
    });

    container.querySelector('#rev-retry-quiz')?.addEventListener('click', () => {
      ctx.navigate('instructions', {
        class: attempt.classNum,
        subject: attempt.subjectId,
        chapter: attempt.chapterId,
        count: attempt.totalQuestions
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
    renderQuizResultsView,
    renderAnswerReviewView
  });
})((window.Lumina = window.Lumina || {}));
