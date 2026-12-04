# Claude Code toolkit for the Flowers website

Inventory made on 2026-12-04, read-only. Nothing in the code or settings was changed; this is the only file written.
Sources: `~/.claude/CLAUDE.md`, `~/.claude/RTK.md`, `~/.claude/SIDEBAR.md`, the project `CLAUDE.md`, `~/.claude/settings.json`,
`.claude/settings.local.json`, `.claude/launch.json`, `~/.claude.json`, `~/.claude/ai-team/ROUTING.md`, `~/.claude/project-status/Flowers.md`,
the installed plugin folders under `~/.claude/plugins/`, and the list of tools this Claude session actually received.

Plain-language glossary:
- **Skill**: a set of written instructions Claude loads for one kind of job (for example "how to animate well").
- **Slash command**: a skill only you can start, by typing `/name`.
- **Subagent**: a helper Claude can start to do one piece of work and report back.
- **Plugin**: a package that adds skills, subagents, hooks or connected tools in one go.
- **MCP server (connected tool)**: a bridge to another program or service, such as a browser or Figma.
- **Hook**: something that runs automatically at a set moment (before a command, at the end of a reply).

---

## 1. The rules, in plain language

### Which instruction files exist
| File | Applies to | Notes |
|---|---|---|
| `~/.claude/CLAUDE.md` | every project | Main personal rules. Pulls in `RTK.md` and `SIDEBAR.md`. |
| `~/.claude/RTK.md` | every project | How shortened command output works. |
| `~/.claude/SIDEBAR.md` | every project (Desktop app) | Session naming and sidebar sections. |
| `CLAUDE.md` (project root) | this website | Website rules. |
| Subfolder `CLAUDE.md` / `AGENTS.md` | — | None found. |
| `.claude/settings.json` (project) | — | Does not exist. |
| `.claude/settings.local.json` (project) | this website | Only turns on the ECC plugin here. |
| `.claude/launch.json` | this website | Dev server: `npm run dev` on port 3000. |
| `~/.claude/settings.json` | every project | Plugins, one hook (RTK), Supabase block, output style. |
| Rules folders (`~/.claude/rules`, `.claude/rules`) | — | None found. |
| `~/.claude/ai-team/ROUTING.md` | every project | When to ask Codex, Gemini, Grok or Ollama. Current mode: `auto`. |
| `~/.claude/output-styles/response-cards.md` | every project | Coloured "cards" reply style (active). |
| `~/.claude/project-status/Flowers.md` | this website | Progress notes for this project. |

### Global rules (`~/.claude/CLAUDE.md`)
- **How to talk:** simple English, short, failures first, no filler. Use labels DONE / NEEDS YOU / BROKEN / UNVERIFIED (now shown as coloured cards).
- **Before risky actions** (deleting, publishing, deploying, money, accounts, security settings, sending private data): explain the risk in one line and **wait for your "yes"**. A warning is never a substitute for a yes. A yes covers only that one action.
- **Size the process to the task:**
  - Small (one-file fix, question): just do it, check it, report in 1–2 lines.
  - Medium (several files, or new code with tests): show a 3–6 step plan ("**Plan:**") before the first edit, then build and test.
  - Major (new app, big feature): use `app-advisor`, then `superpowers:writing-plans`, then `app-builder`.
  - Critical (payments, logins, personal data, releases): thorough tests, a security check and an independent review.
- **Decide alone** on routine, reversible things (names, file layout). Ask only about taste, money, scope and risk.
- **Use the smallest set of skills that does the job**, but never trade away visual quality to save tokens.
- **Prove it works** (test, build, screenshot) or say UNVERIFIED.
- **Project memory:** one status file per project in `~/.claude/project-status/`; read it at the start of non-trivial work, update it at the end of substantial work.
- **Connectors:** native Google connectors for Google apps; Composio only for other apps; Supabase is blocked.
- **Design skills table:** taste-skill, impeccable, GSAP skills, Lenis, React Bits, Emil Kowalski motion skills, ECC accessibility skills, Remotion only for video projects.
- **Outside AI reviewers:** see ROUTING.md. Default is Light for routine work, `/supervisor` (Codex) after substantial code, Strict for releases, payments, logins and personal data.

