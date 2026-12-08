/** Habitpack + inventory skill mount presets for the Agents tab. */

export type MountPreset = {
  id: string;
  label: string;
  description: string;
  /** When true, Habitpack constraints stay enabled. */
  installConstraints: boolean;
  /** Catalog skill ids; missing ids are skipped at apply time. */
  skillIds: string[];
  /** Shown when the preset needs host binaries / MCP / apps. */
  hostNote?: string;
};

export const MOUNT_PRESETS: MountPreset[] = [
  {
    id: "habitpack-only",
    label: "Habitpack only",
    description: "Seed constraints, no inventory skills.",
    installConstraints: true,
    skillIds: [],
  },
  {
    id: "daily-dev",
    label: "Daily coding",
    description:
      "Diagnosis, TDD, planning files, review, git, security, handoff, docs.",
    installConstraints: true,
    skillIds: [
      "skill.ok-skills.diagnosing-bugs",
      "skill.ok-skills.tdd",
      "skill.ok-skills.planning-with-files",
      "skill.addyosmani.incremental-implementation",
      "skill.addyosmani.code-review-and-quality",
      "skill.addyosmani.git-workflow-and-versioning",
      "skill.addyosmani.security-and-hardening",
      "skill.mattpocock.handoff",
      "skill.addyosmani.context-engineering",
      "skill.ok-skills.find-docs",
    ],
  },
  {
    id: "review",
    label: "Review & debug",
    description: "Markdown review skills + debug/diagnosis pair.",
    installConstraints: true,
    skillIds: [
      "skill.addyosmani.code-review-and-quality",
      "skill.self-ai-spec.code-review",
      "skill.addyosmani.debugging-and-error-recovery",
      "skill.ok-skills.diagnosing-bugs",
    ],
  },
  {
    id: "spec-plan",
    label: "Spec & plan",
    description: "Spec/PRD, tickets, grill, wayfinder, file plans.",
    installConstraints: true,
    skillIds: [
      "skill.addyosmani.spec-driven-development",
      "skill.addyosmani.planning-and-task-breakdown",
      "skill.mattpocock.to-spec",
      "skill.mattpocock.to-tickets",
      "skill.mattpocock.grill-with-docs",
      "skill.mattpocock.implement-spec",
      "skill.mattpocock.wayfinder",
      "skill.ok-skills.planning-with-files",
    ],
  },
  {
    id: "zh-team",
    label: "中文团队",
    description: "superpowers-zh slash skills (explicit invoke).",
    installConstraints: true,
    skillIds: [
      "skill.superpowers-zh.chinese-code-review",
      "skill.superpowers-zh.chinese-commit-conventions",
      "skill.superpowers-zh.chinese-documentation",
      "skill.superpowers-zh.chinese-git-workflow",
    ],
  },
  {
    id: "cross-tool-memory",
    label: "Cross-tool + memory",
    description:
      "Habitpack plus agent-memory-setup (matches cross-tool-mount profile).",
    installConstraints: true,
    skillIds: ["skill.vvnocode.agent-memory-setup"],
  },
  {
    id: "stitch-design",
    label: "Stitch (design)",
    description: "Core Stitch design skills.",
    installConstraints: true,
    skillIds: [
      "skill.stitch-skills.stitch-generate-design",
      "skill.stitch-skills.stitch-enhance-prompt",
      "skill.stitch-skills.stitch-upload-to-stitch",
      "skill.stitch-skills.stitch-manage-design-system",
      "skill.stitch-skills.stitch-code-to-design",
    ],
    hostNote: "Requires Stitch MCP on the host.",
  },
];

export const MEMORY_SKILL_ID = "skill.vvnocode.agent-memory-setup";
export const MEMORY_SKILL_PATH = "skills/agent-memory-setup/";
