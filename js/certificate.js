/**
 * Qwise Certificate Core Model, Metadata Formatter, Filename Helper & Modal Viewer (js/certificate.js)
 */
(function (Lumina) {
  'use strict';

  function getAchievementTitleForPercentage(pct, subject) {
    const p = Number(pct) || 0;
    if (p === 100) return `Grand Cosmic Laureate in ${subject}`;
    if (p >= 85) return `Distinction Star in ${subject}`;
    if (p >= 65) return `Merit Scholar in ${subject}`;
    return `Active Explorer in ${subject}`;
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

    // Prevent duplicate certificate issuance for the exact same attemptId
    const existing = Lumina.getCertificateByAttemptId(account.studentId, attemptRecord.attemptId);
    if (existing) return existing;

    const certRecord = Lumina.saveStudentCertificate(account.studentId, {
      attemptId: attemptRecord.attemptId,
      studentId: account.studentId,
      studentName: account.fullName,
      studentClass: attemptRecord.classNum,
      subject: attemptRecord.subjectName,
      chapter: attemptRecord.chapterTitle,
      quizTitle: attemptRecord.quizTitle || `${attemptRecord.subjectName} Challenge`,
      achievementTitle: getAchievementTitleForPercentage(attemptRecord.percentage, attemptRecord.subjectName),
      difficulty: attemptRecord.difficulty,
      score: attemptRecord.score,
      totalQuestions: attemptRecord.totalQuestions,
      percentage: attemptRecord.percentage,
      completionDate: attemptRecord.dateKey || Lumina.formatLocalDateKey(new Date()),
      certificateStatus: 'earned'
    });

    return certRecord;
  }

  function buildCertificatePreviewSection(cert) {
    if (!cert) return '';
    return `
      <div class="glass-card cert-showcase-card" id="results-certificate-section">
        <div class="cert-showcase-header">
          <div>
            <span class="pill-badge pill-badge--streak" style="margin-bottom:8px;">🏅 Official Qwise Certificate Earned</span>
            <h2 style="font-family:var(--font-display); font-size:clamp(1.35rem, 2.5vw, 1.75rem); font-weight:800; margin-bottom:4px;">
              Congratulations, ${escapeHtml(cert.studentName)}!
            </h2>
            <p style="color:var(--text-secondary); font-size:0.92rem;">
              ${escapeHtml(cert.achievementTitle)} • ${escapeHtml(cert.quizTitle)} • Completed on ${escapeHtml(formatCertificateDate(cert.completionDate))}
            </p>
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
            <strong>${escapeHtml(cert.studentName)}</strong> • Class ${cert.studentClass} • ${escapeHtml(cert.subject)} • Score: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%)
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
    buildCertificateFilename,
    formatCertificateDate,
    issueCertificateForAttempt,
    buildCertificatePreviewSection,
    openCertificateModal
  });
})((window.Lumina = window.Lumina || {}));