### Command output (`RTK.md`)
A hook rewrites shell commands through `rtk`, which shortens their output. Treat short output as complete; use `rtk bypass <command>` only when the shortened result is unusable or could change a conclusion.

### Sidebar (`SIDEBAR.md`)
Once per session: give the session a short title and file it under the project's sidebar section (this project = **Flowers**). Never archive sessions on its own.

### AI team (`ROUTING.md`)
- Claude builds; outside AIs only advise and never edit files.
- Codex = code review; Gemini = design/screenshot critique; Grok = market research; Ollama = private local data only when you ask.
- Review modes: **auto** (current), light, standard (`/supervisor`), strict (adds adversarial Codex review, `/code-review`, security check, full tests).
- Before sending anything to an outside AI, Claude must name the provider and the exact files and get your yes. Typing `/supervisor` counts as that yes for Codex only.
- At most 2 review-and-fix rounds. Every outside finding is checked by Claude before acting on it.

### Website rules (project `CLAUDE.md`)
- Match your designs and screenshots closely.
- **Real flower photos only.** No fake or stock-looking images passed off as real.
- **Never invent business facts** (product names, prices, address, opening hours, reviews). Ask, or use marked placeholders like `[PRICE]`.
- **Mobile first:** check 375 px first, then 768 and 1280. Keep it fast.
- **Accessible:** proper HTML, labels, keyboard use, visible focus, good contrast, every animation respects "reduce motion".
- **Stack:** Next.js, React, TypeScript, Tailwind, GSAP, Lenis, framer-motion, Sanity, Stripe, next-intl, zod, zustand, react-hook-form. Package manager pnpm (but pnpm is not installed; see conflicts).
- **Stripe is critical:** test mode only, never live keys; changes need thorough tests, a security check and a review.
- **Design workflow** for a new page or full redesign: taste-skill → impeccable (shape) → build with GSAP/Lenis/React Bits → Emil motion skills → impeccable polish/audit → browser check at 3 widths → `superpowers:verification-before-completion`. A small visual fix skips this and is checked at mobile width.
- ECC plugin is on in this project only (minimal hooks), which adds accessibility skills and Chrome DevTools.

### Settings in force
- Output style: **Response Cards**. Theme: light.
- `ECC_HOOK_PROFILE=minimal` (fewer ECC hooks run).
- Skill `i-have-adhd` switched off by name; Supabase connector denied.
- One global hook: RTK before every shell command.

---

## 2. Everything available here

### 2a. Plugins
| Plugin | On here? | Where it comes from | What it adds |
|---|---|---|---|
| superpowers | yes | global | Process skills (brainstorming, plans, debugging, TDD, verification, code review). Start-of-session hook that pushes skill use. |
| impeccable | yes | global | Design audit/polish skill, design subagents, hooks after edits. |
| taste-skill | yes | global | `design-taste-frontend`: art direction, real photos, browser check gate. |
| gsap-skills | yes | global | Official GSAP skills (core, React, ScrollTrigger, timeline, plugins, utils, performance). |
| example-skills (Anthropic) | yes | global | Frontend design, web app testing, canvas/art, docs, MCP builder, theme factory and more. |
| claude-code-setup | yes | global | `claude-automation-recommender`. |
| codex (OpenAI) | yes | global | `/codex:rescue`, `/codex:setup`, Codex subagent; session and stop hooks. |
| swift-lsp | yes | global | Swift code intelligence. Not useful here. |
| ecc | **yes, this project only** | project (`settings.local.json`) | ~300 skills, ~80 subagents, many commands, Chrome DevTools MCP, hooks (minimal profile). |
| hzblj-skills | yes | claude.ai plugin directory (synced to the app) | React / React Native / GSAP / Tailwind / Next.js routing skills and 8 subagents. Written for the author's own monorepo. |
| figma | yes | claude.ai catalog (synced) | Figma MCP server and figma-* skills. |
| frontend-design | yes | claude.ai plugin directory (synced) | Same `frontend-design` skill as in example-skills. |
| remotion | no | synced, but disabled | Video skills. |
| caveman, ponytail, ui-ux-pro-max, i-have-adhd | no | global, disabled | — |
| night-cards (mod) | yes | `~/.claude/mods/night-cards` | Draws the coloured reply cards. |

