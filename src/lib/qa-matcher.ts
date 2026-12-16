import type { QaEntry } from "@/types/store";

const STOP_WORDS = new Set([
  "и",
  "в",
  "во",
  "на",
  "по",
  "к",
  "ко",
  "с",
  "со",
  "у",
  "о",
  "об",
  "от",
  "до",
  "за",
  "из",
  "ли",
  "не",
  "но",
  "а",
  "или",
  "как",
  "что",
  "где",
  "есть",
  "вы",
  "у",
  "вас",
  "мне",
  "подскажите",
  "пожалуйста",
  "здравствуйте",
  "привет",
  "можно",
  "какой",
  "какие",
  "сколько",
  "the",
  "is",
  "a",
  "an",
  "to",
  "for",
]);

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9\s]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function tokenStemMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 5 && b.length >= 5) {
    const prefixLen = Math.min(5, Math.min(a.length, b.length));
    return a.slice(0, prefixLen) === b.slice(0, prefixLen);
  }
  return false;
}

/**
 * Finds the best approved Q&A entry from admin/DB knowledge base.
 * Returns null when confidence is below threshold so the AI agent handles the question.
 */
export function findBestQaMatch(
  userQuestion: string,
  entries: QaEntry[]
): QaEntry | null {
  const normalizedInput = normalizeQuestion(userQuestion);
  if (!normalizedInput) return null;

  const approved = entries.filter((e) => e.isApproved);
  if (approved.length === 0) return null;

  // 1. Exact normalized match
  const exact = approved.find(
    (entry) => normalizeQuestion(entry.question) === normalizedInput
  );
  if (exact) return exact;

  const inputTokens = tokenize(userQuestion);
  if (inputTokens.length === 0) return null;

  let bestEntry: QaEntry | null = null;
  let bestScore = 0;

  for (const entry of approved) {
    const qTokens = tokenize(entry.question);
    const kwList = entry.keywords
      .split(",")
      .map((k) => normalizeQuestion(k))
      .filter(Boolean);

    // Direct keyword phrase containment (single generic word won't hijack long product questions)
    let keywordHitCount = 0;
    let keywordHitScore = 0;
    for (const kw of kwList) {
      if (kw.length >= 3 && normalizedInput.includes(kw)) {
        keywordHitCount += 1;
        if (kw.includes(" ")) {
          keywordHitScore = Math.max(keywordHitScore, 0.85);
        } else if (inputTokens.length <= 4) {
          keywordHitScore = Math.max(keywordHitScore, 0.65);
        } else {
          keywordHitScore = Math.max(keywordHitScore, 0.42);
        }
      }
    }
    if (keywordHitCount >= 2) {
      keywordHitScore = Math.max(keywordHitScore, 0.78);
    }

    // Token overlap against question tokens
    let matchedCount = 0;
    for (const inTok of inputTokens) {
      if (qTokens.some((qTok) => tokenStemMatch(inTok, qTok))) {
        matchedCount += 1;
      }
    }

    const recallInput = matchedCount / inputTokens.length;
    const recallQuestion = qTokens.length > 0 ? matchedCount / qTokens.length : 0;
    const f1 =
      recallInput + recallQuestion > 0
        ? (2 * recallInput * recallQuestion) / (recallInput + recallQuestion)
        : 0;

    // Slight boost for admin-authored entries on ties
    const adminBoost = entry.source === "admin" ? 0.04 : 0;
    const score = Math.max(f1, keywordHitScore) + adminBoost;

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestScore >= 0.58 ? bestEntry : null;
}
