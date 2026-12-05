/**
 * Qwise Quiz Results (100% All-Correct Rule + Warning Notice + 15-Q Challenge Progress & Thinking Telemetry)
 * & Detailed Answer Review Views.
 */
(function (Lumina) {
  'use strict';

  function getMotivationalFeedback(pct, isMixedChallenge) {
    if (pct === 100) {
      return {
        headline: 'Phenomenal Mastery! All Questions Correct!',
        sub: 'Every single answer was spot-on — your official Qwise Certificate is unlocked below!',
        badge: '🌟 100% Perfect Laureate'
      };
    }
    if (isMixedChallenge) {
      if (pct >= 80) {
        return {
          headline: 'Outstanding Multi-Subject Challenge!',
          sub: 'Your Progress Marks, Progress Rate, and Thinking Ability Certificate are ready below!',
          badge: '⚡ Challenge Distinction'
        };
      }
      return {
        headline: '15-Question Mixed Challenge Completed!',
        sub: 'Review your multi-subject Progress Rate, Thinking Ability analysis, and personalized certificate below!',
        badge: '🏅 Challenge Completed'
      };
    }
    if (pct >= 80) {
      return {
        headline: 'So Close to Perfection!',
        sub: 'Try to complete all correct to get certificate — retry and hit 100% to unlock your official award!',
        badge: '🚀 High Achiever'
      };
    }
    if (pct >= 50) {
      return {
        headline: 'Good Effort — Aim for 100%!',
        sub: 'Try to complete all correct to get certificate! Review missed answers and try again.',
        badge: '✨ Rising Builder'
      };
    }
    return {
      headline: 'Keep Practicing for 100% Mastery!',
      sub: 'Try to complete all correct to get certificate! Review the explanations and give it another shot.',
      badge: '🌱 Curious Explorer'
    };
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function buildThinkingAndProgressPanel(attempt) {
    const rawTiers = attempt.thinkingTiers || {};
    const tiers = {
      easy: rawTiers.easy || { correct: 0, total: 0, pct: 0 },
      medium: rawTiers.medium || rawTiers.difficult || { correct: 0, total: 0, pct: 0 },
      hard: rawTiers.hard || { correct: 0, total: 0, pct: 0 }
    };
    const breakdown = Array.isArray(attempt.subjectBreakdown) ? attempt.subjectBreakdown : [];
    const thinkingScore = attempt.thinkingScorePct ?? attempt.percentage;

    return `
      <div class="glass-card thinking-telemetry-panel" style="max-width:980px; margin:var(--space-6) auto 0;">
        <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:var(--space-5);">
          <div>
            <span class="pill-badge pill-badge--glow" style="margin-bottom:8px;">🧠 Cognitive &amp; Academic Progress Report</span>
            <h2 style="font-family:var(--font-display); font-size:clamp(1.3rem, 2.4vw, 1.65rem); font-weight:800; margin-bottom:4px;">
              ${escapeHtml(attempt.thinkingLevel || 'Analytical & Conceptual Thinker')}
            </h2>
            <p style="font-size:0.9rem; color:var(--text-secondary); max-width:660px;">
              ${escapeHtml(attempt.thinkingSummary || 'Evaluated across Foundational, Analytical, and Critical thinking dimensions.')}
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <span class="pill-badge pill-badge--streak">Thinking Score: ${thinkingScore}%</span>
            <span class="pill-badge" style="border-color:rgba(52,211,153,0.55); color:var(--color-mint);">
              ${escapeHtml(attempt.progressGrowthLabel || `Progress Rate: ${attempt.percentage}%`)}
            </span>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:${breakdown.length > 0 ? 'var(--space-5)' : '0'};">
          <div class="glass-card" style="padding:var(--space-4); background:var(--surface-input);">
            <span style="font-size:0.73rem; font-weight:700; color:var(--text-muted);">PROGRESS MARKS &amp; RATE</span>
            <strong style="display:block; font-family:var(--font-display); font-size:1.45rem; color:var(--color-mint); margin:4px 0;">
              ${attempt.score} / ${attempt.totalQuestions} (${attempt.percentage}%)
            </strong>
            <small style="color:var(--text-secondary); font-size:0.78rem;">
              ${escapeHtml(attempt.progressSummary || `Achieved ${attempt.percentage}% progress rate`)}
            </small>
          </div>

          <div class="glass-card" style="padding:var(--space-4); background:var(--surface-input);">
            <span style="font-size:0.73rem; font-weight:700; color:var(--text-muted);">THINKING ABILITY INDEX</span>
            <strong style="display:block; font-family:var(--font-display); font-size:1.45rem; color:#c084fc; margin:4px 0;">
              ${thinkingScore}% • ${escapeHtml(attempt.thinkingShortLabel || 'Logical Thinker')}
            </strong>
            <small style="color:var(--text-secondary); font-size:0.78rem;">
              Easy ${tiers.easy.correct}/${tiers.easy.total} • Medium ${tiers.medium.correct}/${tiers.medium.total} • Hard ${tiers.hard.correct}/${tiers.hard.total}
            </small>
          </div>

          <div class="glass-card" style="padding:var(--space-4); background:var(--surface-input);">
            <span style="font-size:0.73rem; font-weight:700; color:var(--text-muted);">RESPONSE CONSISTENCY</span>
            <strong style="display:block; font-family:var(--font-display); font-size:1.45rem; color:var(--color-cyan); margin:4px 0;">
              ${attempt.accuracy}% Answered Acc.
            </strong>
            <small style="color:var(--text-secondary); font-size:0.78rem;">
              Total Time: ${formatDuration(attempt.timeTakenSec)} (Class ${attempt.classNum} Mixed)
            </small>
          </div>
        </div>

        ${breakdown.length > 0 ? `
          <div>
            <strong style="display:block; font-family:var(--font-display); font-size:0.98rem; margin-bottom:10px;">
              Class ${attempt.classNum} Selected Subjects Progress Breakdown
            </strong>
            <div class="grid-2" style="gap:12px;">
              ${breakdown.map((b) => {
                const sMeta = Lumina.getSubjectMeta(Lumina.subjectNameToId(b.subject));
                return `
                  <div style="padding:10px 14px; border-radius:14px; background:var(--surface-input); border:1px solid var(--border-glass);">
                    <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; margin-bottom:6px;">
                      <span>${escapeHtml(b.subject)}</span>
                      <span style="color:${sMeta.color};">${b.correct} / ${b.total} (${b.percentage}%)</span>
                    </div>
                    <div class="progress-track" style="height:8px;">
                      <div class="progress-fill" style="width:${b.percentage}%; --bar-color:${sMeta.gradient}; --bar-glow:${sMeta.glow};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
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

    const isMixedChallenge = attempt.mode === 'mixed-challenge';

    // Issue/fetch certificate ONLY when eligible (100% all-correct for standard quiz, or completed 15-Q mixed-challenge)
    const cert = Lumina.isAttemptEligibleForCertificate(attempt)
      ? (Lumina.getCertificateByAttemptId(studentId, attempt.attemptId) ||
         Lumina.issueCertificateForAttempt(ctx.currentAccount, attempt))
      : null;

    const msg = getMotivationalFeedback(attempt.percentage, isMixedChallenge);
    const unlockedNow = ctx.consumeUnlockedAchievements ? ctx.consumeUnlockedAchievements() : [];

    let nextRec = null;
    if (!isMixedChallenge) {
      const chapters = Lumina.getChaptersForClassSubject(attempt.classNum, attempt.subjectId);
      const currIdx = chapters.findIndex((c) => c.id === attempt.chapterId);
      if (currIdx !== -1 && currIdx + 1 < chapters.length) {
        nextRec = { classNum: attempt.classNum, subjectId: attempt.subjectId, chapterId: chapters[currIdx + 1].id };
      } else {
        const subjects = Lumina.getSubjectsForClass(attempt.classNum);
        const nextSubj = subjects.find((s) => s.id !== attempt.subjectId) || subjects[0];
        const nextChaps = Lumina.getChaptersForClassSubject(attempt.classNum, nextSubj.id);
        nextRec = { classNum: attempt.classNum, subjectId: nextSubj.id, chapterId: nextChaps[0].id };
      }
    }

    const navigateRetry = () => {
      if (isMixedChallenge) {
        const subjIds = (attempt.selectedSubjects || []).map((n) => Lumina.subjectNameToId(n)).join(',');
        ctx.navigate('challenge', {
          class: attempt.classNum,
          subjects: subjIds
        });
      } else {
        ctx.navigate('instructions', {
          class: attempt.classNum,
          subject: attempt.subjectId,
          chapter: attempt.chapterId,
          difficulty: String(attempt.difficulty || 'easy').toLowerCase(),
          count: attempt.totalQuestions
        });
      }
    };

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="glass-card" style="max-width:980px; margin:0 auto; padding:var(--space-6);">
          <div style="text-align:center; margin-bottom:var(--space-6);">
            <span class="pill-badge pill-badge--streak" style="margin-bottom:10px;">${msg.badge} • +${attempt.earnedXp} XP Earned</span>
            <h1 style="font-family:var(--font-display); font-size:clamp(1.8rem, 3.5vw, 2.55rem); font-weight:800; margin-bottom:6px;">
              ${msg.headline}
            </h1>
            <p style="color:var(--text-secondary); font-size:0.98rem; max-width:620px; margin:0 auto;">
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
              ${Lumina.buildSvgProgressRing(attempt.percentage, 186, 15, isMixedChallenge ? 'Progress Rate' : 'Percentage')}
              <strong style="font-family:var(--font-display); font-size:1.35rem;">
                Final Score: ${attempt.score} / ${attempt.totalQuestions}
              </strong>
              <small style="color:var(--text-muted); font-size:0.82rem;">Time Taken: ${formatDuration(attempt.timeTakenSec)}</small>
            </div>

            <div class="grid-2" style="gap:var(--space-3);">
              <div class="glass-card tilt-3d" style="padding:var(--space-4);">
                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">TOTAL QUESTIONS</span>
                <strong style="display:block; font-size:1.6rem; font-family:var(--font-display); color:var(--color-electric-blue-bright);">${attempt.totalQuestions}</strong>
                <small style="color:var(--text-muted);">${isMixedChallenge ? 'Mixed Class Pool' : 'Selected Length'}</small>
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
            <button type="button" class="btn-3d btn-3d--violet" id="res-retry-btn">${isMixedChallenge ? 'New 15-Q Challenge' : 'Try Again'}</button>
            ${!isMixedChallenge && nextRec ? `<button type="button" class="btn-3d btn-3d--mint" id="res-next-btn">Next Recommended Quiz →</button>` : ''}
            <button type="button" class="btn-glass" data-nav="dashboard">Return to Dashboard</button>
          </div>
        </div>

        ${isMixedChallenge ? buildThinkingAndProgressPanel(attempt) : ''}

        <!-- Certificate Preview (100% Standard OR Completed 15-Q Mixed Challenge) OR Warning Notice -->
        <div style="max-width:980px; margin:0 auto;">
          ${cert ? Lumina.buildCertificatePreviewSection(cert) : Lumina.buildCertificateWarningSection(attempt)}
        </div>
      </section>
    `;

    if (cert) {
      Lumina.attachCertificateActionHandlers(container, ctx);
    } else {
      container.querySelector('#warn-retry-quiz-btn')?.addEventListener('click', navigateRetry);
      container.querySelector('#warn-review-answers-btn')?.addEventListener('click', () => {
        ctx.navigate('review', { attempt: attempt.attemptId });
      });
    }

    container.querySelector('#res-review-btn')?.addEventListener('click', () => {
      ctx.navigate('review', { attempt: attempt.attemptId });
    });

    container.querySelector('#res-retry-btn')?.addEventListener('click', navigateRetry);

    container.querySelector('#res-next-btn')?.addEventListener('click', () => {
      if (nextRec) {
        ctx.navigate('instructions', {
          class: nextRec.classNum,
          subject: nextRec.subjectId,
          chapter: nextRec.chapterId
        });
      }
    });
  }

  async function renderAnswerReviewView(container, ctx, params = {}) {
    const attempt = Lumina.getAttemptById(ctx.currentAccount.studentId, params.attempt);
    if (!attempt) {
      ctx.navigate('history');
      return;
    }

    let displayItems = attempt.items;
    const activeLang = Lumina.getActiveLanguageCode ? Lumina.getActiveLanguageCode() : 'en';
    if (activeLang !== 'en' && Lumina.translateQuizQuestionsBatch) {
      const normalizedForTrans = attempt.items.map((it, i) => ({
        id: it.id || `${attempt.attemptId}_${i}`,
        question: it.originalQuestion || it.question,
        options: it.originalOptions || it.options,
        chapter: it.originalChapter || it.chapter || ''
      }));
      const trRes = await Lumina.translateQuizQuestionsBatch(normalizedForTrans, activeLang, true);
      if (trRes.ok) {
        displayItems = attempt.items.map((it, i) => ({
          ...it,
          question: trRes.questions[i]?.question || it.question,
          options: trRes.questions[i]?.options || it.options
        }));
      }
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
            <button type="button" class="btn-glass btn-sm" id="rev-back-results">← Results &amp; Certificate</button>
            <button type="button" class="btn-3d btn-sm" id="rev-retry-quiz">Practice Again</button>
          </div>
        </div>

        <div style="display:grid; gap:var(--space-4);">
          ${displayItems.map((item, idx) => {
            const isSkipped = item.selectedIndex === null || item.selectedIndex === undefined;
            const isRight = item.selectedIndex === item.correctIndex;
            const badgeLabel = isSkipped ? 'Skipped (0 pt)' : isRight ? '✓ Correct (+1 pt)' : 'Incorrect (0 pt)';
            const borderCol = isSkipped ? 'var(--color-yellow)' : isRight ? 'var(--status-correct)' : 'var(--status-wrong)';

            return `
              <article class="glass-card" style="border-left:4px solid ${borderCol};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <span class="pill-badge">Question ${idx + 1} of ${attempt.totalQuestions} ${item.id ? `• ${escapeHtml(item.id)}` : ''}</span>
                    ${item.subject ? `<span class="pill-badge pill-badge--glow">${escapeHtml(item.subject)}</span>` : ''}
                  </div>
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
      if (attempt.mode === 'mixed-challenge') {
        const subjIds = (attempt.selectedSubjects || []).map((n) => Lumina.subjectNameToId(n)).join(',');
        ctx.navigate('challenge', { class: attempt.classNum, subjects: subjIds });
      } else {
        ctx.navigate('instructions', {
          class: attempt.classNum,
          subject: attempt.subjectId,
          chapter: attempt.chapterId,
          count: attempt.totalQuestions
        });
      }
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
