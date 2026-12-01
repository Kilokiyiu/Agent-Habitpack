# Rule Destination Matrix

Use this reference only for a full audit or when a rule's destination is unclear.

| Question | Primary destination | Test |
|---|---|---|
| Must this stable boundary remain visible across almost every task in the current scope? | Persistent Agent instructions | Language, collaboration, permission, or safety boundaries that cannot be inferred safely |
| Does it only apply to this repository, domain, command, architecture, or path? | Project instructions or project-controlled documentation | A teammate would need the same fact to work correctly |
| Is it a conditional, repeatable, multi-step workflow? | Skill or on-demand reference | Debugging, publishing, document processing, review, or deployment workflow |
| Is it an evolving and non-authoritative preference or lesson? | Memory | Useful later, but not a compliance rule, architecture source of truth, or enforced constraint |
| Must it be guaranteed or run at a lifecycle event? | Hook, settings, CI, permissions, or script | Secret prevention, format/test gates, dangerous-command blocking, generated-file enforcement |
| Does it require current state from another system? | Short routing instruction plus the live source | Keep only when and why to query; access the source through an available tool, plugin, MCP connection, browser, or official documentation |
| Is it explanation for humans rather than behavior for the Agent? | README, article, documentation, or examples | Background, tutorial, source notes, long rationale |
| Is it detailed information needed only on some runs? | Reference file | Long table, glossary, policy detail, platform-specific notes |
| Is it vague advice with no observable action? | Delete or rewrite | “Be careful,” “be professional,” “think deeply,” “use best practices” |

## Important distinctions

### Memory is not the project source of truth

Do not move authoritative architecture decisions, compliance boundaries, domain invariants, or required commands into personal memory. Keep them in a shared project-controlled source and route to that source when necessary.

### MCP and plugins are not prose storage

Do not say “move this rule into MCP.” Separate:

1. the short persistent instruction that tells the Agent when to use a capability;
2. the actual external configuration, tool, and source of truth.

### Enforcement depends on the host

Hooks, rules, permissions, settings, and CI have different semantics across products. Recommend the category when appropriate, but do not claim enforcement until the target mechanism has been inspected and tested.

### Precedence is platform-specific

Do not invent one cross-platform order for global files, project files, nested files, skills, and user messages. Verify current official behavior when precedence affects the recommendation.