### 2b. Your personal skills (`~/.claude/skills`, global)
Claude can start these by itself:

| Skill | What it does |
|---|---|
| `app-advisor` | Product/tech adviser and spec writer for major work only. |
| `app-analyzer` | Evidence-based audit of an existing app or website. |
| `app-builder` | Build-and-verify workflow for medium and larger changes. |
| `supervisor` | Codex reviews the changes read-only; Claude checks and fixes confirmed findings (max 2 rounds). Also a slash command. |
| `animate` | Build one animation from scratch, decisions in the right order. |
| `animation-performance` | Fix janky animations; choose cheap properties. |
| `animation-vocabulary` | Turns "the bouncy thing" into the correct motion term. |
| `choreograph` | Coordinate several things animating together (staggers, hero entrance). |
| `emil-design-eng` | Emil Kowalski's polish rules for components and interactions. |
| `find-animation-opportunities` | Read-only: suggests where motion would help. |
| `improve-animations` | Read-only motion audit of the whole codebase with plans. |
| `remove-animations` | Removes motion that isn't needed. |
| `gestures` | Drag, swipe and sheet interactions. |
| `apple-design` | Apple-style motion, materials and typography for the web. |
| `mobile-native` | Small CSS/meta fixes that make a site feel native on phones. |
| `lenis` | Smooth scrolling with Lenis, including with GSAP. |
| `react-bits` | Animated text, background and UI components from reactbits.dev. |
| `break-ui` | Tests UI with worst-case data (long names, empty lists, emoji). |
| `ask-sonner` | Guide to the Sonner toast library. |
| `grilling` | Stress-tests a plan with hard questions. |
| `graphify` | Builds a knowledge graph of a codebase. Also `/graphify`. |
| `videocheck` | Turns the website into a short launch video (Hyperframes). |
| `animate-expo` | Animations in React Native / Expo. |
| `write-swift` | Modern Swift. |

Only you can start these (slash commands):

