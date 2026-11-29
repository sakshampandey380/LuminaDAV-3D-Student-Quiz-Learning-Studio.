import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { questionBank } from '../js/data/questions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const VALID_SUBJECTS = new Set([
  'Mathematics',
  'English',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Social Science',
  'History',
  'Geography',
  'Civics',
  'Economics',
  'Hindi',
  'Sanskrit',
  'Computer Science',
  'General Knowledge'
]);

const VALID_DIFFICULTIES = new Set(['easy', 'difficult', 'hard']);

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const errors = [];
const warnings = [];

// 1. Verify pure ES module formatting of js/data/questions.js
const rawModuleSource = fs.readFileSync(path.join(rootDir, 'js/data/questions.js'), 'utf8');
if (!rawModuleSource.startsWith('export const questionBank = [')) {
  errors.push('js/data/questions.js must begin with "export const questionBank = [".');
}
if (rawModuleSource.includes('```')) {
  errors.push('js/data/questions.js must not contain markdown code fences.');
}
for (const line of rawModuleSource.split('\n')) {
  const trimmedLine = line.trim();
  if (trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
    errors.push(`js/data/questions.js must not contain comments: "${trimmedLine.slice(0, 60)}"`);
    break;
  }
}

if (!Array.isArray(questionBank)) {
  console.error('FATAL: questionBank is not an Array.');
  process.exit(1);
}

if (questionBank.length !== 1200) {
  errors.push(`Expected exactly 1,200 questions, found ${questionBank.length}.`);
}

const seenIds = new Set();
const seenExactQuestions = new Set();
const seenNormalizedQuestions = new Map();

const classCounts = {};
for (let c = 2; c <= 12; c++) classCounts[c] = 0;

const difficultyCounts = { easy: 0, difficult: 0, hard: 0 };
const subjectCounts = {};
const classSubjectCounts = {};
const classSubjectDifficultyCounts = {};

questionBank.forEach((q, idx) => {
  const loc = `Index ${idx} (${q?.id || 'NO_ID'})`;

  if (!q || typeof q !== 'object') {
    errors.push(`${loc}: Entry is not an object.`);
    return;
  }

  const keys = Object.keys(q);
  const expectedKeys = ['id', 'class', 'subject', 'chapter', 'difficulty', 'question', 'options', 'answer'];
  if (keys.length !== expectedKeys.length || !expectedKeys.every((k) => keys.includes(k))) {
    errors.push(`${loc}: Unexpected object keys [${keys.join(', ')}].`);
  }

  if (typeof q.id !== 'string' || !q.id.trim()) {
    errors.push(`${loc}: Missing or invalid id.`);
  } else if (seenIds.has(q.id)) {
    errors.push(`${loc}: Duplicate question ID "${q.id}".`);
  } else {
    seenIds.add(q.id);
  }

  if (!Number.isInteger(q.class) || q.class < 2 || q.class > 12) {
    errors.push(`${loc}: Invalid class "${q.class}" (must be integer 2..12).`);
  } else {
    classCounts[q.class]++;
  }

  if (typeof q.subject !== 'string' || !VALID_SUBJECTS.has(q.subject)) {
    errors.push(`${loc}: Invalid subject "${q.subject}".`);
  } else {
    subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1;
  }

  if (typeof q.chapter !== 'string' || !q.chapter.trim()) {
    errors.push(`${loc}: Missing chapter string.`);
  }

  if (!VALID_DIFFICULTIES.has(q.difficulty)) {
    errors.push(`${loc}: Invalid difficulty "${q.difficulty}" (expected easy, difficult, or hard).`);
  } else {
    difficultyCounts[q.difficulty]++;
  }

  if (typeof q.question !== 'string' || !q.question.trim()) {
    errors.push(`${loc}: Empty or invalid question text.`);
  } else {
    if (q.question.includes('\n')) {
      errors.push(`${loc}: Question must be a single line.`);
    }
    const trimmed = q.question.trim();
    if (seenExactQuestions.has(trimmed)) {
      errors.push(`${loc}: Exact duplicate question text "${trimmed}".`);
    }
    seenExactQuestions.add(trimmed);

    const norm = normalizeText(trimmed);
    if (seenNormalizedQuestions.has(norm)) {
      errors.push(`${loc}: Normalized duplicate question with ${seenNormalizedQuestions.get(norm)}: "${trimmed}".`);
    } else {
      seenNormalizedQuestions.set(norm, q.id);
    }

    for (const word of trimmed.split(/\s+/)) {
      if (/[A-Za-z]/.test(word) && /[\u0900-\u097F]/.test(word)) {
        errors.push(`${loc}: Mixed Latin/Devanagari word "${word}" in question.`);
      }
    }
  }

  if (!Array.isArray(q.options) || q.options.length !== 4) {
    errors.push(`${loc}: Must have exactly 4 options.`);
  } else {
    const optSet = new Set();
    q.options.forEach((opt, oIdx) => {
      if (typeof opt !== 'string' || !opt.trim()) {
        errors.push(`${loc}: Option ${oIdx} is empty or not a string.`);
      } else {
        const normOpt = opt.trim().toLowerCase();
        if (optSet.has(normOpt)) {
          errors.push(`${loc}: Duplicate option "${opt}" inside question.`);
        }
        optSet.add(normOpt);
        for (const word of opt.split(/\s+/)) {
          if (/[A-Za-z]/.test(word) && /[\u0900-\u097F]/.test(word)) {
            errors.push(`${loc}: Mixed Latin/Devanagari word "${word}" in option ${oIdx}.`);
          }
        }
      }
    });
  }

  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
    errors.push(`${loc}: Invalid answer index "${q.answer}" (must be integer 0..3).`);
  }

  if (q.class && q.subject && VALID_DIFFICULTIES.has(q.difficulty)) {
    const csKey = `Class ${q.class} :: ${q.subject}`;
    classSubjectCounts[csKey] = (classSubjectCounts[csKey] || 0) + 1;
    const csdKey = `Class ${q.class} :: ${q.subject} :: ${q.difficulty}`;
    classSubjectDifficultyCounts[csdKey] = (classSubjectDifficultyCounts[csdKey] || 0) + 1;
  }
});

