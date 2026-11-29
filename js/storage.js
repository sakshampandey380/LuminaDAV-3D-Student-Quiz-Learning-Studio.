/**
 * Qwise Defensive LocalStorage Data Architecture
 * Isolates accounts, quiz attempts, XP, streaks, settings, and personalized certificates per studentId.
 */
(function (Lumina) {
  'use strict';

  const STORAGE_KEY = 'dav_lumina_3d_store_v1';
  const SESSION_PERSIST_KEY = 'dav_lumina_3d_session_v1';
  const SESSION_TEMP_KEY = 'dav_lumina_3d_session_temp_v1';

  const DEFAULT_STUDENT_SETTINGS = {
    theme: 'nebula',
    reducedMotion: false,
    soundEffects: true,
    timerEnabled: true,
    defaultQuestionCount: 5
  };

  function getFreshRootStore() {
    return {
      version: 2,
      nextCertSeq: 1,
      accounts: [],
      studentData: {},
      globalSettings: {
        theme: 'nebula',
        reducedMotion: false
      }
    };
  }

  function getFreshStudentData(classNum = 6) {
    return {
      selectedClass: Number(classNum) || 6,
      xp: 0,
      streak: {
        current: 0,
        longest: 0,
        lastActiveDate: null,
        activeDates: []
      },
      attempts: [],
      certificates: [],
      unlockedAchievements: {},
      lastVisited: null,
      settings: { ...DEFAULT_STUDENT_SETTINGS }
    };
  }

  function readStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getFreshRootStore();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return getFreshRootStore();
      return {
        version: 2,
        nextCertSeq: Math.max(1, Number(parsed.nextCertSeq) || 1),
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        studentData: parsed.studentData && typeof parsed.studentData === 'object' ? parsed.studentData : {},
        globalSettings: {
          theme: parsed.globalSettings?.theme || 'nebula',
          reducedMotion: Boolean(parsed.globalSettings?.reducedMotion)
        }
      };
    } catch (err) {
      console.warn('Recovered from malformed localStorage state:', err);
      return getFreshRootStore();
    }
  }

  function writeStore(store) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch (err) {
      console.error('Unable to write to localStorage:', err);
      return false;
    }
  }

  function formatLocalDateKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getAllAccounts() {
    return readStore().accounts;
  }

  function findAccountByUsername(username) {
    if (!username) return null;
    const normalized = String(username).trim().toLowerCase();
    return getAllAccounts().find((acc) => acc.username.toLowerCase() === normalized) || null;
  }

  function getAccountById(studentId) {
    if (!studentId) return null;
    return getAllAccounts().find((acc) => acc.studentId === studentId) || null;
  }

  function createStudentAccount(accountInput) {
    const store = readStore();
    const normalizedUsername = String(accountInput.username).trim();

    if (store.accounts.some((a) => a.username.toLowerCase() === normalizedUsername.toLowerCase())) {
      throw new Error('This username is already taken. Please pick another unique login ID.');
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const studentId = `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const classNum = Math.min(12, Math.max(2, Number(accountInput.classNum) || 6));

    const account = {
      studentId,
      cardCode: `QW-${String(classNum).padStart(2, '0')}-${randomDigits}`,
      username: normalizedUsername,
      fullName: String(accountInput.fullName || normalizedUsername).trim(),
      classNum,
      section: String(accountInput.section || 'A').trim().toUpperCase().slice(0, 2) || 'A',
      schoolName: String(accountInput.schoolName || 'Qwise DAV Academy').trim() || 'Qwise DAV Academy',
      avatarId: accountInput.avatarId || 'astro-bot',
      strapColor: accountInput.strapColor || '#3b5bdb',
      authMethod: accountInput.authMethod || 'password',
      credentialSalt: accountInput.credentialSalt || '',
      credentialHash: accountInput.credentialHash || '',
      hashAlgo: accountInput.hashAlgo || 'pbkdf2-sha256',
      createdAt: new Date().toISOString()
    };

    store.accounts.push(account);
    store.studentData[studentId] = getFreshStudentData(classNum);
    store.studentData[studentId].settings.theme = store.globalSettings.theme || 'nebula';
    store.studentData[studentId].settings.reducedMotion = Boolean(store.globalSettings.reducedMotion);

    writeStore(store);
    return account;
  }

  function saveSession(studentId, rememberMe = true) {
    const payload = JSON.stringify({
      studentId,
      rememberMe: Boolean(rememberMe),
      loggedInAt: new Date().toISOString()
    });

    try {
      if (rememberMe) {
        window.localStorage.setItem(SESSION_PERSIST_KEY, payload);
        window.sessionStorage.removeItem(SESSION_TEMP_KEY);
      } else {
        window.sessionStorage.setItem(SESSION_TEMP_KEY, payload);
        window.localStorage.removeItem(SESSION_PERSIST_KEY);
      }
    } catch (err) {
      console.warn('Could not persist session:', err);
    }
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(SESSION_PERSIST_KEY);
      window.sessionStorage.removeItem(SESSION_TEMP_KEY);
    } catch {
      // Ignore storage clear errors
    }
  }

  function restoreSession() {
    try {
      const tempRaw = window.sessionStorage.getItem(SESSION_TEMP_KEY);
      const persistRaw = window.localStorage.getItem(SESSION_PERSIST_KEY);
      const raw = tempRaw || persistRaw;
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed?.studentId) return null;

      const account = getAccountById(parsed.studentId);
      if (!account) {
        clearSession();
        return null;
      }
      return account;
    } catch {
      return null;
    }
  }

  function getStudentState(studentId) {
    const store = readStore();
    const account = store.accounts.find((a) => a.studentId === studentId);
    if (!account) return null;

    if (!store.studentData[studentId]) {
      store.studentData[studentId] = getFreshStudentData(account.classNum);
      writeStore(store);
    }

    const data = store.studentData[studentId];
    return {
      account,
      selectedClass: Number(data.selectedClass) || account.classNum,
      xp: Number(data.xp) || 0,
      streak: {
        current: Number(data.streak?.current) || 0,
        longest: Number(data.streak?.longest) || 0,
        lastActiveDate: data.streak?.lastActiveDate || null,
        activeDates: Array.isArray(data.streak?.activeDates) ? data.streak.activeDates : []
      },
      attempts: Array.isArray(data.attempts) ? data.attempts : [],
      certificates: Array.isArray(data.certificates) ? data.certificates : [],
      unlockedAchievements: data.unlockedAchievements || {},
      lastVisited: data.lastVisited || null,
      settings: {
        ...DEFAULT_STUDENT_SETTINGS,
        ...(data.settings || {})
      }
    };
  }

  function updateStudentProfile(studentId, updates) {
    const store = readStore();
    const idx = store.accounts.findIndex((a) => a.studentId === studentId);
    if (idx === -1) return null;

    const current = store.accounts[idx];
    const nextClass = updates.classNum !== undefined
      ? Math.min(12, Math.max(2, Number(updates.classNum) || current.classNum))
      : current.classNum;

    store.accounts[idx] = {
      ...current,
      fullName: updates.fullName !== undefined ? String(updates.fullName).trim() || current.fullName : current.fullName,
      classNum: nextClass,
      section: updates.section !== undefined ? String(updates.section).trim().toUpperCase().slice(0, 2) || 'A' : current.section,
      schoolName: updates.schoolName !== undefined ? String(updates.schoolName).trim() || 'Qwise DAV Academy' : current.schoolName,
      avatarId: updates.avatarId || current.avatarId,
      strapColor: updates.strapColor || current.strapColor
    };

    if (!store.studentData[studentId]) {
      store.studentData[studentId] = getFreshStudentData(nextClass);
    }
    if (updates.selectedClass !== undefined) {
      store.studentData[studentId].selectedClass = Math.min(12, Math.max(2, Number(updates.selectedClass)));
    } else if (updates.classNum !== undefined) {
      store.studentData[studentId].selectedClass = nextClass;
    }

    writeStore(store);
    return store.accounts[idx];
  }

  function setSelectedClass(studentId, classNum) {
    const store = readStore();
    if (!store.studentData[studentId]) {
      store.studentData[studentId] = getFreshStudentData(classNum);
    }
    store.studentData[studentId].selectedClass = Math.min(12, Math.max(2, Number(classNum) || 6));
    writeStore(store);
  }

  function setLastVisited(studentId, visitInfo) {
    if (!studentId) return;
    const store = readStore();
    if (!store.studentData[studentId]) return;
    store.studentData[studentId].lastVisited = {
      ...(store.studentData[studentId].lastVisited || {}),
      ...visitInfo,
      updatedAt: new Date().toISOString()
    };
    writeStore(store);
  }

  function updateStudentSettings(studentId, partialSettings) {
    const store = readStore();
    if (studentId && store.studentData[studentId]) {
      store.studentData[studentId].settings = {
        ...DEFAULT_STUDENT_SETTINGS,
        ...(store.studentData[studentId].settings || {}),
        ...partialSettings
      };
    }
    if (partialSettings.theme) {
      store.globalSettings.theme = partialSettings.theme;
    }
    if (partialSettings.reducedMotion !== undefined) {
      store.globalSettings.reducedMotion = Boolean(partialSettings.reducedMotion);
    }
    writeStore(store);
  }

  function getGlobalSettings() {
    return readStore().globalSettings;
  }

  function updateDailyStreak(streakObj, todayKey) {
    const activeSet = new Set(Array.isArray(streakObj.activeDates) ? streakObj.activeDates : []);
    activeSet.add(todayKey);

    let current = Number(streakObj.current) || 0;
    const lastDate = streakObj.lastActiveDate;

    if (!lastDate) {
      current = 1;
    } else if (lastDate === todayKey) {
      current = Math.max(1, current);
    } else {
      const prev = new Date(`${lastDate}T00:00:00`);
      const now = new Date(`${todayKey}T00:00:00`);
      const diffDays = Math.round((now - prev) / 86400000);
      if (diffDays === 1) {
        current += 1;
      } else {
        current = 1;
      }
    }

    const longest = Math.max(Number(streakObj.longest) || 0, current);
    const sortedDates = Array.from(activeSet).sort().slice(-60);

    return {
      current,
      longest,
      lastActiveDate: todayKey,
      activeDates: sortedDates
    };
  }

  /**
   * Computes cognitive / thinking ability & per-subject mastery breakdown from quiz items.
   */
  function evaluateThinkingAndSubjectBreakdown(items = [], selectedSubjects = [], timeTakenSec = 0) {
    const tiers = {
      easy: { total: 0, correct: 0, weight: 1.0, label: 'Foundational Recall' },
      difficult: { total: 0, correct: 0, weight: 1.3, label: 'Analytical Application' },
      hard: { total: 0, correct: 0, weight: 1.6, label: 'Critical & Creative Thinking' }
    };

    const subjectMap = new Map();
    (Array.isArray(selectedSubjects) ? selectedSubjects : []).forEach((s) => {
      if (s) subjectMap.set(s, { subject: s, correct: 0, total: 0, percentage: 0 });
    });

    items.forEach((it) => {
      const diffKey = String(it.difficulty || 'easy').toLowerCase();
      const bucket = tiers[diffKey] || tiers.easy;
      bucket.total += 1;
      const isRight = it.selectedIndex !== null && it.selectedIndex !== undefined && it.selectedIndex === it.correctIndex;
      if (isRight) bucket.correct += 1;

      const subjName = it.subject || 'General';
      if (!subjectMap.has(subjName)) {
        subjectMap.set(subjName, { subject: subjName, correct: 0, total: 0, percentage: 0 });
      }
      const sEntry = subjectMap.get(subjName);
      sEntry.total += 1;
      if (isRight) sEntry.correct += 1;
    });

    let weightedEarned = 0;
    let weightedMax = 0;
    Object.values(tiers).forEach((t) => {
      weightedEarned += t.correct * t.weight;
      weightedMax += t.total * t.weight;
    });

    const thinkingScorePct = weightedMax > 0 ? Math.round((weightedEarned / weightedMax) * 100) : 0;
    const avgSecPerQ = items.length > 0 ? Math.round(timeTakenSec / items.length) : 0;

    let level = 'Emerging Foundational Thinker';
    let shortLabel = 'Emerging Curious Thinker';
    let summary = 'Building core subject recall step by step; reviewing missed multi-subject concepts will strengthen analytical confidence.';

    if (thinkingScorePct >= 90) {
      level = 'Exceptional Critical & Analytical Thinker';
      shortLabel = 'Exceptional Critical Thinker';
      summary = 'Demonstrates outstanding higher-order problem solving, rapid conceptual synthesis, and cross-subject precision.';
    } else if (thinkingScorePct >= 75) {
      level = 'Sharp Logical & Strategic Thinker';
      shortLabel = 'Sharp Logical Thinker';
      summary = 'Shows strong analytical reasoning across multiple subjects with solid command of complex concepts.';
    } else if (thinkingScorePct >= 55) {
      level = 'Developing Conceptual & Practical Thinker';
      shortLabel = 'Developing Conceptual Thinker';
      summary = 'Displays steady logical understanding of core concepts; practicing harder application problems will elevate critical mastery.';
    }

    const subjectBreakdown = Array.from(subjectMap.values())
      .filter((s) => s.total > 0)
      .map((s) => ({
        ...s,
        percentage: Math.round((s.correct / s.total) * 100)
      }));

    return {
      thinkingScorePct,
      level,
      shortLabel,
      summary,
      avgSecPerQ,
      tiers: {
        easy: {
          correct: tiers.easy.correct,
          total: tiers.easy.total,
          pct: tiers.easy.total > 0 ? Math.round((tiers.easy.correct / tiers.easy.total) * 100) : 0
        },
        difficult: {
          correct: tiers.difficult.correct,
          total: tiers.difficult.total,
          pct: tiers.difficult.total > 0 ? Math.round((tiers.difficult.correct / tiers.difficult.total) * 100) : 0
        },
        hard: {
          correct: tiers.hard.correct,
          total: tiers.hard.total,
          pct: tiers.hard.total > 0 ? Math.round((tiers.hard.correct / tiers.hard.total) * 100) : 0
        }
      },
      subjectBreakdown
    };
  }

  /**
   * Dynamic Quiz Scoring (1 point per correct answer, 0 for incorrect/skipped)
   * Percentage = (score / totalQuestions) * 100
   * Also computes Progress Rate (historical delta) and Thinking Ability metrics.
   */
  function saveQuizAttempt(studentId, attemptPayload) {
    const store = readStore();
    if (!store.studentData[studentId]) {
      const acc = store.accounts.find((a) => a.studentId === studentId);
      store.studentData[studentId] = getFreshStudentData(acc?.classNum || 6);
    }

    const data = store.studentData[studentId];
    const todayKey = formatLocalDateKey(new Date());

    const mode = attemptPayload.mode === 'mixed-challenge' ? 'mixed-challenge' : 'standard';
    const selectedSubjects = Array.isArray(attemptPayload.selectedSubjects) ? attemptPayload.selectedSubjects : [];

    const totalQuestions = Math.max(1, Number(attemptPayload.totalQuestions) || 5);
    const correctCount = Math.max(0, Number(attemptPayload.correctCount) || 0);
    const wrongCount = Math.max(0, Number(attemptPayload.wrongCount) || 0);
    const skippedCount = Math.max(0, totalQuestions - correctCount - wrongCount);

    // 1 point per correct answer
    const score = correctCount;
    const maxScore = totalQuestions;
    const percentage = Math.round((score / totalQuestions) * 100);
    const allCorrect = correctCount === totalQuestions && totalQuestions > 0;
    const answeredCount = correctCount + wrongCount;
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    // Historical Progress Rate calculation against student's prior attempts
    const priorAttempts = Array.isArray(data.attempts) ? data.attempts : [];
    const priorSameMode = mode === 'mixed-challenge'
      ? priorAttempts.filter((a) => a.mode === 'mixed-challenge')
      : priorAttempts;
    const baselinePool = priorSameMode.length > 0 ? priorSameMode : priorAttempts;
    const priorAvgPct = baselinePool.length > 0
      ? Math.round(baselinePool.reduce((sum, a) => sum + (Number(a.percentage) || 0), 0) / baselinePool.length)
      : null;
    const progressDelta = priorAvgPct !== null ? percentage - priorAvgPct : null;

    let progressGrowthLabel = `Baseline Set (${percentage}% Rate)`;
    let progressSummary = percentage >= 80
      ? `Strong Opening Progress (${percentage}% Mastery)`
      : percentage >= 50
      ? `Steady Baseline Progress (${percentage}% Mastery)`
      : `Foundational Start (${percentage}% Mastery)`;

    if (progressDelta !== null) {
      if (progressDelta > 0) {
        progressGrowthLabel = `+${progressDelta}% Improved (vs ${priorAvgPct}% Prior Avg)`;
        progressSummary = `Upward Progress Trajectory (+${progressDelta}% Growth over prior ${priorAvgPct}% average)`;
      } else if (progressDelta === 0) {
        progressGrowthLabel = `Consistent ${percentage}% Progress Rate`;
        progressSummary = `Consistent Academic Pace (Matched prior ${priorAvgPct}% average)`;
      } else {
        progressGrowthLabel = `${progressDelta}% vs ${priorAvgPct}% Prior Avg (${percentage}% Rate)`;
        progressSummary = `Active Consolidation (${percentage}% achieved vs ${priorAvgPct}% prior average)`;
      }
    }

    const items = Array.isArray(attemptPayload.items) ? attemptPayload.items : [];
    const timeTakenSec = Number(attemptPayload.timeTakenSec) || 0;
    const cognitive = evaluateThinkingAndSubjectBreakdown(items, selectedSubjects, timeTakenSec);

    const diffNorm = String(attemptPayload.difficulty || 'easy').toLowerCase();
    const diffMultiplier = mode === 'mixed-challenge' ? 1.4 : diffNorm === 'hard' ? 1.35 : diffNorm === 'difficult' ? 1.15 : 1;
    const earnedXp = Math.round((25 + correctCount * 15 + (allCorrect ? 40 : 0)) * diffMultiplier);

    const record = {
      attemptId: `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      mode,
      selectedSubjects,
      quizTitle: attemptPayload.quizTitle,
      classNum: Number(attemptPayload.classNum),
      subjectId: attemptPayload.subjectId,
      subjectName: attemptPayload.subjectName,
      chapterId: attemptPayload.chapterId,
      chapterTitle: attemptPayload.chapterTitle,
      difficulty: attemptPayload.difficulty || 'easy',
      totalQuestions,
      correctCount,
      wrongCount,
      skippedCount,
      allCorrect,
      score,
      maxScore,
      percentage,
      accuracy,
      priorAvgPct,
      progressDelta,
      progressRatePct: percentage,
      progressGrowthLabel,
      progressSummary,
      thinkingScorePct: cognitive.thinkingScorePct,
      thinkingLevel: cognitive.level,
      thinkingShortLabel: cognitive.shortLabel,
      thinkingSummary: cognitive.summary,
      thinkingTiers: cognitive.tiers,
      subjectBreakdown: cognitive.subjectBreakdown,
      earnedXp,
      timeTakenSec,
      status: percentage === 100 ? 'Perfect 100%' : percentage >= 80 ? 'Excellent' : percentage >= 50 ? 'Completed' : 'Needs Practice',
      completedAt: new Date().toISOString(),
      dateKey: todayKey,
      items
    };

    data.attempts = [record, ...priorAttempts];
    data.xp = (Number(data.xp) || 0) + earnedXp;
    data.streak = updateDailyStreak(data.streak || {}, todayKey);
    if (mode !== 'mixed-challenge') {
      data.lastVisited = {
        classNum: record.classNum,
        subjectId: record.subjectId,
        chapterId: record.chapterId,
        updatedAt: record.completedAt
      };
    }

    writeStore(store);
    return record;
  }

  /* ========================================================================
     Unique Certificate ID Generation & Per-Student Certificate Persistence
     Format: QW-CERT-YYYY-XXXXXX (e.g. QW-CERT-2026-000001)
     ======================================================================== */

  function generateUniqueCertificateId(store) {
    const existingIds = new Set();
    Object.values(store.studentData || {}).forEach((sData) => {
      if (Array.isArray(sData?.certificates)) {
        sData.certificates.forEach((c) => {
          if (c?.certificateId) existingIds.add(c.certificateId);
        });
      }
    });

    const year = new Date().getFullYear();
    let seq = Math.max(1, Number(store.nextCertSeq) || 1);
    let candidate = `QW-CERT-${year}-${String(seq).padStart(6, '0')}`;
    while (existingIds.has(candidate)) {
      seq += 1;
      candidate = `QW-CERT-${year}-${String(seq).padStart(6, '0')}`;
    }
    store.nextCertSeq = seq + 1;
    return candidate;
  }

  function saveStudentCertificate(studentId, certPayload) {
    const store = readStore();
    if (!store.studentData[studentId]) {
      const acc = store.accounts.find((a) => a.studentId === studentId);
      store.studentData[studentId] = getFreshStudentData(acc?.classNum || 6);
    }

    const sData = store.studentData[studentId];
    if (!Array.isArray(sData.certificates)) {
      sData.certificates = [];
    }

    const certificateId = generateUniqueCertificateId(store);
    const certRecord = {
      certificateId,
      certType: certPayload.certType === 'mixed-challenge' ? 'mixed-challenge' : 'all-correct',
      attemptId: certPayload.attemptId || '',
      studentId,
      studentName: String(certPayload.studentName || '').trim(),
      studentClass: Number(certPayload.studentClass) || 6,
      subject: String(certPayload.subject || 'General').trim(),
      selectedSubjects: Array.isArray(certPayload.selectedSubjects) ? certPayload.selectedSubjects : [],
      chapter: String(certPayload.chapter || '').trim(),
      quizTitle: String(certPayload.quizTitle || 'Academic Quiz Challenge').trim(),
      achievementTitle: String(certPayload.achievementTitle || 'Quiz Mastery Award').trim(),
      difficulty: String(certPayload.difficulty || 'easy'),
      score: Number(certPayload.score) || 0,
      totalQuestions: Number(certPayload.totalQuestions) || 5,
      percentage: Number(certPayload.percentage) || 0,
      progressRatePct: Number(certPayload.progressRatePct ?? certPayload.percentage) || 0,
      progressGrowthLabel: String(certPayload.progressGrowthLabel || ''),
      progressSummary: String(certPayload.progressSummary || ''),
      thinkingScorePct: Number(certPayload.thinkingScorePct) || 0,
      thinkingLevel: String(certPayload.thinkingLevel || ''),
      thinkingShortLabel: String(certPayload.thinkingShortLabel || ''),
      thinkingSummary: String(certPayload.thinkingSummary || ''),
      subjectBreakdown: Array.isArray(certPayload.subjectBreakdown) ? certPayload.subjectBreakdown : [],
      completionDate: certPayload.completionDate || formatLocalDateKey(new Date()),
      issuedAt: new Date().toISOString(),
      certificateStatus: 'earned'
    };

    sData.certificates = [certRecord, ...sData.certificates];
    writeStore(store);
    return certRecord;
  }

  function getStudentCertificates(studentId) {
    const state = getStudentState(studentId);
    return state ? state.certificates : [];
  }

  function getStudentCertificateById(studentId, certificateId) {
    const list = getStudentCertificates(studentId);
    return list.find((c) => c.certificateId === certificateId) || null;
  }

  function getCertificateByAttemptId(studentId, attemptId) {
    if (!attemptId) return null;
    const list = getStudentCertificates(studentId);
    return list.find((c) => c.attemptId === attemptId) || null;
  }

  function addBonusXpAndSaveAchievements(studentId, newlyUnlockedIds, bonusXp = 0) {
    const store = readStore();
    const data = store.studentData[studentId];
    if (!data) return;

    if (!data.unlockedAchievements) data.unlockedAchievements = {};
    const nowIso = new Date().toISOString();
    newlyUnlockedIds.forEach((id) => {
      data.unlockedAchievements[id] = nowIso;
    });

    if (bonusXp > 0) {
      data.xp = (Number(data.xp) || 0) + bonusXp;
    }
    writeStore(store);
  }

  function getAttemptById(studentId, attemptId) {
    const state = getStudentState(studentId);
    if (!state) return null;
    return state.attempts.find((a) => a.attemptId === attemptId) || state.attempts[0] || null;
  }

  function getQuizHistory(studentId, filters = {}) {
    const state = getStudentState(studentId);
    if (!state) return [];

    const now = Date.now();
    return state.attempts.filter((att) => {
      if (filters.subject && filters.subject !== 'all' && att.subjectId !== filters.subject) return false;
      if (filters.classNum && filters.classNum !== 'all' && Number(att.classNum) !== Number(filters.classNum)) return false;
      if (filters.performance && filters.performance !== 'all') {
        if (filters.performance === 'excellent' && att.percentage < 80) return false;
        if (filters.performance === 'good' && (att.percentage < 50 || att.percentage >= 80)) return false;
        if (filters.performance === 'practice' && att.percentage >= 50) return false;
      }
      if (filters.dateRange && filters.dateRange !== 'all') {
        const attTime = new Date(att.completedAt).getTime();
        if (filters.dateRange === 'today' && att.dateKey !== formatLocalDateKey(new Date())) return false;
        if (filters.dateRange === '7d' && now - attTime > 7 * 86400000) return false;
        if (filters.dateRange === '30d' && now - attTime > 30 * 86400000) return false;
      }
      return true;
    });
  }

  function getScholarRank(level) {
    if (level >= 15) return 'Grand Luminary';
    if (level >= 10) return 'Qwise Laureate';
    if (level >= 6) return 'Star Vanguard';
    if (level >= 3) return 'Rising Explorer';
    return 'Curious Spark';
  }

  function calculateStudentProgress(studentId) {
    const state = getStudentState(studentId);
    if (!state) return null;

    const attempts = state.attempts;
    const totalQuizzes = attempts.length;
    const totalQuestionsAnswered = attempts.reduce((sum, a) => sum + a.correctCount + a.wrongCount, 0);
    const totalQuestionsSeen = attempts.reduce((sum, a) => sum + a.totalQuestions, 0);
    const totalCorrect = attempts.reduce((sum, a) => sum + a.correctCount, 0);
    const overallAccuracy = totalQuestionsSeen > 0 ? Math.round((totalCorrect / totalQuestionsSeen) * 100) : 0;

    const xp = state.xp;
    const level = Math.floor(xp / 250) + 1;
    const currentLevelXp = xp % 250;
    const xpForNextLevel = 250;
    const levelProgressPct = Math.round((currentLevelXp / xpForNextLevel) * 100);

    const classSubjects = Lumina.getSubjectsForClass(state.selectedClass);
    const subjectStats = classSubjects.map((subj) => {
      const subjAttempts = attempts.filter((a) => a.subjectId === subj.id);
      const chapters = Lumina.getChaptersForClassSubject(state.selectedClass, subj.id);
      const completedChapters = new Set(
        subjAttempts.filter((a) => a.classNum === state.selectedClass).map((a) => a.chapterId)
      );
      const avgPct = subjAttempts.length > 0
        ? Math.round(subjAttempts.reduce((s, a) => s + a.percentage, 0) / subjAttempts.length)
        : 0;
      const chapterCompletionPct = chapters.length > 0
        ? Math.round((completedChapters.size / chapters.length) * 100)
        : 0;

      return {
        ...subj,
        attemptsCount: subjAttempts.length,
        avgAccuracy: avgPct,
        completedChapters: completedChapters.size,
        totalChapters: chapters.length,
        completionPct: chapterCompletionPct
      };
    });

    const last7Days = [];
    const activeSet = new Set(state.streak.activeDates || []);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = formatLocalDateKey(d);
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const count = attempts.filter((a) => a.dateKey === key).length;
      last7Days.push({
        key,
        label: dayLabel,
        active: activeSet.has(key),
        quizzes: count
      });
    }

    return {
      totalQuizzes,
      totalCertificates: state.certificates.length,
      totalQuestionsAnswered,
      totalQuestionsSeen,
      totalCorrect,
      overallAccuracy,
      xp,
      level,
      rankTitle: getScholarRank(level),
      currentLevelXp,
      xpForNextLevel,
      levelProgressPct,
      streak: state.streak,
      subjectStats,
      last7Days
    };
  }

  function resetStudentProgress(studentId) {
    const store = readStore();
    const acc = store.accounts.find((a) => a.studentId === studentId);
    if (!acc) return false;
    const keepSettings = store.studentData[studentId]?.settings || DEFAULT_STUDENT_SETTINGS;
    store.studentData[studentId] = {
      ...getFreshStudentData(acc.classNum),
      settings: keepSettings
    };
    writeStore(store);
    return true;
  }

  function exportStudentData(studentId) {
    const state = getStudentState(studentId);
    if (!state) return null;
    const safeAccount = { ...state.account };
    delete safeAccount.credentialHash;
    delete safeAccount.credentialSalt;
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        platform: 'Qwise 3D Quiz Studio',
        profile: safeAccount,
        academicData: {
          selectedClass: state.selectedClass,
          xp: state.xp,
          streak: state.streak,
          unlockedAchievements: state.unlockedAchievements,
          certificates: state.certificates,
          attempts: state.attempts
        }
      },
      null,
      2
    );
  }

  Object.assign(Lumina, {
    readStore,
    writeStore,
    formatLocalDateKey,
    getAllAccounts,
    findAccountByUsername,
    getAccountById,
    createStudentAccount,
    saveSession,
    restoreSession,
    clearSession,
    getStudentState,
    updateStudentProfile,
    setSelectedClass,
    setLastVisited,
    updateStudentSettings,
    getGlobalSettings,
    saveQuizAttempt,
    saveStudentCertificate,
    getStudentCertificates,
    getStudentCertificateById,
    getCertificateByAttemptId,
    addBonusXpAndSaveAchievements,
    getAttemptById,
    getQuizHistory,
    getScholarRank,
    calculateStudentProgress,
    resetStudentProgress,
    exportStudentData
  });
})((window.Lumina = window.Lumina || {}));
