# HANDOFF — Unit 19.3 Wave–Particle Duality

**Status `P04 READY FOR OWNER APPROVAL`** (2026-12-08). P01–P03 are closed and pushed (`a1a2604`). P04 QA & release checks are done, and only documentation changed. Full record: [PROJECT_STATE.md §17](PROJECT_STATE.md#17-p04--qa--release).

## Release status (P04)

- **What exists:** PART A–D lessons, SIM01, SIM02, INFO01, PRA01 Practice (15 questions) and EXAM01 (5 questions, 15 minutes, result kept in this browser's localStorage only). No backend and no login.
- **Check:** `npm ci && npm run build && npm test && npm run test:e2e` gave build PASS · 315 Node checks · 79 E2E tests (Chromium) in the final P04 run.
- **Deploy (Owner):**
  1. Commit and push the P04 documentation changes. If anything else changed, run `npm run build` first, because the generated assets are tracked.
  2. Settings → Pages → Deploy from a branch → `main` / `(root)`. No `.nojekyll` is needed.
- **Verified for Pages:** relative asset paths with 0 local 404s under a `/Unit-19-Physics-Atom-19.3/` sub-path; exact-case tracked files, including the 60 KaTeX fonts; KaTeX renders with all external hosts blocked. Chromium and Edge pass at desktop and mobile sizes.
- **NOT RUN:** Firefox, Safari/WebKit, real devices, screen reader, automated accessibility audit, the live Pages site, the standard validator.
- **Warnings (not fixed):**
  - No favicon, so Edge and Chrome log one `/favicon.ico` 404.
  - Fonts and icons come from a CDN.
  - Accessibility notes unchanged: no arrow-key tabs, no Escape on the mobile menu, possible sticky-header focus overlap.
  - Exam integrity is client-side only.
  - `package.json` version is still `0.1.0`.

---

## P01 handoff (historical)

*Everything below describes P01. Its status, test counts and "do not do" list are kept as the P01 record.*

**P01 status `P01 OWNER APPROVAL RECEIVED — CLOSURE SUBJECT TO INITIAL COMMIT VERIFICATION`**
Final Owner Approval received. The Owner granted Final Academic Acceptance and Final Technical Acceptance and resolved D01–D09. The independent technical review verdict was **GO**. P01 closes upon successful verification of the authorized initial local commit. The final verification report records the outcome.
Details, evidence and the full inventory: [PROJECT_STATE.md](PROJECT_STATE.md) (§13 decision register, §14 closure record). Project overview: [README.md](README.md).

## What exists now

- A Thai-language learning site for 19.3 with **PART A–D** (home + lesson tabs).
- 5 worked examples and a wavelength comparison chart, all **computed from the Physics Domain** (nothing hard-coded). Examples 1–3 are textbook exercises 1, 2 and 4; the two electron examples (54 V, 10 kV) are developer-added and labelled as such where they appear.
- Simulations, Practice and Exam are **visible but unavailable** ("เร็ว ๆ นี้ — ยังไม่เปิดให้ใช้งาน"). They contain no executable UI.
- Built from Unit 19.2 by clone + controlled cleanup: 26 files removed, 12 added, 20 modified, 140 unchanged (cumulative, unchanged by the closure round). No new dependencies.
- **Closure round (this handoff):** the Owner's academic decisions were verified against the repository; the content already satisfied them except one missing point-of-use attribution (10 kV example, fixed with one sentence and one regression check) and one stale comment in `photon.js` (comment only). Documentation, the decision register and the D07 reference baseline were updated.

## Git state — read before doing anything

- Initial-commit preflight found unborn main with 0 commits, 0 remotes, 0 tracked files and 0 staged files.
- The target GitHub repository **exists** (`https://github.com/Nopphorn-Somboonchai/Unit-19-Physics-Atom-19.3`): public, default branch `main`, size 0, **no branches**. It is **not configured as a remote** here. The proposed future remote URL is the one above plus `.git`.
- The 19.2 reference repo is untouched (HEAD `8c2af22fab6d4f6b02ce8093c426d67ce58edcc6`, clean). The standard repo is untouched (HEAD `2077ec827fb40465e8a82fafb639a84a97755707`, clean).
- Verify the build in an isolated copy before staging. Tailwind scans documentation and tests, so documentation edits can change the generated CSS (PROJECT_STATE W1). Preserve the reviewed assets in the working tree.
- `.evidence/` (screenshots, logs), `node_modules/` and `.e2e/` are git-ignored and local only.

## How to check it (≈ 2 minutes)

```bash
npm ci
npm run build
npm test            # 119 checks, 4 files
npm run test:e2e    # 9 Chromium tests (smoke 6 + scroll-regions 3)
npm run serve       # http://localhost:8080
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File <physics-learning-standard>\scripts\validate-repository.ps1 -Target .
```

Results recorded in the closure run (after the last source and documentation edit): build PASS · 119/119 · E2E 9/9 · validator PASS · 20 screenshots with 0 console errors, 0 failed requests and 0 horizontal overflow. Test count 118 → 119 because **one check was added** (D02 attribution); none removed or changed. **Final raw sizes:** `dist/bundle.js` 42,376 B (identical to the reviewed baseline) + `assets/styles/style.css` 56,992 B = 99,368 B (reviewed baseline 99,151 B; +217 B = one inert `.filter` utility that Tailwind emitted because the word appears in the docs — W1; no element uses it). Raw file sizes, not gzip and not page-transfer size. **Not run:** QG05 Release / deployment verification; automated accessibility audit, screen reader, real devices, other browsers (P04).

## Owner decision register (full table: PROJECT_STATE §13)

| ID | Decision | Final status |
| :--- | :--- | :--- |
| D01 | Davisson–Germer 54 V / λ ≈ 0.167 nm | **APPROVED** — retained; the teacher guide's ≈ 0.364 nm is a separate, unreconciled value (not claimed to be the same conditions; guide not declared wrong) |
| D02 | Developer-added electron examples (54 V, 10 kV) | **APPROVED** — retained, attributed at the point of use, limits shown |
| D03 | Same physics constants as Unit 19.2 | **VERIFIED** — identical (0 mismatches); textbook-stated 9.11 kept in ชวนคิด |
| D04 | Photon-momentum enrichment, `photon.js` | **APPROVED** — retained with its tests; supplementary content |
| D05 | Preserve CSS / Canvas / Storage / KaTeX / design system | **VERIFIED** — preserved, inert; 19.2 behaviour not restored |
| D06 | Semester 2 and course code ว33206 | **VERIFIED** |
| D07 | Academic reference baseline | **CLOSED — OWNER ACCEPTED VERIFIED ACADEMIC REFERENCE BASELINE** |
| D08 | Accessibility (scroll regions) | **COMPLETED** — not reopened |
| D09 | Final stabilization | **COMPLETED** — no further round authorised |

**D07 baseline:** 5 Conceptual Understanding questions (de Broglie λ vs momentum; wave properties of large objects; of the neutron; wave–particle duality; applications of quantum mechanics) + 4 verified numbered exercises (proton ≈ 7.94×10⁻¹⁵ m; racing car ≈ 1.22×10⁻³⁸ m; mosquito mass ≈ 5.1 mg; ball ≈ 1.7×10⁻³⁴ m with measurement limits; exercise 4 has sub-questions ก, ข but is one exercise). The teacher guide's instructional text says exercises 1–6 while its verified answer section has 1–4; the Owner accepts that limitation. **Exercises 5–6 are not invented, not a pending task and not a blocker;** do not claim every student edition has only four exercises; do not research further unless the Owner asks. The baseline is for **P03**; the approved 15-question Practice feature stays reserved for P03.

## Accepted engineering notes (recorded, not implemented)

- **P02:** validate physics inputs before wiring interactive controls to solvers (valid ranges; reject unsupported speeds; keep the non-relativistic limits visible — `p = mv` ≈ 1% error at v ≈ 0.14c, ≈ 3% at v ≈ 0.24c; the wavelength functions do not themselves enforce `v < c`).
- **P04:** cross-browser and real-device validation; screen-reader and automated accessibility validation; sticky-header focus overlap; scroll-region focus lifecycle after resizing.
- **Warnings:** mixed CRLF/LF line endings (no global conversion; with this machine's `core.autocrlf=true` Git would store LF for all text files — behaviour depends on the committer's setting and there is no `.gitattributes`); Tailwind scans docs/tests so `style.css` depends on them (no `@source` change); optional tab arrow-key navigation; optional mobile-menu Escape behaviour; no size optimisation for its own sake.
- Unchanged, deliberately: `src/adapters/ui/scroll-regions.js` and its tests (do not refactor); `src/physics/photon.js` (do not delete, expand or refactor).

## Out of scope for Unit 19.3 v1.0 (not deferred)

Real-Test 16 questions, Authentication, Admin Exam Control, Firebase, Cloud Functions, Physics-Score-System integration, Physics-Assessment-System implementation (a separate future project). Roadmap (unchanged): P01 Foundation & Learning Content → P02 Interactive Learning → P03 Practice & Assessment → P04 QA & Release.

## Initial-commit authorization

- **Scope:** all **172** files that `git ls-files --others --exclude-standard` lists (3,975,540 bytes): 9 root files, `src/` 14, `tests/` 8, `assets/styles/` 3, `dist/bundle.js` 1, `vendor/katex/` 83, `.agents/skills/` 54. **Excluded:** `node_modules/`, `.evidence/`, `.e2e/`, logs and OS files (all via the existing `.gitignore`, unchanged). Secret / personal-data scan of the scope: 0 real hits.
- **Approved message** — `feat: establish unit 19.3 learning foundation`
- **Open point for the Owner (optional):** an optional `.gitattributes` would make line-ending normalisation repository-enforced instead of depending on the committer's `core.autocrlf`.
- **Accepted gates** — QG01 Academic PASS, QG02 Functional PASS, QG03 UI/UX PASS WITH NOTES, QG04 Engineering PASS WITH NOTES, QG05 Release NOT RUN (outside scope).

## Evidence for the independent reviewer

The reviewer cannot read this machine, so **share files, not paths**. Focused closure evidence: `.evidence/closure/EVIDENCE-INDEX.md` and the single zip `.evidence/closure/closure-evidence.zip` (closure diff, decision register, final build/test/E2E/validator logs, final Git status, initial-commit file inventory, final asset sizes, scans, screenshots of the change). The earlier full review bundle (`.evidence/stabilization/review-bundle.zip`) is still valid for the stabilization state. Nothing was uploaded anywhere.

## Do not do (until the Owner says otherwise)

Push, merge, configure or create a remote, deploy · start P02 (SIM01, SIM02, Davisson–Germer infographic), P03 or P04 · begin another stabilization round · add dependencies · add authentication, Firebase, Admin Exam Control, Physics-Score-System or Physics-Assessment-System · invent textbook exercises 5–6 · delete, expand or refactor `photon.js` or the scroll-regions adapter · convert line endings globally or change the Tailwind source configuration · touch the 19.2 reference, the standard repo or Physics-KruTing-Hub.

## Next authorised action

The Owner authorized staging the reviewed inventory and creating one initial local commit. P01 closes upon successful verification. Await a separate Owner Directive for any subsequent Git operation or P02 work. P02 has yet to start.

## SIM01 update (2026-12-08)
SIM01 De Broglie Explorer is implemented, Owner-approved and committed locally (`feat: implement SIM01 de Broglie explorer`). **SIM01 CLOSED.** Not pushed (Owner pushes). SIM02 not started. Details: [PROJECT_STATE.md](PROJECT_STATE.md) §15.

## P03 update (2026-12-08)
**P03 CLOSED** (committed and pushed by the Owner as `a1a2604`). PRA01 Practice (15 questions, Standard/Random) and EXAM01 (5 questions, 10 points, 15 min, pass 60%, ±3%, result in localStorage only) are implemented on top of `43407b9`. The Owner approved decisions 1–8, kept the learner data unchanged and accepted the bundle size. Decision 9 is fixed: the saved exam result no longer gets an extra `timestamp` field and now matches `assessment-session.schema.json` (schema unchanged). Run `npm run build` before committing (generated assets are tracked). Details: [PROJECT_STATE.md](PROJECT_STATE.md) §16.

## Formula derivations update (2026-12-09)
PART B now has an always-open "ที่มาของสูตร (พิสูจน์ทีละขั้น)" knowledge box (`#formula-derivations`) with three step-by-step derivations. The worked examples are unchanged. Committed by the Owner. Run `npm run build` before committing. Details: [PROJECT_STATE.md](PROJECT_STATE.md) §18.

## Practice question N6 update (2026-12-09)
PRA01 now has 16 questions: N6 (A-Level) compares λ of an electron and a hydrogen nucleus accelerated through 300 V (answer λₑ/λ_H ≈ 42.8, exempt from the random-mode textbook-answer rule like A2). Committed by the Owner. Details: [PROJECT_STATE.md](PROJECT_STATE.md) §19.

## A-Level questions update (2026-12-09)
PRA01 now has 20 questions (7 / 8 / 5): C6 and C7 (A-Level 68, 69; five options ก–จ), N7 (A-Level 66, answer 0.5) and N8 (แนว A-Level 67, answer 0.4). Not committed (Owner commits). Run `npm run build` before committing. Details: [PROJECT_STATE.md](PROJECT_STATE.md) §20.
