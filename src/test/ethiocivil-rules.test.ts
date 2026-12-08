import { describe, expect, it } from "vitest";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { QUESTION_BANK } from "@/data/questions";
import {
  buildExamQuestions,
  buildMiniQuizQuestions,
  calculateExamDurationSec,
  clampFontSize,
  evaluateExamSession,
  evaluateMiniQuiz,
  isUnitUnlocked,
  noteInputSchema,
  requiresPremiumForCount,
} from "@/lib/ethiocivil-engine";

describe("EthioCivil Prep domain & security rules", () => {
  it("ships all 16 framework units with four bilingual questions each", () => {
    expect(FRAMEWORK_UNITS).toHaveLength(16);
    expect(QUESTION_BANK).toHaveLength(64);
    expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(64);
    for (const q of QUESTION_BANK) {
      expect(q.am.answer).toBe(q.en.answer);
    }
  });

  it("asks each unit check only questions about that unit", () => {
    for (const unit of FRAMEWORK_UNITS) {
      const qs = buildMiniQuizQuestions(unit.id);
      expect(qs).toHaveLength(4);
      expect(qs.every((q) => q.unitId === unit.id)).toBe(true);
      expect(qs.every((q) => q.cluster === unit.cluster)).toBe(true);
    }
    const first = buildMiniQuizQuestions("p1-u1").map((q) => q.id);
    const second = buildMiniQuizQuestions("c1-u1").map((q) => q.id);
    expect(first.some((id) => second.includes(id))).toBe(false);
  });

  it("enforces the >70% quiz gate rule (2/4 fails, 3/4 passes)", () => {
    const qs = buildMiniQuizQuestions("p1-u1");
    expect(qs).toHaveLength(4);

    const twoCorrect = evaluateMiniQuiz(
      qs,
      {
        0: qs[0]!.en.answer,
        1: qs[1]!.en.answer,
        2: (qs[2]!.en.answer + 1) % 4,
        3: (qs[3]!.en.answer + 1) % 4,
      },
      "en",
    );
    expect(twoCorrect.pct).toBe(50);
    expect(twoCorrect.passed).toBe(false);

    const threeCorrect = evaluateMiniQuiz(
      qs,
      {
        0: qs[0]!.en.answer,
        1: qs[1]!.en.answer,
        2: qs[2]!.en.answer,
        3: (qs[3]!.en.answer + 1) % 4,
      },
      "en",
    );
    expect(threeCorrect.pct).toBe(75);
    expect(threeCorrect.passed).toBe(true);
  });

  it("locks subsequent units when quiz gate is ON and unlocks all when OFF", () => {
    expect(isUnitUnlocked(0, [], true)).toBe(true);
    expect(isUnitUnlocked(1, [], true)).toBe(false);
    expect(isUnitUnlocked(1, ["p1-u1"], true)).toBe(true);
    expect(isUnitUnlocked(5, [], false)).toBe(true);
  });

  it("allows every exam size without paid access while payments are paused", () => {
    for (const count of [10, 20, 50, 100, 200] as const) {
      expect(requiresPremiumForCount(count, false)).toBe(false);
      expect(requiresPremiumForCount(count, true)).toBe(false);
      expect(buildExamQuestions("Professional", count)).toHaveLength(count);
    }
  });

  it("builds requested tier exam counts and computes duration and cluster breakdown", () => {
    const qs = buildExamQuestions("Professional", 50);
    expect(qs).toHaveLength(50);
    expect(qs.every((q) => q.tier === "Professional" || q.tier === "All")).toBe(true);
    expect(calculateExamDurationSec(10)).toBe(600);
    expect(calculateExamDurationSec(50)).toBe(3000);

    const answers: Record<number, number> = {};
    qs.forEach((q, idx) => {
      answers[idx] = q.en.answer;
    });
    const summary = evaluateExamSession("Professional", qs, answers, "bilingual");
    expect(summary.scorePct).toBe(100);
    expect(summary.correct).toBe(50);
    expect(Object.keys(summary.clusterStats).length).toBeGreaterThan(0);
  });

  it("clamps reader font sizes to 13–19px and rejects empty notes", () => {
    expect(clampFontSize(8)).toBe(13);
    expect(clampFontSize(26)).toBe(19);
    expect(noteInputSchema.safeParse({ title: "", body: "   " }).success).toBe(false);
    const ok = noteInputSchema.safeParse({ title: "", body: "Remember STAR format" });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.title).toBe("Study Note");
    }
  });
});
