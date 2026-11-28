# LuminaDAV 3D — Student Quiz & Learning Studio

An immersive, gamified student learning and quiz application built with **HTML5, CSS3, and Vanilla JavaScript (ES6+)**. LuminaDAV 3D combines interactive quizzes, student profiles, academic progress tracking, achievements, and a polished 3D visual experience in a responsive browser-based learning environment.

> **Project type:** Frontend / static web application  
> **Learning framework:** Configurable DAV-style syllabus structure  
> **Supported classes:** Class 2–12  
> **Backend:** Not required — student data is stored locally in the browser

---

## ✨ Highlights

- **15-page single-page application experience** with hash-based navigation.
- **Student registration and login** with multiple login options, including password, PIN, date of birth, and username-only mode.
- **Personalized student dashboard** with learning progress and quick access to activities.
- **Class selection from 2 to 12**, organized into Primary, Middle, Secondary, and Senior Secondary wings.
- **Subject and chapter exploration** with search and sorting/filtering options.
- **Interactive quiz experience** with multiple-choice questions, countdown timer, question palette, skip, and mark-for-review features.
- **Keyboard answer shortcuts** using `1–4` and `A–D`.
- **Quiz results and answer review** with explanations and score feedback.
- **Quiz history and academic analytics** including score trajectory and subject-wise accuracy charts rendered with SVG.
- **Gamification system** with XP, levels, learning streaks, and 10 achievement badges.
- **Interactive 3D student ID card** with lanyard, swing/tilt interaction, and a flip-to-view design.
- **Four visual themes:** Nebula Violet, Sky Sanctuary, Cyber HUD, and Pearl Aurora.
- **3D animations and motion effects** for transitions, cards, buttons, and quiz questions.
- **Responsive layouts** for mobile, tablet, laptop, and desktop.
- **Reduced-motion preference support** and accessible status announcements.
- **No frontend framework, package installation, or build process required.**

---

## 🧑‍🎓 Student Learning Journey

The application is organized into the following 15 views:

1. Welcome and animated landing screen
2. Student sign-up
3. Student login and account switcher
4. Student dashboard
5. Class selection (2–12)
6. Subject selection
7. Chapter selection
8. Quiz instructions
9. Live quiz
10. Quiz results
11. Answer review
12. Quiz history and progress
13. Achievements and XP
14. Student profile and 3D ID card
15. Settings and visual themes

The intended learning flow is:

**Sign in → Choose class → Select subject → Explore chapter → Take quiz → Review answers → Track progress → Unlock achievements**

---

## 🎮 Quiz Features

- Multiple-choice practice questions
- Easy, medium, and hard question levels
- Countdown timer with configurable settings
- Question navigation palette
- Skip and mark-for-review controls
- Keyboard-based answer selection
- Score calculation and percentage display
- Question-by-question answer review
- Explanations for sample questions
- Motivational result feedback

The repository includes a **sample practice question bank**. Question coverage and syllabus content can be expanded or customized in the data files.

---

## 🏆 Progress & Gamification

LuminaDAV 3D encourages consistent learning through:

- XP rewards and student levels
- Current and longest learning streaks
- Quiz attempt history
- Subject-wise accuracy
- Score progress charts
- Achievement unlocks
- Student profile and ID card statistics

Achievement examples include completing the first quiz, earning a perfect score, completing multiple quizzes, subject-based milestones, speed challenges, and maintaining learning streaks.

---

## 🎨 3D Interface & Design

The interface uses a layered visual system featuring:

- Glassmorphism and translucent cards
- Perspective-based 3D transforms
- Animated ambient background elements
- Floating orbs and particle effects
- 3D buttons and card tilt interactions
- Fold-and-unfold quiz question transitions
- Hanging student ID card with lanyard interaction
- Theme-based colors, gradients, and glow effects

The four available themes are:

- **Nebula Violet**
- **Sky Sanctuary**
- **Cyber HUD**
- **Pearl Aurora**

Animations are designed to enhance the experience while respecting reduced-motion settings.

---

## 🧰 Technology Stack

| Technology | Usage |
|---|---|
| HTML5 | Application structure and views |
| CSS3 | Layout, responsive design, themes, glassmorphism, and 3D effects |
| Vanilla JavaScript (ES6+) | Application logic, routing, authentication, quizzes, and state |
| Web Crypto API | Password hashing using PBKDF2 where supported |
| LocalStorage | Persistent student accounts, settings, quiz history, and progress |
| SessionStorage | Temporary session persistence |
| SVG | Icons, score rings, analytics charts, and visual elements |
| Canvas | Ambient particle effects |
| Vercel | Static deployment configuration |

