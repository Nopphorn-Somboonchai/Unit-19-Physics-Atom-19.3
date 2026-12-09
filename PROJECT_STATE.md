# PROJECT_STATE — Unit-Physics-Atom-19.3 (Wave–Particle Duality)

**Current status `P04 READY FOR OWNER APPROVAL`** (2026-12-08). P01–P03 are closed and pushed by the Owner (HEAD `a1a2604` = `origin/main`). The P04 QA & release checks are done; see [§17](#17-p04--qa--release). Sections 1–14 below are the P01 record and describe that phase.

**P01 status (historical) `P01 OWNER APPROVAL RECEIVED — CLOSURE SUBJECT TO INITIAL COMMIT VERIFICATION`**
Final Owner Approval received on 2026-12-07. The Owner granted Final Academic Acceptance and Final Technical Acceptance. The independent technical review verdict was **GO**, and D01–D09 are resolved. The Owner authorized the initial local commit of the reviewed 172-file inventory and P01 closure upon successful commit verification. The final verification report records the outcome. Remote configuration, push, merge and deployment require separate authorization. P02 has yet to start and requires separate authorization. P03 and P04 have yet to start.

History: P01 was first reported as `P01 IMPLEMENTED — PENDING TECHNICAL REVIEW & OWNER APPROVAL`. The Owner authorised
one limited stabilization round (STB-01 … STB-06, [§12](#12-p01-final-stabilization-round-stb-01--stb-06)) and the status became `P01 STABILIZATION COMPLETE — PENDING TECHNICAL REVIEW & OWNER DECISIONS`.
The Technical Advisor's independent technical review then **completed with PASS WITH NOTES** (as reported in the Owner's closure directive; the review report itself is not stored in this repository), and the Owner **resolved all academic decisions**. The Owner then authorised one closure round (CLS-01 … CLS-06, [§14](#14-p01-final-closure--commit-readiness-cls-01--cls-06)): final academic verification, documentation and a read-only pre-commit inspection.
**All nine Owner decisions (D01–D09) are now resolved** — see the register in [§13](#13-owner-decision-register-d01d09). No further stabilization round is authorised.

This file is the single source of truth for what was done in P01, why, what was verified and
how, and what is still open. [HANDOFF.md](HANDOFF.md) is the short version for reviewers.

---

## 1. Authority and hard limits that applied to P01

| Allowed | Not allowed (and not done) |
| :--- | :--- |
| Local clone and initialisation of this folder | Any commit, push, merge, deploy, force-push, hard reset, history rewrite |
| Controlled cleanup and adaptation of the 19.2 snapshot | Creating or changing a remote repository |
| Writing PART A–D content, tests, docs | Modifying the 19.2 reference, the Physics Learning Standard repo, or Physics-KruTing-Hub |
| | New dependencies; replacing the UI framework; redesigning the site |
| | Any P02/P03 feature: simulators, Davisson–Germer infographic, practice, timed exam |
| | **Explicitly out of scope for Unit 19.3 v1.0** (not "deferred"): Real-Test 16 questions, Authentication, Admin Exam Control, Firebase, Cloud Functions, Physics-Score-System integration, Physics-Assessment-System implementation (a **separate future project**). |

Future Simulations / Practice / Exam stay **visible but clearly unavailable** ("เร็ว ๆ นี้ — ยังไม่เปิดให้ใช้งาน").

---

## 2. Provenance and Git state

| Item | Value |
| :--- | :--- |
| Strategy | **Clone + Controlled Cleanup & Adaptation** from Unit 19.2 |
| Reference (read-only) | Unit 19.2 at approved commit `8c2af22fab6d4f6b02ce8093c426d67ce58edcc6` |
| Clone method | `git archive` snapshot of that commit extracted into a fresh sibling folder, then `git init -b main` — **no history, no remotes** |
| Standard | physics-learning-standard v1.13.0 @ `2077ec827fb40465e8a82fafb639a84a97755707`, profile `learning-unit` |
| Academic reference | Physics-KruTing-Hub `PhysicsBook6.md` @ `c7a7b57126cb9f5de26fa600c4a60820ebeb35df` |
| Git state at initial-commit preflight | Unborn main, 0 commits, 0 remotes, 0 tracked files and 0 staged files. See the final verification report for the outcome. |
| Reference repo | HEAD `8c2af22…`, `git status` clean (re-verified at the end of P01 and again after stabilization) |
| Standard repo | HEAD `2077ec8…`, clean (same) |
| Target GitHub repository | `https://github.com/Nopphorn-Somboonchai/Unit-19-Physics-Atom-19.3` **exists**: public, owner `Nopphorn-Somboonchai`, 0 KB, default branch `main`, created 2026-12-07 10:20 UTC. Confirmed by the Technical Advisor and by read-only unauthenticated checks (stabilization `08-remote-existence-check.txt`; closure `.evidence/closure/06-remote-existence-check.txt`, which also shows **no branches**, i.e. the repository is empty). **It is NOT configured as a local remote; nothing was pushed or deployed.** (This explains the HTTP 200 noted as W4 in P01: the repository was created during the P01 session.) |

Reuse/attribution: 19.2 is by the same author under the MIT licence; reused code is credited in the
README (§10) and in file headers ("Adapted from the Unit 19.2 … reference commit 8c2af22").

---

## 3. Task completion (owner directive P01-01 … P01-08)

| Task | Result |
| :--- | :--- |
| P01-01 Clone / isolation | Done as described in §2. Reference verified unchanged. |
| P01-02 Baseline verification | Done on the 19.2 snapshot — see §4. |
| P01-03 KEEP/REMOVE/ADAPT/NEW audit | Done — §5. Deletions were decided from the **import graph**, not file names. |
| P01-04 Controlled cleanup | Done — 26 files removed, nothing else outside the directive's scope. |
| P01-05 Project identity | Done: package name/version, `STORAGE_NAMESPACE = 'u19_3_'`, `APP_CONFIG`, page `<title>`, header/footer, README. |
| P01-06 Learning content | Done: PART A–D in `index.html`; 5 worked examples + wavelength chart computed from the Physics Domain. |
| P01-07 QA | Done — §6–§7. Quality gates QG01–QG04 self-assessed; **QG05 (Release) is out of scope and NOT RUN**. |
| P01-08 Documentation / handoff | `README.md`, this file, `HANDOFF.md`. No project-level `AGENTS.md`/`CLAUDE.md` existed in 19.2; the vendored standard under `.agents/skills/` is unchanged (byte-identical to the snapshot). |

---

## 4. Baseline of Unit 19.2 (before any change)

| Check | Result |
| :--- | :--- |
| `npm run build` | OK |
| `npm test` (6 suites) | physics 50, quiz 62, exam 28, integration 26 passed; viewport-geometry and simulator-loader all passed |
| `npm run test:e2e` | **FAILED — `LOCATOR_AMBIGUOUS`**: `header button[onclick="showSection('home')"]` matches both the desktop and mobile-menu home buttons. This is a **pre-existing defect in the 19.2 test**, not an app defect. Not fixed in the reference (read-only). 19.3 gives those buttons unique ids and its E2E uses them. |
| Browser capture (home, 4 simulators, practice, exam × 3 viewports) | 0 console errors, 0 failed requests; external hosts = Google Fonts + Font Awesome only; **horizontal overflow on `04-review-ekf-mobile`** |
| Rebuilt artifacts vs committed | Sizes differ from the committed ones (19.2 bundle: 333,655 B as checked out on this machine with CRLF line endings, **328,160 B as stored in Git** with LF; CSS 76,224 B checked out / 73,643 B stored — the figures quoted elsewhere in this file are the checked-out sizes, the closure evidence lists both). Likely explained by Tailwind v4's automatic source detection (see §9, W3) but **not verified for 19.2**. |

Evidence: `.evidence/baseline-19.2/` (screenshots + `capture-report.json`). `.evidence/` is git-ignored and local only.

---

## 5. KEEP / REMOVE / ADAPT / NEW inventory

Compared with the pinned snapshot by SHA-256 per file (excluding `node_modules`, `.git`, `.evidence`, `.e2e`).
Counts (cumulative P01 + stabilization): **26 removed · 12 added · 20 modified · 140 identical** (the 140 include the 54 vendored standard files and the 83 `vendor/katex` files). After P01 alone the counts were 26 / 10 / 20 / 140; stabilization added two files (`src/adapters/ui/scroll-regions.js`, `tests/e2e/scroll-regions.e2e.ts`) and modified none of the 140 identical files. The closure round **added, removed and renamed no files** (the totals above are unchanged); it edited three already-modified/new files and the docs (§14). The committed-form comparison (blob ids Git would store vs the pinned 19.2 commit) reproduces exactly these counts: 140 same-blob · 20 different · 12 added · 26 removed (`.evidence/closure/05-committed-form-vs-19.2-blobs.txt`).
"Modified" means the content differs after ignoring line endings. **Line endings:** the 19.2 snapshot is CRLF; 16 of the modified text files and all new files are LF here (an unintended side effect of how P01 wrote files; no functional effect, and `core.autocrlf=true` normalises on commit). It was deliberately not "fixed" to avoid churn; EOL-insensitive comparisons are in `.evidence/stabilization/` (`00-eol-audit-pre.txt`, `09-…`).
Line totals vs the pinned 19.2 snapshot (EOL-insensitive; hand-written source/tests/docs/config; generated `dist/bundle.js`, `style.css` and `package-lock.json` excluded): **+4,055 / −8,619 lines** (`.evidence/stabilization/09-cumulative-diffstat.txt`). The P01 report's "≈ +3,260" was measured by a different, hand-run method before `PROJECT_STATE.md`, `HANDOFF.md` and the stabilization round existed; the stabilization round alone is +534 / −69 (`11-stabilization-diffstat.txt`).

**REMOVED (26)** — verified unreachable from the 19.3 entry point:
- Simulators: `src/physics/{photoelectric,ek-frequency,iv-curve}-{model,solver}.js` (6), `src/application/{photoelectric-tube,ek-frequency,iv-curve,photocell-app}-simulator.js` (4), `src/adapters/canvas/*-plotter.js` (4), `src/adapters/ui/{control-panel,simulator-loader}.js` (2)
- Quiz/exam: `src/application/{quiz,exam}-manager.js`, `src/adapters/ui/{quiz,exam}-ui.js`
- Utilities: `src/utils/random.js`, `src/utils/validation.js` (`validateRollNumber` silently clamped bad input — a P03 review note)
- Tests of removed code: `tests/{quiz,exam,simulator-loader,viewport-geometry}.test.js`

**KEPT unchanged (infrastructure, 3 non-vendor files + vendored trees):** `LICENSE`, `e2e.config.ts`, `tests/e2e/static-server.mjs`, `vendor/katex/**`, `.agents/skills/**`.

**ADAPTED (20 modified):**
- Identity/config: `package.json`, `package-lock.json` (name + version only), `src/shared/config.js`, `src/shared/constants.js` (added `PROTON_MASS`, `EV_TO_JOULES`, error bands), `.gitignore` (+`.evidence/`)
- Logic: `src/adapters/ui/tab-navigator.js` (5 sections + PART A–D tabs, ARIA, focus), `src/main.js` (composition root; since stabilization it also starts the scroll-regions adapter), `src/utils/format.js` (fixes the 19.2 "10.00 × 10^k" rounding defect; adds significant-figure formatters)
- Comment-only (1–2 lines each): `canvas-renderer.js`, `katex-adapter.js`, `local-storage.js`, `animations.css`
- CSS: `main.css` (+ the `.skip-link` rule in P01; + the `[data-scroll-region]:focus-visible` rule in stabilization)
- Rewritten: `index.html` (stabilization changed one thing: the ชวนคิด prompt now states the textbook's own `m_e = 9.11×10⁻³¹ kg`, see §12; closure changed one more: a one-sentence "developer-added, not a textbook exercise" note above the 10 kV example in PART D, see §14), `README.md`, `tests/physics.test.js`, `tests/integration.test.js`, `tests/e2e/smoke.e2e.ts`
- Generated: `dist/bundle.js`, `assets/styles/style.css`

**NEW (12):** `src/physics/{de-broglie,photon,units}.js`, `src/application/worked-examples.js`, `src/adapters/ui/worked-examples-ui.js`, `src/adapters/ui/scroll-regions.js` *(stabilization)*, `tests/{utils,storage}.test.js`, `tests/e2e/scroll-regions.e2e.ts` *(stabilization)*, `tests/helpers/harness.js` (zero-dependency harness on `node:assert`), `PROJECT_STATE.md`, `HANDOFF.md`.

**Kept on purpose, with no or limited use by the UI in P01** (listed so a reviewer is not surprised). Owner decision **D05 (verified)** says to preserve the CSS, Canvas and Storage infrastructure for later phases; **D04 (approved)** says to retain `photon.js` and its tests:
- `src/adapters/storage/local-storage.js` — reserved for P03; fully tested for namespace isolation (`u19_3_`). *D05: preserved.*
- `src/adapters/canvas/canvas-renderer.js` — reserved for P02. *D05: preserved.*
- `src/physics/photon.js` — tested domain code (3 physics checks) that backs the photon statements in PART A; supplementary learning content. ***D04 APPROVED: retained; not deleted, expanded or refactored.*** The closure round changed **one comment line only** (its header said "see PROJECT_STATE.md (unresolved academic items)", which was no longer true once D04 was approved); no function or test changed.
- Inert 19.2 CSS in `main.css` / `animations.css`: anti-cheat banner styles, `.exam-locked`, timer pulse, `.glow-photon`. *D05: preserved.* Verified inert: 16 of the 27 CSS class selectors are referenced by no markup or script (`.evidence/stabilization/02-inert-css-scan.txt`); none can act without new markup or code.
- P03 baseline constants in `config.js` (roll 1–40, ±3 %, 15 min / 5 questions / 10 points / pass 6). Inactive. *D05: preserved.*
- **Reusable assessment UI patterns.** The CSS patterns (anti-cheat banner, `.exam-locked`, timer pulse, feedback styles) and design tokens are preserved. The 19.2 JavaScript assessment implementations (`quiz-ui.js`, `exam-ui.js`, the quiz/exam managers, the question generators) were removed in P01-04 because they are photoelectric-specific; stabilization **does not restore them** (STB-02 forbids restoring assessment implementations). They remain available in the pinned 19.2 commit `8c2af22…` for P03 to adapt if the Owner wants.

---

## 6. Reviewed verification results (closure round)

Baselines: P01 final = 115 Node checks · 6 E2E; after stabilization (the independently reviewed state) = 118 Node · 9 E2E · validator PASS · bundle 42,376 B · CSS 56,775 B. The numbers below are from the **closure** run, executed after the last source and documentation edit (`.evidence/closure/10-*`). The Node count is now **119** because the closure round **added one** check (the D02 attribution check, §14); nothing was removed, skipped or loosened. The E2E count stays at 9.

| Command / check | Result |
| :--- | :--- |
| `npm run build` (Tailwind CSS + esbuild) | **PASS** — deterministic (consecutive builds byte-identical). **Final raw sizes after closure:** `dist/bundle.js` **42,376 B** (byte-identical to the reviewed baseline: the closure's source edits do not reach the bundle), `assets/styles/style.css` **56,992 B** (reviewed baseline 56,775 B; **+217 B**), combined **99,368 B** (reviewed baseline 99,151 B; **+217 B, +0.2%**). The CSS growth is the W1 effect, not a design change: the new prose in this file uses the word "filter", Tailwind v4 read it as a class name and emitted one inert `.filter` utility that no element uses (the page's own markup and the new attribution sentence add no CSS). `index.html` 130,282 B (was 129,833 B; +449 B = the PART D attribution sentence). **These are raw file sizes, not gzip sizes or total page-transfer size.** History: 19.2 bundle 333,655 B / CSS 76,224 B (checked-out CRLF files; the blobs stored in Git are 328,160 B / 73,643 B) → P01 final 38,556 B / 56,461 B → stabilization 42,376 B / 56,775 B (+3,820 B = the scroll-regions adapter; CSS +314 B = the focus-ring rule plus an inert `.outline` utility that Tailwind emitted because the word appears in scanned files — W1). No bundle budget was set and nothing was optimised to reduce size (`.evidence/closure/10-final-build.log`, `11-final-asset-sizes.txt`). |
| `npm test` | **PASS — 119 checks, 0 failed** (physics 48 · utils 17 · storage 12 · integration 42; +1 integration check added by the closure round, +3 by stabilization) |
| `npm run test:e2e` | **PASS — 9 tests, 0 failed** (Chromium; smoke 6 + scroll-regions 3), re-run after the closure edits. The 3 scroll-region tests were shown in the stabilization round to fail on the pre-fix build. |
| `validate-repository.ps1 -Target .` (standard repo script) | **PASS** — "No blocking issues found" (log: `.evidence/closure/10-validate-repository.log`) |
| Browser capture, 8 views × desktop/tablet/mobile (20 shots) | **0 console errors/warnings, 0 page errors, 0 failed requests, 0 horizontal overflow**; external hosts = Google Fonts + Font Awesome only (same as 19.2). Versus the stabilization set: 15 of 20 screenshots are byte-identical; the 3 PART D views are 32 / 52 / 72 px taller (desktop / tablet / mobile) because of the new attribution sentence; the 2 home views (desktop, tablet) differ by 60 / 52 pixels in an 8×8-px animated icon, as before (`.evidence/closure/09-*`) |
| Scroll-region probe, 320 / 360 / 390 / 768 / 1280 px × PART A–D | **Before: 16 keyboard-unreachable scrollers. After: 0.** Total scrollers unchanged (28), so the layout is unchanged |
| Keyboard / focus pass (Playwright, real key presses) | **11 pass, 2 informational notes** — skip link visible on focus; Tab order has no trap; Enter/Space activate cards and tabs; focus moves to the section `h2`; focus ring visible; `<details>` and mobile menu work; `prefers-reduced-motion` honoured. The 2 notes (no arrow-key tab navigation, no Escape on the mobile menu) are **unchanged**: not authorised for this round |
| Not executed | Automated accessibility audit (axe/Lighthouse — would need a new dependency or network tooling); screen-reader testing; real-device/touch testing; cross-browser (only Chromium); GitHub Pages deployment (forbidden) |

Screenshots and logs: `.evidence/final-19.3/` (P01), `.evidence/stabilization/` (stabilization round) and `.evidence/closure/` (closure round); all git-ignored and local.

Test files and what they prove: see the README table (§8). Physics results are checked against the
textbook answer key: item 1 proton `7.94×10⁻¹⁵ m`, item 2 car `1.22×10⁻³⁸ m`, item 3 mosquito
`5.1 mg`, item 4 ball `1.7×10⁻³⁴ m`.

---

## 7. Owner-accepted quality gates (QG05 is outside P01 scope)

The Owner accepted these final gate results. The supporting checks and observations come from the closure round.

| Gate | Status | Basis / notes |
| :--- | :--- | :--- |
| **QG01 Academic** | **PASS** | Formulas, units, constants and textbook answers verified by tests; **all academic Owner decisions are resolved (D01, D02, D04, D07 closed/approved — §13)** and the content already satisfied them except one missing point-of-use attribution, fixed in the closure round (§14). Notes: the teacher guide's ≈ 0.364 nm and the computed 0.167 nm (54 V) are **recorded as different quantities and not reconciled** (§8.1); the 10 kV example's approximation note quotes the `p = mv` error at the NR-derived speed (≈ 2.0%) whereas the error of λ at fixed V is ≈ 0.5% — conservative, not wrong, left unchanged (P02 input-validation item, §10). PART D wording was covered by the independent technical review (PASS WITH NOTES, per the Owner); the Owner granted Final Academic Acceptance. |
| **QG02 Functional** | **PASS** | Build, 119 unit/integration checks, 9 E2E tests, validator, keyboard checks, 0 console errors. Unavailable features contain no executable UI. |
| **QG03 UI/UX** | **PASS WITH NOTES** | Layout checked on 3 viewports with screenshots; no page overflow; design system unchanged (15/20 screenshots byte-identical to the stabilization set; the rest differ by the added PART D sentence or an 8×8-px animated icon). The reported keyboard-scroll defect is fixed (STB-04). Notes (accepted as P04 QA follow-ups, §10): no arrow-key navigation for the tabs and no Escape on the mobile menu; in a scripted focus screenshot at 320 px the sticky header covered part of the top of a tall focused table; scroll-region focus lifecycle after viewport resizing; no automated a11y audit, screen reader, real device or non-Chromium run. |
| **QG04 Engineering** | **PASS WITH NOTES** | Layering and purity enforced by tests; zero new dependencies; no 19.2 residue in executable code; reusable infrastructure preserved (D05). Notes: W1 (Tailwind autodetect), W6 (LF vs CRLF; no effect on committed content when committed from a machine with `core.autocrlf=true`, §14), inert 19.2 CSS and unused reserved modules kept deliberately. |
| QG05 Release | **NOT RUN** (out of scope) | Release and deployment verification are reserved for P04. |

Standard-Compliance-Checklist (`learning-unit`) self-assessment → **Conditionally compliant**: all
universal and applicable learning-unit items pass or are documented; dynamic quiz, timed exam and
exam recovery/security items are **Not applicable in P01** (features absent) and become required in P03.

---

## 8. Academic review notes and resolved decisions

**Verified:** `λ = h/p`; `p = mv` only for `v ≪ c`; `λ = h/√(2mE_k)`; `λ = h/√(2mqV)`; zero momentum → `λ → ∞`;
invalid inputs throw; relative error of `p` is `γ − 1` (bands ≤1 % valid, ≤3 % approximate, >3 % invalid).
Relativistic mechanics is **not** taught; the page only states that it is out of scope.

**Status of this section:** the Owner has resolved every academic decision that was open after stabilization (D01, D02, D04 approved; D07 closed with an accepted reference baseline). The items below record *what the repository does* and the caveats that remain; none of them is a pending Owner decision. Nothing here authorises new learning content.

**Resolved academic decisions and their caveats:**
1. **D01 — APPROVED. Davisson–Germer 54 V / 0.167 nm retained.** For an electron accelerated from rest through V, non-relativistic: `λ = h/p = h/√(2mₑeV)`; at 54 V this is **0.1669 nm ≈ 0.167 nm** (cross-check with relativistic momentum: 0.1669 nm, difference 0.003%; `.evidence/closure/07-closure-integrity-checks.txt` and `12-*`). The page describes the 1927 experiment as an electron beam accelerated through *about 54 V* at a nickel crystal with a strong scattered peak near 50°, and concludes that λ of this order is comparable with the atomic spacing (~10⁻¹⁰ m) and agrees with λ = h/p. **Documented discrepancy, not reconciled:** the IPST teacher guide's instructional text says the de Broglie wavelength in that experiment is "ประมาณ 0.364 nm", near the nickel spacing "ประมาณ 0.352 nm" (pinned `PhysicsBook6.md` @ `c7a7b57…`, lines 2723–2732 of the fetched copy). The page does **not** quote 0.364 nm, does **not** claim the two values describe the same conditions, does **not** call the guide wrong, and the calculation was **not** changed to reproduce 0.364 nm. The detailed Davisson–Germer infographic stays in P02 ("เร็ว ๆ นี้" on the page). *Verified; no source change needed.*
2. **D02 — APPROVED. Both developer-added electron examples retained** (54 V in PART B, example 4; 10 kV in PART D). PART B states at the example that example 4 is developer-added and not from the textbook. **Closure fix:** the 10 kV example in PART D carried that attribution only inside the collapsed references list; one sentence ("ตัวอย่างนี้เป็นตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น (ไม่ได้มาจากแบบฝึกหัดในหนังสือเรียน)…") was added directly above it, with a regression check (§14). Approximation limits are shown for both (54 V: v/c ≈ 0.0145, error < 0.1%; 10 kV: v/c ≈ 0.198, shown as "approximate", ≈ 2.0%, out-of-scope relativistic note). No further examples were added.
3. **D04 — APPROVED. Photon momentum `p = h/λ = E/c` retained as supplementary content** ("ข้อมูลเสริม" on the page). `src/physics/photon.js` and its physics tests are retained, unexpanded and unrefactored (one stale header comment was updated, §5). It is not part of any future assessment blueprint unless a later Owner-approved blueprint says so.
4. **Constants — D03 (verified).** Shared constants must equal Unit 19.2's. Verified: `h`, `c`, `e`, `m_e`, `EV_TO_JOULES`, `JOULES_TO_EV` are identical to the pinned 19.2 values (0 mismatches; `.evidence/stabilization/01-constants-comparison.txt`). `PROTON_MASS = 1.67×10⁻²⁷ kg` has no 19.2 counterpart; it is the value the textbook problem itself states. **Textbook-stated assumptions are preserved:** the textbook's ชวนคิด (p. 96) gives `m_e = 9.11×10⁻³¹ kg`, and the page had restated it with 9.109; stabilization corrected that one line to the textbook's value (the answer's ratios ≈1.8×10³ and ≈43 are unaffected). Everywhere else the page uses the 19.2 values. Exercise items 1–4 do not use `m_e` or `e`, so they are unaffected by the constant set. The book's end-of-chapter 300 V electron / hydrogen-nucleus comparison (`9.11×10⁻³¹`, `1.60×10⁻¹⁹`) is not reproduced.
5. **Mosquito (exercise item 3).** Computes to `5.097×10⁻⁶ kg`; the book rounds to `5.1 mg`. Covered by a unit test; not displayed on the page.
6. **D07 — CLOSED — OWNER ACCEPTED VERIFIED ACADEMIC REFERENCE BASELINE.** See the dedicated record in §8.9. Exercises 5–6 are **not** a pending task and **not** a blocker, and were **not invented**.
7. **Atom/nucleus sizes** (`10⁻¹⁰ m`, `10⁻¹⁵ m`) and PART D descriptions are written for this project at Grade 12 level (order-of-magnitude / overview). PART D claims that depend on current technology (quantum computing readiness, superconductors) are deliberately hedged. Needs reviewer wording check.
8. **Course facts — D06 (verified).** Semester 2 ("ภาคเรียนที่ 2") and course code ว33206 are confirmed. Verified consistent in the page header (`index.html:120`), the footer (`index.html:1273`), `src/shared/config.js:19` and README; a regression test guards them (re-verified in the closure round; 0 mentions of semester 1). "6 ชั่วโมง" is from the IPST teacher guide (chapter 19 = 28 h: 19.1 = 12, 19.2 = 10, 19.3 = 6). The school name is inherited from 19.2 and was not touched.
9. **D07 — Academic reference baseline (CLOSED — OWNER ACCEPTED VERIFIED ACADEMIC REFERENCE BASELINE).** The Owner reviewed the supplied teacher-guide images and approved this baseline. The images are the Owner's evidence and are not stored in the repository; the pinned text file independently agrees with them (line numbers refer to the copy of `PhysicsBook6.md` @ `c7a7b57126cb9f5de26fa600c4a60820ebeb35df` fetched for this project).
   - **Conceptual Understanding — 5 questions** (pinned text lines 2803, 2805, 2809, 2814, 2819): (1) the relationship between the de Broglie wavelength and momentum; (2) wave properties of large objects; (3) wave properties of the neutron; (4) wave–particle duality; (5) applications of quantum mechanics.
   - **Verified textbook exercise references — 4 numbered exercises** (answer section, lines 2831, 2846, 2861, 2882): (1) proton de Broglie wavelength ≈ 7.94 × 10⁻¹⁵ m; (2) racing-car de Broglie wavelength ≈ 1.22 × 10⁻³⁸ m; (3) mosquito mass ≈ 5.1 mg; (4) ball de Broglie wavelength ≈ 1.7 × 10⁻³⁴ m, including the explanation of practical measurement limits. Exercise 4 has sub-questions ก and ข but remains **one** numbered exercise. Tests assert all four answers; PART B shows items 1, 2, 4 as examples 1–3 (item 3 is tested, not displayed).
   - **Documented discrepancy.** The teacher guide's *instructional text* refers to exercises 1–6 (line 2773: "ทำแบบฝึกหัด 19.3 ข้อ 1 - 6"); its verified *answer section* contains exercises 1–4 (per the Owner's review of the images, page 82 ends with exercise 4 and the chapter-end exercise solutions begin next; in the pinned text the 19.3 answers run from line 2830 to exercise 4 at line 2882 and the chapter-end solutions begin at line 2900). The Owner accepts this documentary limitation.
   - **Rules.** Exercises 5–6 are **not invented**. This project does **not** claim that every student-textbook edition contains only four exercises. No further search for the missing exercises is to be done unless the Owner separately requests it. No textbook citation or edition number was invented: "(ฉบับปรับปรุง พ.ศ. 2560)" on the page is the wording of the book's own course description (line 106 of the fetched text), not an edition claim.
   - **Future use.** This is the reference baseline for **P03 Practice**; the approved 15-question Practice feature stays reserved for P03. Adding every reference question to P01 is **not** required, and nothing was added.

---

## 9. Defects found and fixed during P01 (so reviewers know they were looked for)

| Defect | Where | Fix |
| :--- | :--- | :--- |
| Skip link never became visible on focus | New in 19.3 | Font Awesome's CDN ships an **unlayered** `.sr-only` that overrides Tailwind's layered `focus:not-sr-only`. Replaced by a dedicated `.skip-link` class; a test now guards it. |
| Example provenance mislabelled ("items 1–4", ball as item 3) | Tests, page, README | Corrected: examples 1–3 = exercise items 1, 2, 4; item 3 (mosquito) tested only; electron examples labelled developer-added. |
| PART D card layout: a long worked example inside one card stretched its neighbour into a tall empty box | `index.html` | Example moved below the card grid; a test prevents regression. |
| "10.00 × 10^k" rounding in scientific notation | Inherited 19.2 `format.js` | Rewritten on `toExponential`; tested. |
| Ambiguous locator in E2E / duplicate header buttons | Inherited 19.2 | Unique ids; E2E rewritten. |
| Horizontal page overflow on mobile in one 19.2 view | Inherited 19.2 | Not present in 19.3 (verified at 320–768 px). |
| Chart caption wording, typo in axis text | `worked-examples-ui.js` | Reworded. |
| **(stabilization)** Sideways-scrolling tables and KaTeX equations unreachable by keyboard (16 at 320–390 px) | `index.html`, KaTeX display math | New `scroll-regions.js` adapter + focus-ring CSS; 1 static + 3 E2E regression tests (§12). |
| **(stabilization)** ชวนคิด restated textbook p. 96 with `m_e = 9.109×10⁻³¹ kg` although the textbook problem states `9.11×10⁻³¹` | `index.html` | Restated with the textbook's value; regression test. |
| **(closure)** The 10 kV worked example (PART D) was identified as developer-added only inside the collapsed references list, not where it appears (Owner decision D02 asks for clear attribution) | `index.html` | One sentence added above the example; 1 regression check, shown to fail on the pre-closure page (`.evidence/closure/16-negative-control-d02-attribution.txt`). |
| **(closure)** `photon.js` header still said "unresolved academic items" after D04 was approved | `src/physics/photon.js` | Comment-only change; no function, test or generated artifact changed. |

---

## 10. Risks and deferred items

**BLOCKER:** none known.

**WARNING**
- **W1 — Tailwind autodetect makes the CSS build depend on non-source files.** Tailwind v4 scans the repo beyond the two `@source` lines, so editing README/tests can change `style.css`. The committed artifact must be rebuilt after the last edit. (OPTIONAL fix: `@import "tailwindcss" source(none);`.)
- ~~**W2 — Horizontally scrollable regions are not keyboard-focusable.**~~ **RESOLVED in stabilization (STB-04, §12).**
- **W3 — Artifact size differences are not fully explained** for the 19.2 baseline (see §4).
- ~~**W4 — Remote repository anomaly.**~~ **RESOLVED (understood):** the target repository exists (public, 0 KB, created 2026-12-07 10:20 UTC, i.e. during the P01 session) — see §2. It is **not** configured as a remote here, and nothing was pushed.
- **W5 — Independent review: completed with PASS WITH NOTES** (per the Owner's closure directive; the report itself is not stored here). The quality-gate tables in this file remain the developer's self-assessment. The notes are carried as the accepted engineering notes below.
- **W6 — Mixed line endings.** The 19.2 reference is CRLF; 16 modified text files and all new files are LF here (§5). **Actual behaviour measured in the closure round (§14):** with this machine's `core.autocrlf=true`, Git's clean filter would rewrite the 76 CRLF text files to LF at commit time and store the other 96 files unchanged (30 LF text, 60 binary font files, 6 files with no line ending), so the committed content is consistently LF and equal to the 19.2 blobs for the 140 unchanged files. This depends on the *committer's* local setting: there is **no `.gitattributes`**, so a commit made with `core.autocrlf=false` would store CRLF files as CRLF. Raw diffs of the working tree against the 19.2 snapshot will look like whole-file rewrites for the comment-only files. No global conversion was done.

**PENDING OWNER DECISION:** none. D01–D09 are resolved (§13).

**ACCEPTED ENGINEERING NOTES** (from the independent review; recorded, **not** implemented in the closure round; each belongs to the phase named)
- **P02 — validate physics inputs before wiring interactive controls to the solvers.** Verify physically valid input ranges; reject invalid or unsupported speeds (the domain functions already throw for non-numbers, NaN, negative and ±∞ inputs, and `assessNonRelativisticApproximation` throws for `v ≥ c`, but the wavelength functions themselves do not enforce `v < c`, so an interactive caller must); decide where the non-relativistic limits apply (`p = mv` is reliable to ≈ 1% below v ≈ 0.14c and to ≈ 3% below v ≈ 0.24c; the accelerated-electron example at 10 kV is at v ≈ 0.20c).
- **P04 — QA follow-ups:** cross-browser validation; real-device validation; screen-reader and automated accessibility validation; sticky-header focus overlap; scroll-region focus lifecycle after viewport resizing.
- **Engineering warnings (accepted, unchanged):** mixed CRLF/LF line endings (W6, no global conversion); Tailwind scanning docs/tests so `style.css` depends on them (W1; no `@source` change); optional tab arrow-key navigation; optional mobile-menu Escape behaviour. No bundle-size optimisation is to be done solely for its own sake.

**OPTIONAL IMPROVEMENT** (not authorised; reported, not changed)
- ARIA tab pattern keyboard support (arrow keys, roving tabindex) and Escape-to-close for the mobile menu (currently Tab + Enter/Space only).
- Possible sticky-header overlap: when a tall region (e.g. the PART B variables table at 320 px) receives focus, the top of its ring may sit under the sticky header (seen in a scripted screenshot, not exhaustively tested; applies to any tall focus target). A `scroll-padding-top` on `html` would address it.
- Non-breaking space in "54 V" so the chart label does not wrap between number and unit.
- Self-host the fonts/icons for fully offline use (still CDN, as in 19.2).
- Tailwind `source(none)` so `style.css` no longer depends on docs/tests (W1).

**EXPLICITLY OUT OF SCOPE for Unit 19.3 v1.0 — not deferred features of this repository:** Real-Test 16 questions, Authentication, Admin Exam Control, Firebase, Cloud Functions, Physics-Score-System integration, and the implementation of **Physics-Assessment-System** (a separate future project).

**Approved roadmap (unchanged, no additional phases):** P01 Foundation & Learning Content (this round) → P02 Interactive Learning (SIM01 De Broglie Explorer, SIM02 Wave–Particle Duality Explorer, Davisson–Germer infographic) → P03 Practice & Assessment (the approved 15-question Practice feature; its scope is set by its own directive and uses the D07 reference baseline; P01 notes expected practice, a timed exam and `u19_3_` persistence, plus a learner-data/privacy review to replace the 19.2 roll-number clamping) → P04 QA & Release (commit/remote/GitHub Pages operations as separately authorised, QG05). **None of P02–P04 has started.**

---

## 11. Next authorised action

The Owner authorized explicit staging of the verified inventory and one initial local commit. P01 closes upon successful verification of that commit. Await a separate Owner Directive for any subsequent Git operation or P02 work.

*Current (2026-12-08): Owner approval of P04, then the Owner commits, pushes and deploys; see §17.*


---

## 12. P01 Final Stabilization round (STB-01 … STB-06)

*Historical record of the stabilization round. Statements below that call D01, D02, D04 or D07 "pending" describe the state **at that time**; they have since been resolved by the Owner — the current status is in §13 and §14.*

Authorised by the Owner's "P01 FINAL STABILIZATION" directive (2026-12-07). Scope was limited; no P02/P03 work, no Git write operations.
Pre-flight: workspace path, unborn `main`, 0 commits, 0 remotes, nothing staged; 19.2 and standard repos clean at their pinned commits; a hash + full copy snapshot of the working tree was taken **before** any edit (`.evidence/stabilization/00-*`).

| Task | Result | What changed |
| :--- | :--- | :--- |
| **STB-01** Physics constants (D03) | **PASS** | Shared constants identical to the pinned 19.2 (`h`, `c`, `e`, `m_e`, `EV_TO_JOULES`, `JOULES_TO_EV`; 0 mismatches). No constant was changed. One content line corrected so a textbook problem keeps its own stated constant (ชวนคิด, `m_e = 9.11×10⁻³¹ kg`). The Davisson–Germer example, the developer-added electron examples and the photon content were **not touched**. |
| **STB-02** Preserve reusable components (D05) | **PASS** | `canvas-renderer.js`, `local-storage.js`, the KaTeX adapter, CSS/animations, tokens, build and test infrastructure and `photon.js` are all present. Their differences from 19.2 are 1–2 comment lines (plus the 2 CSS rules noted in §5). Nothing was restored from 19.2; 19.2 behaviour is not reactivated (residue tests pass; 16 inert CSS selectors have no markup/script). `u19_3_` namespace preserved; stabilization neither reads nor writes `localStorage`. |
| **STB-03** Course metadata (D06) | **PASS — no file change needed** | Semester 2 and ว33206 consistent in page header, footer, config and README. A regression test was added; docs now say "confirmed" instead of "to confirm". |
| **STB-04** Keyboard access to scroll regions (D08) | **FIXED + VERIFIED** | See below. |
| **STB-05** Documentation and decision register | **DONE** | `README.md`, `PROJECT_STATE.md`, `HANDOFF.md` updated; Real-Test and the other items reclassified as explicitly out of scope; exercises 5–6 recorded as an unresolved academic issue; target repository existence recorded. |
| **STB-06** Final validation | **PASS** | §6. |

### STB-04 in detail

- **Original issue.** At 320–390 px, data tables and KaTeX display equations scroll sideways inside their container, but a scrolling `<div>`/`<span>` is not focusable, so a keyboard user could never reach the cut-off part (WCAG 2.1.1). Probe over PART A–D × 320/360/390/768/1280 px: **16 unreachable scroller instances** (counted per viewport × PART: 8 table wrappers, 8 equations). The tab strip was already reachable through its own buttons. Nothing scrolled at 768 or 1280 px. (`.evidence/stabilization/04-a11y-probe-BEFORE.txt`)
- **Fix (smallest that meets the requirements).** New adapter `src/adapters/ui/scroll-regions.js`, started from `src/main.js`. For every `.overflow-x-auto` / `.katex-display` it sets `tabindex="0"`, a role and an accessible name **only while the content really overflows**, and removes them again when it does not. Tables become `role="region"` named by their `<caption>`; equations become `role="group"` ("สมการ เลื่อนดูด้านข้างได้"; a group, so that one landmark per equation is not created). Containers that already hold a focusable control (the tab strip) are left alone, so no meaningless tab stops are added; on desktop there are none. A focused region scrolls with the browser's native arrow keys — no key handling code. It re-evaluates on resize, panel switch, KaTeX rendering and font load, and writes only attributes it does not observe (no self-trigger loop). CSS: `[data-scroll-region]:focus-visible { outline: 3px solid var(--primary-blue); outline-offset: -3px; }` — drawn inside the box because an `overflow:auto` ancestor would clip an outer ring. No new dependency; no layout change.
- **Verification.** After the fix the probe finds **0 unreachable** scrollers (28 scrollers in total, unchanged). At 320 px: Tab reaches a table region in 4 presses; the ring is visible (3 px, inside); ArrowRight scrolls it (e.g. 0 → 78 px, the maximum) and ArrowLeft scrolls back; Tab leaves the region (no trap); the page does not overflow sideways. Screenshots: `.evidence/stabilization/screens-focus/`.
- **Regression tests.** `tests/integration.test.js` (+1: adapter, wiring, conditional logic, CSS), `tests/e2e/scroll-regions.e2e.ts` (+3: narrow-screen semantics for PART B–D; keyboard reach / focus ring / arrow-key scrolling / no trap; desktop has no extra tab stops and they disappear when the window is widened). The 3 E2E tests **fail on the pre-fix build and pass on the fixed one** (`.evidence/stabilization/06-e2e-new-tests-vs-PRE-FIX-build.log`).
- **Not changed (reported only).** Arrow-key tab navigation and Escape on the mobile menu (not required by the fix and not authorised).

### Test-count change (115 → 118 Node, 6 → 9 E2E)

Added only; none removed, none modified to fit. Integration +3: course metadata (STB-03), scroll-region adapter/CSS wiring (STB-04), ชวนคิด keeps the textbook's stated constants (STB-01). E2E +3: the scroll-region tests above. Process note: my first E2E run was 8/9 — the new keyboard test read `scrollLeft` before Chromium's smooth keyboard-scroll animation had finished. A standalone probe showed the behaviour was correct (0 → 40 → 78 → 38 px); the test now waits for the scroll to settle. Its assertions were not loosened. One integration test also needed its heading locator fixed (whitespace before `</h3>`) — again a test bug, not a page bug.

---

## 13. Owner Decision Register (D01–D09)

Final register after the Owner's closure directive (2026-12-07). Earlier statuses (PENDING for D01, D02, D04, D07) are in §12 and in the stabilization evidence.

| ID | Decision | Final status | Effect in the repository |
| :--- | :--- | :--- | :--- |
| D01 | Davisson–Germer 54 V / 0.167 nm | **APPROVED** | 54 V example and λ ≈ 0.167 nm retained; calculation and wording verified; the teacher guide's ≈ 0.364 nm is recorded as a separate, unreconciled value (§8.1). No source change. |
| D02 | Keep the developer-added electron examples (54 V, 10 kV) | **APPROVED** | Both retained, with approximation limits; point-of-use attribution added for the 10 kV example (§14); no further examples. |
| D03 | Use the same physics constants as Unit 19.2 | **VERIFIED** | Identical to the pinned 19.2 (0 mismatches, re-checked in closure); textbook-stated assumptions preserved (ชวนคิด 9.11). |
| D04 | Photon-momentum enrichment; `photon.js` | **APPROVED** | Content and `photon.js` + tests retained; supplementary only; one stale comment line updated. |
| D05 | Preserve CSS, Canvas, Storage, KaTeX and design-system infrastructure | **VERIFIED** | Preserved and verified inert; 19.2 simulation/assessment behaviour not restored. |
| D06 | Semester 2 and course code ว33206 | **VERIFIED** | Consistent in page, config and README; regression test. |
| D07 | Academic reference baseline (5 conceptual questions + 4 verified exercises) | **CLOSED — OWNER ACCEPTED VERIFIED ACADEMIC REFERENCE BASELINE** | Recorded in §8.9; exercises 5–6 not invented, not pending, not a blocker; baseline reserved for P03. |
| D08 | Fix necessary accessibility issues only | **COMPLETED** | `scroll-regions.js` + regression tests kept; not reopened. |
| D09 | Final stabilization | **COMPLETED** | Done (§12); no further stabilization round is authorised. |

All nine decisions are resolved. See §11 for the authorization for the initial local commit.

---

## 14. P01 Final Closure & Commit Readiness (CLS-01 … CLS-06)

Authorised by the Owner's "P01 FINAL CLOSURE & COMMIT READINESS" directive (2026-12-07): final academic verification, documentation and pre-commit validation only. It did **not** authorise staging, committing, pushing, merging, remote configuration, deployment or P02. None of those happened. Evidence: `.evidence/closure/` (git-ignored, local), indexed in `.evidence/closure/EVIDENCE-INDEX.md`.

| Task | Result | Detail |
| :--- | :--- | :--- |
| **CLS-01** Pre-flight | **PASS** | Workspace and repository identity confirmed; `main` unborn, 0 commits, 0 tracked, 0 staged, 0 remotes, 0 stashes/tags; 19.2 @ `8c2af22…` and standard @ `2077ec8…` clean. A hash + full-copy snapshot was taken before any edit; the 172-file working tree was **SHA-256-identical to the independently reviewed stabilization state** (no unexpected Owner changes). |
| **CLS-02** Final academic verification | **PASS — two minimal source corrections** | D01, D03, D04 (content), D06 and the D07 baseline already satisfied the decisions (**no source change needed** for them). Two gaps against the final decisions were corrected: the 10 kV attribution (D02) and a stale `photon.js` comment (D04). Details below. |
| **CLS-03** D07 closure | **DONE** | Recorded as `CLOSED — OWNER ACCEPTED VERIFIED ACADEMIC REFERENCE BASELINE` (§8.9, §13). |
| **CLS-04** Documentation | **DONE** | `README.md`, `PROJECT_STATE.md`, `HANDOFF.md` updated; no new documents or ADRs. |
| **CLS-05** Build and quality gates | **PASS** | §6: build, 119 Node checks, 9 E2E tests, standard validator, 20-view capture; final asset sizes recorded. QG05 Release **NOT RUN (out of scope)**. |
| **CLS-06** Initial-commit readiness | **READY — NOT STAGED, NOT COMMITTED** | Read-only inspection; scope and proposal below. |

### Source and test changes made in this round (exact)

| File | Change | Why |
| :--- | :--- | :--- |
| `index.html` | **+1 line** — a `<p class="text-sm text-slate-700">` above the 10 kV example in PART D: "ตัวอย่างนี้เป็นตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น (ไม่ได้มาจากแบบฝึกหัดในหนังสือเรียน) ค่าทุกค่าคำนวณจากสูตรในโมดูลฟิสิกส์ของโปรเจกต์" | D02 asks for clear attribution of both developer-added examples. The 54 V example already had this note in PART B; the 10 kV example was labelled only in the collapsed references list. Mirrors the PART B wording and style; existing utility classes only; page layout otherwise unchanged. |
| `src/physics/photon.js` | **comment only** (2 lines) — "see PROJECT_STATE.md (unresolved academic items)" → "(Owner decision D04: retained; see PROJECT_STATE.md, Owner Decision Register)" | The old comment contradicted the approved D04. No function, export or test changed. |
| `tests/integration.test.js` | **+1 check** (118 → 119 Node): both developer-added electron examples are attributed where they appear (PART B before example 4; PART D before the 10 kV example) | Guards D02. **Shown to fail on the pre-closure page** (`16-negative-control-d02-attribution.txt`) and pass now. No existing check was changed. |
| `README.md`, `PROJECT_STATE.md`, `HANDOFF.md` | status, decision register, D07 record, accepted engineering notes, final sizes, commit-readiness | CLS-03 / CLS-04. |

Generated artifacts were rebuilt after the last edit. `dist/bundle.js` is **byte-identical** to the reviewed build (`ed32f395…`, 42,376 B). `assets/styles/style.css` changed from `1f70fcb8…` (56,775 B) to `6e92c6db…` (**56,992 B, +217 B**) by exactly one inert rule, `.filter { filter: var(--tw-blur, ) … }`, which Tailwind generated because the word "filter" appears in this document's line-endings paragraph (W1). No element carries that class, so there is no visual or behavioural effect; the diff is `.evidence/closure/11-style-css-diff-vs-reviewed.txt`. The prose was deliberately not reworded to hide this, and the Tailwind source configuration was not touched.

### Reviewed initial-commit scope

`git ls-files --others --exclude-standard` listed exactly **172 files, 3,975,540 bytes** in the reviewed snapshot that `git add .` would add (`.evidence/closure/02-intended-initial-commit-inventory.txt`):

| Group | Files | Purpose |
| :--- | ---: | :--- |
| Root: `index.html`, `package.json`, `package-lock.json`, `e2e.config.ts`, `LICENSE`, `.gitignore`, `README.md`, `PROJECT_STATE.md`, `HANDOFF.md` | 9 | site entry, manifest + lockfile, E2E config, licence, ignore rules, documents |
| `src/` | 14 | domain-centric source (physics, application, adapters, shared, utils, composition root) |
| `tests/` | 8 | 4 Node suites, helper, 2 E2E specs, static server |
| `assets/styles/` | 3 | `main.css`, `animations.css`, generated `style.css` |
| `dist/bundle.js` | 1 | approved build artifact (19.2 also tracks it, for GitHub Pages) |
| `vendor/katex/` | 83 | offline KaTeX (JS, CSS, fonts, contrib) |
| `.agents/skills/` | 54 | Physics Learning Standard v1.13.0 copy, byte-identical to 19.2 (the validator and AI-agent rules live here) |

**Excluded by `.gitignore`** (verified with `git status --ignored`): `node_modules/`, `.evidence/`, `.e2e/` (plus `*.log`, `.DS_Store`, `Thumbs.db`, `_site/` patterns). No temporary, scratch, machine-specific, credential or personal-data files are in the inventory: scans for private keys, tokens, credential assignments, Firebase config, e-mail addresses, the owner's address and Windows user paths found **0 real hits**; the only 2 path-like matches are the placeholder `H:\path\to\child` in the vendored standard's own docs (identical to 19.2) (`03-secrets-and-personal-data-scan.txt`). `.gitignore` was **not** changed.

**Line endings — actual behaviour (`04-line-endings-actual-behaviour.txt`).** `core.autocrlf=true` (machine-local), no `.gitattributes`. Working tree: 76 CRLF, 30 LF, 60 binary, 6 without line ending, **0 mixed**. Measured with `git hash-object` (writes nothing): the clean filter would rewrite the 76 CRLF files to LF at commit and store the rest unchanged, so committed text would be uniformly LF, and the blob ids for the 140 files unchanged since 19.2 equal 19.2's (`05-committed-form-vs-19.2-blobs.txt`: 140 same · 20 different · 12 added · 26 removed). Git does **not** do this by itself everywhere: it depends on the committer's `core.autocrlf` (an optional `.gitattributes` would make it repository-enforced; not created, Owner's call).

**Remote.** The future remote URL would be `https://github.com/Nopphorn-Somboonchai/Unit-19-Physics-Atom-19.3.git`. A read-only check confirms it exists, is public, has default branch `main`, size 0 and **no branches** (`06-remote-existence-check.txt`). **No remote was added.**

**Owner-approved commit message** — `feat: establish unit 19.3 learning foundation`.

**Authorized sequence.** Validate the documentation and reviewed assets, stage the verified inventory, create the initial local commit and verify the committed tree. The final verification report records P01 closure if those checks pass.

---

## 15. SIM01 — De Broglie Explorer (P02)

**Status `SIM01 CLOSED`** — Owner approved SIM01 and all its decisions (2026-12-08). Implemented as `src/application/de-broglie-explorer.js`, `src/adapters/ui/de-broglie-explorer-ui.js`, `src/adapters/canvas/de-broglie-plotter.js`, wired in `src/main.js`/`index.html`/`config.js`/`style.css`; tests in `tests/explorer.test.js`, `tests/integration.test.js`, `tests/e2e/`. Committed locally as `feat: implement SIM01 de Broglie explorer`. Not pushed; the Owner pushes. SIM02, P03 and P04 have not started.

---

## 16. P03 — Practice & Assessment (PRA01, EXAM01)

**Status `P03 CLOSED`** (2026-12-08). Built on P01 and P02 (HEAD `43407b9`); the Owner committed and pushed it as `a1a2604` (`feat: implement P03 practice and assessment`).

- **PRA01 Practice:** 15 questions over PART A–D (5 concept, 5 calculation, 5 application); Standard and Random mode; automatic checking with explanation and method; stores nothing.
- **EXAM01 Timed exam:** 5 questions (3 concept + 2 calculation), 10 points, 15 minutes, pass 6 (60%), numeric answers ±3%; the timer counts from the real start time; the latest result is stored in `u19_3_` localStorage only, as an `assessment-session.schema.json` record (`syncStatus: local-only`).
- **Code:** `src/application/{assessment-bank,assessment-rules,practice-session,timed-assessment}.js`, `src/adapters/ui/{assessment-view,practice-ui,timed-assessment-ui}.js`, `src/utils/{numeric-answer,seeded-random}.js`. **Tests:** `tests/assessment.test.js`, `tests/e2e/practice-assessment.e2e.ts`.

| # | Owner decision (P03 final closure, 2026-12-08) | Status |
| :--- | :--- | :--- |
| 1 | Three categories of 5 (concept / calculation / application); Random Mode index `(⌊u·N⌋ + R·sₖ) mod N`; random values never reproduce the textbook answer (A2 exempt) | APPROVED |
| 2 | Developer-added N5 (electron, 54 V) and A5 (microscope, 10 kV); A3 uses D = 0.215 nm | APPROVED |
| 3 | Exam = 3 multiple-choice + 2 numeric questions drawn from the bank, always with random values | APPROVED |
| 4 | Learner data: full name, class, number (1–40) only, with a privacy note | APPROVED — unchanged |
| 5 | No refresh/tab lock and no discard; client-side score, not tamper-proof | APPROVED |
| 6 | All-or-nothing, 2 points per question; blank or unreadable = 0 | APPROVED |
| 7 | Unit fixed per question; the learner types the number only | APPROVED |
| 8 | Only the latest result is kept; the learner can delete it | APPROVED |
| 9 | Saved exam result must match `assessment-session.schema.json` | **FIXED** — `LocalStorageAdapter.saveExamResult` no longer adds a `timestamp` field; it stores the record as given. Other adapter methods and the schema are unchanged. |
| — | Bundle size (`dist/bundle.js` ≈ 304 KB, unminified as before) | ACCEPTED |

**Verification.** P03 implementation: build PASS, `npm test` 314/0, E2E 79/79. Closure fix: `tests/storage.test.js` (round trip adds no fields) and `tests/assessment.test.js` (+1: save → load through the adapter is schema-valid and unchanged, for a submitted and a timed-out attempt) pass; build rerun afterwards. The full suites were not rerun (closure directive).

---

## 17. P04 — QA & Release

**Status `P04 READY FOR OWNER APPROVAL`** (2026-12-08). Baseline: P01–P03 closed; HEAD `a1a2604` = `origin/main`, clean working tree at the start. P04 found no bug that affects real use, so it changed **documentation only** (`README.md`, `PROJECT_STATE.md`, `HANDOFF.md`). The final build reproduced `dist/bundle.js` and `style.css` byte for byte. No source, test or dependency change. Not committed, pushed or deployed: the Owner does that.

| Area | Result | Basis |
| :--- | :--- | :--- |
| Core features: PART A–D, SIM01, SIM02, INFO01, PRA01, EXAM01 | **PASS** | Final E2E run (all 6 suites) and the release smoke run below |
| Responsive and navigation | **PASS** | E2E layouts at 320 / 390 / 768 / 1280 px and the mobile menu; smoke: no horizontal page overflow in any section at 390 and 1280 px |
| Accessibility (necessary) | **PASS WITH NOTES** | E2E keyboard, ARIA and scroll-region checks pass. The earlier notes are unchanged: no arrow-key tab navigation, no Escape on the mobile menu, possible sticky-header focus overlap |
| Cross-browser | **PARTIAL** | Chromium (Playwright headless shell) and Microsoft Edge (installed, Chromium-based) pass at 1280 and 390 px. Firefox and Safari/WebKit are **NOT RUN**: their browsers are not installed here, and fetching them would mean new downloads |
| Local storage, timer, score saving | **PASS** | Node: storage and assessment suites. E2E: resume after refresh, timeout while away, damaged data. Smoke (Chromium and Edge): the timer counts down (15:00 → 14:58); submitting writes only `u19_3_exam_latest_result` (schema 1.0.0, `local-only`, no extra field); the last result shows after reload |
| GitHub Pages readiness | **PASS** | See below |

**GitHub Pages checks**
- **Asset paths.** The page loads six local assets, all by relative `./` paths. Served under a Pages-style sub-path (`/Unit-19-Physics-Atom-19.3/`) from the commit set only, the site produced **0 local 404s** in Chromium and Edge. Every referenced asset and all 60 KaTeX font files are tracked under their exact names, which matters because Pages is case-sensitive. The bundle has no absolute paths, remote URLs or dynamic imports.
- **Offline KaTeX.** With every external host blocked, PART B still renders 77 KaTeX expressions with local fonts and no KaTeX errors, and practice and exam work. Only Google Fonts and Font Awesome (CDN, as in 19.2) are lost: the page falls back to system fonts and shows no icons.
- **Jekyll.** "Deploy from a branch" runs Jekyll. There are no `_`-prefixed paths, no Liquid `{{` or `{%` in the Markdown or HTML, and `vendor/katex` is outside Jekyll's default excludes, so no `.nojekyll` is needed (same as 19.2).
- **Deploy.** Settings → Pages → Deploy from a branch → `main` / `(root)`. The site would be at `https://nopphorn-somboonchai.github.io/Unit-19-Physics-Atom-19.3/`. No server-side build is needed because `dist/bundle.js` and `style.css` are committed.

**Final run** (once each, after the last documentation edit): `npm run build` PASS · `npm test` 315 passed, 0 failed · E2E 79 passed, 0 failed (Chromium).

**NOT RUN:** Firefox, Safari/WebKit, real iOS/Android devices, screen reader, automated accessibility audit (it would need a new dependency), the live GitHub Pages site (not deployed yet), and the standard validator `validate-repository.ps1` (last PASS in P01).

**Warnings (recorded, not fixed)**
- **No favicon.** Edge (and desktop Chrome) request `/favicon.ico` and log one 404 console error. It has no functional effect. Optional fix: a `<link rel="icon">`.
- **CDN dependencies.** Fonts and icons come from Google Fonts and Font Awesome, so offline use falls back as described above.
- **Accepted notes still apply:**
  - W1: Tailwind scans the docs, so run `npm run build` before each commit.
  - Exam integrity is client-side only (P03 decision 5).
  - The accessibility notes above.
  - The bundle size is accepted.
- **Version.** `package.json` still says `0.1.0`. P04 did not change it; the Owner may set a release version or tag.

## 18. Formula derivations box (Owner request, 2026-12-09)

The Owner approved a step-by-step "ที่มาของสูตร (พิสูจน์ทีละขั้น)" knowledge box in PART B (`#formula-derivations`, static HTML in `index.html` between the limitations box and the worked examples). It is always shown, with no expand/collapse. It holds three derivations: (1) `λ = h/p` and `λ = h/(mv)` from photon momentum, labelled ข้อมูลเสริม and noted as a hypothesis confirmed by Davisson–Germer, not a mathematical proof; (2) `p = √(2m_e eV)` from the work–energy theorem; (3) `λ = h/√(2m_e eV)` with a unit check and `λ ∝ 1/√V`. The worked examples, the practice/exam solutions and all `src/` files are unchanged. A new smoke E2E test covers the box (3 derivations, 4/5/4 steps, KaTeX without errors, placed before the examples, example 4 still has 4 steps).

## 19. Practice question N6 — A-Level (Owner request, 2026-12-09)

The Owner approved adding an A-Level exam question to the bank: compare the de Broglie wavelengths of an electron and a hydrogen nucleus (`m_H = 1.67 × 10⁻²⁷ kg`, charge `+e`) accelerated from rest through the same 300 V. It is template **N6** in category 2 (calculation, PART B), so PRA01 now has **16 questions (5 / 6 / 5)** and `ASSESSMENT_SETTINGS.practiceQuestionCount` is 16. The answer box asks for `λ_e/λ_H` (unit "เท่า"), calculated from `src/physics/` as `√(m_H/m_e) ≈ 42.8`; the worked method shows `λ_e ≈ 7.08 × 10⁻¹¹ m`, `λ_H ≈ 1.65 × 10⁻¹² m` and the ratio. Provenance label: "ข้อสอบจาก A-Level".

Owner decisions: (1) option ก — the ratio does not depend on V, so Random Mode changes only V (100–1000 V, never 300) and N6 is exempt from the "textbook answer is never accepted in Random Mode" rule, like A2 (`keepStandardAnswer`); every student gets 42.8. (2) A2 is kept unchanged although its "equal kinetic energy" variant has the same answer. N6 joins the pool of calculation questions the timed exam draws from; the exam stays 5 questions / 10 points. Tests: unit assertions for N6 (standard 42.8, random recomputed from the formula, V changes) and one new E2E test (stem, provenance, correct answer, explanation, KaTeX without errors); all "15" counts updated to 16.

## 20. Practice questions C6, C7, N7, N8 — A-Level (Owner request, 2026-12-09)

The Owner approved four more A-Level questions, so PRA01 now has **20 questions (7 / 8 / 5)** and `practiceQuestionCount` is 20:
- **C6** (ข้อสอบจาก A-Level 68), category 1, multiple choice with 5 options: kinetic energy K → 3K, answer ค `λ/√3`. Options 4–5 use capital `K` (the source's lowercase `k` was a typo, Owner-approved).
- **C7** (ข้อสอบจาก A-Level 69), category 1, multiple choice with 5 options: de Broglie wavelength of the fastest photoelectron, answer ค `h√(λ₀ / 2m(hc − λ₀W))`.
- **N7** (ข้อสอบจาก A-Level 66), category 2: `m_B = m_A/2`, `E_B = 8E_A`, answer `λ_B/λ_A = 0.5` (typing `1/2` is accepted). Random Mode draws the mass ratio (½, ⅓, 2, 3) and the energy ratio (3, 6, 16, 18, 27); no combination comes near 0.5. It assumes v ≪ c, noted in the solution (Owner-approved).
- **N8** (แนวข้อสอบ A-Level 67), category 2: a neutron at 3.0 × 10⁵ m/s vs 1.2 × 10⁵ m/s, answer 0.4. The source's repeated words were removed (Owner-approved). Random Mode draws both speeds; no combination comes near 0.4. A1 is kept.

The ratio questions use reference mass and energy values that cancel (`REFERENCE_MASS`, `REFERENCE_ENERGY`), so the answers still come from `src/physics/`. `OPTION_LETTERS` gained `จ` for five-option questions, and the bank test now accepts options a–d or a–e. The timed exam is unchanged (3 concept + 2 calculation, 10 points), but it now draws from larger pools. Tests: unit assertions for the standard answers and the Random Mode recomputation, and one new E2E test (C7: five options ก–จ, a wrong answer, the explanation, KaTeX). The E2E counts were updated to 20.
