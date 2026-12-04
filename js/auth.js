/**
 * Authentication & Welcome / Onboarding Module
 * Works on both direct local file:// opening and Vercel https:// deployments.
 * Uses Web Crypto API (PBKDF2 SHA-256 + 16-byte random salt) when supported,
 * with automatic salted hash fallback on restricted file:// contexts.
 */
(function (Lumina) {
  'use strict';

  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const clean = String(hex || '');
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
    }
    return out;
  }

  function generateSaltHex() {
    const arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < 16; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return bytesToHex(arr);
  }

  function computeFallbackSaltedHash(normalized, saltHex) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    const combined = `${saltHex}::${normalized}::lumina_v1`;
    for (let round = 0; round < 2048; round++) {
      for (let i = 0; i < combined.length; i++) {
        const ch = combined.charCodeAt(i);
        h1 ^= ch;
        h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 ^= (ch + round) & 0xff;
        h2 = Math.imul(h2, 2246822519) >>> 0;
      }
    }
    return {
      hash: `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`,
      algo: 'salted-fnv-fallback'
    };
  }

  async function deriveSaltedHash(secret, saltHex, forceAlgo = null) {
    const normalized = String(secret ?? '').trim();
    if (forceAlgo === 'salted-fnv-fallback') {
      return computeFallbackSaltedHash(normalized, saltHex);
    }

    if (window.crypto && window.crypto.subtle) {
      try {
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
          'raw',
          enc.encode(normalized),
          { name: 'PBKDF2' },
          false,
          ['deriveBits']
        );
        const derivedBits = await window.crypto.subtle.deriveBits(
          {
            name: 'PBKDF2',
            salt: hexToBytes(saltHex),
            iterations: 60000,
            hash: 'SHA-256'
          },
          keyMaterial,
          256
        );
        return {
          hash: bytesToHex(new Uint8Array(derivedBits)),
          algo: 'pbkdf2-sha256'
        };
      } catch {
        // Fallback safely if file:// origin restricts crypto.subtle
        return computeFallbackSaltedHash(normalized, saltHex);
      }
    }

    return computeFallbackSaltedHash(normalized, saltHex);
  }

  async function verifyStudentLogin(username, secretInput, rememberMe = true) {
    const account = Lumina.findAccountByUsername(username);
    if (!account) {
      return { ok: false, error: 'We could not find an account with that username. Check spelling or create an account!' };
    }

    if (account.authMethod !== 'none') {
      if (!secretInput || !String(secretInput).trim()) {
        const label = account.authMethod === 'pin' ? '4-digit PIN' : account.authMethod === 'dob' ? 'Date of Birth' : 'password';
        return { ok: false, error: `Please enter your ${label} to unlock this account.` };
      }
      const { hash } = await deriveSaltedHash(secretInput, account.credentialSalt, account.hashAlgo);
      if (hash !== account.credentialHash) {
        return { ok: false, error: 'That credential did not match. Please try again carefully.' };
      }
    }

    Lumina.saveSession(account.studentId, rememberMe);
    return { ok: true, account };
  }

  async function ensureDemoScholarAccount() {
    let demo = Lumina.findAccountByUsername('alex_dav');
    if (!demo) {
      const salt = generateSaltHex();
      const { hash, algo } = await deriveSaltedHash('1234', salt);
      demo = Lumina.createStudentAccount({
        username: 'alex_dav',
        fullName: 'Alex Verma',
        classNum: 8,
        section: 'A',
        schoolName: 'DAV Public School',
        avatarId: 'astro-bot',
        strapColor: '#3b5bdb',
        authMethod: 'pin',
        credentialSalt: salt,
        credentialHash: hash,
        hashAlgo: algo
      });
    }
    Lumina.saveSession(demo.studentId, true);
    return demo;
  }

  function renderWelcomeView(container, ctx) {
    const accounts = Lumina.getAllAccounts();

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="grid-2" style="align-items: center; gap: var(--space-8); padding-top: var(--space-4);">
          <div>
            <div class="pill-badge pill-badge--glow" style="margin-bottom: var(--space-4);">
              <span>✦</span> Class 2 to Class 12 • Interactive 3D Learning Studio
            </div>
            <h1 style="font-family: var(--font-display); font-size: clamp(2.15rem, 4.6vw, 3.6rem); font-weight: 800; line-height: 1.08; letter-spacing: -0.03em; margin-bottom: var(--space-4);">
              Step Inside Your <span style="background: var(--grad-primary); -webkit-background-clip: text; background-clip: text; color: transparent;">3D Academic Universe</span>
            </h1>
            <p style="font-size: clamp(1rem, 1.4vw, 1.14rem); color: var(--text-secondary); max-width: 560px; margin-bottom: var(--space-6);">
              Master every subject across the DAV Class 2–12 syllabus structure with tactile 3D quizzes, a swinging holographic student lanyard ID, live mastery rings, and achievement medallions.
            </p>

            <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); margin-bottom: var(--space-6);">
              <button type="button" class="btn-3d btn-lg" data-nav="signup">
                <span>Create Student ID</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </button>
              <button type="button" class="btn-3d btn-3d--violet btn-lg" data-nav="login">
                <span>Student Login</span>
              </button>
              <button type="button" class="btn-glass btn-lg" id="btn-quick-demo">
                <span>⚡ Instant Demo Tour</span>
              </button>
            </div>

            <div class="grid-3" style="gap: var(--space-3);">
              <div class="glass-card tilt-3d" style="padding: var(--space-3) var(--space-4);">
                <strong style="display: block; font-size: 1.3rem; font-family: var(--font-display); color: var(--color-cyan);">Classes 2–12</strong>
                <span style="font-size: 0.8rem; color: var(--text-muted);">4 Tailored School Wings</span>
              </div>
              <div class="glass-card tilt-3d" style="padding: var(--space-3) var(--space-4);">
                <strong style="display: block; font-size: 1.3rem; font-family: var(--font-display); color: var(--color-mint);">15 Subjects • ${(Lumina.questionBank || []).length.toLocaleString('en-US')} Qs</strong>
                <span style="font-size: 0.8rem; color: var(--text-muted);">Math, Science, Sanskrit & more</span>
              </div>
              <div class="glass-card tilt-3d" style="padding: var(--space-3) var(--space-4);">
                <strong style="display: block; font-size: 1.3rem; font-family: var(--font-display); color: var(--color-yellow);">3D ID & Certificates</strong>
                <span style="font-size: 0.8rem; color: var(--text-muted);">PDF Awards, Streaks & Analytics</span>
              </div>
            </div>
          </div>

          <div style="position: relative; perspective: 1300px;">
            <div class="visual-3d-frame glass-card tilt-3d float-slow" style="padding: 10px; border-radius: 28px;">
              <img src="./assets/images/hero-holo-desk.jpg" alt="3D Holographic Student Learning Desk" style="border-radius: 20px; aspect-ratio: 16/13; object-fit: cover;" />
              <div class="visual-frame-caption" style="border-radius: 0 0 20px 20px;">
                <span class="pill-badge pill-badge--glow" style="margin-bottom: 6px;">Interactive Hologram UI</span>
                <h3 style="font-family: var(--font-display); font-size: 1.1rem;">Personalized Progress, Streaks & Smart Practice</h3>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); margin-top: var(--space-3);">
              <div class="visual-3d-frame tilt-3d glass-card" style="padding: 6px;">
                <img src="./assets/images/id-card-showcase.jpg" alt="3D Hanging Student ID Lanyard" style="border-radius: 14px; height: 128px; object-fit: cover;" />
                <div style="padding: 8px 10px 4px;">
                  <strong style="font-size: 0.82rem; display: block;">3D Hanging ID Pass</strong>
                  <span style="font-size: 0.72rem; color: var(--text-muted);">Swinging acrylic lanyard</span>
                </div>
              </div>
              <div class="visual-3d-frame tilt-3d glass-card" style="padding: 6px;">
                <img src="./assets/images/stacked-3d-cards.jpg" alt="3D Stacked Subject Cards" style="border-radius: 14px; height: 128px; object-fit: cover;" />
                <div style="padding: 8px 10px 4px;">
                  <strong style="font-size: 0.82rem; display: block;">3D Fold Quiz Cards</strong>
                  <span style="font-size: 0.72rem; color: var(--text-muted);">Clap & ghost-trail motion</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${accounts.length > 0 ? `
          <div class="glass-card" style="margin-top: var(--space-8);">
            <div class="section-header" style="margin-bottom: var(--space-3);">
              <div>
                <h2 class="section-title" style="font-size: 1.15rem;">Saved Student Profiles on This Browser</h2>
                <p class="section-subtitle">Click a scholar card to jump straight to login</p>
              </div>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-3);">
              ${accounts.map((acc) => {
                const av = Lumina.getAvatarById(acc.avatarId);
                return `
                  <button type="button" class="btn-glass quick-account-pick" data-username="${escapeAttr(acc.username)}" style="padding: 0.55rem 1rem;">
                    <span style="width: 30px; height: 30px; display: inline-flex;">${av.svg}</span>
                    <span style="text-align: left;">
                      <strong style="display: block; font-size: 0.86rem;">${escapeHtml(acc.fullName)}</strong>
                      <small style="color: var(--text-muted); font-size: 0.72rem;">@${escapeHtml(acc.username)} • Class ${acc.classNum}</small>
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    `;

    container.querySelector('#btn-quick-demo')?.addEventListener('click', async () => {
      const demo = await ensureDemoScholarAccount();
      ctx.onAuthenticated(demo, `Welcome to the Demo Tour, ${demo.fullName}! (PIN: 1234)`);
    });

    container.querySelectorAll('.quick-account-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate('login', { username: btn.dataset.username });
      });
    });
  }

  function renderSignUpView(container, ctx) {
    let selectedMethod = 'password';
    let selectedAvatar = Lumina.AVATAR_CATALOG[0].id;
    let selectedStrap = '#3b5bdb';

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="grid-2" style="align-items: start; gap: var(--space-8);">
          <div class="glass-card" style="padding: var(--space-6);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4);">
              <span class="pill-badge pill-badge--glow">New Scholar Pass</span>
              <button type="button" class="btn-glass btn-sm" data-nav="welcome">← Back</button>
            </div>
            <h1 style="font-family: var(--font-display); font-size: 1.85rem; font-weight: 800; margin-bottom: 6px;">Create Your 3D Student Account</h1>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: var(--space-5);">
              Personalize your identity card and choose whichever login credential feels most comfortable.
            </p>

            <form id="signup-form" novalidate>
              <div class="grid-2" style="gap: var(--space-3);">
                <div class="form-group">
                  <label class="form-label" for="su-fullname">Student Full Name *</label>
                  <input class="input-3d" id="su-fullname" name="fullName" type="text" maxlength="40" placeholder="e.g., Aarav Sharma" required autocomplete="name" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="su-username">Unique Username / Login ID *</label>
                  <input class="input-3d" id="su-username" name="username" type="text" maxlength="24" placeholder="e.g., aarav_08" required autocomplete="username" />
                </div>
              </div>

              <div class="grid-2" style="gap: var(--space-3);">
                <div class="form-group">
                  <label class="form-label" for="su-class">Select Class (Class 2 – 12) *</label>
                  <select class="select-3d" id="su-class" name="classNum" required>
                    ${Lumina.CLASS_LIST.map((c) => `<option value="${c}" ${c === 8 ? 'selected' : ''}>Class ${c}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="su-section">Section & School (Optional)</label>
                  <div style="display: grid; grid-template-columns: 74px 1fr; gap: 8px;">
                    <input class="input-3d" id="su-section" name="section" type="text" maxlength="2" placeholder="A" value="A" aria-label="Section" />
                    <input class="input-3d" id="su-school" name="schoolName" type="text" maxlength="48" placeholder="DAV Public School (Optional)" aria-label="Optional school name" />
                  </div>
                </div>
              </div>

              <div class="form-group">
                <span class="form-label" id="avatar-picker-label">Choose Your 3D Avatar Emblem</span>
                <div class="avatar-picker-grid" role="radiogroup" aria-labelledby="avatar-picker-label">
                  ${Lumina.AVATAR_CATALOG.map((av, idx) => `
                    <button type="button" class="avatar-choice ${idx === 0 ? 'is-selected' : ''}" data-avatar="${av.id}" role="radio" aria-checked="${idx === 0}" title="${av.label}">
                      ${av.svg}
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="form-group">
                <span class="form-label">Preferred Login Method (Your Choice!)</span>
                <div class="segmented-tabs" role="tablist" aria-label="Preferred login method">
                  <button type="button" class="segmented-tab is-active" data-method="password">Password</button>
                  <button type="button" class="segmented-tab" data-method="pin">4-Digit PIN</button>
                  <button type="button" class="segmented-tab" data-method="dob">Date of Birth</button>
                  <button type="button" class="segmented-tab" data-method="none">Username Only</button>
                </div>
                <div id="credential-field-slot" style="margin-top: var(--space-3);"></div>
              </div>

              <div class="form-error" id="signup-error" role="alert" aria-live="polite"></div>

              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); margin-top: var(--space-4);">
                <button type="submit" class="btn-3d btn-3d--mint btn-lg" style="flex: 1;">
                  Mint My 3D Student ID & Enter
                </button>
              </div>

              <p style="margin-top: var(--space-4); font-size: 0.86rem; color: var(--text-muted); text-align: center;">
                Already have a student ID?
                <button type="button" data-nav="login" style="color: var(--color-cyan); font-weight: 700; text-decoration: underline;">Log in here</button>
              </p>
            </form>
          </div>

          <div style="display: flex; flex-direction: column; gap: var(--space-4);">
            <div class="visual-3d-frame glass-card tilt-3d" style="padding: 8px;">
              <img src="./assets/images/id-card-showcase.jpg" alt="3D Student ID Lanyard Inspiration" style="border-radius: 18px; max-height: 290px; object-fit: cover;" />
              <div style="padding: var(--space-4);">
                <span class="pill-badge pill-badge--glow" style="margin-bottom: 8px;">Instant 3D Lanyard Pass</span>
                <h3 style="font-family: var(--font-display); font-size: 1.2rem; margin-bottom: 6px;">Your Personal Hanging 3D Identity Card</h3>
                <p style="font-size: 0.86rem; color: var(--text-secondary);">
                  As soon as you sign up, your custom 3D acrylic student lanyard hangs at the top of your dashboard — complete with physics swing and flip-side barcode!
                </p>
                <div style="margin-top: 12px; display: flex; align-items: center; gap: 10px;">
                  <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 700;">Strap Color:</span>
                  ${['#3b5bdb', '#7c3aed', '#0891b2', '#e11d48', '#059669'].map((col, idx) => `
                    <button type="button" class="strap-swatch" data-strap="${col}" aria-label="Select strap color ${col}" style="width: 24px; height: 24px; border-radius: 50%; background: ${col}; border: 2px solid ${idx === 0 ? '#ffffff' : 'transparent'};"></button>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="glass-card" style="padding: var(--space-4);">
              <strong style="display: block; font-size: 0.9rem; margin-bottom: 4px;">🔒 Student-Safe Local Prototype</strong>
              <p style="font-size: 0.8rem; color: var(--text-muted);">
                No email, phone number, or home address is ever asked. Credentials are salted and hashed locally and never stored in plain text.
              </p>
            </div>
          </div>
        </div>
      </section>
    `;

    const credSlot = container.querySelector('#credential-field-slot');
    const errorEl = container.querySelector('#signup-error');

    function renderCredentialInput() {
      errorEl.textContent = '';
      if (selectedMethod === 'password') {
        credSlot.innerHTML = `
          <label class="form-label" for="su-secret">Create a Password (min 4 characters)</label>
          <input class="input-3d" id="su-secret" type="password" minlength="4" placeholder="Enter your chosen password" autocomplete="new-password" />
        `;
      } else if (selectedMethod === 'pin') {
        credSlot.innerHTML = `
          <label class="form-label" for="su-secret">Create a 4-Digit PIN</label>
          <input class="input-3d" id="su-secret" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" placeholder="e.g., 2580" />
        `;
      } else if (selectedMethod === 'dob') {
        credSlot.innerHTML = `
          <label class="form-label" for="su-secret">Date of Birth (Used only as your login key, hashed locally)</label>
          <input class="input-3d" id="su-secret" type="date" />
        `;
      } else {
        credSlot.innerHTML = `
          <p class="form-hint" style="padding: 0.65rem 0.9rem; border-radius: 12px; background: var(--surface-glass-soft); border: 1px solid var(--border-glass);">
            Quick Mode active — you can log in anytime using just your unique username without typing a password or PIN.
          </p>
        `;
      }
    }
    renderCredentialInput();

    container.querySelectorAll('.segmented-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        selectedMethod = tab.dataset.method;
        container.querySelectorAll('.segmented-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
        renderCredentialInput();
      });
    });

    container.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAvatar = btn.dataset.avatar;
        container.querySelectorAll('.avatar-choice').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-checked', String(active));
        });
      });
    });

    container.querySelectorAll('.strap-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        selectedStrap = sw.dataset.strap;
        container.querySelectorAll('.strap-swatch').forEach((s) => {
          s.style.borderColor = s === sw ? '#ffffff' : 'transparent';
        });
      });
    });

    container.querySelector('#signup-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.textContent = '';

      const fullName = container.querySelector('#su-fullname').value.trim();
      const username = container.querySelector('#su-username').value.trim();
      const classNum = Number(container.querySelector('#su-class').value);
      const section = container.querySelector('#su-section').value.trim() || 'A';
      const schoolName = container.querySelector('#su-school').value.trim();
      const secretVal = container.querySelector('#su-secret')?.value?.trim() || '';

      if (fullName.length < 2) {
        errorEl.textContent = 'Please enter your full name (at least 2 characters).';
        return;
      }
      if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
        errorEl.textContent = 'Username should be 3–24 characters using letters, numbers, underscores, or dots.';
        return;
      }
      if (Lumina.findAccountByUsername(username)) {
        errorEl.textContent = `The username "${username}" is already registered. Try adding your class or lucky number!`;
        return;
      }
      if (selectedMethod === 'password' && secretVal.length < 4) {
        errorEl.textContent = 'Please choose a password with at least 4 characters (or switch to Username Only).';
        return;
      }
      if (selectedMethod === 'pin' && !/^\d{4}$/.test(secretVal)) {
        errorEl.textContent = 'Please enter an exact 4-digit numeric PIN (like 1234 or 4820).';
        return;
      }
      if (selectedMethod === 'dob' && !secretVal) {
        errorEl.textContent = 'Please select your date of birth to use it as your login credential.';
        return;
      }

      try {
        let credentialSalt = '';
        let credentialHash = '';
        let hashAlgo = 'none';
        if (selectedMethod !== 'none') {
          credentialSalt = generateSaltHex();
          const derived = await deriveSaltedHash(secretVal, credentialSalt);
          credentialHash = derived.hash;
          hashAlgo = derived.algo;
        }

        const account = Lumina.createStudentAccount({
          fullName,
          username,
          classNum,
          section,
          schoolName,
          avatarId: selectedAvatar,
          strapColor: selectedStrap,
          authMethod: selectedMethod,
          credentialSalt,
          credentialHash,
          hashAlgo
        });

        Lumina.saveSession(account.studentId, true);
        ctx.onAuthenticated(account, `Welcome aboard, ${account.fullName}! Your 3D ID Card is ready.`);
      } catch (err) {
        errorEl.textContent = err.message || 'Could not create account. Please check your details.';
      }
    });
  }

  function renderLoginView(container, ctx, params = {}) {
    const accounts = Lumina.getAllAccounts();
    const prefillUser = params.username || (accounts[0]?.username ?? '');

    container.innerHTML = `
      <section class="stage-view stage-enter-3d">
        <div class="grid-2" style="align-items: center; gap: var(--space-8); max-width: 1080px; margin: 0 auto;">
          <div class="glass-card" style="padding: var(--space-6);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4);">
              <span class="pill-badge pill-badge--glow">Scholar Access</span>
              <button type="button" class="btn-glass btn-sm" data-nav="welcome">← Welcome</button>
            </div>
            <h1 style="font-family: var(--font-display); font-size: 1.9rem; font-weight: 800; margin-bottom: 6px;">Welcome Back, Scholar!</h1>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: var(--space-5);">
              Enter your username and credential to restore your personal dashboard and learning streak.
            </p>

            ${accounts.length > 0 ? `
              <div style="margin-bottom: var(--space-4);">
                <span class="form-label">Switch Saved Account</span>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${accounts.map((acc) => {
                    const av = Lumina.getAvatarById(acc.avatarId);
                    return `
                      <button type="button" class="btn-glass btn-sm login-switch-chip" data-user="${escapeAttr(acc.username)}">
                        <span style="width: 20px; height: 20px; display: inline-flex;">${av.svg}</span>
                        <span>${escapeHtml(acc.fullName)} <small style="opacity:0.75;">(Cl. ${acc.classNum})</small></span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <form id="login-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="li-username">Student Username / Login ID</label>
                <input class="input-3d" id="li-username" type="text" value="${escapeAttr(prefillUser)}" placeholder="Enter your username" required autocomplete="username" />
              </div>

              <div class="form-group" id="li-secret-wrap">
                <label class="form-label" id="li-secret-label" for="li-secret">Password / PIN / Date of Birth</label>
                <input class="input-3d" id="li-secret" type="password" placeholder="Enter your chosen credential" autocomplete="current-password" />
                <p class="form-hint" id="li-method-hint"></p>
              </div>

              <label style="display: inline-flex; align-items: center; gap: 10px; cursor: pointer; font-size: 0.88rem; color: var(--text-secondary); margin-bottom: var(--space-4);">
                <input type="checkbox" id="li-remember" checked style="width: 18px; height: 18px; accent-color: var(--color-electric-blue);" />
                <span>Remember me on this browser</span>
              </label>

              <div class="form-error" id="login-error" role="alert" aria-live="polite"></div>

              <button type="submit" class="btn-3d btn-lg" style="width: 100%; margin-top: var(--space-2);">
                Unlock My 3D Dashboard
              </button>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: var(--space-4); font-size: 0.85rem; color: var(--text-muted);">
                <span>New here? <button type="button" data-nav="signup" style="color: var(--color-cyan); font-weight: 700; text-decoration: underline;">Sign Up</button></span>
                <button type="button" id="li-demo-btn" style="color: var(--color-mint); font-weight: 700;">Try Demo Account →</button>
              </div>
            </form>
          </div>

          <div class="visual-3d-frame glass-card tilt-3d" style="padding: 10px;">
            <img src="./assets/images/cosmic-quiz-quest.jpg" alt="Cosmic Quiz Adventure" style="border-radius: 18px; aspect-ratio: 4/3; object-fit: cover;" />
            <div style="padding: var(--space-4);">
              <span class="pill-badge pill-badge--streak" style="margin-bottom: 8px;">🔥 Daily Learning Streaks</span>
              <h3 style="font-family: var(--font-display); font-size: 1.25rem; margin-bottom: 6px;">Pick Up Right Where You Left Off</h3>
              <p style="font-size: 0.88rem; color: var(--text-secondary);">
                Every student account maintains its own separate quiz history, XP level, subject accuracy bars, and unlocked 3D trophies.
              </p>
            </div>
          </div>
        </div>
      </section>
    `;

    const userInp = container.querySelector('#li-username');
    const secretWrap = container.querySelector('#li-secret-wrap');
    const secretLabel = container.querySelector('#li-secret-label');
    const secretInp = container.querySelector('#li-secret');
    const hintEl = container.querySelector('#li-method-hint');
    const errorEl = container.querySelector('#login-error');

    function adaptSecretFieldForUser() {
      const acc = Lumina.findAccountByUsername(userInp.value);
      errorEl.textContent = '';
      if (!acc) {
        secretWrap.style.display = 'block';
        secretLabel.textContent = 'Password / PIN';
        secretInp.type = 'password';
        secretInp.placeholder = 'Enter your credential';
        hintEl.textContent = '';
        return;
      }
      if (acc.authMethod === 'none') {
        secretWrap.style.display = 'none';
        secretInp.value = '';
      } else if (acc.authMethod === 'pin') {
        secretWrap.style.display = 'block';
        secretLabel.textContent = 'Enter Your 4-Digit PIN';
        secretInp.type = 'password';
        secretInp.inputMode = 'numeric';
        secretInp.placeholder = '••••';
        hintEl.textContent = `Account "@${acc.username}" uses a 4-digit PIN.${acc.username === 'alex_dav' ? ' (Demo PIN: 1234)' : ''}`;
      } else if (acc.authMethod === 'dob') {
        secretWrap.style.display = 'block';
        secretLabel.textContent = 'Enter Your Date of Birth';
        secretInp.type = 'date';
        hintEl.textContent = `Account "@${acc.username}" uses Date of Birth verification.`;
      } else {
        secretWrap.style.display = 'block';
        secretLabel.textContent = 'Enter Your Password';
        secretInp.type = 'password';
        secretInp.placeholder = 'Enter your password';
        hintEl.textContent = `Account "@${acc.username}" is protected by password.`;
      }
    }

    adaptSecretFieldForUser();
    userInp.addEventListener('input', adaptSecretFieldForUser);

    container.querySelectorAll('.login-switch-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        userInp.value = chip.dataset.user;
        secretInp.value = '';
        adaptSecretFieldForUser();
        secretInp.focus();
      });
    });

    container.querySelector('#li-demo-btn')?.addEventListener('click', async () => {
      const demo = await ensureDemoScholarAccount();
      ctx.onAuthenticated(demo, `Logged into Demo Scholar (${demo.fullName})!`);
    });

    container.querySelector('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const remember = container.querySelector('#li-remember').checked;
      const res = await verifyStudentLogin(userInp.value, secretInp.value, remember);
      if (!res.ok) {
        errorEl.textContent = res.error;
        return;
      }
      ctx.onAuthenticated(res.account, `Welcome back, ${res.account.fullName}!`);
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
    generateSaltHex,
    deriveSaltedHash,
    verifyStudentLogin,
    ensureDemoScholarAccount,
    renderWelcomeView,
    renderSignUpView,
    renderLoginView
  });
})((window.Lumina = window.Lumina || {}));
