# Renathea Adventure — The Last Tribute

**[Play Adventure](https://playrenathea.github.io/adventure/)**

GitHub Pages serves the tested browser build from main. No backend, account, database, or additional hosting required. Save games use browser localStorage. Source, runtime and content are public in this playtest arrangement.

Current game: Village, Forest, River and all four Mountain routes v0.18.0. Pages 20–21 are distinct Dragon Lair entrance checkpoints.

## Development
- `content/the-last-tribute/manifest.json`: content pack metadata.
- `content/the-last-tribute/pages/`: page JSON, activity mechanics and narrative.
- `adventure/content.py`: compatibility adapter.
- `adventure/domain.py`: resolver.
- `src/renathea/arena_core/`: pinned canonical battle implementation.
- `web/`: browser UI.
- `schemas/`: proposed generic contract, not current runtime format.
- `tests/`: regression and migration checks.
- `.github/workflows/qa.yml`: test, build and Pages deployment.

Local preview: `bash scripts/start-preview.sh` and open localhost:8765.
Native tests: `PYTHONPATH=src:. python3 -m unittest adventure.test_slice && PYTHONPATH=src:. python3 -m unittest discover -s tests`.

## Identity & Memory
Event history is additive to existing saves. Legacy saves begin recording from the available snapshot, without fabricated history. Journal in the header opens the Journey Journal; Party and the existing game rules remain unchanged. Journal member filtering shows recorded recruitment and removal, not inferred participation. Destination labels remain stable regardless of history.

Party and Journal offer a floating Adventure return control; the existing top back link remains available.

Logbook is a read-only deterministic projection of committed Memory. It runs locally in the existing worker and preserves Activity History. Character identities are origin + Class, without personal names. Older events lack participant/Potion evidence and are not reconstructed.

## Gameplay communication
Actual results and potential conditions share a decision renderer. Requirements, optional costs, candidate filters, outcome risks and follow-up costs are distinguished; no mechanic changes intended. See docs/gameplay-communication.md.

## Village Redesign v0.6.0
Indonesian village labels, directed routes, per-adventure activity limits derived from committed Memory, shared escalating theft challenge, optional resource exchanges, and opportunity states. Old saves retain known recorded events; unknown prior actions are not reconstructed. Forest destinations and combat rules outside the village remain unchanged. See `docs/village-redesign-v060.md`.

## Onboarding & Party Experience v0.7.0
Progressive prologue, nine-Class shuffle and composition preview, deterministic starting Party reveal and reload-safe draft; then enter Hall at Time 0. Party uses the existing dialog, with current cards, expandable composition statistics, recruitment candidates, removed cards and Deeds. Global session menu exposes restart with confirmation. Existing saves and gameplay rules are unchanged. Manual selection and debug battles remain in advanced setup.

## v0.7.1 — HUD & Activity Hierarchy
Party HUD displays the current count only; fractions remain in onboarding and Party detail. Activity titles omit tracker fractions and performed marks. Remaining opportunities are shown in activity detail; exhausted activities retain their locked state and narrative. No game-rule changes.

## v0.8.0 — Story & Resource Experience
Two primary tabs, Story and Resources, preserve scroll and state. Journal retains journey tracker. Compact Time text and muted zero resources. Available activities (Move On last) precede unavailable activities. Semantic SVG overview groups challenge, reward, conditional, cost and terminal risk; details retain full numeric rules. Existing icons unchanged; new angel/devil/skull-and-crossbones, dice, recruit and travel icons follow the original registry. No engine or location-data change.

## v0.8.1 — Immersive Story
Approved refinement: header shows title, Time and session menu only (Journal via menu). Resources retains inventory, Party and Deeds and a detail sheet. Available activity cues use one flat deduplicated set of outcome/event icons; no cost-only icons, markers or groups. Locked activities retain title, narrative, lock and inspectable requirements; a single horizontal divider separates them, no internal or vertical dividers. Activity sheets show relevant current resources, including locked/optional costs and battle resources. No rules, narrative, save or engine changes.

## v0.8.2 — Language Audit
Short, natural Indonesian location/activity titles; recruitment opportunities named by character, direct verbs for actions, clear route names. Existing narrative unchanged except one renamed location reference and minimal prose for the new Crossroads return route. New `12:retreat` returns to Gerbang Desa for 1 Time (same as the other fixed Crossroads routes). Existing IDs, resource effects and mechanics preserved. Story rewrite remains separate editorial exploration.

### Editorial UI refinement
In-play sticky header displays the current location in serif typography, preserves Time, menu and the revisit bookmark, and removes duplicate location/region headings from the story panel. Inspectable locked activities use a slightly darker parchment surface; the single divider and muted readable text remain. No content, route, rule, or save changes.


## v0.9.0 — Editorial Experience
- Desa Naga onboarding: unique nine-card draw, whole-deck and single-slot reroll, three deterministic Relawan, reload-safe draft.
- Story, Resources, and History use persistent primary navigation. Resources prioritizes four supplies, current Party, shared composition/Full Deck tabs, and Deeds. Activity History displays only recorded events; the internal Memory and Logbook projection remain compatible.
- Indonesian identity labels are mapped at the presentation layer to preserve old saves and existing internal origin identifiers. Witch recruitment and ritual narrative use Penyihir and Siluman.
- Available actions prioritize outcome, cost, and choices; locked actions show potential benefits and unmet/fulfilled requirements. No duplicated current inventory in activity sheets. Icon meanings are shared across views.
- No change to resource amounts, activity rules, routes, time limits, battle resolution, or save version.


## v0.9.1 — Interaction Refinement

- Story uses the same icon row for travel and every other activity.
- Activity sheets use narrative, choices, a parchment consequence preview, and a final action. Direct route buttons avoid redundant confirmation; mixed actions retain necessary selections.
- Quantity steppers and visible bonus options replace numeric inputs and dropdowns. Exchange still supports combined net transactions. Battle and locked activity details preserve conditional outcomes and requirements. No game-rule or save-schema change.

## v0.9.2 — Card Identity Refinement

- Full Deck: recruited cards remain bright with a check and recruitment identity; candidates are muted with a lock and Belum punya; former members are muted with Sudah keluar. Statistics use the same neutral departure label.
- Member references in History, activity feedback and consequence previews use Class (Identity), with a quieter origin label. Actual event narrative and selection mechanics remain unchanged. No save-schema or game-rule change.

## v0.9.3 — Journey Orientation

- Distributed narrative cues establish the 15-hour deadline, desperate expedition, regional roadmap, forest and river danger, preparation and practical knowledge. Preserve the existing character voices, alternate routes and undisclosed encounter solutions.
- The initial Hall alone references the visible Time indicator with the approved 15-hour wording; revisits do not repeat a stale countdown. Game Over retains its location-specific ending and adds a reflective invitation to learn.
- Editorial changes only; activity IDs, predicates, costs, effects, route graph, combat, Time rules and save schema are unchanged. River remains the playtest checkpoint.

## v0.10.0 — Second Chances

Battle preparation displays Weapon and Potion, supports direct Battle, and uses consistent Protect/Silence symbols. A terminal defeat offers Menolak Tumbang once per encounter (1 Time, spent Potion not refunded; only when time permits). Once accepted, the battle must be resolved. Memutar Takdir is offered only in Kuil and Pondok Penyihir, once per run, restoring an earlier completed checkpoint and granting both Deeds. Old saves retain their activity history; rewind checkpoints become available from newly recorded actions, not reconstructed history.

## v0.11.0 — Special Equipment

- Ramuan Spesial: 5 distinct official Law/Passive/Copy options, 7 Gold or qualified free acquisition, single use on either side of a battle.
- Senjata Spesial: 9 distinct official Powerup/Silence/Protect options, 6 Gold or qualified free acquisition, attached to one party member; no ordinary Weapon bonus.
- Catalog stable per run; both acquisitions one per active timeline, with state restored by rewind. Existing Arena Core remains unchanged.

## v0.11.1 — Editorial Refinement

- Contextual final Game Over scenes, onboarding transitions, localised presentation, and Chief dialogue based on active membership.
- Memutar Takdir is integrated into the normal activity list; checkpoint preview includes changed special items. Core battle, time, costs, and save mechanics unchanged.

## v0.12.0 — Local Q&A and Memory

- Modular bank of 30 topics and 71 placements in 12 locations (`web/knowledge.js`), including the approved village and forest SVG maps. Contextual resource and Time explanations reuse the bank.
- Asking, reading and bookmarking are UI-only: no Time, activity, inventory, random draw or resolver changes. Catatan > Ingatan stores one bookmark per topic in browser localStorage; it survives reload and Memutar Takdir, but is cleared by an explicit new adventure.
- Fatal theft warning is visible from the first attempt. No change to the underlying theft, battle or route mechanics.

## v0.12.1 — Contextual Q&A

- Location-ordered Q&A with local question/answer variants and selective non-interactive location references. Preserve all 30 topic IDs and pre-update bookmarks, including moved topics.
- Restore the existing Time SVG in the sticky header. No changes to routes, resource costs, save mechanics or battle engine.

## v0.12.2 — Q&A Editorial

- Retain 30 topics across 64 placements. Group questions by NPC topic; use selective inline icons, structured answers, and contextual location references. Forest route detail moves out of Balai Desa.
- Activity summaries retain existing risk icons without added Game Over copy; detailed risks and game rules remain unchanged.

## v0.12.3 — Village Narrative Editorial

- Approved narrative pass across the ten village locations; nine edited, Ladang retained unchanged. Distinct local work, independent NPC motivations and less repeated tutorial dialogue.
- Preserve initial Hall deadline, revisit states, Q&A, rewind consequences and theft mechanics. Use the complete approved caught narrative without a duplicate ending sentence. No gameplay or save changes.

## v0.13.1 — Immersion-first Tanya & Help
- Optional Tanya sits inside the location description, labelled (gratis); NPC-local topic groups and selective mechanical help preserve existing rules and references.
- Weapon help at the blacksmith uses sword icons and +3/+6/+9 Power examples, without a chart.
- Ingatan bookmarks distinguish local answers by source; legacy bookmarks remain readable. No resolver, balancing or route changes.

## v0.13.0 — Volunteer Selection and Global Recruitment

- New adventures show nine random classes immediately; reroll all or choose three volunteers and enter Balai Desa at Time 0.
- One shared playable class pool excludes active members only. Unselected and departed classes remain/re-enter the pool. Active party cap: nine.
- Regular recruitment and battle rewards offer three candidates per recruit, Kedai offers N+2, ritual offers five for one. Existing costs, filters, limits and movement are retained.
- Offers are stable within the same activity/visit and refresh after recruitment or moving. Existing saved runs continue under their original closed-deck rules; start a new adventure for the new rules.

## v0.12.4 — Forest Narrative Editorial

- Approved narrative pass for locations 11–15: Bandit captive and motives, Crossroads navigation, spider habitat and escape, independent Witch, and the River checkpoint.
- Replace nine generic locked messages with situational prose and remove six others. All activity variants, routes, rewards, Q&A, save and engine rules unchanged.

## v0.14.0 — Gameplay Experience Pass M1

Battle presentation reveals the engine's active LAW (if any), actual Protect/Silence status, then animates the committed Total Power and displays WIN/LOSE/DRAW. Lanjutkan opens existing recruit/route/retry or ending only after the result. Action dice animate cosmetic numbers before settling on the committed rolls. Skip and reduced-motion reveal the actual results immediately; reload before acknowledgement restores the result without rerolling/recommitting. No engine rules, story, costs, rewards, or RNG change. M2/M3 are out of scope.

## Village incidental encounters

New browser adventures enable six location-specific encounters. Completed activities and travel check an independent seeded roll at most once per elapsed Time, only where an unseen encounter is available. Time since last appearance: 1 = 0%, 2 = 10%, 3 = 30%, 4 = 60%, 5+ = 100%. Each encounter is shown at most once per run, including after rewind. Ignoring costs no Time or Information and counts as a local activity for normal RUSH. On reaching a village location with no available ordinary activity (excluding travel and voluntary stay), an unseen eligible encounter is guaranteed once per location per run, if available. The opening prologue is unchanged. Older saves remain readable.

The six encounters reuse the existing activity, recruitment, battle, special-item and deed resolvers. Preman opponents are three distinct real available Melee + Silence classes; all three remain candidates after victory or intimidation. The fixed Tangkap Pencuri and Pengelana activities have been replaced by their encounters. The location narrative stays intact; the encounter appears as a separate decision. No new battle rules or resource types are introduced.


Village refinement: Tinggal di Balai, Tinggal di Pondok and Tinggal di Gerbang reuse the existing selection/removal mechanism; choose one or more members but retain at least one. Cost 1 Time, or RUSH after an activity at that visit; no additional reward or Deed. Toko Ramuan uses existing exchange controls: 1 Potion for 2 Gold or 3 Potion for 4 Gold, both repeatable in one transaction.


## v0.15.0 — River Crossing
Page 15 is now a playable deterministic crossing puzzle, using existing Role, Potion, Information, party/identity and history systems. Each capable member has one Action; another costs 1 Potion to refresh, plus any Magic cost (1 Potion per Action). Carry moves only the target and works from either shore; Tank cannot be carried. Hybrid roles combine capabilities and use the cheapest legal Action; only Tank's explicit restriction overrides. Information bypasses Action: pure Ranged 1, hybrid Ranged 2, otherwise 3. A plan can be undone and survives reload; no permanent changes until departure. One Time and one committed activity include crossing and onward movement. If Time reaches 15, existing timeout-before-effects applies. At least one member must cross; others leave the party through the existing removal path. No Deed awarded.

Pages 17–19 were originally saved checkpoints; they now contain playable encounters. The four visible route descriptions provide sensory clues without naming enemies. Older saves at the former River checkpoint resume the puzzle without new Time or history. Existing village/forest rules and random encounters are unchanged.

## v0.15.1 — River Crossing and Rescue
Plan in the existing activity sheet, commit once (1 Time), and roll exactly one d6 per planned target. A 1 leaves the target in the river; 2–6 reaches the far shore. Rescue uses the remaining Action, Potion and Information under the same role rules, without rolling again. Members who did not attempt crossing can help rescue but cannot join the rescue as new crossing targets. Save the actual result before presenting animation; Undo affects only the uncommitted round. Any unrescued member is swept away; waiting members are left behind. Choose an existing mountain route without additional Time. Legacy drafts are uncommitted; earlier mountain checkpoints remain unchanged.

## v0.15.2 — Direct river board
Select crossing or help directly on each card; help highlights legal targets in place. Information and Potion are reversible selections until an action is chosen; the engine applies the existing costs atomically. Rush indicates unused free Action. Identity, position and contextual icons replace the role and action text on card faces. Draft Undo, save/resume, one-roll commit and deterministic rescue are unchanged.

## v0.15.3 — River icon clarity
Use the standard Lucide Helping Hand icon (ISC, license in app.js) consistently for help and target selection. One compact responsive legend identifies Seberang, Bantu, Rush (free Action), Potion and Information using the actual card icons. No gameplay, state or card layout changes.

## v0.16.0 — Mountain Trail
Two rockslide rounds on five fixed columns. Scout dice with Information, arrange the party, toggle one Potion boost per member, roll the remaining dice, then swap using Magic (one Potion per swap and one swap per Magic per round). Raw Power must exceed incoming stones (Tank/Melee also survive a tie; zero incoming stones never harms a member); Tank/Protect stops residual, Agility dodges unless protected, and ordinary cards reduce the stone count. The engine replays saved actions and persists the actual result before animation. One Time covers both rounds. Survivors proceed directly to page 20, Mulut Gua (main entrance to the Dragon Lair), as a saved checkpoint without further Time. Existing River and alternate routes remain unchanged.



## Mountain battles (v0.18.0)

- Lembah Batu (17): one randomized Raksasa, sorted 20-point partition, Passive DirectPower and rounded-up 1.5× POWERUP. Win or draw → 1 Weapon and page 20. Loss → Game Over.
- Tambang Tua (18): six Kurcaci, independently distributed 8 Raw Power and 24 POWERUP, random single/no Role. Win → 6 Gold and page 20. Draw or loss → Game Over.
- Both use standard Battle, one Time, deterministic visit-specific enemy rosters, and legacy checkpoint migration. No additional movement cost or retry on terminal outcomes.


## M1 — UI System Consolidation

The existing UI is the design system. The shared `:root` tokens in `web/index.html` are the only defaults for typography, core palette, common spacing, icon sizes, tap targets and motion. Change the semantic alias for a particular function (e.g. `--narrative-size`, `--activity-title-size`, `--card-name-size`) rather than adding a location-specific override.

- Narrative and location/activity titles use serif; mechanical instructions, metadata, and numeric Power use sans. NPC answer paragraphs are narrative; reference tables/lists remain mechanical. Activity headings retain their style inside encounter sheets.
- The canonical `card()` renderer handles standard, selectable, membership and result cards; Big Battle resolution supplies explicit result evidence, not HTML string rewrites. River and mountain retain phase-specific controls/grid and reuse card identity and theme. The five-lane mountain card intentionally uses small sans typography; result and river cards have explicit density tokens.
- `show()` owns normal, activity, mountain and resolution sheet variants. Sticky offsets derive from the sheet inset (including mobile and wide mountain boards). Direct actions, activity confirmations, commitment and result acknowledgements retain their original placement and behavior. Existing activity list, header/tab, resource, status, icon, consequence and feedback renderers are shared by location data; do not fork them for a new page.
- Consequence previews keep parchment treatment; danger and committed outcome use distinct tokens. Good Deed uses its existing blue identity across resources, events and knowledge. Challenge-specific water/rock/ending colors and compact HUD geometry remain deliberate exceptions.
- Browser regression includes computed typography parity between setup and a real sheet, activity heading parity, sticky inset, horizontal overflow, and desktop onboarding/location/travel; the existing real Pyodide test suite continues to cover the complete mobile component families. Optional screenshot output via `UI_SCREENSHOTS`, `KNOWLEDGE_SCREENSHOTS` and `M1_SCREENSHOTS` (create directories first).

No change to game rules, narrative, content pack, save schema, RNG, route graph or action handlers. Gameplay Experience Polish (M2) is outside this scope.
