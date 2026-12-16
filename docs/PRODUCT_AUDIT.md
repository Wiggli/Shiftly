# Shiftly product audit

Living checklist under PRODUCT_STANDARD.md. Update evidence and remaining limitations with each meaningful release. A checked row records a specific inspection, not a guarantee that no future defect exists.

## Baseline, 20 October 2026

- Existing production: GitHub Pages and Supabase; Google photo restoration deployed in commit 9c9b718. No real roster mutations used for QA.
- Existing regression coverage: 118 application tests; Pages/offline and built session tests; CalDAV, edit-sync and security/API fixtures; 80 phone browser checks in Chromium/WebKit, portrait/landscape, with captured screenshots.
- Previous visual coverage: Month, Week, Today, patterns, editing, quick entries, search, settings, account/help, onboarding, comparison, empty/read-only and long-text samples in light/dark modes.
- Physical iPhone keyboard, Safari chrome, actual installed safe areas and VoiceOver remain device checks. Cloud browser layouts do not certify these.

## Current audit pass

| Area | Inspection and action | Verification |
| --- | --- | --- |
| Auth/loading | Temporary account failures must not silently switch into a guest calendar; bound initial account loading and provide retry. | Implemented; application and phone regressions passed |
| Calendar and Week | Preserve the seven-day design; make the hours action open the same weekly range it summarises. Label planned hours accurately and show timed overtime separately; include leave annotations in leave-date counts without rewriting duties or pay. | Implemented; application and phone regressions passed |
| Patterns | Replace unconditional Applied labels with actual current/upcoming/finished status, date bounds, cycle position and next cycle; explain manual overrides. | Implemented; application and phone regressions passed |
| Accounts | Deployed Google photo mapping retained; image errors use initials and reset on a changed photo URL. | Source and built-session checks passed |
| Editing and entries | Paint/select/copy/paste/repeat/undo and separate overtime/leave/notes paths reviewed; added phone regression for a manual override surviving a pattern end date. | Engine, edit-sync and manual-override phone checks passed |
| Apple Calendar | Stable UIDs, revision/ETag paths, notes privacy and visible Notes sync control inspected. | CalDAV repeat/update/delete, DST, atomic edit and note privacy fixtures passed |
| PWA/offline | Safe activation blocks drafts/unsynced edits; manual update results cover current/new/failed/downloading states; account recovery keeps existing app mounted on transient errors. | Update, Pages/offline, account boundary and timeout tests passed |
| iPhone/accessibility | Existing Week layout visually reviewed; sheet focus and reduced-motion paths inspected. Form inputs now use explicit text labels so select options do not alter their accessible names. Added four-row month coverage alongside existing five/six-row tests. | 100 Chromium/WebKit phone checks passed; changed screenshots inspected in both orientations; physical device checks still required |
| Delivery | Required checks and terminal Publish Shiftly result, then live commit/assets verification. | Enforced by Publish Shiftly; completion requires a matching live release |

