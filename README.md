# LuminaDAV 3D — Student Quiz & Learning Application

A lightweight, portable, visually rich **3D Student Quiz & Learning Studio** built exclusively with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — zero frontend frameworks, zero build steps, zero required extensions, and zero external chart libraries.

Designed for school students from **Class 2 to Class 12** around a configurable **DAV School Syllabus** structure across Primary, Middle, Secondary, and Senior Secondary wings.

---

## 1. Key Features

- **Zero-Install Direct Browser Execution (`file://`) + Instant Vercel Deployment (`https://`)**:
  - Double-click `index.html` directly from your folder to run manually in Chrome, Edge, Firefox, Brave, or Safari — **no VS Code extensions, no Python/Node server, and no downloads required**.
  - Deploy the exact same folder directly to **Vercel**, **Netlify**, or **GitHub Pages** with zero build configuration (`vercel.json` included).
- **15-Page Interactive SPA Flow**:
  1. Animated 3D Welcome / Landing Screen
  2. Student Sign Up (Flexible login method: Password, 4-digit PIN, Date of Birth, or Username-Only)
  3. Student Login + Quick Account Switcher + Instant Demo Tour
  4. Personalized Student Dashboard
  5. Class Selection (Class 2 to Class 12 across 4 School Wings)
  6. Subject Selection Hub (with search & `All / Recent / Alphabetical` filters)
  7. 3D Planetary Chapter Orbit Selection (with star ratings)
  8. Quiz Instructions & Difficulty/Timer Briefing
  9. Live 3D Quiz Interface (keyboard shortcuts `1–4` / `A–D`, Skip, Mark for Review, palette navigator, countdown timer)
  10. Animated Quiz Results Screen (circular SVG progress ring & non-shaming motivational feedback)
  11. Detailed Answer Review Screen (per-question breakdown & explanations)
  12. Quiz History & Pure-SVG Academic Progress Charts (filters by Subject, Class, Date, Performance)
  13. Gamified 3D Achievements & XP Level Vault (10 dynamic medallions)
  14. Student Profile & Interactive Hanging 3D ID Studio
  15. Application Settings & 4 Visual 3D Themes (`Nebula Violet`, `Sky Sanctuary`, `Cyber HUD`, `Pearl Aurora`)
- **Hanging 3D Student ID Card**: Suspended from a woven fabric lanyard strap with metallic swivel clip, translucent acrylic border, decorative stripes, pointer-driven 3D swing/tilt, and 180° flip to inspect back-side scholar stats and barcode.
- **Custom 3D Quiz Question Transition**: Uses `perspective`, `transform-style: preserve-3d`, `rotateY`, `rotateX`, `scale`, `blur`, and radial glow flash so outgoing questions fold/pull inward with a ghost trail while the next question unfolds smoothly from the center.

---

## 2. Project Structure

```text
Quiz Application/
├── index.html
├── vercel.json         # Zero-config Vercel static deployment rules
├── README.md
├── assets/
│   ├── icons/
│   │   └── logo.svg
│   └── images/         # 10 visual world & 3D showcase assets
├── css/
│   ├── reset.css       # Accessible reset & focus styles
│   ├── variables.css   # CSS variables & 4 complete visual themes
│   ├── layout.css      # Shell, ambient 3D backdrop, sidebar, mobile dock
│   ├── components.css  # 3D crystal buttons, glass cards, hanging 3D ID card, quiz UI
│   ├── animations.css  # 3D page fold/clap quiz transitions, lanyard physics, reduced-motion
│   └── responsive.css  # Mobile, tablet, laptop & desktop breakpoints
├── js/
│   ├── app.js          # App bootstrap, 3D pointer tilt, particle canvas, Ctrl+K search, audio chimes
│   ├── router.js       # Hash router across all 15 views
│   ├── storage.js      # Per-student isolated localStorage manager & progress engine
│   ├── auth.js         # Salted Web Crypto PBKDF2 hashing (with file:// fallback), Sign Up & Login
│   ├── dashboard.js    # Student dashboard & SVG progress ring
│   ├── quiz.js         # Class/Subject/Chapter views & 3D quiz engine
│   ├── results.js      # Animated results & per-question answer review
│   ├── history.js      # Filtered quiz history & pure-SVG trajectory/accuracy charts
│   ├── achievements.js # XP levels, 10 achievement badges, 3D ID studio & settings
│   └── data/
│       └── syllabus.js # Configurable Class 2–12 wings, subjects, chapters & avatars
└── data/
    └── questions.js    # Clearly labeled sample practice question bank (Classes 2–12)
```

