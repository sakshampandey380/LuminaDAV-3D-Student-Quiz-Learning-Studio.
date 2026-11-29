/**
 * Qwise Certificate Gallery — "MY CERTIFICATES" Dashboard Section & Full Vault Page
 * (js/certificate-gallery.js)
 */
(function (Lumina) {
  'use strict';

  function buildCertificateGridCard(cert) {
    const formattedDate = Lumina.formatCertificateDate(cert.completionDate);
    const isMixed = cert.certType === 'mixed-challenge';
    return `
      <article class="glass-card tilt-3d cert-gallery-card">
        <div class="cert-thumb-wrap cert-view-btn" data-cert-id="${escapeAttr(cert.certificateId)}" role="button" tabindex="0" aria-label="Preview certificate ${escapeAttr(cert.quizTitle)}">
          <canvas class="qwise-cert-canvas" data-cert-id="${escapeAttr(cert.certificateId)}" width="1024" height="764"></canvas>
          <span class="cert-thumb-badge">${isMixed ? `${cert.score}/${cert.totalQuestions} • ${cert.percentage}%` : '100% ★'}</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:6px; flex:1;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="pill-badge" style="font-size:0.7rem;">Class ${cert.studentClass} • ${escapeHtml(cert.subject)}</span>
            <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--color-cyan);">${escapeHtml(cert.certificateId)}</span>
          </div>

          <h3 style="font-family:var(--font-display); font-size:1.08rem; font-weight:800; line-height:1.25;">
            ${escapeHtml(cert.quizTitle)}
          </h3>

          ${isMixed && cert.thinkingShortLabel ? `
            <div style="font-size:0.75rem; color:var(--color-mint); font-weight:700;">
              🧠 ${escapeHtml(cert.thinkingShortLabel)} (${cert.thinkingScorePct || cert.percentage}%) • ${escapeHtml(cert.progressGrowthLabel || `${cert.percentage}% Rate`)}
            </div>
          ` : ''}

          <div style="font-size:0.8rem; color:var(--text-secondary);">
            Awarded to <strong>${escapeHtml(cert.studentName)}</strong> • ${escapeHtml(formattedDate)}
          </div>
        </div>

        <div class="cert-card-btn-row">
          <button type="button" class="btn-glass btn-sm cert-view-btn" data-cert-id="${escapeAttr(cert.certificateId)}">View Certificate</button>
          <button type="button" class="btn-3d btn-3d--mint btn-sm cert-download-btn" data-cert-id="${escapeAttr(cert.certificateId)}">Download</button>
          <button type="button" class="btn-3d btn-3d--violet btn-sm cert-share-btn" data-cert-id="${escapeAttr(cert.certificateId)}">Share</button>
        </div>
      </article>
    `;
  }

  function buildDashboardCertificatesSection(studentId, maxItems = 3) {
    const certs = Lumina.getStudentCertificates(studentId);
    const shown = certs.slice(0, maxItems);

    return `
      <div class="section-block" id="dashboard-my-certificates">
        <div class="section-header">
          <div>
            <h2 class="section-title">MY CERTIFICATES (${certs.length})</h2>
            <p class="section-subtitle">Official personalized Qwise cosmic certificates earned by you</p>
          </div>
          <button type="button" class="btn-glass btn-sm" data-nav="certificates">
            View All Certificates (${certs.length}) →
          </button>
        </div>

        ${certs.length === 0 ? `
          <div class="glass-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
            <div style="display:flex; align-items:center; gap:var(--space-4); flex-wrap:wrap;">
              <img src="./assets/images/certificate-template.jpg" alt="Qwise Certificate Template Preview" style="width:154px; aspect-ratio:1024/764; object-fit:cover; border-radius:14px; border:1.5px solid var(--border-glass-bright);" />
              <div>
                <strong style="display:block; font-family:var(--font-display); font-size:1.12rem; margin-bottom:4px;">Score 100% in Any Quiz or Complete the 15-Q Question Challenge!</strong>
                <p style="font-size:0.86rem; color:var(--text-muted); max-width:540px;">
                  Answer every question correctly (100%) in a subject quiz to unlock a Mastery Certificate, or complete the 15-Question Mixed Subject Challenge (3–4 subjects) to earn a Certificate with your Progress Rate &amp; Thinking Ability!
                </p>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn-3d btn-sm" data-nav="subjects">Subject Quizzes →</button>
              <button type="button" class="btn-3d btn-3d--mint btn-sm" data-nav="challenge">⚡ 15-Q Challenge →</button>
            </div>
          </div>
        ` : `
          <div class="grid-3">
            ${shown.map((c) => buildCertificateGridCard(c)).join('')}
          </div>
        `}
      </div>
    `;
  }

  function attachCertificateActionHandlers(container, ctx) {
    if (!container || !ctx?.currentAccount) return;
    const studentId = ctx.currentAccount.studentId;

    Lumina.hydrateCertificateCanvases(container, studentId);

    container.querySelectorAll('.cert-view-btn').forEach((el) => {
      const openIt = () => {
        const cert = Lumina.getStudentCertificateById(studentId, el.dataset.certId);
        if (cert) Lumina.openCertificateModal(cert, ctx);
      };
      el.addEventListener('click', openIt);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openIt();
          }
        });
      }
    });

    container.querySelectorAll('.cert-download-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cert = Lumina.getStudentCertificateById(studentId, btn.dataset.certId);
        if (!cert) return;
        btn.disabled = true;
        try {
          const res = await Lumina.downloadCertificatePdf(cert);
          ctx.toast(`Downloaded ${res.filename}`);
        } finally {
          btn.disabled = false;
        }
      });
    });

    container.querySelectorAll('.cert-share-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cert = Lumina.getStudentCertificateById(studentId, btn.dataset.certId);
        if (!cert) return;
        btn.disabled = true;
        try {
          const res = await Lumina.shareCertificate(cert);
          if (res?.status === 'downloaded-fallback') {
            ctx.toast('Native file sharing unavailable on this browser — downloaded PDF instead!');
          } else if (res?.status === 'shared') {
            ctx.toast('Certificate shared!');
          }
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  function renderCertificatesGalleryView(container, ctx) {
    const studentId = ctx.currentAccount.studentId;
    const allCerts = Lumina.getStudentCertificates(studentId);
    let subjectFilter = 'all';
    let searchTerm = '';

    const uniqueSubjects = Array.from(new Set(allCerts.map((c) => c.subject))).sort();

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <span class="pill-badge pill-badge--streak" style="margin-bottom:6px;">🏅 Personal Scholar Credentials</span>
            <h1 class="section-title">MY CERTIFICATES (${allCerts.length})</h1>
            <p class="section-subtitle">Preview, download high-resolution PDFs, or share any earned Qwise certificate</p>
          </div>
          <button type="button" class="btn-3d btn-sm" data-nav="subjects">Earn New Certificate →</button>
        </div>

        ${allCerts.length > 0 ? `
          <div class="glass-card section-block" style="display:flex; flex-wrap:wrap; gap:var(--space-3); align-items:center;">
            <input id="cert-search-input" class="input-3d" type="search" placeholder="Search by quiz title, subject, or certificate ID..." style="flex:1; min-width:220px;" />
            <select id="cert-subject-filter" class="select-3d" style="width:auto; min-height:46px;">
              <option value="all">All Subjects (${allCerts.length})</option>
              ${uniqueSubjects.map((s) => `<option value="${escapeAttr(s)}">${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div id="cert-gallery-grid-slot"></div>
      </section>
    `;

    const slotEl = container.querySelector('#cert-gallery-grid-slot');

    function renderFiltered() {
      const list = allCerts.filter((c) => {
        if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          return (
            c.quizTitle.toLowerCase().includes(q) ||
            c.subject.toLowerCase().includes(q) ||
            c.certificateId.toLowerCase().includes(q)
          );
        }
        return true;
      });

      if (list.length === 0) {
        slotEl.innerHTML = `
          <div class="glass-card" style="text-align:center; padding:var(--space-8);">
            <img src="./assets/images/certificate-template.jpg" alt="Certificate Template" style="width:220px; margin:0 auto var(--space-4); border-radius:16px; border:1.5px solid var(--border-glass-bright);" />
            <h2 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:8px;">
              ${allCerts.length === 0 ? 'Your Certificate Gallery Is Ready!' : 'No Matching Certificates Found'}
            </h2>
            <p style="color:var(--text-muted); max-width:460px; margin:0 auto var(--space-4);">
              ${allCerts.length === 0 ? 'Complete and submit any quiz across Classes 2–12 to receive your personalized cosmic Certificate of Achievement.' : 'Try clearing your search or subject filter.'}
            </p>
            <button type="button" class="btn-3d" data-nav="subjects">Start a Quiz Challenge</button>
          </div>
        `;
        return;
      }

      slotEl.innerHTML = `<div class="grid-3">${list.map((c) => buildCertificateGridCard(c)).join('')}</div>`;
      attachCertificateActionHandlers(slotEl, ctx);
    }

    renderFiltered();

    container.querySelector('#cert-search-input')?.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim();
      renderFiltered();
    });

    container.querySelector('#cert-subject-filter')?.addEventListener('change', (e) => {
      subjectFilter = e.target.value;
      renderFiltered();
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
    buildDashboardCertificatesSection,
    attachCertificateActionHandlers,
    renderCertificatesGalleryView
  });
})((window.Lumina = window.Lumina || {}));
