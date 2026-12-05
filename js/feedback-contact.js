/**
 * Qwise Feedback & Achievements (Video / Image / Independently Scrollable Text)
 * AND Contact Us (Clickable Phones + Hover WhatsApp Automated Redirect + Email + Private Query/Suggestion Form)
 * (js/feedback-contact.js)
 */
(function (Lumina) {
  'use strict';

  const CONTACT_CONFIG = {
    phones: [
      {
        display: '+91-9546748859',
        telHref: 'tel:+919546748859',
        waDigits: '919546748859',
        label: 'Primary Support Line'
      },
      {
        display: '8789896201',
        telHref: 'tel:+918789896201',
        waDigits: '918789896201',
        label: 'Secondary Support Line'
      }
    ],
    email: 'pandeysaksham180@gmail.com',
    whatsappDefaultMsg:
      'Hello Qwise Support! I am using the Qwise 3D Quiz Application and would like to describe my query: '
  };

  const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
  const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
  const activeObjectUrls = new Set();

  function registerTempUrl(url) {
    if (url) activeObjectUrls.add(url);
    return url;
  }

  function buildWhatsAppUrl(digits, customNote = '') {
    const msg = customNote || CONTACT_CONFIG.whatsappDefaultMsg;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }

  async function hydrateFeedbackMediaElements(container) {
    if (!container) return;
    const mediaEls = container.querySelectorAll('[data-media-id]');
    for (const el of mediaEls) {
      const mediaId = el.dataset.mediaId;
      if (!mediaId || el.dataset.hydrated === '1') continue;
      const url = await Lumina.loadMediaBlobUrl(mediaId);
      if (url) {
        registerTempUrl(url);
        el.src = url;
        el.dataset.hydrated = '1';
      }
    }
  }

  function buildFeedbackCardHtml(fb, currentStudentId) {
    const isOwner = Boolean(currentStudentId && fb.studentId === currentStudentId);
    const av = Lumina.getAvatarById(fb.avatarId || 'astro-bot');
    const dateStr = formatDateTime(fb.createdAt);

    return `
      <article class="glass-card feedback-showcase-card" data-fb-card="${escapeAttr(fb.feedbackId)}">
        <div class="feedback-card-header">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            <div class="feedback-user-avatar">
              ${fb.profilePhotoMediaId
                ? `<img data-media-id="${escapeAttr(fb.profilePhotoMediaId)}" alt="${escapeAttr(fb.fullName)}" class="feedback-avatar-img" />`
                : av.svg}
            </div>
            <div style="min-width:0;">
              <strong class="feedback-user-name">${escapeHtml(fb.fullName)}</strong>
              <span class="feedback-user-handle" data-no-translate="true">
                @${escapeHtml(fb.username)} • ${escapeHtml(fb.cardCode || fb.studentId.slice(0, 10))} • Class ${fb.classNum}
              </span>
            </div>
          </div>

          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
            <small class="feedback-date-label">${escapeHtml(dateStr)}</small>
            <span class="pill-badge" style="font-size:0.66rem; padding:2px 8px;">
              ${fb.approvedForPublic ? '🌐 Public' : '🔒 My Account'}
            </span>
          </div>
        </div>

        ${fb.achievementTitle ? `
          <div class="feedback-achievement-pill">
            🏆 <span>${escapeHtml(fb.achievementTitle)}</span>
          </div>
        ` : ''}

        ${(fb.videoMedia || fb.imageMedia) ? `
          <div class="feedback-media-grid ${fb.videoMedia && fb.imageMedia ? 'has-both-media' : ''}">
            ${fb.videoMedia ? `
              <div class="feedback-media-frame">
                <video
                  data-media-id="${escapeAttr(fb.videoMedia.mediaId)}"
                  controls
                  preload="metadata"
                  playsinline
                  class="feedback-card-video"
                  aria-label="Uploaded feedback video by ${escapeAttr(fb.fullName)}"
                ></video>
              </div>
            ` : ''}
            ${fb.imageMedia ? `
              <div class="feedback-media-frame">
                <img
                  data-media-id="${escapeAttr(fb.imageMedia.mediaId)}"
                  alt="Uploaded feedback image by ${escapeAttr(fb.fullName)}"
                  class="feedback-card-image"
                />
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${fb.writtenText ? `
          <div class="feedback-text-scroll" tabindex="0" aria-label="Written feedback message">
            <p>${escapeHtml(fb.writtenText)}</p>
          </div>
        ` : ''}

        ${isOwner ? `
          <div class="feedback-owner-actions">
            <button type="button" class="btn-glass btn-sm fb-edit-btn" data-fb-id="${escapeAttr(fb.feedbackId)}">✎ Edit</button>
            <button type="button" class="btn-glass btn-sm fb-delete-btn" data-fb-id="${escapeAttr(fb.feedbackId)}" style="color:var(--color-coral); border-color:rgba(251,113,133,0.4);">✕ Delete</button>
          </div>
        ` : ''}
      </article>
    `;
  }

  /**
   * Compact Dashboard Integration Preview for Feedback & Achievements
   */
  function buildDashboardFeedbackPreviewSection(studentId) {
    const feed = Lumina.getVisibleFeedbackFeed(studentId).slice(0, 3);
    return `
      <div class="section-block" id="dashboard-feedback-preview">
        <div class="section-header">
          <div>
            <h2 class="section-title">Feedback &amp; Achievements (${feed.length})</h2>
            <p class="section-subtitle">Share video, image, or written milestones connected to your scholar ID</p>
          </div>
          <button type="button" class="btn-3d btn-sm" data-nav="feedback">
            Share Feedback / View All →
          </button>
        </div>

        ${feed.length === 0 ? `
          <div class="glass-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-4);">
            <div>
              <strong style="display:block; font-family:var(--font-display); font-size:1.08rem; margin-bottom:4px;">
                Celebrate Your Learning Experience &amp; Milestones!
              </strong>
              <p style="font-size:0.86rem; color:var(--text-muted); max-width:580px;">
                Upload a showcase video, attach an achievement snapshot, or write your feedback — saved directly under your scholar ID.
              </p>
            </div>
            <button type="button" class="btn-3d btn-3d--mint btn-sm" data-nav="feedback">
              + Post First Feedback
            </button>
          </div>
        ` : `
          <div class="grid-3">
            ${feed.map((fb) => buildFeedbackCardHtml(fb, studentId)).join('')}
          </div>
        `}
      </div>
    `;
  }

  /* ========================================================================
     Full Page: Feedback & Achievements (#feedback)
     ======================================================================== */
  function renderFeedbackAchievementsView(container, ctx) {
    const acc = ctx.currentAccount;
    const studentId = acc.studentId;
    Lumina.evaluateAchievements?.(studentId);
    const badges = Lumina.getAchievementSummary(studentId);
    const unlockedBadges = badges.filter((b) => b.unlocked);
    const certs = Lumina.getStudentCertificates(studentId);

    let pendingImageFile = null;
    let pendingImagePreviewUrl = null;
    let pendingVideoFile = null;
    let pendingVideoPreviewUrl = null;
    let editingFeedbackId = null;
    let keepExistingImage = null;
    let keepExistingVideo = null;
    let filterTab = 'all'; // 'all' | 'mine'

    const achievementChoices = [
      ...unlockedBadges.map((b) => `${b.title} (+${b.xpReward} XP Badge)`),
      ...certs.map((c) => `Certificate: ${c.quizTitle} (${c.percentage}%)`)
    ];

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <span class="pill-badge pill-badge--streak" style="margin-bottom:6px;">🌟 Scholar Showcase &amp; Trophy Wall</span>
            <h1 class="section-title">Feedback &amp; Achievements</h1>
            <p class="section-subtitle">Share video, image, or written feedback linked securely to @${escapeHtml(acc.username)} (${escapeHtml(acc.cardCode)})</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-glass btn-sm" data-nav="achievements">🏆 All ${badges.length} Badges (${unlockedBadges.length} Unlocked)</button>
            <button type="button" class="btn-glass btn-sm" data-nav="certificates">🏅 Certificates (${certs.length})</button>
          </div>
        </div>

        <div class="dashboard-hero-grid section-block" style="align-items:start;">
          <!-- Feedback Submission / Edit Form -->
          <form class="glass-card" id="feedback-submit-form" novalidate>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:var(--space-4); flex-wrap:wrap;">
              <h2 style="font-family:var(--font-display); font-size:1.25rem; font-weight:800;" id="fb-form-heading">
                Submit Your Feedback &amp; Achievement
              </h2>
              <span class="pill-badge pill-badge--glow" data-no-translate="true">
                ID: @${escapeHtml(acc.username)} • ${escapeHtml(acc.cardCode)}
              </span>
            </div>

            <div class="grid-2" style="gap:var(--space-3);">
              <div class="form-group">
                <label class="form-label" for="fb-ach-select">Attach Unlocked Achievement (Optional)</label>
                <select class="select-3d" id="fb-ach-select">
                  <option value="">— Optional: Pick an Achievement or Custom —</option>
                  ${achievementChoices.map((ch) => `<option value="${escapeAttr(ch)}">${escapeHtml(ch)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="fb-ach-custom">Or Custom Achievement Title (Optional)</label>
                <input class="input-3d" id="fb-ach-custom" type="text" maxlength="80" placeholder="e.g., Scored 100% in Class ${acc.classNum} Mathematics!" />
              </div>
            </div>

            <div class="grid-2" style="gap:var(--space-3); margin-bottom:var(--space-3);">
              <!-- Image Upload -->
              <div class="media-upload-dropzone">
                <label class="form-label" for="fb-image-input">📷 Upload Image (Optional • Max 10 MB)</label>
                <input class="input-3d" id="fb-image-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" style="padding:0.5rem;" />
                <div id="fb-image-preview-wrap" class="media-live-preview" hidden>
                  <img id="fb-image-preview-el" alt="Selected feedback image preview" />
                  <button type="button" class="btn-glass btn-sm" id="fb-clear-image-btn">✕ Remove Image</button>
                </div>
              </div>

              <!-- Video Upload -->
              <div class="media-upload-dropzone">
                <label class="form-label" for="fb-video-input">🎬 Upload Video (Optional • Max 50 MB)</label>
                <input class="input-3d" id="fb-video-input" type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" style="padding:0.5rem;" />
                <div id="fb-video-preview-wrap" class="media-live-preview" hidden>
                  <video id="fb-video-preview-el" controls preload="metadata" playsinline></video>
                  <button type="button" class="btn-glass btn-sm" id="fb-clear-video-btn">✕ Remove Video</button>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="fb-written-text">✍️ Written Feedback / Experience (Optional if uploading media)</label>
              <textarea
                class="input-3d"
                id="fb-written-text"
                rows="4"
                maxlength="2500"
                placeholder="Share your learning experience, achievements, quiz highlights, or suggestions..."
                style="resize:vertical; min-height:104px;"
              ></textarea>
              <small class="form-hint">You can submit text only, image only, video only, or any combination together.</small>
            </div>

            <label style="display:inline-flex; align-items:center; gap:10px; cursor:pointer; font-size:0.86rem; color:var(--text-secondary); margin-bottom:var(--space-4);">
              <input type="checkbox" id="fb-public-consent" checked style="width:18px; height:18px; accent-color:var(--color-mint);" />
              <span>Approve my feedback to appear in the Public Scholar Showcase on this browser</span>
            </label>

            <div class="form-error" id="fb-form-error" role="alert" aria-live="polite"></div>
            <div id="fb-form-success" hidden style="padding:10px 14px; border-radius:12px; background:rgba(16,185,129,0.14); border:1px solid rgba(52,211,153,0.5); color:var(--color-mint); font-size:0.86rem; font-weight:700; margin-bottom:var(--space-3);"></div>

            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="submit" class="btn-3d btn-3d--mint" id="fb-submit-btn">
                Publish Feedback ✓
              </button>
              <button type="button" class="btn-glass" id="fb-cancel-edit-btn" hidden>
                Cancel Edit
              </button>
            </div>
          </form>

          <!-- Unlocked Achievements Quick Summary -->
          <div class="glass-card" style="display:flex; flex-direction:column; gap:var(--space-4);">
            <div>
              <h2 style="font-family:var(--font-display); font-size:1.18rem; font-weight:800; margin-bottom:4px;">
                Your Unlocked Achievements (${unlockedBadges.length}/${badges.length})
              </h2>
              <p style="font-size:0.82rem; color:var(--text-muted);">
                Click any unlocked badge below to tag it in your feedback post!
              </p>
            </div>

            <div style="display:grid; gap:10px; max-height:360px; overflow-y:auto; padding-right:4px;">
              ${badges.map((b) => `
                <button
                  type="button"
                  class="glass-card fb-pick-badge-chip ${b.unlocked ? '' : 'is-locked'}"
                  data-badge-title="${escapeAttr(`${b.title} (+${b.xpReward} XP)`)}"
                  ${b.unlocked ? '' : 'disabled'}
                  style="padding:10px 12px; display:flex; align-items:center; gap:12px; text-align:left;"
                >
                  <div class="badge-medallion" style="width:42px; height:42px; border-radius:12px; flex-shrink:0; --badge-grad:${b.gradient};">
                    ${b.icon}
                  </div>
                  <div style="min-width:0; flex:1;">
                    <strong style="display:block; font-size:0.88rem;">${escapeHtml(b.title)}</strong>
                    <small style="display:block; font-size:0.74rem; color:var(--text-muted);">${escapeHtml(b.description)}</small>
                  </div>
                  <span class="pill-badge ${b.unlocked ? 'pill-badge--glow' : ''}" style="font-size:0.68rem;">
                    ${b.unlocked ? '✓ Tag' : '🔒'}
                  </span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Submitted Feedback Cards Showcase -->
        <div class="section-block">
          <div class="section-header">
            <div>
              <h2 class="section-title">Submitted Feedback &amp; Scholar Stories</h2>
              <p class="section-subtitle">Long written feedback scrolls independently inside each card</p>
            </div>
            <div class="segmented-tabs" style="width:auto;">
              <button type="button" class="segmented-tab is-active" data-fb-tab="all">All Approved &amp; Mine</button>
              <button type="button" class="segmented-tab" data-fb-tab="mine">My Submissions Only</button>
            </div>
          </div>

          <div id="feedback-cards-feed"></div>
        </div>
      </section>
    `;

    const formEl = container.querySelector('#feedback-submit-form');
    const headingEl = container.querySelector('#fb-form-heading');
    const achSelect = container.querySelector('#fb-ach-select');
    const achCustom = container.querySelector('#fb-ach-custom');
    const imgInput = container.querySelector('#fb-image-input');
    const imgPrevWrap = container.querySelector('#fb-image-preview-wrap');
    const imgPrevEl = container.querySelector('#fb-image-preview-el');
    const clearImgBtn = container.querySelector('#fb-clear-image-btn');
    const vidInput = container.querySelector('#fb-video-input');
    const vidPrevWrap = container.querySelector('#fb-video-preview-wrap');
    const vidPrevEl = container.querySelector('#fb-video-preview-el');
    const clearVidBtn = container.querySelector('#fb-clear-video-btn');
    const textInp = container.querySelector('#fb-written-text');
    const publicConsent = container.querySelector('#fb-public-consent');
    const errEl = container.querySelector('#fb-form-error');
    const okEl = container.querySelector('#fb-form-success');
    const submitBtn = container.querySelector('#fb-submit-btn');
    const cancelEditBtn = container.querySelector('#fb-cancel-edit-btn');
    const feedSlot = container.querySelector('#feedback-cards-feed');

    function resetFormState() {
      editingFeedbackId = null;
      pendingImageFile = null;
      pendingVideoFile = null;
      keepExistingImage = null;
      keepExistingVideo = null;
      imgInput.value = '';
      vidInput.value = '';
      imgPrevWrap.hidden = true;
      imgPrevEl.removeAttribute('src');
      vidPrevWrap.hidden = true;
      vidPrevEl.removeAttribute('src');
      achSelect.value = '';
      achCustom.value = '';
      textInp.value = '';
      publicConsent.checked = true;
      errEl.textContent = '';
      headingEl.textContent = 'Submit Your Feedback & Achievement';
      submitBtn.textContent = 'Publish Feedback ✓';
      cancelEditBtn.hidden = true;
    }

    imgInput.addEventListener('change', () => {
      errEl.textContent = '';
      const file = imgInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        errEl.textContent = 'Invalid image format. Please choose a PNG, JPG, WEBP, or GIF image.';
        imgInput.value = '';
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        errEl.textContent = 'Image exceeds 10 MB limit. Please pick a smaller image.';
        imgInput.value = '';
        return;
      }
      pendingImageFile = file;
      keepExistingImage = null;
      pendingImagePreviewUrl = registerTempUrl(URL.createObjectURL(file));
      imgPrevEl.src = pendingImagePreviewUrl;
      imgPrevWrap.hidden = false;
    });

    clearImgBtn.addEventListener('click', () => {
      pendingImageFile = null;
      keepExistingImage = null;
      imgInput.value = '';
      imgPrevWrap.hidden = true;
      imgPrevEl.removeAttribute('src');
    });

    vidInput.addEventListener('change', () => {
      errEl.textContent = '';
      const file = vidInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('video/')) {
        errEl.textContent = 'Invalid video format. Please upload an MP4, WEBM, OGG, or MOV video.';
        vidInput.value = '';
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        errEl.textContent = 'Video exceeds 50 MB limit. Please upload a shorter clip under 50 MB.';
        vidInput.value = '';
        return;
      }
      pendingVideoFile = file;
      keepExistingVideo = null;
      pendingVideoPreviewUrl = registerTempUrl(URL.createObjectURL(file));
      vidPrevEl.src = pendingVideoPreviewUrl;
      vidPrevWrap.hidden = false;
    });

    clearVidBtn.addEventListener('click', () => {
      pendingVideoFile = null;
      keepExistingVideo = null;
      vidInput.value = '';
      vidPrevWrap.hidden = true;
      vidPrevEl.pause?.();
      vidPrevEl.removeAttribute('src');
    });

    container.querySelectorAll('.fb-pick-badge-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        achCustom.value = chip.dataset.badgeTitle || '';
        ctx.toast('Achievement tagged in your feedback form!');
      });
    });

    cancelEditBtn.addEventListener('click', resetFormState);

    async function renderFeed() {
      const list = filterTab === 'mine'
        ? Lumina.getStudentFeedback(studentId)
        : Lumina.getVisibleFeedbackFeed(studentId);

      if (list.length === 0) {
        feedSlot.innerHTML = `
          <div class="glass-card" style="text-align:center; padding:var(--space-8);">
            <p style="color:var(--text-muted); font-size:0.94rem;">
              No feedback submissions yet. Use the form above to upload your first video, image, or written story!
            </p>
          </div>
        `;
        return;
      }

      feedSlot.innerHTML = `<div class="grid-3">${list.map((fb) => buildFeedbackCardHtml(fb, studentId)).join('')}</div>`;
      await hydrateFeedbackMediaElements(feedSlot);

      feedSlot.querySelectorAll('.fb-edit-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const target = Lumina.getStudentFeedback(studentId).find((f) => f.feedbackId === btn.dataset.fbId);
          if (!target) return;
          editingFeedbackId = target.feedbackId;
          headingEl.textContent = 'Edit Your Feedback';
          submitBtn.textContent = 'Save Updated Feedback ✓';
          cancelEditBtn.hidden = false;
          textInp.value = target.writtenText || '';
          achCustom.value = target.achievementTitle || '';
          achSelect.value = '';
          publicConsent.checked = Boolean(target.approvedForPublic);
          pendingImageFile = null;
          pendingVideoFile = null;
          keepExistingImage = target.imageMedia || null;
          keepExistingVideo = target.videoMedia || null;

          if (keepExistingImage?.mediaId) {
            const u = await Lumina.loadMediaBlobUrl(keepExistingImage.mediaId);
            if (u) {
              imgPrevEl.src = registerTempUrl(u);
              imgPrevWrap.hidden = false;
            }
          } else {
            imgPrevWrap.hidden = true;
          }

          if (keepExistingVideo?.mediaId) {
            const u = await Lumina.loadMediaBlobUrl(keepExistingVideo.mediaId);
            if (u) {
              vidPrevEl.src = registerTempUrl(u);
              vidPrevWrap.hidden = false;
            }
          } else {
            vidPrevWrap.hidden = true;
          }

          formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      feedSlot.querySelectorAll('.fb-delete-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.confirmModal({
            title: 'Delete Your Feedback?',
            message: 'This will permanently remove your feedback card and any uploaded media attached to it.',
            confirmText: 'Delete Feedback',
            onConfirm: async () => {
              try {
                await Lumina.deleteStudentFeedback(studentId, btn.dataset.fbId);
                if (editingFeedbackId === btn.dataset.fbId) resetFormState();
                ctx.toast('Feedback deleted successfully.');
                renderFeed();
              } catch (err) {
                ctx.toast(err.message || 'Could not delete feedback.');
              }
            }
          });
        });
      });

      Lumina.syncShellAndTranslateStage?.(feedSlot);
    }

    container.querySelectorAll('[data-fb-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        filterTab = tabBtn.dataset.fbTab;
        container.querySelectorAll('[data-fb-tab]').forEach((b) => b.classList.toggle('is-active', b === tabBtn));
        renderFeed();
      });
    });

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.textContent = '';
      okEl.hidden = true;

      const writtenText = textInp.value.trim();
      const achievementTitle = (achCustom.value.trim() || achSelect.value.trim());
      const hasAnyContent = Boolean(writtenText || pendingImageFile || pendingVideoFile || keepExistingImage || keepExistingVideo);

      if (!hasAnyContent) {
        errEl.textContent = 'Please provide written feedback, an uploaded image, or an uploaded video before submitting.';
        return;
      }

      submitBtn.disabled = true;
      try {
        let imageMedia = keepExistingImage;
        let videoMedia = keepExistingVideo;

        if (pendingImageFile) {
          imageMedia = await Lumina.saveMediaBlob(studentId, pendingImageFile, 'image');
        }
        if (pendingVideoFile) {
          videoMedia = await Lumina.saveMediaBlob(studentId, pendingVideoFile, 'video');
        }

        if (editingFeedbackId) {
          Lumina.updateStudentFeedback(studentId, editingFeedbackId, {
            writtenText,
            achievementTitle,
            imageMedia,
            videoMedia,
            approvedForPublic: publicConsent.checked
          });
          okEl.textContent = '✓ Your feedback has been updated successfully!';
          ctx.toast('Feedback updated!');
        } else {
          Lumina.createStudentFeedback(studentId, {
            writtenText,
            achievementTitle,
            imageMedia,
            videoMedia,
            approvedForPublic: publicConsent.checked
          });
          okEl.textContent = '✓ Thank you! Your feedback has been published under your scholar account.';
          ctx.toast('Feedback published successfully!');
        }

        okEl.hidden = false;
        resetFormState();
        await renderFeed();
      } catch (err) {
        errEl.textContent = err.message || 'Could not save feedback. Please try again.';
      } finally {
        submitBtn.disabled = false;
      }
    });

    renderFeed();
  }

  /* ========================================================================
     Full Page: Contact Us & Query / Suggestion Reporting (#contact)
     ======================================================================== */
  function renderContactUsView(container, ctx) {
    const acc = ctx.currentAccount;
    let hoverRedirectEnabled = true;
    const hoverTimers = new Map();
    const hoverTriggeredOnce = new Set();

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="section-header">
          <div>
            <span class="pill-badge pill-badge--glow" style="margin-bottom:6px;">📞 Direct Scholar Support &amp; Helpdesk</span>
            <h1 class="section-title">Contact Us</h1>
            <p class="section-subtitle">Reach us instantly via Phone, Hover-to-WhatsApp, Email, or submit a tracked problem/suggestion</p>
          </div>
          ${!acc ? `<button type="button" class="btn-glass btn-sm" data-nav="welcome">← Back to Home</button>` : ''}
        </div>

        <!-- Direct Contact Cards (Phones + Hover WhatsApp + Email) -->
        <div class="grid-3 section-block">
          ${CONTACT_CONFIG.phones.map((ph, idx) => {
            const waHref = buildWhatsAppUrl(ph.waDigits);
            return `
              <div
                class="glass-card tilt-3d contact-channel-card contact-wa-hover-card"
                data-wa-url="${escapeAttr(waHref)}"
                data-wa-key="ph_${idx}"
              >
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                  <span class="pill-badge pill-badge--glow">📞 ${escapeHtml(ph.label)}</span>
                  <span class="pill-badge" style="border-color:rgba(34,197,94,0.55); color:#4ade80;">💬 WhatsApp Ready</span>
                </div>

                <a
                  href="${escapeAttr(ph.telHref)}"
                  class="contact-primary-link"
                  data-no-translate="true"
                  title="Click to call ${escapeAttr(ph.display)}"
                >
                  ${escapeHtml(ph.display)}
                </a>

                <p style="font-size:0.8rem; color:var(--text-secondary); margin:8px 0 12px;">
                  Hover over the WhatsApp bar below (or click) to redirect directly to WhatsApp with an automated support greeting!
                </p>

                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  <a href="${escapeAttr(ph.telHref)}" class="btn-glass btn-sm">📞 Call Now</a>
                  <a
                    href="${escapeAttr(waHref)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-3d btn-3d--mint btn-sm wa-hover-launch-trigger"
                    data-wa-url="${escapeAttr(waHref)}"
                    data-wa-key="btn_${idx}"
                  >
                    💬 Hover / Click for WhatsApp →
                  </a>
                </div>
                <div class="wa-hover-progress-hint" aria-hidden="true"></div>
              </div>
            `;
          }).join('')}

          <!-- Official Email Card -->
          <div class="glass-card tilt-3d contact-channel-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <span class="pill-badge pill-badge--glow">✉️ Official Email</span>
              <span class="pill-badge">Direct Inbox</span>
            </div>

            <a
              href="mailto:${escapeAttr(CONTACT_CONFIG.email)}?subject=${encodeURIComponent('Qwise 3D Quiz Application - Support Query')}"
              class="contact-primary-link"
              style="font-size:1.05rem; word-break:break-all;"
              data-no-translate="true"
            >
              ${escapeHtml(CONTACT_CONFIG.email)}
            </a>

            <p style="font-size:0.8rem; color:var(--text-secondary); margin:8px 0 12px;">
              Click the email address above or button below to compose a direct email in your mail client.
            </p>

            <a
              href="mailto:${escapeAttr(CONTACT_CONFIG.email)}?subject=${encodeURIComponent('Qwise 3D Quiz Application - Support Query')}"
              class="btn-3d btn-3d--violet btn-sm"
            >
              ✉️ Send Email →
            </a>
          </div>
        </div>

        <!-- Query, Problem Reporting & Feature Suggestion Form -->
        <div class="dashboard-hero-grid section-block" style="align-items:start;">
          <form class="glass-card" id="contact-query-form" novalidate>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:var(--space-4);">
              <div>
                <h2 style="font-family:var(--font-display); font-size:1.3rem; font-weight:800;">
                  Report a Problem or Suggest Desired Changes
                </h2>
                <p style="font-size:0.84rem; color:var(--text-muted);">
                  ${acc
                    ? `Authenticated as ${escapeHtml(acc.fullName)} (@${escapeHtml(acc.username)} • ${escapeHtml(acc.cardCode)})`
                    : 'Log in or use Quick Demo to attach your query securely to your scholar ID'}
                </p>
              </div>
              <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.76rem; color:var(--text-muted); cursor:pointer;">
                <input type="checkbox" id="toggle-wa-hover" checked style="accent-color:var(--color-mint);" />
                <span>Auto-open WhatsApp on hover</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label" for="qry-category">Issue / Suggestion Category</label>
              <select class="select-3d" id="qry-category">
                <option value="quiz">Quiz-Related Problem / Question</option>
                <option value="login">Login or Account Issue</option>
                <option value="translation">Language / Translation Feedback</option>
                <option value="technical">Technical Error / Layout Issue</option>
                <option value="feature">New Feature / Subject Suggestion</option>
                <option value="other">Other General Query</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="qry-problem">1. Describe Your Problem</label>
              <textarea
                class="input-3d"
                id="qry-problem"
                rows="4"
                maxlength="2000"
                placeholder="Describe the problem you faced while using the application..."
                style="resize:vertical; min-height:110px;"
              ></textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="qry-suggestion">2. Suggest Your Desired Changes</label>
              <textarea
                class="input-3d"
                id="qry-suggestion"
                rows="4"
                maxlength="2000"
                placeholder="Suggest the changes or new features you would like to see in the application..."
                style="resize:vertical; min-height:110px;"
              ></textarea>
            </div>

            <div class="form-error" id="qry-form-error" role="alert" aria-live="polite"></div>
            <div id="qry-form-success" hidden style="padding:12px 14px; border-radius:12px; background:rgba(16,185,129,0.15); border:1px solid rgba(52,211,153,0.55); color:var(--color-mint); font-size:0.88rem; font-weight:700; margin-bottom:var(--space-3);"></div>

            <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
              <button type="submit" class="btn-3d btn-3d--mint btn-lg" id="qry-submit-btn">
                Submit Query &amp; Suggestion →
              </button>
              ${!acc ? `<button type="button" class="btn-glass btn-sm" data-nav="login">Log In First</button>` : ''}
            </div>
          </form>

          <!-- User-Isolated Private Query History -->
          <div class="glass-card">
            <h2 style="font-family:var(--font-display); font-size:1.18rem; font-weight:800; margin-bottom:6px;">
              My Submitted Queries
            </h2>
            <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:var(--space-4);">
              Private to your logged-in account — never visible to other users.
            </p>
            <div id="my-queries-list-slot"></div>
          </div>
        </div>
      </section>
    `;

    // Hover-to-WhatsApp redirect behaviour with automated pre-filled query greeting
    const hoverToggle = container.querySelector('#toggle-wa-hover');
    hoverToggle?.addEventListener('change', () => {
      hoverRedirectEnabled = hoverToggle.checked;
    });

    container.querySelectorAll('.wa-hover-launch-trigger').forEach((trigger) => {
      const key = trigger.dataset.waKey;
      const waUrl = trigger.dataset.waUrl;
      const card = trigger.closest('.contact-channel-card');

      trigger.addEventListener('mouseenter', () => {
        if (!hoverRedirectEnabled || hoverTriggeredOnce.has(key)) return;
        card?.classList.add('is-wa-hovering');
        const timer = setTimeout(() => {
          hoverTriggeredOnce.add(key);
          card?.classList.remove('is-wa-hovering');
          ctx.toast('Redirecting to WhatsApp with automated support message...');
          const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
          if (!win) {
            window.location.href = waUrl;
          }
        }, 550);
        hoverTimers.set(key, timer);
      });

      trigger.addEventListener('mouseleave', () => {
        card?.classList.remove('is-wa-hovering');
        if (hoverTimers.has(key)) {
          clearTimeout(hoverTimers.get(key));
          hoverTimers.delete(key);
        }
      });
    });

    const listSlot = container.querySelector('#my-queries-list-slot');
    function renderMyQueries() {
      const activeAcc = ctx.currentAccount;
      if (!activeAcc) {
        listSlot.innerHTML = `
          <p style="font-size:0.85rem; color:var(--text-muted);">
            Sign in to view your private submitted queries and timestamps.
          </p>
        `;
        return;
      }
      const list = Lumina.getStudentContactQueries(activeAcc.studentId);
      if (list.length === 0) {
        listSlot.innerHTML = `
          <p style="font-size:0.85rem; color:var(--text-muted);">
            You have not submitted any queries or feature suggestions yet.
          </p>
        `;
        return;
      }
      listSlot.innerHTML = `
        <div style="display:grid; gap:10px; max-height:420px; overflow-y:auto; padding-right:4px;">
          ${list.map((q) => `
            <article class="glass-card" style="padding:12px 14px; background:var(--surface-input);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
                <span class="pill-badge pill-badge--glow" style="font-size:0.68rem;">${escapeHtml(q.category.toUpperCase())}</span>
                <small style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(formatDateTime(q.submittedAt))} • ✓ ${escapeHtml(q.status)}</small>
              </div>
              ${q.problemDescription ? `<p style="font-size:0.83rem; margin-bottom:6px;"><strong>Problem:</strong> ${escapeHtml(q.problemDescription)}</p>` : ''}
              ${q.desiredChanges ? `<p style="font-size:0.83rem; color:var(--text-secondary);"><strong>Suggestion:</strong> ${escapeHtml(q.desiredChanges)}</p>` : ''}
            </article>
          `).join('')}
        </div>
      `;
    }

    renderMyQueries();

    const qForm = container.querySelector('#contact-query-form');
    const probInp = container.querySelector('#qry-problem');
    const suggInp = container.querySelector('#qry-suggestion');
    const catInp = container.querySelector('#qry-category');
    const errEl = container.querySelector('#qry-form-error');
    const okEl = container.querySelector('#qry-form-success');

    qForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.textContent = '';
      okEl.hidden = true;

      const problemDescription = probInp.value.trim();
      const desiredChanges = suggInp.value.trim();

      if (problemDescription.length < 5 && desiredChanges.length < 5) {
        errEl.textContent = 'Please describe your problem or suggest desired changes (minimum 5 characters) before submitting.';
        return;
      }

      if (!ctx.currentAccount) {
        errEl.textContent = 'Please log in to your student account first so your query can be saved securely under your Login ID.';
        return;
      }

      try {
        const saved = Lumina.createContactQuery(ctx.currentAccount.studentId, {
          category: catInp.value,
          problemDescription,
          desiredChanges
        });
        probInp.value = '';
        suggInp.value = '';
        okEl.textContent = `✓ Reference ${saved.queryId.toUpperCase()}: Your query/suggestion has been recorded under @${ctx.currentAccount.username} on ${formatDateTime(saved.submittedAt)}!`;
        okEl.hidden = false;
        ctx.toast('Query submitted successfully!');
        renderMyQueries();
      } catch (err) {
        errEl.textContent = err.message || 'Could not submit query.';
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
    CONTACT_CONFIG,
    hydrateFeedbackMediaElements,
    buildDashboardFeedbackPreviewSection,
    renderFeedbackAchievementsView,
    renderContactUsView
  });
})((window.Lumina = window.Lumina || {}));
