import { eltisCoachBank } from "../src/lib/eltis-coach-bank.ts";
import { selectExamBlueprint } from "../src/lib/eltis-coach-state.ts";
import { ELTIS_LISTENING_SCRIPTS } from "../src/lib/eltis-listening-scripts.ts";
import { ELTIS_CANONICAL_MICRO_SKILL_IDS } from "../src/lib/eltis-taxonomy.ts";

const errors = [];

if (eltisCoachBank.length < 360) {
  errors.push(`Expected >= 360 items in eltisCoachBank, got ${eltisCoachBank.length}`);
}

const seenIds = new Set();
const byPart = {};
const skillCounts = {};

for (const item of eltisCoachBank) {
  if (seenIds.has(item.id)) {
    errors.push(`Duplicate item ID: ${item.id}`);
  }
  seenIds.add(item.id);

  byPart[item.part] ??= { total: 0, longestCorrect: 0 };
  byPart[item.part].total += 1;

  const maxLen = Math.max(...item.options.map((o) => o.length));
  const longestCount = item.options.filter((o) => o.length === maxLen).length;
  if (item.answer.length === maxLen && longestCount === 1) {
    byPart[item.part].longestCorrect += 1;
  }

  if (!ELTIS_CANONICAL_MICRO_SKILL_IDS.has(item.microSkill)) {
    errors.push(`Non-canonical microSkill "${item.microSkill}" on item ${item.id}`);
  }
  skillCounts[item.microSkill] = (skillCounts[item.microSkill] ?? 0) + 1;

  if (item.section === "Listening") {
    const expectedPlays = item.part === "math" ? 2 : 1;
    if (item.maxPlays !== expectedPlays) {
      errors.push(`Listening item ${item.id} (${item.part}) has maxPlays=${item.maxPlays}, expected ${expectedPlays}`);
    }
    if (item.part === "dialogue") {
      const script = item.audioId ? ELTIS_LISTENING_SCRIPTS[item.audioId] : undefined;
      if (!script || script.mode !== "dialogue" || script.speakers.length < 2) {
        errors.push(`Dialogue item ${item.id} must use a >=2-speaker dialogue script (got audioId=${item.audioId})`);
      }
    }
  }

  if (item.passage && /\blift\b/i.test(item.passage)) {
    errors.push(`Britishism "lift" found in passage of ${item.id}`);
  }
}

for (const [part, stats] of Object.entries(byPart)) {
  const pct = (stats.longestCorrect / stats.total) * 100;
  if (pct > 35) {
    errors.push(`Part "${part}" has ${pct.toFixed(1)}% longest-correct bias (must be <= 35%)`);
  }
}

for (const [skill, count] of Object.entries(skillCounts)) {
  if (count < 2) {
    errors.push(`Canonical microSkill "${skill}" has only ${count} item(s) (must be >= 2)`);
  }
}

// Verify 3 sequential full-50 exam forms have 0 overlap and strict pool === "exam" & difficulty >= 3
const form1 = selectExamBlueprint(eltisCoachBank, "full-50", { seed: "audit-form-1" });
const form2 = selectExamBlueprint(eltisCoachBank, "full-50", {
  seed: "audit-form-2",
  recentExamItemIds: form1.map((i) => i.id),
});
const form3 = selectExamBlueprint(eltisCoachBank, "full-50", {
  seed: "audit-form-3",
  recentExamItemIds: [...form1, ...form2].map((i) => i.id),
});

for (const [idx, form] of [form1, form2, form3].entries()) {
  if (form.length !== 50) {
    errors.push(`Exam form ${idx + 1} returned ${form.length} items instead of 50`);
  }
  for (const item of form) {
    if (item.pool !== "exam" || item.difficulty < 3) {
      errors.push(`Exam form ${idx + 1} leaked non-exam or low-diff item ${item.id} (pool=${item.pool}, diff=${item.difficulty})`);
    }
  }
}

const uniqueAcross3Forms = new Set([...form1, ...form2, ...form3].map((i) => i.id));
if (uniqueAcross3Forms.size !== 150) {
  errors.push(`Expected 150 unique items across 3 full-50 forms, got ${uniqueAcross3Forms.size}`);
}

const summary = {
  totalItems: eltisCoachBank.length,
  canonicalMicroSkillsUsed: Object.keys(skillCounts).length,
  longestCorrectByPartPct: Object.fromEntries(
    Object.entries(byPart).map(([k, v]) => [k, Number(((v.longestCorrect / v.total) * 100).toFixed(1))]),
  ),
  uniqueAcross3Full50Forms: uniqueAcross3Forms.size,
  errorCount: errors.length,
};

console.log(JSON.stringify(summary, null, 2));
if (errors.length > 0) {
  for (const err of errors) console.error("ERROR:", err);
  process.exit(1);
}
