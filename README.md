# Qwise 3D — Student Quiz, 1,200-Question Bank & Personalized Certificate Platform

**Qwise 3D** is a responsive 3D educational quiz and learning studio for students from **Class 2 to Class 12**, built using only **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — with zero frontend frameworks and zero external runtime dependencies.

---

## 1. Core Highlights

- **Complete 1,200-Question Academic Quiz Bank (`js/data/questions.js`)**:
  - **1,200 unique multiple-choice questions** across Classes 2–12 (`110` in Class 2, `109` each in Classes 3–12).
  - Balanced evenly across three difficulty tiers: **400 `easy`**, **400 `difficult`**, and **400 `hard`** questions.
  - Covers **15 age-appropriate subjects**: Mathematics, English, Science, Physics, Chemistry, Biology, Social Science, History, Geography, Civics, Economics, Hindi, Sanskrit, Computer Science, and General Knowledge.
  - Supports **5, 6, 10, and 15 question** quiz lengths with dynamic 1-point-per-correct scoring (`(score / totalQuestions) * 100`).
  - **Syllabus Notice**: Questions constitute a curriculum-aligned academic draft following standard Indian / DAV school topic progressions and require school-level syllabus verification before use as official exam material.
- **Personalized Certificate Generation & Download System**:
  - Preserves the original cosmic *Certificate of Achievement* artwork (`assets/images/certificate-template.jpg`, `1024 × 764` landscape) at **2× Retina resolution (`2048 × 1528`)**.
  - Dynamically renders the logged-in student's registered name (auto-scaling long names cleanly), Class, Subject, Quiz Title, Achievement Rank, Score/Percentage, Completion Date, and unique **Certificate ID** (`QW-CERT-YYYY-XXXXXX`).
  - **Direct High-Resolution Landscape PDF Download**: Exports standards-compliant `application/pdf` files named `Qwise_Certificate_StudentName_QuizTitle.pdf` using a built-in native `DCTDecode` PDF 1.4 encoder (also compatible with `window.jspdf` if loaded) — zero external CDN dependency required!
  - **Mobile Web Share Support**: Uses the standard `navigator.share` / `navigator.canShare` File API on Android and iOS browsers so students can share or save certificates via their device's native Share Sheet, falling back to direct PDF download when unsupported.
  - **MY CERTIFICATES Vault**: Dedicated Dashboard section and `#certificates` gallery page strictly isolated per `studentId` in `localStorage`.
- **Signature 3D Experience**:
  - Hanging 3D Student ID Card with woven lanyard strap, metallic clip, pointer tilt/swing, and 180° flip.
  - Custom inward 3D Fold / Clap / Ghost-Trail question transitions.
  - Works **both** via manual `index.html` double-click (`file://`) AND live on **Vercel (`https://`)**.

---

## 2. Project Structure

```text
Quiz Application/
├── index.html
├── vercel.json
├── README.md
├── assets/
│   ├── icons/logo.svg
│   └── images/                        # 10 visual world assets + certificate-template.jpg
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   ├── components.css                 # Includes 3D Certificate showcase & gallery styles
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── storage.js                     # Per-student accounts, attempts & QW-CERT-YYYY-XXXXXX records
│   ├── auth.js                        # Salted Web Crypto PBKDF2 credential verification
│   ├── certificate.js                 # Certificate metadata, filename & modal preview
│   ├── certificate-generator.js       # 2048x1528 template canvas renderer, PDF 1.4 encoder & Web Share
│   ├── certificate-gallery.js         # MY CERTIFICATES dashboard section & gallery view
│   ├── dashboard.js
│   ├── quiz.js                        # 5/6/10/15 question setup, strict filtering & 3D quiz engine
│   ├── results.js                     # 1-pt scoring summary & embedded 3D certificate preview
│   ├── history.js
│   ├── achievements.js
│   └── data/
│       ├── questions.js               # Pure ES module exporting 1,200 unique questions
│       ├── syllabus.js                # 15-subject configurable syllabus mapping
│       └── certificate-template-data.js
├── data/
│   └── questions.js                   # file:// fallback mirror + getQuizQuestions() selector
└── scripts/
    └── validate-questions.js          # Automated 1,200-question validation suite
```

---

## 3. Running & Validating

### Validate the 1,200-Question Bank
```bash
node scripts/validate-questions.js
```

### Run Locally or Deploy to Vercel
- **Direct Local Opening**: Double-click `index.html` in your browser (`file://`), or serve via `python -m http.server 8080`.
- **Vercel Static Deployment**: Import the repository on **vercel.com** (Framework Preset: `Other`, Build Command: *empty*, Output Directory: `.`).

---

## 4. LocalStorage & Security Notes

- Passwords, PINs, and DOB credentials are salted and hashed locally via the Web Crypto API (`PBKDF2-SHA256`) and never stored in plain text. Note that `localStorage` authentication is intended for a client-side local prototype and is inspectable via browser DevTools on a shared device.
- Certificate records store lightweight metadata per `studentId` (`QW-CERT-YYYY-XXXXXX`) and regenerate crisp PDFs on demand without bloating `localStorage` with raw binary files.