if (classCounts[2] !== 110) {
  errors.push(`Class 2 must have 110 questions, found ${classCounts[2]}.`);
}
for (let c = 3; c <= 12; c++) {
  if (classCounts[c] !== 109) {
    errors.push(`Class ${c} must have 109 questions, found ${classCounts[c]}.`);
  }
}

if (difficultyCounts.easy !== 400) {
  errors.push(`Expected 400 easy questions, found ${difficultyCounts.easy}.`);
}
if (difficultyCounts.difficult !== 400) {
  errors.push(`Expected 400 difficult questions, found ${difficultyCounts.difficult}.`);
}
if (difficultyCounts.hard !== 400) {
  errors.push(`Expected 400 hard questions, found ${difficultyCounts.hard}.`);
}

Object.entries(subjectCounts).forEach(([subj, count]) => {
  if (count < 15) {
    errors.push(`Subject "${subj}" has only ${count} total questions (< 15).`);
  }
});

Object.entries(classSubjectCounts).forEach(([csKey, count]) => {
  if (count < 15) {
    warnings.push(`${csKey} has ${count} total questions (< 15).`);
  }
});

Object.entries(classSubjectDifficultyCounts).forEach(([csdKey, count]) => {
  if (count < 5) {
    errors.push(`${csdKey} has only ${count} questions (< minimum quiz length 5).`);
  }
});

// Verify file:// fallback mirror (data/questions.js) is in 100% parity with js/data/questions.js
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'data/questions.js'), 'utf8'), sandbox);
const fallbackBank = sandbox.window.Lumina?.questionBank;
if (!Array.isArray(fallbackBank) || fallbackBank.length !== questionBank.length) {
  errors.push(`Fallback data/questions.js length (${fallbackBank?.length}) does not match js/data/questions.js (${questionBank.length}).`);
} else if (JSON.stringify(fallbackBank) !== JSON.stringify(questionBank)) {
  errors.push('Fallback data/questions.js content is out of sync with js/data/questions.js.');
}

console.log('==========================================================');
console.log('         QWISE 1,200-QUESTION BANK VALIDATION REPORT      ');
console.log('==========================================================');
console.log(`Total Questions : ${questionBank.length}`);
console.log(`Unique IDs      : ${seenIds.size}`);
console.log(`Unique Texts    : ${seenNormalizedQuestions.size}`);
console.log(`Mirror Parity   : 100% synced (js/data/questions.js == data/questions.js)`);
console.log('\n--- Counts by Class ---');
for (let c = 2; c <= 12; c++) {
  console.log(`  Class ${String(c).padStart(2, ' ')} : ${classCounts[c]}`);
}
console.log('\n--- Counts by Difficulty ---');
console.log(`  easy      : ${difficultyCounts.easy}`);
console.log(`  difficult : ${difficultyCounts.difficult}`);
console.log(`  hard      : ${difficultyCounts.hard}`);
console.log('\n--- Counts by Subject ---');
Object.entries(subjectCounts)
  .sort((a, b) => b[1] - a[1])
  .forEach(([subj, count]) => {
    console.log(`  ${subj.padEnd(20, ' ')} : ${count}`);
  });

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  [WARN] ${w}`));
}

if (errors.length > 0) {
  console.error(`\nVALIDATION FAILED with ${errors.length} error(s):`);
  errors.slice(0, 30).forEach((e) => console.error(`  [ERR] ${e}`));
  process.exit(1);
}

console.log('\nRESULT: ALL VALIDATION CHECKS PASSED SUCCESSFULLY (0 ERRORS).');
console.log('==========================================================');