Local validation: 125 application tests, typecheck, production build, 8 Pages/session tests, CalDAV, edit-sync, HTTP/API/security and live-verifier fixtures passed. Added startup module recovery coverage so failed loading offers retry instead of a blank screen. The complete 100-check phone suite passed in [Publish Shiftly run 39391237544](https://github.com/Wiggli/Shiftly/actions/runs/39391237544), and its portrait/landscape screenshots were inspected. Visual review then corrected the misleading ready message when ending an existing pattern; the same regression now requires Pattern updated. Subsequent changes remain subject to the complete release gate. [PR #2](https://github.com/Wiggli/Shiftly/pull/2) records the final merge and publication evidence; verify the successful main publish result and live version before calling the release complete.

## 21 October 2026: adaptive iPhone calendar density pass

- Added explicit calendar typography roles on phone for month title, weekday label, date number, planned duty and secondary annotations, with deliberately different density for four-, five- and six-row months rather than uniformly shrinking the calendar.
- Five-row months now use the available vertical space more generously, while six-row months reduce cell padding, duty size and inspector height enough to protect the complete-month-on-one-screen requirement. Long duties retain ellipsis rules and receive a bounded compact size in six-row months.
- The selected-date preview now behaves more like an adaptive inspector: quiet dates remain shorter, while dates containing overtime, leave, notes or other annotations can use more vertical space. The existing quick OT, Leave and Note actions remain immediately available.
- Reduced calendar tab-bar chrome while retaining 44px minimum calendar tab targets and safe-area padding. Selection now adds underline/weight treatment as a non-colour cue in addition to the existing outline.
- Added `tests/mobile/adaptive-calendar.spec.ts`, covering October 2026 as a five-row month and August 2026 as a six-row month on every configured Chromium/WebKit iPhone orientation, plus quiet versus busy selected-date inspector behaviour, no page scrolling, bottom-nav containment and minimum tab target height. Screenshots are attached by the test for visual inspection.
- The new regression exposed an existing compact-landscape rule that reduced bottom navigation targets to 38px. The production CSS now restores 44px targets in landscape while keeping the compact visual treatment. A second test refinement distinguishes true portrait truncation from wide-landscape content that legitimately fits without overflow.
- This pass is intentionally presentation-only and does not alter Supabase records, authentication, shift assignment semantics, patterns, offline mutation handling, Apple Calendar identities or real roster data.

Verification status: [Publish Shiftly run 39522895588](https://github.com/Wiggli/Shiftly/actions/runs/39522895588) passed typecheck, 125 application tests, CalDAV, edit-sync, API/security checks, production build, Pages/session/profile checks, release-verifier fixtures and all 116 Chromium/WebKit mobile checks across the 440 x 956 portrait and 956 x 440 landscape presets. The generated iPhone artifact was visually inspected across adaptive five- and six-row calendar states, busy selected-date content, bottom navigation and neighbouring Today, Patterns, More, settings, sharing and editing surfaces. No full-month clipping or bottom-gap regression was observed. Physical iPhone safe-area behaviour, keyboard interaction, Safari chrome and VoiceOver remain device checks. Merge and live publication verification are still required before this pass is called released.

## Continuing review

Keep reviewing navigation and entry speed, pattern changes/end dates, sharing/revocation, conflict recovery, backup/restore, error states, performance and code fragility as development proceeds. Add concrete findings and evidence here rather than declaring every possible state tested. Do not add recurring monitoring.

## Automatic iPhone account naming

New connections can download a minimal CalDAV configuration profile from Calendar sync. It supplies the account description Shiftly, secure Supabase host, username and principal URL; it never embeds a password or session token. Existing installed accounts show one-time rename guidance because iOS does not permit the app to rewrite their local descriptions remotely. Keep one connection per roster to avoid duplicate subscriptions.

The implementation follows Apple's [CalDAV payload schema](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.caldav.account.yaml) and [manual profile installation instructions](https://support.apple.com/en-us/102400). iOS still requires review, installation and the calendar password; physical-device installation is not certified by browser tests.

Validation: typecheck, production build, 125 application tests, 11 Pages/session/profile tests, CalDAV, edit-sync and API/security fixtures passed locally. Added actual-component phone coverage for light/dark setup and rename guidance, XML fields and password-free downloads in Chromium/WebKit portrait and landscape. Merge and release remain gated on the complete phone suite and live build verification.

Initial phone validation passed 104 checks and exposed a test assumption: WebKit hands Apple's profile MIME type to its native handler instead of emitting Playwright's download event. The revised check verifies its actual navigation response, MIME and attachment filename; Chromium additionally validates saved file bytes. Native iOS installation remains a device check.

## 22 October 2026: calendar-first simplicity

Audited setup, guide, calendar phone toolbar and selected date preview, Schedule,
sequence editor, custom shifts, More, day actions, roster management and sync
entry points. The concept mapping and retained capabilities are documented in
SIMPLE_SCHEDULE.md. No account/database migration or auth/sync rewrite is used.

- Calendar opens directly without a mandatory tutorial; an empty phone calendar
  shows No schedule yet with Set up my schedule, within the fitted calendar frame.
- Setup asks how the user works, then their sequence/weekly days, then a start
  date. Existing roster identity is inferred. Common shifts, optional custom
  definitions and time editing do not require separate management screens.
- Calendar Add consistently offers Shift, Overtime, Leave and Note, with advanced
  creation secondary. Patterns is presented as Schedule in navigation; existing
  data and advanced bulk, pattern and sharing tools remain available.
- Day changes explicitly affect one day. Schedule edits default to future-only
  splitting; editing the historical source is a separate explicit option.
- Stop repeating preserves historical generated duties, individual edits and
  annotations rather than deleting their underlying pattern record.

Verification in progress: local application, typecheck, production PWA/backend
build and Pages tests; CI phone validation and screenshot inspection are required
before publication. Local test browsers could not be downloaded in this runtime,
and its separate browser cannot reach the local preview server. Do not describe
these environment limitations as passed phone checks. Physical iPhone keyboard,
Safari chrome, safe areas and VoiceOver remain device checks.

Phone evidence: [CI run 39759406269](https://github.com/Wiggli/Shiftly/actions/runs/39759406269)
passed all backend/build/PWA/security gates and 140/148 phone checks, including
all new setup, custom shift, future edit, individual edit, small-phone and
history-preserving stop cases. The eight failed checks repeated two findings
across engines/orientations: an old empty-sequence warning did not clear when a
day was added, and an existing test selected two different More options labels.
The warning now clears on correcting the sequence; the test now scopes its
selection to the active schedule sheet. Portrait/landscape artifacts were
inspected for Calendar, empty setup, sequence/date steps, completed DDNN OO,
small phones, neighbouring More/settings and light/dark surfaces. This review
also made the six-day sequence fit one row on the main phone size and reused
the sticky form action area so Continue stays visible in taller setup forms.

Final CI, merge and live-release evidence is maintained in
[PR #9](https://github.com/Wiggli/Shiftly/pull/9). Passing browser tests does not
certify physical iPhone safe areas, keyboard behaviour, Safari chrome or VoiceOver.

## 22 October 2026: shared schedule ownership and live access

- Audited original-object membership, scoped filtering, email-bound invitations, server authorization, revision transactions, live streams, offline queues, account cleanup and deployed private-schema grants. No production roster mutations used for QA.
- Replaced mixed container/roster switching with owner-aware My schedules and Shared with me groups. Recipient headers and entry sheets identify the owner and View only/Can edit. Sharing now exposes the access list directly, retains in-place permission changes, defaults to one schedule, fixes pending invitation URLs under Pages, retains invitations through Google sign-in, and confirms acceptance before opening the shared schedule.
- Whole-space editors no longer gain schedule archive/identity or restore-backup rights. New owner metadata is additive; existing IDs, members, schedule records, private notes and Apple Calendar paths are preserved. See SHARED_SCHEDULES.md for the authorization and migration model.
- Live messages include role/scope and explicit revocation. Catalog reconciliation runs even with pending edits, prunes revoked or narrowed downloads, and returns recipients to their own schedule after revocation. Permission changes preserve an authorized backup draft where appropriate rather than replaying a stale grant. Offline devices reconcile when they reconnect; remote erasure while disconnected cannot be guaranteed.
- Added disposable three-account API and multi-context browser coverage. Local validation passed: 136 application checks, typecheck, production/offline build, three-user sharing, API/privacy, CalDAV, edit-sync and 12 Pages/session checks. Publication requires the full CI phone suite, screenshot inspection and matching live release verification. Physical device validation remains outstanding.


## Existing roster continuation
- Expose Repeat on the phone selection bar; Copy remains in editing tools.
- Jump to the latest planned date, suggest a cycle only when two consecutive complete cycles agree, and review before saving. Default to the end of the third calendar month from the start date.
- Build, mobile layout, sync and release checks pending; no production roster changes made.

## 14 December 2026 · Calendar readability and everyday navigation

- Reproduced the narrow timed-entry layout with fictional January rest days. Month now reserves an OT marker beside the date, keeps the planned duty and uses compact ranges where space permits. Selecting a day reveals exact times and identifies overnight entries. Week, Agenda, Today, search and day details show both endpoints.
- Checked mixed notes and overtime, missing times, a partial hour, dark and light themes, four to six calendar rows and the iPhone 18 Pro Max review page in Browser and Installed modes, portrait and landscape. Compact landscape prioritises the badge and planned duty. No production data was edited.
- Reviewed Today’s planned shift progress and week markers, Schedule’s cycle position and saved-date range, More filtering, search shortcuts, entry duration and the Insights breakdown. Duration uses calendar time and the existing Malta clock-change rules. Paid duty calculations, storage and sync paths are unchanged.
- Local build, type check, 137 application tests, 12 Pages tests and two release verifier tests passed. All 168 phone checks passed in Chromium and WebKit, along with CalDAV, edit sync, sharing and API integration checks. Physical iOS safe areas, keyboard, touch and VoiceOver still need device confirmation.

## 14 December 2026: calendar resume after midnight

- The open Calendar and Today tabs derived the date from independent one-minute timers. After returning from the background across the calendar's midnight, the old Today marker and date could stay visible until the timers ran. Update one shared clock on visibility, focus and page restoration, keeping the existing minute refresh and the calendar's configured timezone.
- Keep the selected date being reviewed unchanged. An active overnight duty still opens its start date while the Today marker moves to the new calendar date. No settings, planned duties, permissions, backend or synced data change.
- Reproduce with the built iPhone preview, freeze the scheduled tick while crossing Malta midnight and return through the actual date marker, Today and View day controls. Verify in portrait/landscape with the fictional empty and rotation presets. See [Document visibility](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) and [page restoration](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event).

## 14 December 2026 · Maintenance

- Removed unused imports, obsolete state, an unreachable rotation helper and unused arguments. TypeScript now checks unused locals and parameters.
- The entry editor and Insights share the same elapsed-time calculation. Added a weekly overtime test covering a Malta clock change. Kept existing roster and privacy rules.
- Reviewed the phone preview for Month, Week, Today, Schedule, More, search, entry editing and Insights with sample data. No physical iPhone test or real roster edit.

## 14 December 2026 · Shift and rotation planning

- Tested creating and assigning a night shift with existing overtime, copying an inclusive range, reviewing occupied dates, replacing with consent and undoing the paste. Notes, leave and overtime stay on their original dates.
- Tested the suggested 12-day rotation, continuation after the final saved date and the offset after a partial cycle. The suggestion requires two matching repetitions and remains editable before saving.
- Local checks passed with 140 application tests, 12 Pages tests, 192 mobile cases, the release verifier, CalDAV, sharing, edit sync and API fixtures. Reviewed phone samples in light and dark themes and the installed and browser previews in both orientations. No physical iPhone or real roster was used.
- The compact check command retained 440 lines of local logs and printed five result lines, plus the package command. Actual AI token usage varies by task.

## 14 December 2026 · Calendar and daily screens

- Reviewed January 2027 with the sample overtime roster. Month keeps saved duty colours on the shift label, uses amber for OT and separates scheduled hours from timed OT. The summary switches to an entry count when times are incomplete. Selecting a date shows the full interval, including overnight details.
- Checked the Week rows, Today shift progress, numbered cycle, More shortcuts and quick-entry forms in both themes. Inspected sample screenshots including settings, search, sharing, account, empty, long and read-only views. Reviewed browser and installed layouts at 440 × 956 and 956 × 440 and compact layouts at 390 × 844 and 320 × 670.
- Type checking, 140 application tests, 12 Pages checks, 196 Chromium and WebKit mobile cases, release verifier, CalDAV, API, edit sync and sharing passed. Regression cases cover OT counts, weekly hours, minute-specific endpoints and compact label fit. Physical iPhone checks remain outstanding. Only sample rosters were used.

## Full-colour date tiles and weekly rows

- Replaced the small coloured shift chip with a full date background in Month and a full row in Week. Dates, duty codes and OT intervals have separate positions. Selection keeps the shift colour, and today has its own date marker. Adjacent months appear dimmer.
- Verified light and dark previews, standalone and browser layouts, the January overtime sample, selected dates, four to six rows, compact phones, rotation, account, settings, editors and read-only views. The 390px sample shows both 19:30 and 23:45. Very short cells retain the OT marker and show times on selection.
- All 200 phone tests passed across Chromium and WebKit, including the full background colour check. Type checking, 140 application tests, build, 12 Pages tests, CalDAV, sharing, edit sync, API and release verifier passed. Only test fixtures were used. Physical iPhone checks remain outstanding.
- Follow-up review of the January 5 tile found the additional entry count could be truncated. Reserved its width and verified the count and interval fit in Chromium and WebKit. All 200 mobile tests passed again.
- The hosted browsers detected overflow of the combined interval and count. The count now has a separate line on taller dates, while compact dates give priority to OT. Reran the full mobile suite locally with both clipping assertions intact.

## 15 December 2026 | Everyday tasks and roster copying

- Calendar Edit starts with two-tap range selection. Copy previews one or more cycles, protects existing shifts by default and keeps overtime, leave and notes on their original dates. One Undo reverses the batch.
- Simplified Add, Today, Schedule, More, Settings and the introductory guide. Search recognises common tasks and opens the corresponding tool, including Appearance for “dark mode”.
- Checked sample data only, including a 12-day selection copied three times from 1 May to 5 June 2027 and undone. Reviewed installed and browser previews, both orientations, light and dark screens and saved mobile samples. No physical iPhone test.
- Type checking, build, 141 application tests, 12 Pages tests and 212 mobile tests passed locally. CalDAV, sharing, edit sync, API and standalone release checks also passed.

## 15 December 2026 | Finding and understanding tools

- Schedule, Add and More share labelled actions for copying dates, continuing individual shifts or a saved rotation, building patterns and reusing a sequence. Calendar selection now exposes Repeat beside Copy. Tools replaces the editing ellipsis.
- More groups actions by task with jump links, search terms and plain explanations. Settings, day actions, shift editing, reports, file tools, sharing and pattern cards expose previously collapsed controls. Destructive confirmations and private credentials remain protected.
- Opened all 30 directory destinations on a sample roster. Verified detected and saved rotation previews, copy and undo, read-only screens, and reviewed light and dark screenshots plus installed and browser previews in both orientations. No real roster changes or physical iPhone testing.
- Local type check, build, 141 application tests, 12 Pages tests, 228 mobile checks, CalDAV, edit sync, sharing, API and standalone release checks passed.

## 15 December 2026 | Night shift usability

- Today shows the active duty and next working shift before the weekly overview. Open individual entries directly and add a calendar event without the intermediate menu. Recurring occurrences retain date navigation.
- During a shift crossing midnight, quick entries default to today's date with a visible choice of shift start or today. Checked that a private sample note saved at 03:00 appears only under the chosen date and opens in the editor.
- Reduced repeated setup and continuation controls on Schedule and replaced the seven directory jump buttons with a single selector. Preserved assignment, leave, overtime, permissions and schedule calculations.
- Inspected the installed and browser previews, saved samples, both orientations and themes. Passed type checking, build, 141 application, 12 Pages and 232 mobile tests, CalDAV, sharing, edit sync, API and standalone release checks. No physical device or real roster changes.

## 16 December 2026 | Direct date selection on phones

- Edit opens with a short hint and Done. Tap separate dates, drag a span, or hold the first date and tap the end across months. The dedicated Copy dates shortcut keeps its two-tap range workflow.
- Selected dates reveal Change shift, Copy, Repeat and More. Move, clear, date fields and bulk selections stay available. Undo and Redo follow actual history. The shift-first action is available under More as Apply shift to dates.
- Tested disjoint assignments, Undo and Redo, long presses, drags, month boundaries, repeat previews and copy protection. Chromium touch simulation also selected a 12-day sample by dragging and by holding, then pasted 36 dates and undid the batch. No real roster edits or physical iPhone test.
- Reviewed light and dark screenshots plus installed and browser previews in both orientations. Type check, build, 141 application tests, 12 Pages tests, 244 mobile checks, CalDAV, sharing, edit sync, API and standalone release checks passed locally.

## Copy from a single date

- Reproduced a dead end: Copy shift from a date's details entered destination-picking mode after the old Paste button was removed. Tapping the destination could not open a review.
- Use the same review as copying a selection. It offers the next day by default, keeps the source visible when closed, and still supports picking a destination on the calendar.
- The fictional phone regression checks protected dates, overtime and notes staying on the source, and one Undo. The roster engine, sharing, and persistence are unchanged.