No React, Vue, Angular, Node.js server, database server, or bundler is required to run the current version.

---

## 📁 Project Structure

```text
Quiz Application/
├── index.html
├── README.md
├── vercel.json
├── assets/
│   ├── icons/
│   │   └── logo.svg
│   └── images/
│       ├── cosmic-quiz-quest.jpg
│       ├── cyber-hud-analytics.jpg
│       ├── hero-holo-desk.jpg
│       ├── id-card-showcase.jpg
│       ├── island-adventure-map.jpg
│       ├── milo-gamified-badges.jpg
│       ├── pastel-glass-dashboard.jpg
│       ├── sky-sanctuary-bg.jpg
│       ├── space-planet-journey.jpg
│       └── stacked-3d-cards.jpg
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
│   ├── storage.js
│   ├── auth.js
│   ├── dashboard.js
│   ├── quiz.js
│   ├── results.js
│   ├── history.js
│   ├── achievements.js
│   └── data/
│       └── syllabus.js
└── data/
    └── questions.js
```

### Main modules

- `app.js` — application bootstrap, global interactions, ambient effects, search, and sound.
- `router.js` — hash-based navigation and route handling.
- `storage.js` — local student data, settings, sessions, quiz attempts, and progress.
- `auth.js` — registration, login, and credential handling.
- `dashboard.js` — student dashboard and progress overview.
- `quiz.js` — class, subject, chapter, and quiz experience.
- `results.js` — quiz results and answer review.
- `history.js` — quiz history, filters, and SVG analytics.
- `achievements.js` — XP, badges, profile, 3D ID card, and settings.
- `js/data/syllabus.js` — class wings, subjects, chapters, and student avatars.
- `data/questions.js` — sample practice question bank.

---

## 🚀 Run Locally

### Option 1: Open directly

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html`.
4. Use a modern browser such as Chrome, Edge, Firefox, or Safari.

The application is designed to support direct `file://` execution. Some browser APIs or features may behave differently depending on browser security restrictions.

### Option 2: Run with a local static server

If you prefer a local development server, use the VS Code Live Server extension or any static file server. No compilation is needed.

---

## 🌐 Deploy to Vercel

1. Push the project to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com/).
3. Select **Add New → Project**.
4. Import the GitHub repository.
5. Set the framework preset to **Other**.
6. Leave the build command empty.
7. Set the output directory to `.` if required.
8. Deploy.

The included `vercel.json` provides static deployment settings. You can also deploy the static project to services such as Netlify or GitHub Pages.

---

## 🗃️ Data & Privacy Notes

- Student accounts, quiz attempts, settings, streaks, XP, and achievements are stored in the browser's local storage.
- Session information may use session storage or local storage depending on the remember-me option.
- The current application does **not** include a remote backend, cloud database, or cross-device synchronization.
- Clearing browser storage can remove locally saved student information and progress.
- Browser-local authentication is suitable for a learning/demo project, not as a substitute for production server-side authentication.
- Avoid entering real sensitive personal information into a public demo.

---

## 🧩 Customization

### Add or edit questions

Update `data/questions.js`. The question bank contains sample practice questions and is designed to be extended with additional classes, subjects, difficulty levels, and explanations.

### Customize syllabus content

Edit `js/data/syllabus.js` to modify class wings, subjects, chapters, and related syllabus data.

### Customize the interface

- Theme variables and colors: `css/variables.css`
- Layout and navigation: `css/layout.css`
- Reusable visual components: `css/components.css`
- Animations and transitions: `css/animations.css`
- Responsive breakpoints: `css/responsive.css`

---

## 🛣️ Possible Future Improvements

- Backend API and database for secure, synchronized student accounts
- Teacher/admin dashboard and question management
- Cloud backup and cross-device progress sync
- Import/export of question banks
- More syllabus-aligned questions and chapter coverage
- Accessibility and usability testing across browsers
- Automated unit and end-to-end tests
- Production-grade authentication and account recovery

---

## 🤝 Contributing

Contributions, ideas, bug reports, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the application in a browser.
5. Submit a pull request with a clear explanation.

---

## 📄 License

No license file is currently included. Add a `LICENSE` file before explicitly granting others permission to use, modify, or redistribute this project. You may choose an appropriate open-source license such as MIT if that matches your intentions.

---

**LuminaDAV 3D — Make learning an adventure.**
