/**
 * Qwise Certificate Core Model, Eligibility Rules, Warning Banner & Modal Viewer (js/certificate.js)
 *
 * Rules:
 * 1. Standard Subject/Chapter Quizzes: Certificate is awarded ONLY when ALL questions are answered correctly (100%).
 *    Otherwise, displays a clear warning: "Try to complete all correct to get certificate".
 * 2. 15-Question Mixed Subject Challenge ("Question Challenge"): Completing the whole 15-question challenge
 *    awards a Progress & Thinking Ability Certificate featuring Progress Marks, Progress Rate, Subject Breakdown,
 *    and Thinking Ability evaluation.
 */
(function (Lumina) {
  'use strict';

  function getAchievementTitleForPercentage(pct, subject, mode = 'standard') {
    const p = Number(pct) || 0;
    if (mode === 'mixed-challenge') {
      if (p === 100) return 'Grand Multi-Subject Laureate';
      if (p >= 80) return 'Distinction Progress & Thinking Scholar';
      if (p >= 60) return 'Merit Multi-Subject Challenger';
      return 'Rising Multi-Subject Explorer';
    }
    return `100% All-Correct Mastery in ${subject}`;
  }

  function isAttemptEligibleForCertificate(attemptRecord) {
    if (!attemptRecord) return false;
    const total = Number(attemptRecord.totalQuestions) || 0;
    const correct = Number(attemptRecord.correctCount) || 0;
    if (total <= 0) return false;

    // 15-Question Mixed Subject Challenge: awards Progress & Thinking Ability Certificate upon completing whole test
    if (attemptRecord.mode === 'mixed-challenge') {
      return total >= 15;
    }

    // Standard Subject/Chapter Quizzes: ONLY when EVERY question is correct (100%)
    return correct === total;
  }

  function sanitizeFilenameSegment(text) {
    return String(text || '')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 38) || 'Quiz';
  }

  function buildCertificateFilename(cert) {
    const studentSegment = sanitizeFilenameSegment(cert.studentName);
    const quizSegment = sanitizeFilenameSegment(cert.quizTitle || cert.subject);
    return `Qwise_Certificate_${studentSegment}_${quizSegment}.pdf`;
  }

  function formatCertificateDate(isoDateStr) {
    if (!isoDateStr) return '';
    const parts = String(isoDateStr).split('-');
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      }
    }
    return String(isoDateStr);
  }

  function issueCertificateForAttempt(account, attemptRecord) {
    if (!account || !attemptRecord) return null;

    // Enforce eligibility: 100% all-correct for standard quizzes, or full 15-Q completion for mixed-challenge
    if (!isAttemptEligibleForCertificate(attemptRecord)) {
      return null;
    }

    // Prevent duplicate certificate issuance for the exact same attemptId
    const existing = Lumina.getCertificateByAttemptId(account.studentId, attemptRecord.attemptId);
    if (existing) return existing;

    const isMixed = attemptRecord.mode === 'mixed-challenge';

    const certRecord = Lumina.saveStudentCertificate(account.studentId, {
      certType: isMixed ? 'mixed-challenge' : 'all-correct',
      attemptId: attemptRecord.attemptId,
      studentId: account.studentId,
      studentName: account.fullName,
      studentClass: attemptRecord.classNum,
      subject: attemptRecord.subjectName,
      selectedSubjects: attemptRecord.selectedSubjects || [],
      chapter: attemptRecord.chapterTitle,
      quizTitle: attemptRecord.quizTitle || `${attemptRecord.subjectName} Challenge`,
      achievementTitle: getAchievementTitleForPercentage(
        attemptRecord.percentage,
        attemptRecord.subjectName,
        attemptRecord.mode
      ),
      difficulty: attemptRecord.difficulty,
      score: attemptRecord.score,
      totalQuestions: attemptRecord.totalQuestions,
      percentage: attemptRecord.percentage,
      progressRatePct: attemptRecord.progressRatePct ?? attemptRecord.percentage,
      progressGrowthLabel: attemptRecord.progressGrowthLabel || '',
      progressSummary: attemptRecord.progressSummary || '',
      thinkingScorePct: attemptRecord.thinkingScorePct || attemptRecord.percentage,
      thinkingLevel: attemptRecord.thinkingLevel || '',
      thinkingShortLabel: attemptRecord.thinkingShortLabel || '',
      thinkingSummary: attemptRecord.thinkingSummary || '',
      subjectBreakdown: attemptRecord.subjectBreakdown || [],
      completionDate: attemptRecord.dateKey || Lumina.formatLocalDateKey(new Date()),
      certificateStatus: 'earned'
    });

    return certRecord;
  }

  /**
   * Displayed on #results when a standard quiz is completed with fewer than 100% correct answers.
   */
  function buildCertificateWarningSection(attempt) {
    if (!attempt) return '';
    const remaining = Math.max(1, attempt.totalQuestions - attempt.correctCount);
    return `
      <div class="glass-card cert-warning-card" id="results-certificate-section" role="alert">
        <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:var(--space-4);">
          <div>
            <span class="pill-badge cert-warning-pill" style="margin-bottom:10px;">
              ⚠️ Certificate Locked • 100% Accuracy Required
            </span>
            <h2 style="font-family:var(--font-display); font-size:clamp(1.35rem, 2.5vw, 1.8rem); font-weight:800; color:var(--color-yellow-bright); margin-bottom:8px;">
              Try to complete all correct to get certificate
            </h2>
            <p style="color:var(--text-secondary); font-size:0.95rem; max-width:680px; line-height:1.55;">
              You scored <strong>${attempt.score} / ${attempt.totalQuestions} (${attempt.percentage}%)</strong> — just <strong>${remaining}</strong> question${remaining === 1 ? '' : 's'} shy of perfection!
              In subject quizzes, official Qwise Certificates are unlocked only when <strong>every single question is answered correctly (100%)</strong>.
            </p>
          </div>
          <span class="pill-badge" style="border-color:rgba(251, 191, 36, 0.5); color:var(--color-yellow-bright);">
            Score Needed: ${attempt.totalQuestions} / ${attempt.totalQuestions} (100%)
          </span>
        </div>

        <div class="glass-card" style="background:rgba(15, 23, 42, 0.45); padding:var(--space-4); margin-bottom:var(--space-4); border-color:rgba(56, 189, 248, 0.35);">
          <strong style="display:block; font-size:0.9rem; color:var(--color-cyan); margin-bottom:4px;">
            💡 Want a Certificate with Your Progress Marks &amp; Thinking Ability Rate?
          </strong>
          <p style="font-size:0.84rem; color:var(--text-secondary);">
            Take the <strong>15-Question Mixed Subject Challenge</strong> (choose any 3 or 4 subjects from Class ${attempt.classNum}) to receive a personalized certificate detailing your Progress Marks, Progress Rate, and Thinking Ability!
          </p>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:var(--space-3);">
          <button type="button" class="btn-3d btn-3d--violet" id="warn-retry-quiz-btn">
            ↻ Try Again to Get All Correct
          </button>
          <button type="button" class="btn-glass" id="warn-review-answers-btn">
            Review Missed Questions
          </button>
          <button type="button" class="btn-3d btn-3d--mint" data-nav="challenge">
            ⚡ Launch 15-Q Mixed Subject Challenge →
          </button>
        </div>
      </div>
    `;
  }

  function buildCertificatePreviewSection(cert) {
    if (!cert) return '';
    const isMixed = cert.certType === 'mixed-challenge';
    const badgeLabel = isMixed
      ? '🏅 Challenge Progress & Thinking Certificate Earned'
      : '🏅 100% All-Correct Mastery Certificate Earned';

    return `
      <div class="glass-card cert-showcase-card" id="results-certificate-section">
        <div class="cert-showcase-header">
          <div>
            <span class="pill-badge pill-badge--streak" style="margin-bottom:8px;">${badgeLabel}</span>
            <h2 style="font-family:var(--font-display); font-size:clamp(1.35rem, 2.5vw, 1.75rem); font-weight:800; margin-bottom:4px;">
              Congratulations, ${escapeHtml(cert.studentName)}!
            </h2>
            <p style="color:var(--text-secondary); font-size:0.92rem;">
              ${escapeHtml(cert.achievementTitle)} • ${escapeHtml(cert.quizTitle)} • Completed on ${escapeHtml(formatCertificateDate(cert.completionDate))}
            </p>
            ${isMixed ? `
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
                <span class="pill-badge pill-badge--glow">Progress Marks: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%)</span>
                <span class="pill-badge" style="border-color:rgba(52,211,153,0.5); color:var(--color-mint);">Progress: ${escapeHtml(cert.progressGrowthLabel || `${cert.percentage}% Rate`)}</span>
                <span class="pill-badge" style="border-color:rgba(168,85,247,0.5); color:#d8b4fe;">🧠 ${escapeHtml(cert.thinkingShortLabel || 'Analytical Thinker')} (${cert.thinkingScorePct || cert.percentage}%)</span>
              </div>
            ` : ''}
          </div>
          <span class="pill-badge pill-badge--glow" style="font-family:var(--font-mono);">${escapeHtml(cert.certificateId)}</span>
        </div>

        <div class="cert-preview-stage">
          <div class="cert-canvas-frame tilt-3d">
            <canvas class="qwise-cert-canvas" data-cert-id="${escapeAttr(cert.certificateId)}" width="1024" height="764" aria-label="Personalized Certificate of Achievement for ${escapeAttr(cert.studentName)}"></canvas>
          </div>
        </div>

        <div class="cert-actions-row">
          <button type="button" class="btn-3d btn-3d--mint cert-download-btn" data-cert-id="${escapeAttr(cert.certificateId)}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Download Certificate (PDF)</span>
          </button>
          <button type="button" class="btn-3d btn-3d--violet cert-share-btn" data-cert-id="${escapeAttr(cert.certificateId)}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            <span>Share Certificate</span>
          </button>
          <button type="button" class="btn-glass" data-nav="certificates">
            <span>Open My Certificates Vault →</span>
          </button>
        </div>
      </div>
    `;
  }

  function openCertificateModal(cert, ctx) {
    if (!cert) return;
    let backdrop = document.getElementById('cert-viewer-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'cert-viewer-modal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', 'Certificate Preview');
      document.body.appendChild(backdrop);
    }

    const isMixed = cert.certType === 'mixed-challenge';

    backdrop.hidden = false;
    backdrop.innerHTML = `
      <div class="modal-panel cert-modal-panel">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:var(--space-4);">
          <div>
            <span class="pill-badge pill-badge--glow" style="font-family:var(--font-mono); margin-bottom:4px;">${escapeHtml(cert.certificateId)}</span>
            <h2 style="font-family:var(--font-display); font-size:1.3rem; font-weight:800;">${escapeHtml(cert.quizTitle)}</h2>
          </div>
          <button type="button" class="btn-glass btn-sm" id="close-cert-modal-btn">Close ✕</button>
        </div>

        <div class="cert-preview-stage" style="margin-bottom:var(--space-4);">
          <div class="cert-canvas-frame">
            <canvas class="qwise-cert-canvas" id="modal-cert-canvas" width="1024" height="764"></canvas>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div style="font-size:0.84rem; color:var(--text-secondary);">
            <strong>${escapeHtml(cert.studentName)}</strong> • Class ${cert.studentClass} • Score: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%)
            ${isMixed && cert.thinkingShortLabel ? ` • 🧠 ${escapeHtml(cert.thinkingShortLabel)} (${cert.thinkingScorePct}%)` : ''}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn-3d btn-3d--mint btn-sm" id="modal-cert-download">Download PDF</button>
            <button type="button" class="btn-3d btn-3d--violet btn-sm" id="modal-cert-share">Share Certificate</button>
          </div>
        </div>
      </div>
    `;

    const modalCanvas = backdrop.querySelector('#modal-cert-canvas');
    Lumina.renderCertificateToCanvas(modalCanvas, cert, 1);

    const closeModal = () => {
      backdrop.hidden = true;
    };
    backdrop.querySelector('#close-cert-modal-btn')?.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    backdrop.querySelector('#modal-cert-download')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        await Lumina.downloadCertificatePdf(cert);
        ctx?.toast?.(`Downloaded ${buildCertificateFilename(cert)}`);
      } finally {
        btn.disabled = false;
      }
    });

    backdrop.querySelector('#modal-cert-share')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        const result = await Lumina.shareCertificate(cert);
        if (result?.status === 'downloaded-fallback') {
          ctx?.toast?.('Native file share is unavailable on this browser — downloaded PDF directly!');
        } else if (result?.status === 'shared') {
          ctx?.toast?.('Certificate shared successfully!');
        }
      } finally {
        btn.disabled = false;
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

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  Object.assign(Lumina, {
    getAchievementTitleForPercentage,
    isAttemptEligibleForCertificate,
    buildCertificateFilename,
    formatCertificateDate,
    issueCertificateForAttempt,
    buildCertificateWarningSection,
    buildCertificatePreviewSection,
    openCertificateModal
  });
})((window.Lumina = window.Lumina || {}));