| Command | What it does |
|---|---|
| `/project-status` | Real state of a project from its status file and git. |
| `/resume-project` | Recover context and find the right next task. |
| `/handoff` | Save progress and open work into the status file. |
| `/review-mode` | Show or set the review level (auto/light/standard/strict). |
| `/multi-review` | Independent reviews from Codex, Gemini and Grok, combined. |
| `/design-review` | Gemini reviews screenshots and UI code; Claude prioritises. |
| `/review-animations` | Strict review of motion code (Emil's craft bar). |
| `/prototype` | Several different versions of a UI piece behind a picker. |
| `/pick-ui-library` | Choose a library for a frontend need from a curated list. |
| `/learn-taste` | Turn design corrections into written rules (DESIGN.md, a skill or a lint). |
| `/grill-me` | Hard-question interview about a plan. |
| `/ask-emil` | Asks which motion/design skill fits your situation. |
| `/ai-status` | Which outside AIs are signed in and how much usage is left. |
| `/efficiency` | Finds wasted work and duplicated tools in Claude's setup. |
| `/improve-claude` | Codex + Claude audit of this whole setup. |
| `/hq` | Opens your local "Development HQ" dashboard. |

### 2c. Plugin skills that matter for this website
(ECC has about 300 skills; only the relevant ones are listed. The rest cover other languages, finance, logistics, healthcare, networking and so on: skip.)

| Skill | Source | What it does |
|---|---|---|
| `taste-skill:design-taste-frontend` | taste-skill | Art direction, real photos, browser gate at 3 widths. |
| `impeccable:impeccable` | impeccable | Design, critique, audit and polish of layout, type and colour. |
| `gsap-skills:gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-core`, `gsap-plugins`, `gsap-performance`, `gsap-utils`, `gsap-frameworks` | gsap-skills | Official GSAP guidance. |
| `frontend-design:frontend-design` / `example-skills:frontend-design` | Anthropic | General "distinctive frontend" guidance (same skill twice). |
| `example-skills:webapp-testing` | Anthropic | Scripted browser tests with Playwright. |
| `superpowers:brainstorming`, `writing-plans`, `executing-plans`, `systematic-debugging`, `test-driven-development`, `verification-before-completion`, `requesting-code-review`, `receiving-code-review`, `finishing-a-development-branch`, `using-git-worktrees`, `subagent-driven-development`, `dispatching-parallel-agents` | superpowers | Working process. |
| `ecc:accessibility`, `ecc:frontend-a11y` | ECC | Accessibility checks (named in your CLAUDE.md). |
| `ecc:seo` | ECC | Technical SEO, meta tags, structured data. |
| `ecc:i18n-sync` | ECC | Keep translation files (ru/en/it) in sync. |
| `ecc:nextjs-turbopack`, `ecc:react-patterns`, `ecc:react-performance`, `ecc:react-testing`, `ecc:typescript-patterns`, `ecc:frontend-patterns` | ECC | Next.js / React / TypeScript patterns. |
| `ecc:security-review`, `ecc:web-perimeter-owasp-2025-audit` | ECC | Web security checks. |
| `ecc:e2e-testing`, `ecc:browser-qa`, `ecc:click-path-audit` | ECC | End-to-end and click-through testing. |
| `ecc:design-system`, `ecc:make-interfaces-feel-better`, `ecc:motion-foundations/patterns/advanced`, `ecc:taste*` | ECC | Overlap with impeccable, Emil and taste skills. |
| `ecc:brand-voice`, `ecc:article-writing`, `ecc:content-engine` | ECC | Copywriting. |
| `hzblj-skills:gsap-react`, `gsap-scroll-trigger`, `gsap-timelines`, `gsap-text`, `gsap-performance`, `css-animations`, `tailwind`, `nextjs-routing`, `hooks`, `type-safety`, `performance`, `ui-typography`, `ui-surfaces`, `ui-motion`, `ui-interactions`, `unslop` | hzblj-skills | React/Next.js/GSAP guidance in one author's house style. |
| `figma:figma-design-to-code`, `figma-use`, `figma-implement-motion` | figma | Turn Figma frames into code. |
| `code-review`, `security-review`, `simplify`, `run`, `init` | built into Claude Code | Bug review of the diff, security review, cleanup, launch the app. |

### 2d. Slash commands from plugins and Claude Code (relevant ones)
| Command | Source | What it does |
|---|---|---|
| `/code-review` | Claude Code | Reviews the current changes for bugs. |
| `/security-review` | Claude Code | Security review of the changes. |
| `/simplify` | Claude Code | Cleans up changed code (no bug hunting). |
| `/ship`, `/steward` | Claude Code | Commit, push, open and watch a pull request. Only you can start them. |
| `/supervisor` | personal | Codex review (see above). |
| `/codex:rescue`, `/codex:setup` | codex | Hand work to Codex directly (weaker sandbox than `/supervisor`). |
| `/graphify` | personal | Codebase knowledge graph. |
| `ecc:*` commands (`/ecc:code-review`, `/ecc:react-review`, `/ecc:security-scan`, `/ecc:build-fix`, `/ecc:plan`, `/ecc:quality-gate`, `/ecc:save-session`, `/ecc:resume-session` …) | ECC | Mostly duplicates of the above (see section 4). |
| `hzblj-skills:*` commands (`/polish`, `/refactor`, `/new-component`, `/clean-review` …) | hzblj-skills | Apply the hzblj house style. |

### 2e. Subagents (helpers)
| Subagent | Source | What it does | Use here? |
|---|---|---|---|
| `Explore`, `Plan`, `general-purpose` | Claude Code | Wide code search, planning, general tasks. | yes |
| `ecc:react-reviewer` | ECC | Reviews React/TSX changes. | yes |
| `ecc:typescript-reviewer` | ECC | Reviews TypeScript changes. | yes |
| `ecc:security-reviewer` | ECC | Security review (Stripe, forms, API routes). | yes |
| `ecc:a11y-architect` | ECC | WCAG 2.2 accessibility review. | yes |
| `ecc:seo-specialist` | ECC | SEO audit. | yes |
| `ecc:performance-optimizer` | ECC | Speed and bundle size. | yes |
| `ecc:build-error-resolver`, `ecc:react-build-resolver` | ECC | Fix a failing build. | when the build breaks |
| `ecc:e2e-runner` | ECC | Writes and runs end-to-end tests. | later, once tests exist |
| `ecc:code-reviewer`, `ecc:silent-failure-hunter` | ECC | General review, hidden error swallowing. | optional |
| `ecc:marketing-agent` | ECC | Copy and campaign ideas. | for copy (no invented facts) |
| `impeccable:impeccable-finish-reviewer`, `impeccable-motion-reviewer` | impeccable | Reviews a finished design / motion against its direction. | yes, after design work |
| `hzblj-skills:animation-specialist`, `web-developer` | hzblj-skills | GSAP motion and Next.js features. | optional (overlap) |
| `hzblj-skills:clean-code-reviewer`, `code-refactorer`, `fast-worker`, `deep-reasoner` | hzblj-skills | House-style review/refactor. | careful (see conflicts) |
| `codex:codex-rescue` | codex | Hands a task to Codex. | prefer `/supervisor` |
| `claude-code-guide` | Claude Code | Questions about Claude Code itself. | as needed |
| All other `ecc:*` agents (Go, Rust, Java, Django, Kotlin, Flutter, healthcare, network …), `hzblj-skills:mobile-developer`, `monorepo-architect` | — | Other languages / platforms. | skip |

### 2f. Connected tools (MCP servers)
| Server | Source | What it does | Use here? |
|---|---|---|---|
| Built-in browser (Claude Browser) | Desktop app | Opens the dev server, clicks, reads, screenshots, resizes. | **yes, default for checks** |
| Playwright | global (`~/.claude.json`) | Scripted browser control. | yes, backup / scripted flows |
| Chrome DevTools (`chrome-devtools-mcp@1.10.1`) | ECC plugin, this project | Lighthouse, performance traces, network, console. | yes, for speed checks |
| Claude in Chrome | Desktop app | Your real Chrome. | only if you ask |
| Figma | synced plugin | Read Figma designs into code. | yes, if designs are in Figma |
| Artifacts | Desktop app | Publish a page/report as a private link. | optional |
| Terminal, iOS Simulator, computer-use, scheduled tasks, MCP registry | Desktop app | Terminal tabs, iPhone simulator, desktop control, timers. | mostly skip |
| Google Drive / Docs / Sheets / Slides / Calendar, Gmail, Claude Docs | claude.ai connectors | Your Google and mail accounts. | skip unless a task needs them |
| Composio | claude.ai connector | 1,000+ apps and web data, some paid per use. | skip unless asked |
| Supabase | claude.ai connector | Database. | **blocked by your rules** (see conflicts) |
| easel (charts), visualize (inline widgets) | Desktop app | Charts and diagrams in chat. | skip |

### 2g. Hooks (automatic actions)
| Hook | Source | When | What it does |
|---|---|---|---|
| RTK | global settings | before every shell command | Rewrites the command so output is shortened. |
| superpowers session-start | superpowers | start / clear / compact | Injects "always use skills" instructions. |
| impeccable hook | impeccable | session start, after each Edit/Write, end of reply | Design checks. |
| codex session hooks | codex | session start/end | Tracks Codex jobs. |
| codex stop review gate | codex | end of each reply | Only acts if the review gate is switched on (ROUTING.md says never switch it on). |
| ECC, minimal profile (this project) | ECC | prompt, each tool, end of reply, session start/end | Runs: hookify rules, session start summary (the "prior session" block), pre-bash dispatcher, post-tool dispatcher, plan-canvas reminder, session-end summary, session evaluation, cost tracker, end marker. Off in minimal: typecheck on stop, console.log check, config protection, doc-file warning, notifications and others. |
| i-have-adhd | i-have-adhd plugin | session start | Plugin disabled, so it does not run. |
| night-cards | mod | each reply | Draws the coloured cards. |

---

## 3. Which tool for which job on this website

"Primary" = use first. "Also" = add only when it changes the result. "Skip" = does not fit this project.

| Work | Primary | Also | Skip here |
|---|---|---|---|
| **Design / UI** (new section, page, redesign) | `taste-skill:design-taste-frontend` → `impeccable:impeccable` | `impeccable:impeccable-finish-reviewer`, `/design-review` (Gemini, with your yes), `/prototype`, `figma:figma-design-to-code` if a Figma file exists, `mobile-native` for phone feel | `frontend-design` (both copies), `ecc:frontend-design-direction`, `ecc:design-system`, `ecc:taste*`, `hzblj-skills:polish`, `hzblj ui-*`, `ui-ux-pro-max`, `example-skills:theme-factory` |
| **Small visual fix** | Edit + built-in browser at 375 px | — | the full design sequence |
| **Animation / scroll** | `gsap-skills:gsap-react` + `gsap-scrolltrigger`, `lenis`, `animate`, `choreograph` | `react-bits` (hero/text effects), `animation-performance` (jank), `/review-animations`, `impeccable:impeccable-motion-reviewer`, `find-animation-opportunities` | `hzblj-skills:gsap-*` and `animation-specialist` (duplicates), `ecc:motion-*`, `animate-expo`, `hzblj reanimated/skia`, `figma:figma-shaders` |
| **Accessibility** | `ecc:accessibility` / `ecc:frontend-a11y` | `ecc:a11y-architect` subagent for a full audit | — |
| **Next.js routing and languages (ru/en/it)** | `ecc:nextjs-turbopack`, `ecc:i18n-sync` | `hzblj-skills:nextjs-routing` for App Router questions, `Explore` subagent for wide search | `hzblj-skills:monorepo-architect`, `react-navigation` |
| **TypeScript / React code quality** | `ecc:typescript-reviewer`, `ecc:react-reviewer` | `/simplify`, `ecc:build-error-resolver` when the build fails | `hzblj-skills:code-refactorer` / `fast-worker` on Next.js page files (see conflicts) |
| **Checkout / payments / security (critical)** | `superpowers:verification-before-completion` + `/security-review` + `/supervisor --strict` | `ecc:security-reviewer` subagent, `ecc:web-perimeter-owasp-2025-audit`, `/code-review` as second check | `ecc:agent-payment-x402`, `ecc:defi-*`, `ecc:customer-billing-ops` |
| **Code review** | `/supervisor` (standard mode) | `/code-review` (strict), `ecc:react-reviewer` | `ecc:code-review`, `ecc:review-pr`, `ecc:orch-review`, `ecc:santa-loop`, `superpowers:requesting-code-review`, `hzblj-skills:clean-review`, `/codex:rescue` (all duplicates) |
| **Testing** (no test script yet) | Built-in browser at 375 / 768 / 1280 | `example-skills:webapp-testing` or `ecc:e2e-runner` for scripted flows, `break-ui` for worst-case data, Chrome DevTools for console/network | `superpowers:test-driven-development` until a test runner exists, `ecc:tdd-guide` |
| **Speed / performance** | Chrome DevTools MCP (Lighthouse, traces) | `ecc:performance-optimizer`, `ecc:react-performance` | — |
| **SEO** | `ecc:seo` | `ecc:seo-specialist` subagent | Composio SEO tools (paid) unless asked |
| **Writing copy** | `ecc:brand-voice` | `hzblj-skills:unslop`, `ecc:marketing-agent` — **never invent prices, hours, addresses or reviews** | `ecc:article-writing`, `ecc:content-engine`, `ecc:crosspost`, `ecc:social-publisher` |
| **Debugging** | Fix and check; if the cause is unclear, `superpowers:systematic-debugging` | `hzblj-skills:deep-reasoner` for very hard bugs | — |
| **Planning** | Medium: short plan in the task list. Major: `app-advisor` → `superpowers:writing-plans` | `superpowers:brainstorming` when the idea is still open, `grilling` | `ecc:plan`, `ecc:prp-*`, `ecc:blueprint`, `ecc:planner`, `hzblj-skills:orchestrate` |
| **Project memory** | `~/.claude/project-status/Flowers.md`, `/project-status`, `/resume-project`, `/handoff` | — | `ecc:save-session`, `ecc:resume-session`, `ecc:sessions` |
| **Launch video** | `videocheck` | — | `remotion:*`, `ecc:remotion-video-creation`, `ecc:manim-video` |
| **Mobile apps, Swift, other languages, healthcare, networking, finance** | — | — | skip (`write-swift`, `swift-lsp`, `animate-expo`, all `ecc` language and industry packs, iOS Simulator) |

---

## 4. Conflicts and duplicates

### Conflicts between rules
1. **"Use every skill" vs "use the fewest skills".** The superpowers start-up hook says to load a skill if there is even a 1% chance it applies, and `superpowers:brainstorming` says it MUST run before any creative work. Your global CLAUDE.md says to use the smallest set and saves brainstorming for Major work. Your CLAUDE.md states it wins, so this is resolved on paper, but the hook still adds the push (and its text) to every session.
2. **`i-have-adhd` still offered.** The plugin is disabled and the skill is switched off by name, but a second copy synced from claude.ai still appears as `i-have-adhd:i-have-adhd` ("Use for EVERY reply"). Its reply format clashes with Response Cards and your CLAUDE.md talk rules.
3. **Supabase block may not be working in the Desktop app.** `settings.json` denies a server named `claude.ai Supabase`, yet this session still received Supabase tools. UNVERIFIED whether they would actually run; Claude did not try. Worth checking the name in the deny rule or turning the connector off in claude.ai.
4. **`/review-animations` can't be used by Claude.** Your CLAUDE.md lists it among skills for Claude, but the skill is set to "only the user can start it". Claude can only suggest you type it.
5. **pnpm vs npm.** The project CLAUDE.md says pnpm and there is a `pnpm-lock.yaml`, but pnpm is not installed, and `launch.json` and the status file use `npm`. Using npm can install slightly different package versions than the lockfile. (CLAUDE.md already allows the `node_modules/.bin` fallback.)
6. **hzblj-skills house style vs Next.js.** hzblj's rules prefer named exports only, `const` arrow functions and `type` over `interface`. Next.js page and layout files need default exports (24 files here use them). Letting `hzblj-skills:code-refactorer`, `fast-worker` or `/refactor` loose on this project could break pages.
7. **Composio vs native Google.** Composio's own instructions say to prefer it for everything, including Google apps. Your CLAUDE.md says native Google connectors win. CLAUDE.md wins; just be aware the pull exists.
8. **Two session-memory systems.** Your status files plus `/handoff` are the official memory. ECC's minimal hooks also write session summaries and inject a "prior session summary" at start. This adds noise and can repeat stale tasks.
9. **RTK hook vs auto mode.** RTK rewrites shell commands after auto mode has checked them, so auto mode sometimes can't approve a command and Claude has to send it again (it happened once in this session). Harmless but slows things down.
10. **"Pick one audit, never a chain" vs the website design workflow.** The global table says use one audit; the project workflow chains impeccable shape, Emil skills, impeccable polish/audit and the taste browser check. The project rule is more specific and applies to new pages, so it wins there; for small fixes use one audit only.
11. **Stale paragraph.** Global CLAUDE.md "Visual cards (for later)" says cards will come later; the Response Cards style and night-cards mod are now active.

### Duplicates (same job, several tools)
| Job | Tools that overlap | Keep |
|---|---|---|
| Code review | `/supervisor`, `/code-review`, `ecc:code-review`, `ecc:code-reviewer`, `ecc:review-pr`, `ecc:orch-review`, `ecc:quality-gate`, `ecc:santa-loop`, `superpowers:requesting-code-review`, `hzblj-skills:clean-code-reviewer`, `/codex:rescue`, `/multi-review` | `/supervisor`; `/code-review` for strict; `ecc:react-reviewer` optional |
| Security | `/security-review`, `ecc:security-review`, `ecc:security-scan`, `ecc:security-reviewer`, `ecc:web-perimeter-owasp-2025-audit` | `/security-review` + `ecc:security-reviewer` for Stripe |
| GSAP | `gsap-skills:*` (official) and `hzblj-skills:gsap-*` | `gsap-skills:*` |
| Motion craft | Emil skills (`animate`, `choreograph`, …), `ecc:motion-*`, `ecc:make-interfaces-feel-better`, `hzblj-skills:ui-motion`, `hzblj-skills:animation-specialist` | Emil skills |
| Frontend design | `impeccable`, `taste-skill`, `frontend-design` (two identical copies), `ecc:frontend-design-direction`, `ecc:design-system`, `ecc:taste*`, `hzblj ui-*`, `/polish` | `taste-skill` + `impeccable` |
| Browser checks | built-in browser, Playwright MCP, Chrome DevTools MCP, Claude in Chrome, `webapp-testing`, `ecc:browser-qa`, `ecc:e2e-runner` | built-in browser; DevTools for speed; Playwright for scripts |
| Planning | `app-advisor`, `superpowers:writing-plans`, `ecc:plan`, `ecc:prp-plan`, `ecc:plan-prd`, `ecc:blueprint`, `ecc:planner`, `Plan` agent, `hzblj-skills:orchestrate` | `app-advisor` + `writing-plans` |
| Session memory | status files + `/handoff`, `ecc:save-session`/`resume-session`, ECC session hooks, auto-memory | status files + `/handoff` |
| Grilling | `grilling` and `/grill-me` | either; `grilling` is the one Claude can start |
| Other doubles | `skill-creator` (Anthropic + example-skills), `deep-research` (Anthropic + ECC), `frontend-design` (plugin + example-skills) | one of each |

---

## 5. Suggestions (not applied — your decision)
These would make Claude pick the right tools faster in this project. None were changed.

1. **Add a short "Tool routing for this website" block to the project `CLAUDE.md`**, copying the Primary column of section 3, plus: "Prefer `gsap-skills:*` over `hzblj-skills:gsap-*`; do not use hzblj refactor/fast-worker on `app/` page files."
2. **Remove the claude.ai copy of `i-have-adhd`** (claude.ai → Skills), since it fights the Response Cards style.
3. **Check the Supabase block** in the Desktop app (connector name in `deniedMcpServers`, or switch the connector off in claude.ai).
4. **Install pnpm** (or change the project rule to npm) so installs match the lockfile.
5. **Consider turning off the hzblj-skills plugin** for this project: most of it duplicates GSAP/Emil skills or targets mobile and monorepos. Keep it if you like `nextjs-routing` and `unslop`.
6. **Decide on ECC's session hooks:** if the injected "prior session summary" is not useful, ECC has a way to turn individual hooks off; status files already cover this.
7. **Update the stale "Visual cards (for later)" paragraph** in the global CLAUDE.md and mark `/review-animations` as a command you type.
8. **Add a test runner later** (for example Playwright tests for checkout); several testing tools are idle until one exists.
