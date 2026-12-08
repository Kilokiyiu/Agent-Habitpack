/** Habitpack constraint selection presets (which of the 13 rules to enable). */

export const ALL_CONSTRAINT_IDS = [
  "scope-control",
  "honesty",
  "destructive-ops",
  "dependency-management",
  "plan-first",
  "test-verification",
  "style-consistency",
  "git-hygiene",
  "security-floor",
  "frontend-constraints",
  "documentation-writing",
  "session-continuity",
  "goal-anchoring",
] as const;

export type ConstraintId = (typeof ALL_CONSTRAINT_IDS)[number];

export type ConstraintPreset = {
  id: string;
  /** i18n keys */
  labelKey: string;
  descKey: string;
  constraintIds: string[];
};

export const CONSTRAINT_PRESETS: ConstraintPreset[] = [
  {
    id: "all",
    labelKey: "cPresetAll",
    descKey: "cPresetAllDesc",
    constraintIds: [...ALL_CONSTRAINT_IDS],
  },
  {
    id: "minimal",
    labelKey: "cPresetMinimal",
    descKey: "cPresetMinimalDesc",
    constraintIds: ["scope-control", "honesty", "destructive-ops"],
  },
  {
    id: "core-safe",
    labelKey: "cPresetCoreSafe",
    descKey: "cPresetCoreSafeDesc",
    constraintIds: [
      "scope-control",
      "honesty",
      "destructive-ops",
      "security-floor",
      "git-hygiene",
    ],
  },
  {
    id: "daily-dev",
    labelKey: "cPresetDailyDev",
    descKey: "cPresetDailyDevDesc",
    constraintIds: [
      "scope-control",
      "honesty",
      "destructive-ops",
      "dependency-management",
      "plan-first",
      "test-verification",
      "style-consistency",
      "git-hygiene",
      "security-floor",
      "session-continuity",
      "goal-anchoring",
    ],
  },
  {
    id: "frontend",
    labelKey: "cPresetFrontend",
    descKey: "cPresetFrontendDesc",
    constraintIds: [
      "scope-control",
      "honesty",
      "destructive-ops",
      "plan-first",
      "test-verification",
      "style-consistency",
      "git-hygiene",
      "security-floor",
      "frontend-constraints",
      "session-continuity",
      "goal-anchoring",
    ],
  },
  {
    id: "docs",
    labelKey: "cPresetDocs",
    descKey: "cPresetDocsDesc",
    constraintIds: [
      "scope-control",
      "honesty",
      "documentation-writing",
      "style-consistency",
      "session-continuity",
      "goal-anchoring",
    ],
  },
];
