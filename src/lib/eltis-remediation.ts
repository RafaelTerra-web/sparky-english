import { conversationTips, type ConversationTip } from "./conversation-tips.ts";
import { grammarTopics, type GrammarTopic } from "./grammar-topics.ts";
import type { EltisCoachItem } from "./eltis-coach-types.ts";

export type EltisRemediationCard = {
  titlePt: string;
  ruleSummaryPt: string;
  grammarTopic?: GrammarTopic;
  conversationTip?: ConversationTip;
  exampleEn?: string;
  examplePt?: string;
  quickCheckPt?: string;
};

const MICRO_SKILL_TO_GRAMMAR_ID: Record<string, string> = {
  "subject-verb-agreement": "simple-present",
  "tense-sequence-past-perfect": "simple-past",
  "present-perfect-vs-past": "present-perfect",
  "connectors-concession-cause": "connectors",
  "passive-voice": "passive-voice",
  "conditionals-inversion": "conditionals",
  "relative-clauses": "relative-clauses",
  "modals-and-verb-patterns": "modals-deduction",
  "classroom-directions-sequence": "imperative",
  "spoken-math-fractions-percent": "quantifiers",
  "spoken-math-linear-rates": "how-much-many",
  "confusing-pairs": "articles",
};

const MICRO_SKILL_TO_TIP_ID: Record<string, string> = {
  "dialogue-indirect-intent": "polite-no",
  "dialogue-schedule-resolution": "actually",
  "dialogue-academic-support": "disagree",
  "lecture-speaker-attitude-inference": "hedges",
  "lecture-cause-effect": "repair",
  "passage-inference-tone": "hedges",
  "passage-vocab-in-context": "scope",
  "confusing-pairs": "actually",
  "academic-vocab-context": "scope",
  "connectors-concession-cause": "disagree",
  "classroom-directions-sequence": "linking",
  "classroom-schedule-exception": "actually",
  "modals-and-verb-patterns": "polite-no",
};

const DEFAULT_TIP_BY_PART: Record<EltisCoachItem["part"], string> = {
  directions: "linking",
  math: "focus",
  dialogue: "polite-no",
  lecture: "hedges",
  vocabulary: "actually",
  grammar: "scope",
  passage: "hedges",
};

const grammarById = new Map(grammarTopics.map((g) => [g.id, g]));
const tipById = new Map(conversationTips.map((c) => [c.id, c]));

export function getRemediationCardForItem(item: EltisCoachItem): EltisRemediationCard {
  const grammarId = MICRO_SKILL_TO_GRAMMAR_ID[item.microSkill];
  let grammarTopic = grammarId ? grammarById.get(grammarId) : undefined;
  if (!grammarTopic && item.grammarTags?.length) {
    const tag = item.grammarTags[0].toLowerCase();
    grammarTopic = grammarTopics.find(
      (g) => g.id === tag || g.aliases.some((a) => a.toLowerCase().includes(tag)),
    );
  }

  const tipId = MICRO_SKILL_TO_TIP_ID[item.microSkill] ?? DEFAULT_TIP_BY_PART[item.part];
  const conversationTip = tipById.get(tipId) ?? conversationTips[0];

  const titlePt = grammarTopic
    ? `Micro-cartão (60s) · ${grammarTopic.title}`
    : `Micro-cartão (60s) · ${conversationTip.title}`;

  const ruleSummaryPt = grammarTopic
    ? `${grammarTopic.description} ${conversationTip.tip}`
    : conversationTip.tip;

  return {
    titlePt,
    ruleSummaryPt,
    grammarTopic,
    conversationTip,
    exampleEn: conversationTip.example,
    examplePt: conversationTip.translation,
    quickCheckPt: `${conversationTip.tryIt} → ${conversationTip.answer}`,
  };
}
