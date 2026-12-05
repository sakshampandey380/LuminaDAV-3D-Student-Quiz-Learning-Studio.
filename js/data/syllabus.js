/**
 * Qwise Configurable Class 2 - Class 12 Syllabus Architecture
 * Dynamically maps all 15 academic subjects and chapters aligned with the 1,200-question bank.
 */
(function (Lumina) {
  'use strict';

  const CLASS_LIST = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const CLASS_WINGS = {
    primary: {
      id: 'primary',
      name: 'Primary Wing',
      classes: [2, 3, 4, 5],
      tagline: 'Playful foundations in numbers, language, nature & digital literacy',
      gradient: 'linear-gradient(135deg, #fb7185 0%, #a855f7 52%, #38bdf8 100%)',
      accent: '#fb7185',
      banner: './assets/images/cosmic-quiz-quest.jpg'
    },
    middle: {
      id: 'middle',
      name: 'Middle Wing',
      classes: [6, 7, 8],
      tagline: 'Deepening analytical inquiry across sciences, humanities & classical languages',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 52%, #2dd4bf 100%)',
      accent: '#3b82f6',
      banner: './assets/images/island-adventure-map.jpg'
    },
    secondary: {
      id: 'secondary',
      name: 'Secondary Wing',
      classes: [9, 10],
      tagline: 'Structured conceptual mastery, reasoning & board readiness',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 52%, #6366f1 100%)',
      accent: '#06b6d4',
      banner: './assets/images/stacked-3d-cards.jpg'
    },
    senior: {
      id: 'senior',
      name: 'Senior Secondary Wing',
      classes: [11, 12],
      tagline: 'Advanced scholarship in calculus, physics, chemistry, biology, computing & economics',
      gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%)',
      accent: '#10b981',
      banner: './assets/images/cyber-hud-analytics.jpg'
    }
  };

  const SUBJECT_ICONS = {
    'mathematics': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/></svg>`,
    'science': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.4a2 2 0 0 1-.5 1.3L4.7 16a3 3 0 0 0 2.3 5h10a3 3 0 0 0 2.3-5l-4.8-6.3a2 2 0 0 1-.5-1.3V3"/><path d="M7 15h10"/></svg>`,
    'physics': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/></svg>`,
    'chemistry': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31"/><path d="M14 9.3V2"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>`,
    'biology': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="m17 6-2.5-2.5"/><path d="m7 18 2.5 2.5"/></svg>`,
    'english': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6"/><path d="M9 11h4"/></svg>`,
    'social-science': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/></svg>`,
    'history': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
    'geography': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    'civics': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/></svg>`,
    'economics': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    'hindi': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16"/><path d="M9 6v12"/><path d="M15 6v5a3 3 0 0 1-6 0"/><path d="M15 13a3 3 0 1 1 0 6H9"/></svg>`,
    'sanskrit': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8-4.3-4.1 5.9-.9L12 3z"/></svg>`,
    'computer-science': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polyline points="9 9 7 11 9 13"/><polyline points="15 9 17 11 15 13"/></svg>`,
    'general-knowledge': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>`
  };

  const SUBJECT_CATALOG = {
    'mathematics': {
      id: 'mathematics',
      name: 'Mathematics',
      color: '#3b82f6',
      glow: 'rgba(59, 130, 246, 0.45)',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      description: 'Numbers, algebra, geometry, calculus & logical problem solving'
    },
    'science': {
      id: 'science',
      name: 'Science',
      color: '#10b981',
      glow: 'rgba(16, 185, 129, 0.45)',
      gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
      description: 'Living systems, matter, forces, light & scientific inquiry'
    },
    'physics': {
      id: 'physics',
      name: 'Physics',
      color: '#06b6d4',
      glow: 'rgba(6, 182, 212, 0.45)',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)',
      description: 'Mechanics, optics, electricity, magnetism, thermodynamics & modern physics'
    },
    'chemistry': {
      id: 'chemistry',
      name: 'Chemistry',
      color: '#14b8a6',
      glow: 'rgba(20, 184, 166, 0.45)',
      gradient: 'linear-gradient(135deg, #14b8a6 0%, #10b981 100%)',
      description: 'Atomic structure, bonding, reactions, equilibrium & organic chemistry'
    },
    'biology': {
      id: 'biology',
      name: 'Biology',
      color: '#22c55e',
      glow: 'rgba(34, 197, 94, 0.45)',
      gradient: 'linear-gradient(135deg, #22c55e 0%, #059669 100%)',
      description: 'Cell biology, human & plant physiology, genetics, biotech & ecology'
    },
    'english': {
      id: 'english',
      name: 'English',
      color: '#8b5cf6',
      glow: 'rgba(139, 92, 246, 0.45)',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
      description: 'Grammar, comprehension, vocabulary, rhetoric & writing skills'
    },
    'social-science': {
      id: 'social-science',
      name: 'Social Science',
      color: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.45)',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
      description: 'History, geography, resources, civic life & democratic institutions'
    },
    'history': {
      id: 'history',
      name: 'History',
      color: '#f97316',
      glow: 'rgba(249, 115, 22, 0.45)',
      gradient: 'linear-gradient(135deg, #f97316 0%, #e11d48 100%)',
      description: 'World revolutions, modern history, heritage & cultural transformations'
    },
    'geography': {
      id: 'geography',
      name: 'Geography',
      color: '#0ea5e9',
      glow: 'rgba(14, 165, 233, 0.45)',
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #10b981 100%)',
      description: 'Landforms, rivers, monsoon climate, resources & population geography'
    },
    'civics': {
      id: 'civics',
      name: 'Civics',
      color: '#6366f1',
      glow: 'rgba(99, 102, 241, 0.45)',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      description: 'Constitutional governance, federalism, rights & democratic processes'
    },
    'economics': {
      id: 'economics',
      name: 'Economics',
      color: '#eab308',
      glow: 'rgba(234, 179, 8, 0.45)',
      gradient: 'linear-gradient(135deg, #eab308 0%, #f97316 100%)',
      description: 'Microeconomics, macroeconomics, banking, union budget & Indian economy'
    },
    'hindi': {
      id: 'hindi',
      name: 'Hindi',
      color: '#fb7185',
      glow: 'rgba(251, 113, 133, 0.45)',
      gradient: 'linear-gradient(135deg, #fb7185 0%, #f43f5e 100%)',
      description: 'Vyakaran, sandhi, samas, alankar, muhavare & shabd sampada'
    },
    'sanskrit': {
      id: 'sanskrit',
      name: 'Sanskrit',
      color: '#ec4899',
      glow: 'rgba(236, 72, 153, 0.45)',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
      description: 'Subhashitani, lakar, vibhakti, pratyaya & classical Sanskrit grammar'
    },
    'computer-science': {
      id: 'computer-science',
      name: 'Computer Science',
      color: '#22d3ee',
      glow: 'rgba(34, 211, 238, 0.45)',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
      description: 'Hardware, algorithms, HTML/CSS, Python, SQL, stacks & networking'
    },
    'general-knowledge': {
      id: 'general-knowledge',
      name: 'General Knowledge',
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.45)',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
      description: 'India, national symbols, space missions, inventions & world awareness'
    }
  };

  // Configurable default subjects per class (matches 1,200-question bank)
  const CLASS_SUBJECTS_MAP = {
    2: ['mathematics', 'english', 'science', 'hindi', 'computer-science', 'general-knowledge'],
    3: ['mathematics', 'english', 'science', 'hindi', 'computer-science', 'general-knowledge'],
    4: ['mathematics', 'english', 'science', 'hindi', 'computer-science', 'general-knowledge'],
    5: ['mathematics', 'english', 'science', 'hindi', 'computer-science', 'general-knowledge'],
    6: ['mathematics', 'science', 'english', 'social-science', 'hindi', 'sanskrit', 'computer-science'],
    7: ['mathematics', 'science', 'english', 'social-science', 'hindi', 'sanskrit', 'computer-science'],
    8: ['mathematics', 'science', 'english', 'social-science', 'hindi', 'sanskrit', 'computer-science'],
    9: ['mathematics', 'physics', 'chemistry', 'biology', 'english', 'history', 'geography'],
    10: ['mathematics', 'physics', 'chemistry', 'biology', 'english', 'civics', 'computer-science'],
    11: ['mathematics', 'physics', 'chemistry', 'biology', 'computer-science', 'economics', 'english'],
    12: ['mathematics', 'physics', 'chemistry', 'biology', 'computer-science', 'economics', 'english']
  };

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function subjectNameToId(nameOrId) {
    if (!nameOrId) return 'mathematics';
    const raw = String(nameOrId).trim().toLowerCase();
    if (SUBJECT_CATALOG[raw]) return raw;
    const found = Object.values(SUBJECT_CATALOG).find((s) => s.name.toLowerCase() === raw);
    return found ? found.id : slugify(raw);
  }

  function getWingForClass(classNum) {
    const n = Number(classNum) || 6;
    if (n <= 5) return CLASS_WINGS.primary;
    if (n <= 8) return CLASS_WINGS.middle;
    if (n <= 10) return CLASS_WINGS.secondary;
    return CLASS_WINGS.senior;
  }

  function getSubjectMeta(subjectIdOrName) {
    const id = subjectNameToId(subjectIdOrName);
    const base = SUBJECT_CATALOG[id] || SUBJECT_CATALOG['mathematics'];
    return {
      ...base,
      icon: SUBJECT_ICONS[base.id] || SUBJECT_ICONS['mathematics']
    };
  }

  function getChaptersForClassSubject(classNum, subjectIdOrName) {
    const n = Math.min(12, Math.max(2, Number(classNum) || 6));
    const meta = getSubjectMeta(subjectIdOrName);
    const bank = Array.isArray(Lumina.questionBank) ? Lumina.questionBank : [];

    const matchingQuestions = bank.filter(
      (q) => q.class === n && q.subject.toLowerCase() === meta.name.toLowerCase()
    );

    const chapterMap = new Map();
    for (const q of matchingQuestions) {
      if (!chapterMap.has(q.chapter)) {
        chapterMap.set(q.chapter, { easy: 0, medium: 0, hard: 0, total: 0 });
      }
      const stat = chapterMap.get(q.chapter);
      const dKey = q.difficulty === 'difficult' ? 'medium' : q.difficulty;
      stat[dKey] = (stat[dKey] || 0) + 1;
      stat.total++;
    }

    const chapters = [];
    // First card: Full Subject Mastery Challenge (supports 5, 6, 10, 15 questions!)
    chapters.push({
      id: `c${n}-${meta.id}-all`,
      slug: 'all',
      chapterFilter: 'all',
      number: 1,
      classNum: n,
      subjectId: meta.id,
      subjectName: meta.name,
      title: `Complete ${meta.name} Challenge`,
      subtitle: `Class ${n} • Full Subject Pool`,
      topics: [`${matchingQuestions.length} Questions`, 'Easy • Medium • Hard', 'Supports 5, 6, 10 & 15 Qs'],
      difficulties: ['easy', 'medium', 'hard'],
      questionCount: matchingQuestions.length,
      estimatedMinutes: 8
    });

    let unitIdx = 2;
    for (const [chapterName, stat] of chapterMap.entries()) {
      const slug = slugify(chapterName);
      chapters.push({
        id: `c${n}-${meta.id}-${slug}`,
        slug,
        chapterFilter: chapterName,
        number: unitIdx++,
        classNum: n,
        subjectId: meta.id,
        subjectName: meta.name,
        title: chapterName,
        subtitle: `Class ${n} • Topic Unit`,
        topics: [`${stat.total} Questions`, `Easy: ${stat.easy}`, `Medium: ${stat.medium}`, `Hard: ${stat.hard}`],
        difficulties: ['easy', 'medium', 'hard'],
        questionCount: stat.total,
        estimatedMinutes: 6
      });
    }

    return chapters;
  }

  function getSubjectsForClass(classNum) {
    const n = Math.min(12, Math.max(2, Number(classNum) || 6));
    const subjectIds = CLASS_SUBJECTS_MAP[n] || CLASS_SUBJECTS_MAP[6];
    const bank = Array.isArray(Lumina.questionBank) ? Lumina.questionBank : [];

    return subjectIds.map((subjectId) => {
      const meta = getSubjectMeta(subjectId);
      const chapters = getChaptersForClassSubject(n, subjectId);
      const totalQuestions = bank.filter(
        (q) => q.class === n && q.subject.toLowerCase() === meta.name.toLowerCase()
      ).length;
      return {
        ...meta,
        icon: SUBJECT_ICONS[subjectId],
        chapterCount: chapters.length,
        totalQuestions,
        chapters
      };
    });
  }

  function getChapterById(classNum, subjectIdOrName, chapterId) {
    const list = getChaptersForClassSubject(classNum, subjectIdOrName);
    if (!chapterId) return list[0] || null;
    return (
      list.find((c) => c.id === chapterId || c.chapterFilter === chapterId || c.slug === chapterId) ||
      list[0] ||
      null
    );
  }

  const AVATAR_CATALOG = [
    {
      id: 'astro-bot',
      label: 'Astro Bot',
      bg: 'linear-gradient(135deg, #38bdf8, #6366f1)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="url(#a1)"/><defs><linearGradient id="a1" x1="8" y1="8" x2="56" y2="56"><stop stop-color="#38BDF8"/><stop offset="1" stop-color="#4F46E5"/></linearGradient></defs><line x1="32" y1="10" x2="32" y2="18" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="9" r="3.5" fill="#FDE047"/><rect x="16" y="18" width="32" height="26" rx="11" fill="#F8FAFC"/><rect x="21" y="24" width="22" height="12" rx="6" fill="#0F172A"/><circle cx="27" cy="30" r="2.8" fill="#22D3EE"/><circle cx="37" cy="30" r="2.8" fill="#22D3EE"/><path d="M26 49h12l3 6H23l3-6z" fill="#E2E8F0"/></svg>`
    },
    {
      id: 'nova-owl',
      label: 'Nova Owl',
      bg: 'linear-gradient(135deg, #a855f7, #ec4899)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#7C3AED"/><path d="M18 24c0-7 6-12 14-12s14 5 14 12v18c0 6-6 10-14 10s-14-4-14-10V24z" fill="#F3E8FF"/><circle cx="25" cy="28" r="6" fill="#1E1B4B"/><circle cx="39" cy="28" r="6" fill="#1E1B4B"/><circle cx="26" cy="27" r="2.2" fill="#FDE047"/><circle cx="40" cy="27" r="2.2" fill="#FDE047"/><polygon points="32,31 28,37 36,37" fill="#FB923C"/></svg>`
    },
    {
      id: 'prism-fox',
      label: 'Prism Fox',
      bg: 'linear-gradient(135deg, #fb7185, #f59e0b)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#EA580C"/><polygon points="16,14 26,24 16,32" fill="#FDBA74"/><polygon points="48,14 38,24 48,32" fill="#FDBA74"/><path d="M16 26h32L32 50 16 26z" fill="#FFF7ED"/><circle cx="26" cy="31" r="2.6" fill="#0F172A"/><circle cx="38" cy="31" r="2.6" fill="#0F172A"/><circle cx="32" cy="44" r="3" fill="#0F172A"/></svg>`
    },
    {
      id: 'quantum-atom',
      label: 'Quantum Orb',
      bg: 'linear-gradient(135deg, #06b6d4, #10b981)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#0F172A"/><ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(30 32 32)" stroke="#22D3EE" stroke-width="2.5"/><ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(-30 32 32)" stroke="#34D399" stroke-width="2.5"/><ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(90 32 32)" stroke="#A78BFA" stroke-width="2.5"/><circle cx="32" cy="32" r="6" fill="#FDE047"/></svg>`
    },
    {
      id: 'starlight-rocket',
      label: 'Star Cruiser',
      bg: 'linear-gradient(135deg, #3b82f6, #ec4899)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#1E1B4B"/><path d="M32 12c8 7 10 18 10 26H22c0-8 2-19 10-26z" fill="#F8FAFC"/><circle cx="32" cy="28" r="5" fill="#38BDF8"/><path d="M22 33l-6 7h6v-7zM42 33l6 7h-6v-7z" fill="#FB7185"/><path d="M27 38h10l-5 12-5-12z" fill="#FBBF24"/></svg>`
    },
    {
      id: 'emerald-sprout',
      label: 'Eco Guardian',
      bg: 'linear-gradient(135deg, #10b981, #84cc16)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#065F46"/><rect x="18" y="24" width="28" height="22" rx="10" fill="#ECFDF5"/><circle cx="27" cy="34" r="3" fill="#064E3B"/><circle cx="37" cy="34" r="3" fill="#064E3B"/><path d="M28 40c2 2 6 2 8 0" stroke="#059669" stroke-width="2.5" stroke-linecap="round"/><path d="M32 24v-8c0-4 6-6 10-4-1 5-5 8-10 8" fill="#34D399"/><path d="M32 20c-4-4-9-3-10 1 3 3 7 3 10-1z" fill="#6EE7B7"/></svg>`
    },
    {
      id: 'scholar-cap',
      label: 'Qwise Laureate',
      bg: 'linear-gradient(135deg, #6366f1, #fbbf24)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#312E81"/><polygon points="32,16 52,26 32,36 12,26" fill="#A5B4FC"/><path d="M20 30v10c0 4 6 7 12 7s12-3 12-7V30l-12 6-12-6z" fill="#6366F1"/><path d="M48 27v14" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="42" r="3" fill="#FDE047"/></svg>`
    },
    {
      id: 'nebula-brain',
      label: 'Mind Spark',
      bg: 'linear-gradient(135deg, #8b5cf6, #38bdf8)',
      svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="#2E1065"/><path d="M22 36a9 9 0 0 1 2-17 10 10 0 0 1 18 0 9 9 0 0 1 2 17c-2 5-6 8-11 8s-9-3-11-8z" fill="#C084FC"/><path d="M32 21l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6z" fill="#FFFFFF"/></svg>`
    }
  ];

  function getAvatarById(avatarId) {
    return AVATAR_CATALOG.find((a) => a.id === avatarId) || AVATAR_CATALOG[0];
  }

  const VISUAL_WORLDS_GALLERY = [
    {
      id: 'cosmic-cert',
      title: 'Official Cosmic Certificates',
      subtitle: 'Personalized PDF & mobile shareable awards',
      image: './assets/images/certificate-template.jpg',
      route: 'certificates',
      accent: '#fde047'
    },
    {
      id: 'holo-desk',
      title: 'Holographic Study Studio',
      subtitle: 'AI-guided mastery rings & live XP telemetry',
      image: './assets/images/hero-holo-desk.jpg',
      route: 'dashboard',
      accent: '#8b5cf6'
    },
    {
      id: 'acrylic-id',
      title: '3D Acrylic Student Lanyard',
      subtitle: 'Interactive swinging physical identity pass',
      image: './assets/images/id-card-showcase.jpg',
      route: 'profile',
      accent: '#3b82f6'
    },
    {
      id: 'cosmic-quest',
      title: 'Cosmic Constellation Quests',
      subtitle: 'Primary Wing (Class 2-5) star-hopping quizzes',
      image: './assets/images/cosmic-quiz-quest.jpg',
      route: 'classes',
      accent: '#a855f7'
    },
    {
      id: 'island-map',
      title: 'Isometric Discovery Islands',
      subtitle: 'Middle Wing (Class 6-8) adventure progression',
      image: './assets/images/island-adventure-map.jpg',
      route: 'classes',
      accent: '#2dd4bf'
    },
    {
      id: 'stacked-cards',
      title: 'Layered 3D Course Decks',
      subtitle: 'Secondary Wing (Class 9-10) smart study cards',
      image: './assets/images/stacked-3d-cards.jpg',
      route: 'subjects',
      accent: '#ec4899'
    },
    {
      id: 'sky-courses',
      title: 'Moonlit Sky Sanctuary',
      subtitle: 'Atmospheric subject hub with quick Ctrl+K search',
      image: './assets/images/sky-sanctuary-bg.jpg',
      route: 'subjects',
      accent: '#38bdf8'
    },
    {
      id: 'milo-badges',
      title: 'Crystal Trophy Vault',
      subtitle: '3D medallions, streaks & XP scholar ranks',
      image: './assets/images/milo-gamified-badges.jpg',
      route: 'achievements',
      accent: '#fbbf24'
    },
    {
      id: 'cyber-hud',
      title: 'Neon HUD Analytics',
      subtitle: 'Precision accuracy rings & score trajectory splines',
      image: './assets/images/cyber-hud-analytics.jpg',
      route: 'history',
      accent: '#22d3ee'
    },
    {
      id: 'planet-journey',
      title: 'Planetary Chapter Orbit',
      subtitle: 'Unlock star ratings across every syllabus unit',
      image: './assets/images/space-planet-journey.jpg',
      route: 'chapters',
      accent: '#818cf8'
    },
    {
      id: 'pearl-aurora',
      title: 'Pearl Aurora Glass Theme',
      subtitle: 'Calming pastel daylight mode in Settings',
      image: './assets/images/pastel-glass-dashboard.jpg',
      route: 'settings',
      accent: '#f472b6'
    }
  ];

  Object.assign(Lumina, {
    CLASS_LIST,
    CLASS_WINGS,
    SUBJECT_ICONS,
    SUBJECT_CATALOG,
    CLASS_SUBJECTS_MAP,
    AVATAR_CATALOG,
    VISUAL_WORLDS_GALLERY,
    subjectNameToId,
    getWingForClass,
    getSubjectsForClass,
    getSubjectMeta,
    getChaptersForClassSubject,
    getChapterById,
    getAvatarById
  });
})((window.Lumina = window.Lumina || {}));
