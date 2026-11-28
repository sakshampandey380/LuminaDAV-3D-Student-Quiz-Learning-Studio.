/**
 * Configurable Class 2 - Class 12 Syllabus Architecture
 * Compatible with direct local browser opening (file://) AND Vercel static hosting (https://).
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
      tagline: 'Structured conceptual mastery, reasoning & exam readiness',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 52%, #6366f1 100%)',
      accent: '#06b6d4',
      banner: './assets/images/stacked-3d-cards.jpg'
    },
    senior: {
      id: 'senior',
      name: 'Senior Secondary Wing',
      classes: [11, 12],
      tagline: 'Advanced scholarship in calculus, sciences, computing & global affairs',
      gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%)',
      accent: '#10b981',
      banner: './assets/images/cyber-hud-analytics.jpg'
    }
  };

  const SUBJECT_ICONS = {
    'mathematics': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/></svg>`,
    'science': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.4a2 2 0 0 1-.5 1.3L4.7 16a3 3 0 0 0 2.3 5h10a3 3 0 0 0 2.3-5l-4.8-6.3a2 2 0 0 1-.5-1.3V3"/><path d="M7 15h10"/></svg>`,
    'english': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6"/><path d="M9 11h4"/></svg>`,
    'social-science': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/></svg>`,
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
      description: 'Numbers, patterns, geometry, algebra & logical problem solving'
    },
    'science': {
      id: 'science',
      name: 'Science',
      color: '#10b981',
      glow: 'rgba(16, 185, 129, 0.45)',
      gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
      description: 'Living systems, matter, forces, energy & scientific discovery'
    },
    'english': {
      id: 'english',
      name: 'English',
      color: '#8b5cf6',
      glow: 'rgba(139, 92, 246, 0.45)',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
      description: 'Grammar, comprehension, vocabulary & expressive writing'
    },
    'social-science': {
      id: 'social-science',
      name: 'Social Science',
      color: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.45)',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
      description: 'History, geography, civics, economics & heritage'
    },
    'hindi': {
      id: 'hindi',
      name: 'Hindi',
      color: '#fb7185',
      glow: 'rgba(251, 113, 133, 0.45)',
      gradient: 'linear-gradient(135deg, #fb7185 0%, #f43f5e 100%)',
      description: 'Vyakaran, shabdavali, muhavare & sahitya bodh'
    },
    'sanskrit': {
      id: 'sanskrit',
      name: 'Sanskrit',
      color: '#ec4899',
      glow: 'rgba(236, 72, 153, 0.45)',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
      description: 'Subhashitani, shabda-roop, dhatu-roop & classical wisdom'
    },
    'computer-science': {
      id: 'computer-science',
      name: 'Computer Science',
      color: '#06b6d4',
      glow: 'rgba(6, 182, 212, 0.45)',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
      description: 'Digital systems, algorithms, coding, web & cyber safety'
    },
    'general-knowledge': {
      id: 'general-knowledge',
      name: 'General Knowledge',
      color: '#6366f1',
      glow: 'rgba(99, 102, 241, 0.45)',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
      description: 'India, space, inventions, environment & world awareness'
    }
  };

  const BAND_CHAPTER_TEMPLATES = {
    primary: {
      'mathematics': [
        { slug: 'numbers-place-value', title: 'Numbers & Place Value', topics: ['Place Value', 'Comparison', 'Number Patterns'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'operations-mental-math', title: 'Addition, Subtraction & Multiplication', topics: ['Carry & Borrow', 'Times Tables', 'Word Stories'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'shapes-measurement', title: 'Shapes, Time & Measurement', topics: ['2D & 3D Shapes', 'Clock Reading', 'Length & Weight'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'fractions-money', title: 'Fractions & Everyday Money', topics: ['Halves & Quarters', 'Rupees & Paise', 'Smart Shopping'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'science': [
        { slug: 'plants-animals', title: 'World of Plants & Animals', topics: ['Parts of a Plant', 'Habitats', 'Food Habits'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'human-body-health', title: 'Our Body, Food & Hygiene', topics: ['Sense Organs', 'Balanced Diet', 'Healthy Habits'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'water-air-weather', title: 'Air, Water & Weather Cycles', topics: ['Water Cycle', 'Clean Air', 'Seasons'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'english': [
        { slug: 'nouns-pronouns-verbs', title: 'Naming & Action Words', topics: ['Nouns', 'Pronouns', 'Action Verbs'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'sentences-punctuation', title: 'Sentences, Articles & Punctuation', topics: ['A / An / The', 'Capital Letters', 'Tenses'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'vocabulary-opposites', title: 'Synonyms, Opposites & Reading', topics: ['Antonyms', 'Word Meanings', 'Story Clues'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'hindi': [
        { slug: 'varna-matra-shabd', title: 'Varna, Matra aur Shabd Rachna', topics: ['Swar & Vyanjan', 'Matra Gyan', 'Sahi Vartani'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'sangya-kriya-vilom', title: 'Sangya, Kriya aur Vilom Shabd', topics: ['Naam Wale Shabd', 'Vilom Shabd', 'Paryayvachi'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'computer-science': [
        { slug: 'parts-of-computer', title: 'Parts of a Computer & Smart Machines', topics: ['CPU, Monitor, Mouse', 'Input vs Output', 'Uses of Computers'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'keyboard-paint-safety', title: 'Keyboard Keys, Tux Paint & Safe Use', topics: ['Special Keys', 'Drawing Tools', 'Healthy Posture'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'general-knowledge': [
        { slug: 'india-symbols-festivals', title: 'Incredible India & National Symbols', topics: ['National Emblem', 'Festivals', 'Monuments'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'solar-system-wonders', title: 'Solar System & Nature Wonders', topics: ['Planets', 'Oceans', 'Animal Records'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ]
    },

    middle: {
      'mathematics': [
        { slug: 'integers-rational-numbers', title: 'Integers, Fractions & Rational Numbers', topics: ['Number Line', 'Properties', 'Simplification'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'algebraic-expressions', title: 'Algebraic Expressions & Linear Equations', topics: ['Variables', 'Identities', 'Solving Equations'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'geometry-mensuration', title: 'Triangles, Angles & Mensuration', topics: ['Angle Sum', 'Perimeter & Area', 'Pythagoras Property'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'ratio-percent-data', title: 'Ratio, Percentage & Data Handling', topics: ['Profit & Loss', 'Simple Interest', 'Mean & Median'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'science': [
        { slug: 'nutrition-cells-life', title: 'Nutrition, Cells & Living Organisms', topics: ['Photosynthesis', 'Cell Organelles', 'Respiration'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'acids-metals-changes', title: 'Acids, Bases, Metals & Chemical Changes', topics: ['Indicators', 'Neutralization', 'Physical vs Chemical'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'motion-force-light', title: 'Force, Motion, Light & Electricity', topics: ['Speed & Time', 'Reflection', 'Electric Circuits'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'english': [
        { slug: 'tenses-voice-modals', title: 'Tenses, Modals & Active-Passive Voice', topics: ['Perfect Tenses', 'Modal Auxiliaries', 'Voice Transformation'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'clauses-reported-speech', title: 'Reported Speech, Prepositions & Idioms', topics: ['Direct-Indirect', 'Phrasal Verbs', 'Idiomatic Usage'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'social-science': [
        { slug: 'earth-resources-climate', title: 'Our Earth, Resources & Natural Vegetation', topics: ['Layers of Earth', 'Renewable Resources', 'Atmosphere'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'indian-history-heritage', title: 'Ancient, Medieval & Modern Indian Heritage', topics: ['Civilizations', 'Cultural Synthesis', 'Reform Movements'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'democracy-constitution', title: 'Constitution, Democracy & Civic Life', topics: ['Fundamental Rights', 'Parliament', 'Local Governance'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'hindi': [
        { slug: 'vyakaran-sandhi-samas', title: 'Sandhi, Upsarg-Pratyay aur Muhavare', topics: ['Swar Sandhi', 'Upsarg & Pratyay', 'Lokoktiyan'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'karak-kal-vakya', title: 'Karak, Kaal aur Vakya Bhed', topics: ['Karak Chinh', 'Kaal Parivartan', 'Shuddh Vakya'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'sanskrit': [
        { slug: 'subhashitani-avyaya', title: 'Subhashitani, Avyaya & Sankhya Gyanam', topics: ['Shloka Arth', 'Sanskrit Numbers', 'Avyaya Padani'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'dhatu-vibhakti-roop', title: 'Dhatu Roop (Lat/Lrit) & Vibhakti Prayog', topics: ['Path/Gam Dhatu', 'Karta-Karma', 'Pratyaya'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'computer-science': [
        { slug: 'html-algorithms-python', title: 'Algorithms, Flowcharts, HTML5 & Python Intro', topics: ['Tags & Attributes', 'Flowchart Symbols', 'Variables & Loops'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'networking-cyber-ethics', title: 'Computer Networks & Cyber Safety', topics: ['LAN/WAN', 'Strong Passwords', 'Digital Footprint'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'general-knowledge': [
        { slug: 'science-space-missions', title: 'ISRO Missions, Inventions & Scientific Pioneers', topics: ['Chandrayaan & Aditya-L1', 'Nobel Laureates', 'Breakthroughs'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'world-geography-biosphere', title: 'World Capitals, Rivers & Biosphere Reserves', topics: ['National Parks', 'Continents', 'Sustainable Goals'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ]
    },

    secondary: {
      'mathematics': [
        { slug: 'polynomials-quadratics', title: 'Polynomials, Linear Pairs & Quadratic Equations', topics: ['Zeroes of Polynomials', 'Discriminant', 'Factorization'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'triangles-trigonometry', title: 'Coordinate Geometry, Triangles & Trigonometry', topics: ['Distance Formula', 'Similarity', 'Trig Identities'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'probability-statistics-ap', title: 'Arithmetic Progressions, Surface Area & Probability', topics: ['nth Term', '3D Solids', 'Theoretical Probability'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'science': [
        { slug: 'chemical-reactions-carbon', title: 'Atoms, Chemical Reactions & Carbon Compounds', topics: ['Balancing Equations', 'pH Scale', 'Covalent Bonding'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'life-processes-genetics', title: 'Cell Biology, Life Processes & Heredity', topics: ['Circulation', 'Nervous Control', 'Mendelian Traits'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'laws-motion-optics-electricity', title: 'Laws of Motion, Gravitation, Optics & Ohm\'s Law', topics: ['Newton\'s Laws', 'Lenses & Mirrors', 'Series/Parallel Circuits'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'social-science': [
        { slug: 'nationalism-modern-world', title: 'Nationalism, Industrialization & Contemporary History', topics: ['Indian Freedom Struggle', 'Print Culture', 'Global Shifts'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'federalism-economics-resources', title: 'Federalism, Sectors of Economy & Resource Planning', topics: ['Power Sharing', 'GDP & Credit', 'Soil & Water Conservation'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'english': [
        { slug: 'determiners-modals-concord', title: 'Subject-Verb Concord, Modals & Reported Dialogue', topics: ['Error Correction', 'Editing', 'Narrative Reporting'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'poetic-devices-comprehension', title: 'Poetic Devices, Tone & Analytical Reading', topics: ['Metaphor & Alliteration', 'Inference', 'Formal Register'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'hindi': [
        { slug: 'samas-alankar-padbandh', title: 'Samas, Alankar, Padbandh aur Vakya Rupantaran', topics: ['Tatpurush & Bahuvrihi', 'Upma & Rupak', 'Mishra Vakya'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'sanskrit': [
        { slug: 'sandhi-pratyaya-anvaya', title: 'Sandhi, Samas, Pratyaya & वाच्य परिवर्तनम्', topics: ['Vyanjan/Visarga Sandhi', 'Ktva/Tumun', 'Vachya'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'computer-science': [
        { slug: 'python-data-cyber-sql', title: 'Python Control Flow, Web Protocols & Database Basics', topics: ['Lists & Loops', 'HTTPS & TCP/IP', 'Relational Tables'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'general-knowledge': [
        { slug: 'indian-polity-innovation', title: 'Global Summits, Climate Treaties & Tech Frontiers', topics: ['Renewable Energy', 'AI & Quantum Basics', 'Constitutional Bodies'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ]
    },

    senior: {
      'mathematics': [
        { slug: 'sets-functions-calculus', title: 'Sets, Relations, Limits, Continuity & Derivatives', topics: ['Domain & Range', 'Chain Rule', 'Maxima & Minima'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'integrals-vectors-matrices', title: 'Matrices, Determinants, Integrals & 3D Vectors', topics: ['Inverse Matrix', 'Definite Integrals', 'Dot & Cross Product'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'probability-bayes', title: 'Conditional Probability & Bayes\' Theorem', topics: ['Independent Events', 'Bayes Formula', 'Random Variables'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'science': [
        { slug: 'mechanics-electrostatics-optics', title: 'Kinematics, Electrostatics, Magnetism & Wave Optics', topics: ['Gauss\'s Law', 'Capacitance', 'Interference & Semiconductors'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'thermodynamics-electrochem-organic', title: 'Thermodynamics, Equilibrium, Electrochemistry & Organic', topics: ['Gibbs Energy', 'Nernst Equation', 'Aldehydes & Amines'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'molecular-genetics-biotech', title: 'Biomolecules, Molecular Inheritance & Biotechnology', topics: ['DNA Replication', 'PCR & Plasmids', 'Ecosystem Energy'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'english': [
        { slug: 'advanced-rhetoric-comprehension', title: 'Critical Reading, Rhetoric & Academic Synthesis', topics: ['Tone & Nuance', 'Figures of Speech', 'Argument Structure'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'computer-science': [
        { slug: 'python-dsa-stacks', title: 'Python Functions, File Handling & Stack Data Structures', topics: ['Recursion & Scope', 'CSV/Binary Files', 'LIFO Stack Operations'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'sql-joins-networks', title: 'Relational Algebra, SQL Joins & Network Topologies', topics: ['GROUP BY & HAVING', 'INNER/LEFT JOIN', 'OSI & Switching'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'social-science': [
        { slug: 'macroeconomics-indian-economy', title: 'Macroeconomics, National Income & Development Policy', topics: ['Fiscal & Monetary Policy', 'GDP Deflator', 'Sustainable Growth'], difficulties: ['Easy', 'Medium', 'Hard'] },
        { slug: 'constitutional-global-politics', title: 'Constitutional Philosophy & International Relations', topics: ['Judicial Review', 'Global Institutions', 'Modern Historiography'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ],
      'general-knowledge': [
        { slug: 'research-economics-space', title: 'Frontier Science, Economic Surveys & Global Governance', topics: ['Space Telescopes', 'Semiconductor Ecosystem', 'Biodiversity Hotspots'], difficulties: ['Easy', 'Medium', 'Hard'] }
      ]
    }
  };

  function getWingForClass(classNum) {
    const n = Number(classNum) || 6;
    if (n <= 5) return CLASS_WINGS.primary;
    if (n <= 8) return CLASS_WINGS.middle;
    if (n <= 10) return CLASS_WINGS.secondary;
    return CLASS_WINGS.senior;
  }

  function getChaptersForClassSubject(classNum, subjectId) {
    const n = Number(classNum) || 6;
    const wing = getWingForClass(n);
    const bandTemplates = BAND_CHAPTER_TEMPLATES[wing.id] || BAND_CHAPTER_TEMPLATES.middle;
    const rawChapters = bandTemplates[subjectId] || [];

    return rawChapters.map((ch, idx) => ({
      id: `c${n}-${subjectId}-${ch.slug}`,
      slug: ch.slug,
      number: idx + 1,
      classNum: n,
      subjectId,
      title: `${ch.title}`,
      subtitle: `Class ${n} • Unit ${idx + 1}`,
      topics: ch.topics,
      difficulties: ch.difficulties,
      estimatedMinutes: 6
    }));
  }

  function getSubjectsForClass(classNum) {
    const wing = getWingForClass(classNum);
    const templates = BAND_CHAPTER_TEMPLATES[wing.id] || BAND_CHAPTER_TEMPLATES.middle;
    return Object.keys(templates).map((subjectId) => {
      const meta = SUBJECT_CATALOG[subjectId];
      const chapters = getChaptersForClassSubject(classNum, subjectId);
      return {
        ...meta,
        icon: SUBJECT_ICONS[subjectId],
        chapterCount: chapters.length,
        chapters
      };
    });
  }

  function getSubjectMeta(subjectId) {
    const base = SUBJECT_CATALOG[subjectId] || SUBJECT_CATALOG['mathematics'];
    return {
      ...base,
      icon: SUBJECT_ICONS[base.id]
    };
  }

  function getChapterById(classNum, subjectId, chapterId) {
    const list = getChaptersForClassSubject(classNum, subjectId);
    return list.find((c) => c.id === chapterId) || list[0] || null;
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
      label: 'DAV Laureate',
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
    AVATAR_CATALOG,
    VISUAL_WORLDS_GALLERY,
    getWingForClass,
    getSubjectsForClass,
    getSubjectMeta,
    getChaptersForClassSubject,
    getChapterById,
    getAvatarById
  });
})((window.Lumina = window.Lumina || {}));