---

## 3. How to Run Locally & Deploy on Vercel

### Run Manually on Your Computer (No Downloads or Extensions Needed)
Simply open your file explorer, navigate to `Quiz Application`, and **double-click `index.html`** to open it directly in Chrome, Edge, Firefox, or Safari.

### Deploy Live on Vercel (For Mobile, Tablet & Public Sharing)
1. Push this `Quiz Application` folder to a GitHub repository (or install Vercel CLI / drag into Vercel).
2. Go to **https://vercel.com/new** and import the repository.
3. Leave **Framework Preset** as **Other** (no Build Command needed; Output Directory is `.`).
4. Click **Deploy** — your responsive 3D quiz website goes live immediately over `https://`!

---

## 4. How to Customize Syllabus & Questions

> **Note on Sample Questions**: All bundled questions are clearly labeled **Sample Practice Questions** aligned with general Class 2–12 progressions. They are not claimed to be official copyrighted DAV board papers.

### Adding a New Subject
1. Open `js/data/syllabus.js`.
2. Add an SVG icon string in `SUBJECT_ICONS` and metadata (`id`, `name`, `color`, `glow`, `gradient`, `description`) in `SUBJECT_CATALOG`.
3. Add chapter entries under the desired wing(s) (`primary`, `middle`, `secondary`, `senior`) in `BAND_CHAPTER_TEMPLATES`.

### Adding New Chapters
1. Open `js/data/syllabus.js` and locate `BAND_CHAPTER_TEMPLATES`.
2. Append a chapter object to the subject array:
   ```js
   {
     slug: 'light-shadows-mirrors',
     title: 'Light, Shadows & Reflections',
     topics: ['Luminous Objects', 'Pinhole Camera', 'Plane Mirrors'],
     difficulties: ['Easy', 'Medium', 'Hard']
   }
   ```
   Each chapter automatically receives a unique ID formatted as `c<ClassNumber>-<subjectId>-<slug>`.

### Adding Authentic Quiz Questions
1. Open `data/questions.js`.
2. **For an exact chapter**, add an array under `CUSTOM_CHAPTER_QUESTIONS`:
   ```js
   const CUSTOM_CHAPTER_QUESTIONS = {
     'c6-science-light-shadows-mirrors': [
       {
         id: 'dav-c6-sci-light-1',
         band: 'middle',
         subjectId: 'science',
         difficulty: 'Easy',
         question: 'Which object allows light to pass through it completely?',
         options: ['Wood', 'Clear glass', 'Cardboard', 'Stone'],
         correctIndex: 1,
         explanation: 'Transparent materials like clear glass allow light to pass through completely.'
       }
     ]
   };
   ```
3. **For a class wing & subject pool**, append items to `SAMPLE_QUESTION_BANK` with `band` (`'primary' | 'middle' | 'secondary' | 'senior'`), `subjectId`, `difficulty` (`'Easy' | 'Medium' | 'Hard'`), `question`, `options` (4 strings), `correctIndex` (`0–3`), and `explanation`.

---

## 5. How `localStorage` Works & Security Notice

- All persistent state is stored under `dav_lumina_3d_store_v1`, with active login state in `dav_lumina_3d_session_v1` (or `sessionStorage` when *Remember Me* is unchecked).
- **Strict Multi-Student Isolation**: `studentData[studentId]` stores each student's `selectedClass`, `xp`, `streak`, `attempts`, `unlockedAchievements`, `lastVisited`, and `settings` separately so one student's history never appears in another student's dashboard.
- **Credential Hashing**: Passwords, 4-digit PINs, and DOB credentials are **never stored in plain text**. On Vercel (`https://`) and `localhost`, credentials use **Web Crypto API `PBKDF2` (`SHA-256`, 60,000 iterations)** with a 16-byte random salt; on restricted `file://` contexts, they automatically fall back to a multi-round salted hash.
- **Prototype Security Disclaimer**: `localStorage`-based authentication is designed **only for a client-side local prototype**. Anyone with direct access to browser DevTools on a shared device can inspect or clear browser storage.

---

## 6. Current Limitations & Future Backend Possibilities

### Current Limitations
- Each visitor's accounts and quiz history live in their own browser storage unless exported via **Settings → Export My Progress (JSON)**.

### Future Backend Integration Possibilities
- Connect `js/storage.js` and `js/auth.js` to a cloud database (Supabase, Firebase, or PostgreSQL on Vercel) so students can log in across multiple devices.
- Add teacher portals to publish school-verified chapter quizzes live.
