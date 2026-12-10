/**
 * One-shot: add stages[] + functions[] to inventory/catalog.json (schema_version 3).
 * Stages: bootstrap | plan | build | review | ship | extend
 * Functions: rules | planning | coding | review | debug | docs | git | design | research | memory | host
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "inventory", "catalog.json");

/** @type {Record<string, { stages: string[]; functions: string[] }>} */
const TAGS = {
  "constraint.habitpack.core-zh": {
    stages: ["bootstrap", "build"],
    functions: ["rules"],
  },
  "constraint.habitpack.core-en": {
    stages: ["bootstrap", "build"],
    functions: ["rules"],
  },
  "skill.agent-guide.core": {
    stages: ["bootstrap", "ship"],
    functions: ["docs", "rules"],
  },
  "skill.vvnocode.agent-memory-setup": {
    stages: ["extend", "bootstrap"],
    functions: ["memory"],
  },
  "skill.superpowers-zh.chinese-code-review": {
    stages: ["review"],
    functions: ["review"],
  },
  "skill.superpowers-zh.chinese-commit-conventions": {
    stages: ["ship"],
    functions: ["git"],
  },
  "skill.superpowers-zh.chinese-documentation": {
    stages: ["ship"],
    functions: ["docs"],
  },
  "skill.superpowers-zh.chinese-git-workflow": {
    stages: ["ship"],
    functions: ["git"],
  },
  "skill.self-ai-spec.code-review": {
    stages: ["review"],
    functions: ["review"],
  },
  "skill.addyosmani.code-review-and-quality": {
    stages: ["review"],
    functions: ["review"],
  },
  "skill.ok-skills.codebase-design": {
    stages: ["plan", "build"],
    functions: ["planning", "coding"],
  },
  "skill.addyosmani.constraint-driven-development": {
    stages: ["bootstrap", "build"],
    functions: ["rules", "coding"],
  },
  "skill.addyosmani.context-engineering": {
    stages: ["extend", "build"],
    functions: ["memory", "coding"],
  },
  "skill.addyosmani.debugging-and-error-recovery": {
    stages: ["review"],
    functions: ["debug"],
  },
  "skill.ok-skills.diagnosing-bugs": {
    stages: ["review"],
    functions: ["debug"],
  },
  "skill.plannotator.diagram": {
    stages: ["plan", "extend"],
    functions: ["planning", "design"],
  },
  "skill.addyosmani.documentation-and-adrs": {
    stages: ["ship", "plan"],
    functions: ["docs"],
  },
  "skill.mattpocock.domain-modeling": {
    stages: ["plan"],
    functions: ["planning"],
  },
  "skill.kajisho5.ffmpeg-skill": {
    stages: ["extend"],
    functions: ["host"],
  },
  "skill.ok-skills.find-docs": {
    stages: ["build", "extend"],
    functions: ["research", "docs"],
  },
  "skill.ok-skills.find-skills": {
    stages: ["extend", "bootstrap"],
    functions: ["research"],
  },
  "skill.addyosmani.git-workflow-and-versioning": {
    stages: ["ship"],
    functions: ["git"],
  },
  "skill.mattpocock.grill-with-docs": {
    stages: ["plan"],
    functions: ["planning", "docs"],
  },
  "skill.mattpocock.handoff": {
    stages: ["ship"],
    functions: ["docs", "git"],
  },
  "skill.mattpocock.implement-spec": {
    stages: ["build"],
    functions: ["coding", "planning"],
  },
  "skill.ok-skills.improve-codebase-architecture": {
    stages: ["build", "review"],
    functions: ["coding"],
  },
  "skill.addyosmani.incremental-implementation": {
    stages: ["build"],
    functions: ["coding"],
  },
  "skill.mvanhorn.last30days": {
    stages: ["extend", "plan"],
    functions: ["research"],
  },
  "skill.self-ai-spec.long-term-task": {
    stages: ["plan", "build"],
    functions: ["planning", "coding"],
  },
  "skill.self-ai-spec.merge-agents-md": {
    stages: ["bootstrap"],
    functions: ["docs", "rules"],
  },
  "skill.alibaba.open-code-review": {
    stages: ["review"],
    functions: ["review", "host"],
  },
  "skill.alibaba.open-code-review-delegate": {
    stages: ["review"],
    functions: ["review", "host"],
  },
  "skill.addyosmani.planning-and-task-breakdown": {
    stages: ["plan"],
    functions: ["planning"],
  },
  "skill.ok-skills.planning-with-files": {
    stages: ["plan", "build"],
    functions: ["planning"],
  },
  "skill.plannotator.plannotator": {
    stages: ["plan", "review"],
    functions: ["planning", "review"],
  },
  "skill.plannotator.plannotator-annotate": {
    stages: ["plan", "review"],
    functions: ["planning", "review"],
  },
  "skill.plannotator.plannotator-compound": {
    stages: ["plan", "review"],
    functions: ["planning", "review"],
  },
  "skill.plannotator.plannotator-inbox": {
    stages: ["plan", "review"],
    functions: ["planning", "review"],
  },
  "skill.plannotator.plannotator-last": {
    stages: ["plan", "review"],
    functions: ["planning", "review"],
  },
  "skill.plannotator.plannotator-review": {
    stages: ["review", "plan"],
    functions: ["review", "planning"],
  },
  "skill.plannotator.plannotator-setup-goal": {
    stages: ["plan", "bootstrap"],
    functions: ["planning"],
  },
  "skill.plannotator.plannotator-visual-explainer": {
    stages: ["plan", "extend"],
    functions: ["planning", "design"],
  },
  "skill.self-ai-spec.requirement-collect": {
    stages: ["plan", "bootstrap"],
    functions: ["planning"],
  },
  "skill.addyosmani.security-and-hardening": {
    stages: ["review", "ship"],
    functions: ["review"],
  },
  "skill.addyosmani.source-driven-development": {
    stages: ["build"],
    functions: ["coding", "research"],
  },
  "skill.addyosmani.spec-driven-development": {
    stages: ["plan", "build"],
    functions: ["planning", "coding"],
  },
  "skill.stitch-skills.stitch-code-to-design": {
    stages: ["extend", "build"],
    functions: ["design", "host"],
  },
  "skill.stitch-skills.stitch-design-md": {
    stages: ["extend", "plan"],
    functions: ["design", "docs"],
  },
  "skill.stitch-skills.stitch-enhance-prompt": {
    stages: ["extend"],
    functions: ["design", "host"],
  },
  "skill.stitch-skills.stitch-extract-design-md": {
    stages: ["extend"],
    functions: ["design", "docs"],
  },
  "skill.stitch-skills.stitch-extract-static-html": {
    stages: ["extend", "build"],
    functions: ["design", "coding"],
  },
  "skill.stitch-skills.stitch-generate-design": {
    stages: ["extend", "plan"],
    functions: ["design", "host"],
  },
  "skill.stitch-skills.stitch-manage-design-system": {
    stages: ["extend", "build"],
    functions: ["design"],
  },
  "skill.stitch-skills.stitch-react-components": {
    stages: ["extend", "build"],
    functions: ["design", "coding"],
  },
  "skill.stitch-skills.stitch-react-native": {
    stages: ["extend", "build"],
    functions: ["design", "coding"],
  },
  "skill.stitch-skills.stitch-react-vite-dashboard": {
    stages: ["extend", "build"],
    functions: ["design", "coding"],
  },
  "skill.stitch-skills.stitch-remotion": {
    stages: ["extend"],
    functions: ["design", "host"],
  },
  "skill.stitch-skills.stitch-shadcn-ui": {
    stages: ["extend", "build"],
    functions: ["design", "coding"],
  },
  "skill.stitch-skills.stitch-site-md": {
    stages: ["extend", "ship"],
    functions: ["design", "docs"],
  },
  "skill.stitch-skills.stitch-stitch-loop": {
    stages: ["extend"],
    functions: ["design", "host"],
  },
  "skill.stitch-skills.stitch-taste-design": {
    stages: ["extend", "review"],
    functions: ["design"],
  },
  "skill.stitch-skills.stitch-upload-to-stitch": {
    stages: ["extend"],
    functions: ["design", "host"],
  },
  "skill.ok-skills.tdd": {
    stages: ["build"],
    functions: ["coding"],
  },
  "skill.mattpocock.to-spec": {
    stages: ["plan"],
    functions: ["planning"],
  },
  "skill.mattpocock.to-tickets": {
    stages: ["plan"],
    functions: ["planning"],
  },
  "skill.ok-skills.unslop": {
    stages: ["review", "build"],
    functions: ["review", "coding"],
  },
  "skill.addyosmani.using-agent-skills": {
    stages: ["bootstrap", "extend"],
    functions: ["research"],
  },
  "skill.mattpocock.wayfinder": {
    stages: ["plan"],
    functions: ["planning"],
  },
  "skill.mattpocock.writing-for-agents": {
    stages: ["bootstrap", "ship"],
    functions: ["docs", "rules"],
  },
  "prompt.awesome-claude-md.cli-tool": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.fullstack-saas": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.go": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.go-stdlib": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.monorepo": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.nestjs": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.nextjs": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.nextjs-15": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.python": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.python-fastapi": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.react": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.rust": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.rust-axum": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.svelte-kit": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.tauri": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-agents-md.tauri": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.typescript": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.vue-nuxt": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "prompt.awesome-claude-md.wechat-miniprogram": {
    stages: ["bootstrap"],
    functions: ["rules", "coding"],
  },
  "agent_profile.cross-tool-mount": {
    stages: ["bootstrap", "extend"],
    functions: ["rules", "memory"],
  },
};

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const missing = [];
for (const asset of catalog.assets) {
  const tag = TAGS[asset.id];
  if (!tag) {
    missing.push(asset.id);
    continue;
  }
  asset.stages = tag.stages;
  asset.functions = tag.functions;
}
if (missing.length) {
  console.error("Missing tags for:", missing.join("\n"));
  process.exit(1);
}
catalog.schema_version = 3;
fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(`Tagged ${catalog.assets.length} assets; schema_version=${catalog.schema_version}`);
