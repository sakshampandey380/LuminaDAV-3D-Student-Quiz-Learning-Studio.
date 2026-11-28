/**
 * Quiz Results & Detailed Answer Review Views
 * Works on direct local file:// opening AND Vercel https:// hosting.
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
        sub: 'You demonstrated strong conceptual clarity across this chapter.',
        badge: '🚀 High Achiever'
      };
    }
    if (pct >= 50) {
      return {
        headline: 'Great Effort!',
        sub: 'You are building solid momentum — reviewing the explanations will boost you to the top!',
        badge: '✨ Rising Builder'
      };
    }
    return {
      headline: 'You\'re Getting Stronger — Keep Practicing!',
      sub: 'Every great scholar learns step by step. Explore the friendly explanations below and try again anytime!',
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
        <div class="glass-card" style="max-width:940px; margin:0 auto; padding:var(--space-6);">
          <div style="text-align:center; margin-bottom:var(--space-6);">
            <span class="pill-badge pill-badge--streak" style="margin-bottom:10px;">${msg.badge} • +${attempt.earnedXp} XP Earned</span>
            <h1 style="font-family:var(--font-display); font-size:clamp(1.8rem, 3.5vw, 2.55rem); font-weight:800; margin-bottom:6px;">
              ${msg.headline}
            </h1>
            <p style="color:var(--text-secondary); font-size:0.98rem; max-width:560px; margin:0 auto;">
              ${msg.sub}
            </p>
            <p style="font-size:0.82rem; color:var(--text-muted); margin-top:6px;">
              Class ${attempt.classNum} • ${escapeHtml(attempt.subjectName)} • ${escapeHtml(attempt.chapterTitle)}
            </p>
          </div>

          <div class="grid-2" style="align-items:center; margin-bottom:var(--space-6);">
            <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
              ${Lumina.buildSvgProgressRing(attempt.percentage, 186, 15, 'Final Score')}
              <strong style="font-family:var(--font-display); font-size:1.25rem;">
                ${attempt.score} / ${attempt.maxScore} Points
              </strong>
            </div>

            <div class="grid-2" style="gap:var(--space-3);">
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">CORRECT</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-mint);">${attempt.correctCount}</strong>
                <small style="color:var(--text-muted);">Questions</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">INCORRECT</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-coral);">${attempt.wrongCount}</strong>
                <small style="color:var(--text-muted);">Questions</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">SKIPPED</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-yellow);">${attempt.skippedCount}</strong>
                <small style="color:var(--text-muted);">Unanswered</small>
              </div>
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">TIME & ACCURACY</span>
                <strong style="display:block; font-size:1.35rem; font-family:var(--font-display); color:var(--color-cyan);">${formatDuration(attempt.timeTakenSec)}</strong>
                <small style="color:var(--text-muted);">${attempt.accuracy}% Answered Accuracy</small>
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
      </section>
    `;

    container.querySelector('#res-review-btn')?.addEventListener('click', () => {
      ctx.navigate('review', { attempt: attempt.attemptId });
    });

    container.querySelector('#res-retry-btn')?.addEventListener('click', () => {
      ctx.navigate('instructions', {
        class: attempt.classNum,
        subject: attempt.subjectId,
        chapter: attempt.chapterId,
        difficulty: attempt.difficulty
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
            <span class="pill-badge pill-badge--glow" style="margin-bottom:6px;">Class ${attempt.classNum} • ${escapeHtml(attempt.subjectName)}</span>
            <h1 class="section-title">Answer Review: ${escapeHtml(attempt.chapterTitle)}</h1>
            <p class="section-subtitle">Score: ${attempt.percentage}% (${attempt.correctCount}/${attempt.totalQuestions} Correct) • Time: ${formatDuration(attempt.timeTakenSec)}</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-glass btn-sm" id="rev-back-results">← Summary</button>
            <button type="button" class="btn-3d btn-sm" id="rev-retry-quiz">Practice Again</button>
          </div>
        </div>

        <div style="display:grid; gap:var(--space-4);">
          ${attempt.items.map((item, idx) => {
            const isSkipped = item.selectedIndex === null || item.selectedIndex === undefined;
            const isRight = item.selectedIndex === item.correctIndex;
            const badgeLabel = isSkipped ? 'Skipped' : isRight ? '✓ Correct' : 'Needs Review';
            const borderCol = isSkipped ? 'var(--color-yellow)' : isRight ? 'var(--status-correct)' : 'var(--status-wrong)';

            return `
              <article class="glass-card" style="border-left:4px solid ${borderCol};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                  <span class="pill-badge">Question ${idx + 1}</span>
                  <span class="pill-badge" style="border-color:${borderCol};">${badgeLabel}</span>
                </div>
                <h2 style="font-family:var(--font-display); font-size:1.12rem; font-weight:700; margin-bottom:var(--space-3);">
                  ${escapeHtml(item.question)}
                </h2>

                <div class="grid-2" style="gap:10px; margin-bottom:var(--space-3);">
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

                <div class="quiz-explanation-box" style="margin-top:0;">
                  <strong>Explanation:</strong> ${escapeHtml(item.explanation)}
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
        chapter: attempt.chapterId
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
