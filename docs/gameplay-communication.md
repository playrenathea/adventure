# Gameplay communication v0.5.1
Decision-first, opportunity-aware. Preserve actual and potential rewards, show conditions adjacent to benefits; distinguish eligibility, optional costs, and uncertainty. Natural concise text for scopes and exact time; keep Time header. Costs negative, gains positive, risk explicit; all variants visible. Shared resolver communication projection + decision renderer. No battle prediction, strategy recommendation, rule change or hidden path spoilers. Baseline 55 activities/63 variants; browser regression at 320/390 and native tests. Human novice validation outstanding.

## Condition v0.5.2
User direction: compact natural language, Punya/Tidak punya, Min./Maks./Tepat, Time N. One checklist component for action conditions and independent bonus conditions; green check/red cross, separate actual value on failure. Candidate filter is evaluated against the recruitment pool and kept distinct from Party predicates; future battle status neutral until known. No change to Input, Action, Output grammar or mechanics.

## v0.5.3 — hierarchy and resource copy
Overview shows base and bonus separately without condition checklists. Detail keeps grouped bonus conditions; actual totals remain in confirmation, not duplicated as base. Conditional battle bonuses are summarized without implying guaranteed reward. Compact whitespace-based hierarchy, no extra card containers. Resource help assumes familiarity with Renathea rules; short flavor plus practical function. No resolver or mechanic changes.

## v0.5.4
Reward-first: concise icon/text summary separated by bullets; detail single inline reward or list, then associated condition checklist. Additional Reward and Optional Reward are separate groups. Remove redundant locked popup wrapper and lock instruction. Preserve candidate scope and compact resource flavor. No mechanics changes.

## Decision UI maintenance — 2026-12-17
Keep existing palette, dual typography, flat activity rows, reward-first grouping, locked opportunities, and resolver unchanged. Align consequence Time with elapsed HUD (including RUSH and timeout); make selection state explicit to assistive technology; preserve focus on equivalent controls during dialog redraw; use keyboard-operable activity rows without invalid button descendants. Small readability and icon consistency fixes only. Browser regression assertions added; no redesign or mechanic change. PR QA runs without Pages deployment.

## HUD & navigation maintenance — 2026-12-17
Support views may switch directly; current-view controls expose aria-current and are disabled, while Adventure remains the primary hub with the existing floating return. Preserve Adventure scroll and Journal mode/filter within a run; reset on new setup. Navigation does not invoke the game resolver or mutate the save. Display a compact Protect/Silence label for restricted Potion effects instead of color alone. Increase small HUD targets modestly without adding a new row; improve accessible journey summary. Browser history integration and larger layout changes deferred pending runtime review. Correct the earlier browser fixture: Village Hall to Temple is RUSH, not 1 Time.

## v0.5.6 — functional gameplay communication
No card redesign or rule changes. Deploy can be revised before commit; returning clears uncommitted Potion selections and restores original enemy preview. Explain allowed effects, invalid targets, and exhausted Potion budget. Show names of members lost in toll/sacrifice previews. Explicit max-Deploy feedback. Battle results carry additive original Raw Power, card subtotal and Weapon bonus; display final Power and actual total adjustment, never re-resolve skills. Legacy result snapshots remain readable without invented evidence. Native and browser regression additions; release only after CI.

## v0.5.7 — story-first overview and consistent decision grammar
User approved 2026-12-17: main page shows narrative, reward/bonus opportunities, Time/RUSH, locked state and terminal LOSE warning. Operational costs, exchange rates, dice distributions, selection instructions and follow-up costs belong in popup, not overview. Preserve safe route labels and training nonterminal LOSE. Popup uses Reward/Additional Reward/Optional Reward, associated Syarat and Biaya; WIN/DRAW/LOSE for battles. Existing serif narrative and sans mechanics, semantic colors, selective emphasis, tighter intra-group spacing than inter-group. No new decoration or mechanics. All changes stack on tested v0.5.6 candidate.
