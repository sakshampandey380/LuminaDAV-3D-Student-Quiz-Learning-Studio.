# Qwise 3D — Student Quiz, 7,290-Question Chapter Bank & Personalized Certificate Studio

**Qwise 3D** is a responsive 3D educational quiz and learning platform for students from **Class 2 to Class 12**, built using only **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — with zero frontend frameworks and zero external runtime dependencies.

---

## 1. Core Highlights

- **Complete 7,290-Question Chapter-Complete Academic Quiz Bank (`js/data/questions.js`)**:
  - **7,290 unique multiple-choice questions** across **162 chapters** and **15 subjects** for **Classes 2–12**.
  - **Every single chapter** across every class and subject includes **45 unique questions** (**15 `easy`**, **15 `difficult`**, and **15 `hard`**) — so **Start 3D Quiz Now** is **always enabled** for every chapter, every difficulty level (`Easy`, `Difficult`, `Hard`, combos, and `All Levels`), and every question count (`5`, `6`, `10`, `15`, or custom counts).
  - Supports **single-chapter**, **multi-chapter**, and **full-subject** selection with strict class, subject, chapter, and difficulty accuracy.
  - **Syllabus Notice**: Questions constitute a curriculum-aligned academic draft following standard Indian / DAV school topic progressions and require school-level syllabus verification before use as official exam material.
- **Personalized Certificate Generation & Download System**:
  - **Standard Subject Quizzes (100% All-Correct Rule)**: Official Mastery Certificates are issued **only** when the participant answers every question correctly (`100%`); otherwise, the Results page displays the warning `"Try to complete all correct to get certificate"` with instant retry and review actions.
  - **15-Question Multi-Subject Mixed Challenge (`#challenge`)**: Students select **3 or 4 subjects** strictly from their active class (`Class 2` to `Class 12`) to take **15 mixed class-wise questions** and receive a personalized **Progress & Thinking Ability Certificate** displaying **Progress Marks (`X/15`)**, **Progress Rate & Growth**, **Subject Mastery Breakdown**, and **Thinking Ability Rating**.
  - Preserves the original cosmic *Certificate of Achievement* artwork (`assets/images/certificate-template.jpg`, `1024 × 764` landscape) at **2× Retina resolution (`2048 × 1528`)**.
  - **Direct High-Resolution Landscape PDF Download**: Exports standards-compliant `application/pdf` files named `Qwise_Certificate_StudentName_QuizTitle.pdf` using a built-in native `DCTDecode` PDF 1.4 encoder — zero external CDN dependency required.
  - **Mobile Web Share Support**: Uses the standard `navigator.share` / `navigator.canShare` File API on Android and iOS browsers with automatic PDF download fallback on desktop browsers.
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
│   ├── components.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── storage.js                     # Per-student accounts, attempts, telemetry & QW-CERT records
│   ├── auth.js                        # Salted Web Crypto PBKDF2 credential verification
│   ├── certificate.js                 # 100% eligibility gate, warning banner & modal preview
│   ├── certificate-generator.js       # 2048x1528 template canvas renderer, PDF 1.4 encoder & Web Share
│   ├── certificate-gallery.js         # MY CERTIFICATES dashboard section & gallery view
│   ├── dashboard.js
│   ├── quiz.js                        # Multi-chapter/multi-level setup, 15-Q Challenge & 3D quiz engine
│   ├── results.js                     # Scoring summary, cognitive telemetry & certificate/warning cards
│   ├── history.js
│   ├── achievements.js
│   └── data/
│       ├── questions.js               # Pure ES module exporting 7,290 unique chapter-scoped questions
│       ├── syllabus.js                # 15-subject configurable syllabus mapping
│       └── certificate-template-data.js
├── data/
│   └── questions.js                   # file:// fallback mirror + flexible chapter/level selectors
└── scripts/
    └── validate-questions.js          # Automated question bank validation suite
```

---

## 3. Running & Validating

### Validate the Question Bank
```bash
node scripts/validate-questions.js
```

### Run Locally or Deploy to Vercel
- **Direct Local Opening**: Double-click `index.html` in your browser (`file://`), or serve via `python -m http.server 8080`.
- **Vercel Static Deployment**: Import the repository on **vercel.com** (Framework Preset: `Other`, Build Command: *empty*, Output Directory: `.`).

---

## 4. LocalStorage & Security Notes

- Passwords, PINs, and DOB credentials are salted and hashed locally via the Web Crypto API (`PBKDF2-SHA256`) and never stored in plain text. Note that `localStorage` authentication is intended for a client-side prototype and is inspectable via browser DevTools on a shared device.
- Certificate records store lightweight metadata per `studentId` (`QW-CERT-YYYY-XXXXXX`) and regenerate crisp PDFs on demand without bloating `localStorage`.
