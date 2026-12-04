# Flower shop website

A website that sells flowers. I share designs and screenshots of how it should look: match them closely.

## Non-negotiables
- **Real flower photos only.** Never generated or stock-looking placeholders passed off as real.
- **Never invent business facts:** product names, prices, addresses, opening hours, reviews. Ask me, or use clearly marked placeholders (e.g. `[PRICE]`).
- **Mobile-first and fast.** Most flower orders happen on phones. Check 375 px first, then 768 and 1280.
- Accessible: semantic HTML, labels, keyboard access, visible focus, good contrast, `prefers-reduced-motion` respected by every animation.

## Stack
Next.js + React + TypeScript + Tailwind, GSAP (`@gsap/react`), Lenis, framer-motion, Sanity (content), Stripe (payments), next-intl, zod, zustand, react-hook-form. Package manager: pnpm (lockfile).

- Scripts: `dev`, `build`, `lint`, `typecheck`. There is no test script yet.
- `pnpm` may not be installed on this Mac. If it isn't, run `node_modules/.bin/tsc --noEmit` for the typecheck and `node_modules/.bin/next` for dev/build, and tell me.
- Stripe is **critical**: payment changes need thorough testing (test mode only), a security check and a review. Never use live keys.

## Design workflow
Default stack for animated pages: GSAP + ScrollTrigger + Lenis, with React Bits for hero, text and background effects. Use them **when the page benefits**. Don't add motion or dependencies a change doesn't need.

Any visual design work bigger than a one-line fix (a component redesign, a new section, a new page) must use `impeccable:impeccable`, and `taste-skill:design-taste-frontend` when the look or direction changes. Load them before planning, not only before coding. Visual quality matters more than saving tokens here.

For a new page or a full redesign, in this order:
1. `taste-skill:design-taste-frontend`: direction and real photos.
2. `impeccable:impeccable` shape: layout, type, colour.
3. Build with GSAP / Lenis / React Bits as needed (`gsap-skills:gsap-react`, `lenis`, `react-bits`).
4. Emil Kowalski skills to refine motion and interactions.
5. `impeccable` polish and audit.
6. Taste browser check at 3 widths, then `superpowers:verification-before-completion` (open the site in the browser and check it).

For a small visual fix, skip the full sequence. Make the change and check it in the browser at mobile width.

ECC is enabled in this project (`.claude/settings.local.json`, minimal hooks), so `ecc:accessibility`, `ecc:frontend-a11y`, `ecc:design-system` and Chrome DevTools MCP (performance and network) are available here.

## Tool routing
Use the first choice; add a helper only when it changes the result. Full inventory and reasons: `docs/claude-toolkit.md`.

| Work | First choice | Add when needed |
|---|---|---|
| Design / UI | `taste-skill:design-taste-frontend` → `impeccable:impeccable` | `impeccable:impeccable-finish-reviewer`, `mobile-native`, `figma:figma-design-to-code` if there is a Figma file |
| Animation / scroll | `gsap-skills:gsap-react` + `gsap-skills:gsap-scrolltrigger`, `lenis`, `animate`, `choreograph` | `react-bits`, `animation-performance` (jank), `impeccable:impeccable-motion-reviewer` |
| Accessibility | `ecc:accessibility` / `ecc:frontend-a11y` | `ecc:a11y-architect` agent for a full audit |
| Routing, ru/en/it | `ecc:nextjs-turbopack`, `ecc:i18n-sync` | `hzblj-skills:nextjs-routing` |
| TypeScript / React quality | `ecc:typescript-reviewer`, `ecc:react-reviewer` | `ecc:build-error-resolver` when the build fails |
| Checkout, Stripe, security | `superpowers:verification-before-completion` + `security-review` + `/supervisor --strict` | `ecc:security-reviewer` agent, `/code-review` |
| Code review | `/supervisor` | `/code-review` in strict mode |
| Testing | built-in browser at 375 / 768 / 1280 | `example-skills:webapp-testing`, `break-ui`, Chrome DevTools for console and network |
| Speed | Chrome DevTools MCP (Lighthouse, traces) | `ecc:performance-optimizer` |
| SEO | `ecc:seo` | `ecc:seo-specialist` agent |
| Copy | `ecc:brand-voice`, `hzblj-skills:unslop` | never invent prices, hours, addresses or reviews |
| Project memory | `~/.claude/project-status/Flowers.md`, `/handoff` | not `ecc:save-session` / `ecc:resume-session` |

- Prefer `gsap-skills:*` over `hzblj-skills:gsap-*`, and the Emil skills over `ecc:motion-*`.
- Prefer `taste-skill` + `impeccable` over `frontend-design`, `ecc:frontend-design-direction`, `ecc:design-system` and `hzblj-skills` UI skills.
- Never run `hzblj-skills:code-refactorer`, `hzblj-skills:fast-worker` or `/refactor` on `app/` page or layout files: Next.js needs their default exports.
- Skip mobile, Swift, video and other-language tools (`animate-expo`, `write-swift`, `remotion`, ECC language packs).
