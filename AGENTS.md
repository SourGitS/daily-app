# Daily — Agent Handoff

## v476 phone Home and workout logging — 2026-12-09

- Home’s Last 7 days uses spacing between Spending and Habits. The Weekly review and Journal actions span their cards on phones.
- Log → Exercises provides All, Upper and Lower across one phone toolbar. The overflow menu includes individual muscle groups and custom groups.
- Log → History → Edit workout date changes the selected session in place. Training history and day counts use the corrected date. A separate workout recorded on the same date keeps its own sets and notes.
- Phone focus handling keeps fields readable and the active tab horizontally aligned. Release checks use synthetic records and browser engines. Physical iPhone keyboard and installed-app behaviour require device verification.

## v475 recurring bill price changes — 2026-12-08

- Finance uses the dated price change to update automatically calculated allowances in a saved week or payday period. For a change from AUD 155 to AUD 30 per month, the weekly allowance moves from 35.77 to 6.92 and a full fortnight moves from 71.54 to 13.84. A bill paid at the old price keeps its original amount.
- The legacy Grey accent renders neutral on payday controls. The payday calendar and spending for both weeks use the existing payday schedule.

## v474 daily tracking repairs — 2026-12-08

- Workouts preserve same-day draft sets and notes, give an explicit choice when switching days and update an explicitly continued partial session. Retrying a failed save records one session. Log discards an untouched saved buffer on a later day, counts performed sets consistently and compares split prescriptions. Reduced Motion uses stationary completion feedback.
- Habits use the account-scoped `daily_habit_records` store and `habitRecords` cloud path. Stable IDs preserve independent check-offs, undo, reorder and removal. Historical target counts use dated evidence. Existing check-offs survive migration, with older targets shown as unknown where necessary. Refresh older devices before editing habits after the new format is in use. Home preserves habit focus and reconciles dates after midnight.
- Month and Year include recorded purchases and refunds in expense-only periods. Manual edits preserve historical categories and absent payment accounts, protect linked reimbursements and reject stale CSV previews. Accounts date-range exports include both ledger and account-recorded transfers once. Budget snapshots received during editing apply once the editor releases focus.
- Food search retains keyboard focus. Journal edits preserve independent title and body changes, backdated entries show the selected date and a failed first write retains the draft. Guest attachment can resume an interrupted copy. The offline worker uses available cached shell assets on transient errors, and updates allow open forms to finish.
- Verification uses synthetic accounts. The new regression journeys run through the existing browser fixtures at phone width in Chrome and WebKit. Physical iPhone behavior and production Firebase synchronization require separate verification.

## v469 Daily apps directory — 2026-11-23

- Settings → Daily apps keeps the official addresses for Daily, Daily on TV, DAILY TV Remote and Manhua Hub in one always-available directory. Search terms including apps, projects, links, bookmark, download, remote, TV and iPhone reveal it on phone and desktop.
- Each entry uses a visible HTTPS address, an accessible external link and honest bookmark/install guidance. Daily on TV is clearly the same Daily app in TV mode; Maya’s native launcher still comes from the USB. The iPhone remote uses Safari → Share → Add to Home Screen with Open as Web App off and currently requires iOS/Safari 26.4 or later. No APK, IPA or App Store download is promised.
- The directory is static and read-only: it adds no saved preference, account field, cloud call or financial writer. Cache daily-v469. Unrelated Accounts export, Finance and Home working changes remain outside this release.
- All 906 Node checks passed. Chrome and WebKit passed the Daily apps search/link/layout/focus/no-write journey at 390×844 and 1280×720; all four existing Settings TV-mode journeys also passed. The v468-to-v469 offline shell upgrade passed. Links were inspected without navigating synthetic test accounts to external sites; physical iPhone/TV installation remains pending.

## v468 Settings TV mode option — 2026-11-18

- Settings → Appearance → TV mode provides an accessible On/Off switch, also findable by TV/remote/television searches. It applies without reload and keeps focus on the control. Appearance reflects toolbar Exit and history changes in place. Copy is concise; an unsuccessful device save gets a visible status instead of a false promise of persistence.
- Explicit Settings choices and Exit use native `window.localStorage` key `daily-tv-mode` (`1`/`0`), outside account namespaces, cloud stores and backups. The choice survives ordinary launches and account changes on that browser. Other devices keep their own choice. An exact `?tv=1` link still opens TV mode without silently saving a preference; history and temporary API changes do not persist it. Blocked storage retains a session choice. Screen size never enables TV mode.
- The native launcher remains unchanged. Its current ordinary Daily URL can use a choice saved in that TV browser; a direct first launch can still use the special TV link. No real financial records or unrelated Home/Accounts export work change. Cache daily-v468. The starting working diff is `temp-analysis/tv-settings-20261118/preexisting.patch`; preview and test reports remain ignored in that folder.
- The isolated candidate passed 899 Node checks, four focused Chrome/WebKit Settings journeys at phone/HD sizes, all 11 existing TV/browser comparisons and the v467-to-v468 offline upgrade. The visual/accessibility matrix passed all 20 Chrome/WebKit size/theme cases from 320px to 1920px. Pointer and keyboard toggles preserve visible focus after reflow, including WebKit buttons; only the first enabled refresh reveals retained focus. Synthetic tests cover failed saves, normal-link restarts, Exit/history state, zero mode-triggered cloud/financial writes, backup exclusion and account-switch/reset independence. Physical TV acceptance remains pending.

## v467 optional TV remote interface — 2026-11-18

- `https://sourgits.github.io/daily-app/?tv=1` explicitly enables remote focus navigation. The ordinary URL retains its existing interface; screen width never enables TV mode. The TV bar provides Back and Exit. Exit preserves drafts without reloading, and browser history follows the URL's mode without a navigation trap. No new preferences, account stores or financial writers are introduced.
- Arrows move and reveal focus within the active page or topmost menu/dialog. Existing calendar/chart arrows, dialog cancel guards, native selects and ranges retain ownership. OK enters field editing; Enter keeps its existing editing action, Back returns to navigation first, and Backspace deletes text. Live-search rerenders and IME completion retain the field. Imported HTML plans use an inert plain-text reader without changing saved bytes or the original iframe sandbox. Equivalent readable muscle chips take priority over duplicate small diagram targets.
- TV-only styling adds screen-edge margins, larger text/controls at desktop widths, a neutral focus ring and reduced-motion support. Narrow opt-in keeps a usable bar and focus controls. Finance retains its hero above Your money. Account selection remains independent of the DAILY TV launcher profile.
- The separate DAILY TV v0.5.1 APK still opens the ordinary URL in an external browser. Its owner must update `daily_hub_url` in `app/src/main/res/values/companions.xml` and rebuild/reinstall the next APK. That native project was read only here. Physical acceptance on Maya's Blaupunkt BP320HSG9800/Android TV OS 14 remains pending, including browser key forwarding, OS Back, software keyboard, sign-in, reading distance and overscan. No Manhua or iPhone remote implementation is included. See `TV-COMPATIBILITY.md`.
- Cache daily-v467 includes both TV assets. Preview screenshots use sample accounts and remain ignored under `temp-analysis/tv-navigation/`, including the phone-friendly `review.html` gallery. Unrelated Accounts export and Home work remain excluded; the starting diff is `temp-analysis/tv-review-20261118/preexisting.patch`.
- The isolated candidate passed 890 Node checks and eight TV journey runs across Chrome/WebKit, 1280×720/1920×1080 and both themes. Checks cover nested Back/dirty guards, field editing/native Enter, synthetic IME, source-preserving HTML reader/clone cleanup, history-mode reconciliation, focus recovery, no financial writes and idle observer behaviour. An additional normal-motion check covers Add/expense/Back and a fading loading dialog; TV-only animation/transition completion listeners recover focus without polling and are removed on Exit. Ordinary desktop matches v466 across five views in both engines; 12 phone size/theme cases match Home/Finance/Planner, text editing and calendar keys. Forty-eight TV layout cases and narrow focus/motion checks passed. The v466-to-v467 offline upgrade includes both TV assets and the query URL. Physical TV acceptance remains pending.

## v466 app-wide review repairs — 2026-11-18

- Francois requested fixing every finding from the 18 November review, continuing through verification, then committing and pushing. Finance retains its hero above Your money. No real records are edited by this repair pass; sample reproductions and reports remain ignored under `temp-analysis/`.
- Imported names and restored IDs are data in generated controls, including Log, Plans, Finance, Review and Food. Recipes retain failed drafts and refuse stale saves. Settings search opens Exercise Library correctly. Rest clocks render only when visible, with whole seconds in compact controls and tenths in fullscreen; elapsed time remains timestamp based.
- Accounts uses recoverable record deltas. Independent account edits merge; a transfer's changed accounts commit together or remain together for review. Explicit blob saves use increasing revisions, roll back failed device writes and retain rejected intent. Settings → Data & backup → Review saved changes exposes retained changes and restorable downloads. Category IDs remain unique inside fast batches. Restore validates account history while preserving supported legacy forms.
- AI imports stop for renewed review when their effects change. Undo preserves later edits and dependencies and rolls back a failed local multi-store operation. Future income cannot fund today's available budget, while source rows remain exportable. Budget schedules retain dated eras across subsequent changes; existing archived plans/notes stay intact. Previously discarded schedule history is not invented.
- The default and prepared connector rules add Accounts format and Planner restore-generation fences. Updated clients must use matching rules; older clients should refresh before editing Accounts after its store adopts `recordSync:1`. The connector also checks the browser's observed restore generation and bounds MCP validation work. Both optional integrations remain disabled. Patched production dependency scans report no known advisories; development-only CLI/emulator advisories are separate from the pruned runtime.
- Removed 47 unreferenced functions (521 lines), retaining 28 compatibility, recovery and regression helpers. Two retired graphics no longer download into the offline cache. The pre-existing literal NUL separator is escaped without changing its value. Cache daily-v466.
- Unrelated Accounts export and Home working changes remain outside the release. Use `temp-analysis/fix-review-20261118/preexisting.patch` to identify them. Synthetic tests do not establish physical iPhone acceptance or a live-account data test.
- Exact staged release: 885 Node checks, 16 connector checks, 13 default database emulator checks with release SDK 10.7.1 and 9 prepared connector emulator checks passed. Chrome/WebKit exercised imports, atomic failures/retries, sync recovery and 54 existing training/Home/Planner contexts; statement editing passed 12 cases per engine, including a single edit-to-payment gesture. Backup and v465-to-v466 offline upgrade checks passed. The two release-candidate regressions (unchanged Accounts echoes replacing controls and ignored failed AI setup saves) are fixed and covered. The default rules were published through the signed-in Firebase Console, reloaded and compared exactly with the tested JSON; no data records were changed. Both production dependency audits are clear. Detailed local verification is under `temp-analysis/fix-review-20261118/`.

## v465 Finance, Home and Planner update popup — 2026-11-18

- Replaces the outdated release slideshow with three short illustrated pages: Finance retains its hero above Your money, Home shows customisable cards and optional Planner, and Planner shows dated priorities and completion. Artwork is decorative HTML/CSS with sample figures. Keep copy concise; the popup's header, page buttons and footer remain visible while its body scrolls on short screens.
- Announcement version 3 reuses the existing account-scoped `budgetRhythmSeen` marker. Returning users who dismissed version 2 can see the new pages; explicit dismissal preserves higher local or cloud acknowledgements. New onboarding starts caught up. The popup waits for account restoration and visible editors/menus, retries after blockers close, and never acknowledges a different account after a switch. Financial records are not touched.
- Private previews and screenshots stay under ignored `temp-analysis/update-popup*`. Unrelated Accounts export and Home working edits remain outside this change. Cache daily-v465.
- The isolated release passed 849 Node checks. Chrome/WebKit checked all three pages at 320×568, 390×844, 844×390 and 1440×900 in both themes, including reload persistence, delayed opening after editors/menus, higher cloud markers and account-switch protection. Additional short-screen checks covered normal and reduced motion; full copy and navigation remain visible. The v464-to-v465 offline shell check passed. Cloud and account tests used synthetic accounts.

## v464 Finance hero restored — correction authorised, 2026-11-18

- Francois intended Your money to be an additional card under the existing Finance hero. Restore the original hero and Needs attention section at the top, retain Your money below, and remove the duplicate collapsed Budget section after Activity. Keep the new card's current design for later refinement. Do not replace the hero in future design passes without an explicit request.
- This corrects the published v463 layout. No financial records, calculations or source imports change in this correction. Cache daily-v464; private data and unrelated local work stay excluded from publication.
- The isolated release passed all 841 Node checks. `tests/finance-hero-restoration-browser.cjs` passed 20 Chrome/WebKit cases at 320, 390, 844 landscape, 1024 and 1440px in both themes, comparing the hero directly with v462 and checking date independence, actions, cancellation and no financial writes. The offline check passed the v463-to-v464 upgrade. Physical iPhone acceptance remains with Francois.

## v463 Finance overview and history — release authorised, 2026-11-18

- Finance Overview leads with Your money: Spent, Income and Income minus spending for one selected date range. Savings transfers show no entries as unknown, with manually logged savings kept separate. Daily spending bars support date selection, keyboard navigation and a running-total view. Categories and source activity use the same dates; selecting another range clears a chart-day activity filter. Budget planning is a compact, collapsed section below actual activity. Explanations are behind About these figures. No record readers or writers were replaced.
- Previous-budget navigation respects an immediately closed period without detaching its saved plan or rollover. Weekly leftover derives from current component readers rather than an obsolete snapshot. Weekly Review retains dated savings and identifiable income sources. Zero recorded income no longer implies a missing salary. Income-only legacy overlap no longer incorrectly blocks the spending comparison.
- Francois approved publishing this Finance pass for testing in his installed iPhone app. Cache daily-v463 includes `js/finance-overview.js`. The isolated release passed all 841 Node checks and 16 Chrome/WebKit cases at 320, 390, 1024 and 1440px in both themes. Another 12 touch/date-field checks covered 320, 390 and 844px landscape, including chart selection and no financial writes. The offline shell check verified retiring v462 and caching the new Finance code. Synthetic test records only; physical iPhone testing remains pending. No live finance records were edited. Unrelated Accounts export and Home working edits are excluded from this release. Private snapshot previews, source comparisons and review suggestions remain in ignored `temp-analysis/` and must never be included in a release.

## v462 optional Home Planner card — 2026-11-17

- Home → Customise → Show Planner adds a neutral card above Customise in the selected phone or desktop layout. Fresh, existing and reset layouts start with Planner hidden. Enabling it preserves the positions of the other cards.
- The card shows the first two unfinished Planner actions by their current planned dates, including overdue actions. The rows stack on phones and sit side by side on desktop. Tapping an action opens its week and focuses the matching task.
- All 815 app checks passed. Chrome and WebKit verified the layout at 320, 390, 1024 and 1440px, including opt-in, reload, moving and completing actions, and updates from another simulated device. The offline shell upgrade check passed. Francois approved publication for testing in his installed iPhone app.

## v461 Daily AI, Accounts and Home Weekly Review — 2026-11-17

- Daily AI opens with the shared workflow tabs. Assistant starts with Scheduled bills for the current Sydney week, Ask AI opens the editable prompt and its starting point, and Import actions starts with the response field. Account verification and Fuji connection details are available in every mode.
- The Accounts hero uses one Payoff & history control. The closed row shows the payoff amount and status. Expanding it reveals the calculation and the net-worth chart with its range, series and record controls.
- The Home Weekly review card groups the three figures between the header and the priority action. Set a priority opens the Weekly Review editor on Home. Schedule in Planner lets the user date a saved priority and opens the linked action in Planner Week. The card’s arrow opens the full review for the week shown.
- All 813 app checks passed. Chrome and WebKit checked Daily AI and Accounts with synthetic data. The Home-to-Planner flow passed at 320, 390 and 1440px, including cancellation, scheduling, moving, completion and reload. The offline shell upgrade also passed.

## v460 shared dark card colour — 2026-11-17

- Home and regular dark-mode cards share the same `#202020` fill at every width, over the `#121212` page background. Light mode retains its existing device-specific colours.
- All 810 app checks passed. Chrome and WebKit with sample data verified Home, Planner, Log and Finance at 390×844, 844×390 and 1440×900 and compared phone and desktop light mode against v459.

## v459 Home defaults and iPhone landscape — release authorised, 2026-11-17

- Read both device arrangements in the live Home layout editor. The phone factory order is Weather, Last 7 days, Weekly review, Budget, Training, Food, Daily habits, Stats, Shopping, Weight, Personal best, Journal. The desktop default already matches the saved arrangement, with Budget included in Training. Fresh profiles and Reset use those orders. Opening Home does not save a layout or overwrite a personal arrangement.
- With the iOS CSS feature query enabled, v458 retained 104px of portrait navigation clearance plus the bottom inset after the navigation moved to the left. In the 844×390 WebKit sample with a 21px inset, Planner ended at y=265. In v459 it reaches y=390. Resting swipe pages and focused fields follow the available width when a side inset settles after rotation.
- All 809 app checks passed. Run `tests/phone-rotation-browser.cjs` for the five phone tabs, late inset updates, return to portrait and rotating after dismissing the expense keyboard. Set `DAILY_LANDSCAPE_REF=5b5e547` to exercise the published baseline. The existing swipe suite also passed at four phone sizes in both themes. WebKit comparison screenshots with sample records are in `temp-analysis/landscape-459/`. Francois approved publishing v459 to GitHub Pages for testing in his installed iPhone app.

## v458 Planner Week and Weekly Review — release authorised, 2026-11-17

- Week and Month share their date header and navigation. Week puts unfinished actions first and shows dated calendar records beside them on desktop. Finance, the action editor and the priority editor use the same form layout. The local screen picker runs these real layouts at phone and desktop sizes. Start it with `node tests/serve-planner-preview.cjs`. For an iPhone on the same network, set `DAILY_PREVIEW_HOST` to the computer’s private IPv4 address before starting the server. The default local address is `http://127.0.0.1:8822/`.
- A saved personal priority can be scheduled without setting up a budget. Each linked action keeps the original priority, first planned date, current date and completion. Separate date and completion edits merge across devices. Task updates, account switching and backup/restore use an account-scoped store. Ordinary notes, bills and historical reviews retain their existing records.
- All 807 app checks passed. The Review-to-Week round trip was exercised at 320, 390 and 1440px including undo and reload. The 11-check local database emulator suite verified two devices merging edits and a queued edit respecting a later restore. Browser checks used sample accounts. Francois approved publishing v458 to GitHub Pages for physical iPhone testing.

## v457 desktop sidebar Add placement — release authorised, 2026-11-16

- The sidebar footer places + Add to the right of the account name and sync status. The menu opens above the footer and Escape returns focus to Add. Checked at 1307×883, 1024×768 and a short desktop window with a long account name. Phone uses the header plus and desktop Planner uses its toolbar. All 795 Node checks and the shared Add browser suite passed.

## v456 compact Planner header and Log history order — release authorised, 2026-11-16

- Planner’s month navigation and four calendar filters share one accent gradient. On the 390px phone preview the weekdays start 39px closer to the top of the card than in v455. The filter buttons keep 44px touch targets and share their pressed state with assistive technology. Physical iPhone Safari testing remains pending.
- The Log workout card shows Sessions, Days trained and any Logged time before the seven daily markers. The 390px ready-workout card retains its v455 height of 283px. All 795 Node checks passed. Chrome verified the ordering and the 44px-tall date buttons at 320, 390, 844, 1024 and 1440px in both themes.

## v455 Home, Planner and workout layout — release authorised, 2026-11-16

- Category Home shows the local date above the city in Weather. If Weather is hidden the date sits above the full-width Customise button at the end of Home. Customise opens the existing layout editor, including when every card is hidden. The desktop sidebar provides Home’s shared Add. At 390px the first card starts 52px higher. The v454 comparison checks Home card order, size and position relative to the grid.
- Planner opens on the standard segmented view switch beside Search. The month and its navigation sit on the shared hero gradient above the neutral calendar. The Calendar tab also serves the old calendar icon’s purpose. At 390px the calendar starts 99px higher. Tab switching, search focus, date navigation, filters, Next up and writing were checked using synthetic records.
- The Log hero groups the seven dates under their range, with the weekly totals above the action footer. A ready workout at 390px measures 283px, down from 345px. Saved sessions, longer names and extra actions can grow naturally. Workout and date controls retain at least 44px of height.
- All 795 Node checks passed. Chrome phone and desktop checks covered dark and light themes, layout changes, navigation and saved workout actions. Physical iPhone Safari testing remains pending.

## v454 phone header, Add and Home refinements — release authorised, 2026-11-16

- The phone header uses a 52px portrait bar and a 19px wordmark. The Manhua Hub reference supplied by Francois sets the profile tile proportions: a 44px rounded square with 12px corners, a 32px inset photo with 8px corners, and a small outlined gear inside the lower-right edge. The plain plus and the profile tile each have a 44px tap target. The tile opens the navigation menu with Account as its first destination. Touch opens Add with neutral rows. Keyboard activation focuses Expense and Escape returns to Add.
- Last 7 days ends after the Habits row. Each status still exposes its date, meaning and provisional status for today. The phone forecast remembers an explicit collapse or expansion across app restarts on that device and account. Desktop Category Home keeps its full forecast.
- Francois chose neutral charcoal `#121212` for the dark canvas, theme tint and installed app launch colours. Accent text contrast uses the same canvas. The palette was checked through dark/light switches on Home, Planner and Finance.
- All 795 app checks passed. Chrome touch and keyboard checks covered Add and the menu, and Home/Planner passed at 320–1920px across both themes. The forecast retained both choices across full browser restarts with isolated storage. Physical iPhone Safari testing remains pending.

## v453 Planner and shared Add — release authorised, 2026-11-16

- Planner takes the fifth phone tab. Food and Planner support swiping in both directions. Stats is available in the phone menu and desktop sidebar. Existing `#notes` and `#stats` links and browser history still work. Journal writing and history live under Entries & notes.
- The neutral phone header plus and desktop Add button open the existing expense, food, weight, task/note and journal editors. A task added from the calendar takes the selected date. Add food opens the log directly even on a first visit.
- Next up previews the first three items across today and the next six days, with an expandable full list. It reads dated notes, Finance bill occurrences and the actionable workout from Log. Selecting a date opens its full agenda and existing writing. Bills open the selected day in Finance.
- Browser comparison with v452 (`dac5a9c`) matched the order, positions and dimensions of every visible Home card at 320, 390, 1024 and 1440px, including reordered and hidden-card examples. The focused integration check is `tests/planner-shared-add-browser.cjs`. Set `DAILY_HOME_COMPARE_REF=dac5a9c` to repeat that comparison.
- The app suite passed 793 checks. The Home and calendar browser suite passed in both themes at 320, 390, 844 landscape, 1024, 1440 and 1920px. Browser checks used synthetic records in Chrome, including phone touch swipes, editing and cancellation, saving expenses/food/weight/notes, screen resizing, and the offline cache upgrade. Francois authorised committing and pushing v453 to GitHub Pages for physical iPhone testing.

## v452 review fixes — release authorised, 2026-11-16

- The local verification report at `temp-analysis/fix-review-20261116/Daily-app-fix-verification.html` links the 34 v451 findings to repeatable checks in `tests/` and `remote/test/`. The browser app, default Firebase rules and prepared connector rules have changes in this checkout.
- The default app stores pending expense and ledger edits by record ID. A same-record conflict retains a local recovery copy and has a review action in Settings. A synced backup replaces only the supplied stores after a server check. Updated clients and matching Firebase rules protect restore boundaries across reconnects.
- Francois authorised publishing v452 to GitHub Pages and deploying the matching `database.rules.json` to the default Daily Realtime Database. Older clients can receive a write rejection after a store adopts the new format. Refresh those clients before retrying. The connector and remote notifications are disabled. All 790 app checks passed. Sync and restore tests used synthetic accounts and local emulators. Physical iPhone acceptance remains pending.

## v425 Phone temperature-pair breathing room — 2026-11-03

- Francois asked for slightly more high/low spacing while conserving space. Category phone
  widths 375–1023px now use a 6px gap instead of 4px; smaller layouts retain their existing
  spacing. The inline pairs, left controls, disclosure and forecast height remain unchanged.
- Cache daily-v425. All 684 Node checks pass. Browser verified 390/375/320px with inline
  pairs, 82px forecast height, no cell/page overflow and no application errors. Colour,
  desktop, data and fetching are unchanged. Physical Safari remains unverified.

## v424 Compact inline phone forecast temperatures — 2026-11-03

- Francois requested a desktop-like compact forecast, retaining the left controls. Phone
  weekly rows now show day, icon and inline high/low temperatures. Visual summary/chance
  rows are omitted as on desktop; full conditions and precipitation remain in each item's
  accessible label. Today retains its compact time labels. Forecast is 82px tall in the
  normal sample; controls/disclosure retain their positions and 44px targets.
- At widths below 360px the weekly strip uses 8px more of each side inset so all seven
  temperature pairs fit without overflow. Desktop, scenery, fetching and records unchanged.
  Cache daily-v424. All 684 Node checks pass. Synthetic browser checked 390 dark, 320 light,
  inline temperature alignment, cell/page containment, Forecast collapse and Today reopening.
  No application errors; physical Safari remains for Francois to verify. Preview screenshots
  remain ignored in temp-analysis/.

## v423 Left-aligned phone forecast controls — 2026-11-03

- Francois rejected the centred switch. Phone Today/Week now sits on the left, Forecast
  on the right, with identical positions expanded/collapsed. Retains v422's smaller
  visible segments, 44px targets, separated forecast grid and compact hourly labels.
- Cache daily-v423. All 684 Node checks pass; browser checked 390 dark and 320 light,
  collapse/reopen and Today switching, without overflow or application errors.
  Desktop, records and fetching are unchanged. Physical Safari remains unverified.

## v422 Stable centred phone forecast controls — 2026-11-03

- Francois found the expanded phone forecast cluttered and its controls too large/off-centre.
  Category phone now uses balanced grid columns: a smaller Today/Week switch centred on the
  card, with Forecast on the right. Visible backing is 30px high, selected inset 26px;
  actual buttons retain 44px targets. The control row stays at identical coordinates in
  expanded/collapsed states. A divider and explicit forecast rows separate controls from data.
- Phone hourly labels compact 7:00 pm to 7p, retaining nonzero minutes (7:30p), with full
  times still in hover titles and accessible descriptions. Legacy labels and desktop's
  existing formatting remain intact. No weather fetching, records or sync changes.
- Cache daily-v422. All 684 Node checks pass, including a new time-accuracy/accessibility
  check. Synthetic browser checks cover 390 dark and 320 dark/light, both periods,
  repeated collapse/reopen, exact control centring, 44px targets and zero forecast overflow.
  Desktop 1024 retains its control size and exact Training boundaries/bottom alignment.
  No application errors observed; physical Safari remains for Francois to verify.
  Sample expanded/collapsed screenshots stay ignored in temp-analysis/.

## v421 Phone forecast segmented control — 2026-11-03

- Francois requested the desktop Today/Week styling on iPhone while retaining Forecast.
  Category Home now shares the segmented geometry, border and selected inset across devices.
  Phone keeps the control beside its existing disclosure in the gray dock, using theme-aware
  neutral colours. Both segments and the disclosure retain 44px touch heights. Desktop keeps
  its glass scenery position, colours and exact Training alignment; legacy Home is unchanged.
- CSS only, with cache daily-v421. No fetching, forecast state, record or sync changes.
  All 683 Node checks pass. Synthetic browser checks cover 390 dark and 320 light,
  Today/Week switching, collapse/reopen, seven weekly rows, control containment and 1024
  desktop alignment. No page overflow or application errors. Physical Safari remains
  unverified. Sample screenshots remain ignored in temp-analysis/.

## v420 Phone Weather text hierarchy — 2026-11-03

- Francois pointed out that the phone still used the older current-condition layout while
  desktop grouped its text more cleanly. Category Home now shares the city/condition heading
  on both devices. Phone places the icon/temperature, feels-like/high-low line and freshness
  in a clear vertical stack. Long city/condition text wraps naturally. Forecast disclosure,
  scenery sizing/crop, Today/Week controls and weather fetching remain intact.
- Category phone forecast icons and precipitation labels now use the dock's theme colours,
  fixing white icons on the light-theme dock. Legacy Home remains unchanged; no new storage,
  financial writers, sync behaviour or weather requests. Cache daily-v420.
- All 683 Node checks pass. Synthetic browser checks cover 390 dark, 320 light with long
  city/condition text, stale/retry and missing-weather states at 320, Forecast collapse and
  Today reopening, plus 1024 desktop Today/Week. Desktop scenery/history boundaries and
  card bottoms still match Training exactly. No page overflow or application errors observed.
  Physical iPhone/Safari and production Firebase remain unverified. Sample preview and
  screenshots stay ignored in temp-analysis/.

## v418 Compact italic wordmark — 2026-11-03

- Francois selected option 2, inspired by the supplied Manhua Hub mark, as a modest
  refinement of the existing identity. Rebuilt the selected concept as SVG artwork:
  consistent cap height, weight and slant across Daily/App, a clear word gap and one
  integrated star on D. This is custom lettering, not a verified source-font match.
- Shared full-frame masks in assets/brand/daily-compact-mask.svg and app-compact-mask.svg
  keep both words aligned at every existing placement. The existing accent and theme
  colours still apply, including the neutral default. Install icons and data paths are
  unchanged. Cache daily-v418 includes both new masks.
- All 683 Node checks pass. Synthetic browser review covers 1280 desktop dark/light,
  320 dark phone header/menu/welcome, and 390 light with a purple accent, without page
  overflow or application errors. Physical Safari and production Firebase are unverified.
- Option 1 remains saved locally at temp-analysis/logo-options/01-geometric-dark.png;
  option 2's concept is beside it. These previews/screenshots stay ignored. Existing
  uncommitted Finance work in CLAUDE.md, js/finance-periods.js and its tests is separate.

## v412 Desktop forecast controls — release authorised, 2026-10-28

- Replaced Category desktop Weather's underlined Today/Week tabs with a compact neutral
  segmented switch matching the app controls. Follow-up moves the switch over the lower
  left scenery with a clear glass tint (subtle translucent fill, blur and light border),
  leaving the existing history-height gray dock solely for centered forecast
  rows. Scenery reserves space for controls so recovery text can grow without overlapping.
  Mobile and legacy forecast styles are untouched.
- Checked Today/Week, dark/light at 1024px: scenery boundary and bottom still exactly match
  Training; forecast top/bottom gaps match, no Weather overflow. Phone controls retain their
  existing relative position. Desktop hourly labels now use compact 6p/7p text with full
  times retained in hover titles and list-item accessible labels; phone times and weekly
  day labels remain unchanged. No fetching or data changes. All 671 Node checks pass.
- Francois approved committing and pushing this complete weather pass. Release base is
  v411 / 0078dbc; cache is daily-v412. Physical iPhone and production Firebase are unverified.

## v411 Phone Training / Budget split — release authorised, 2026-10-28

- Francois requested separate phone cards in the existing styling, with desktop combined.
  Francois approved committing and pushing the complete phone-card pass after desktop checks.
  Release base is v410 / a13bab9; cache is daily-v411.
- Phone Training keeps its blue body and history footer. Follow-up: Budget now shares the
  exact Training/Food hero gradient for local comparison. Latest comparison puts a smaller
  muted-gray Add expense button in a neutral footer matching Food (44px touch height).
  Beside it are the period spending goal and goal minus recorded spending, replacing the
  repeated footer dates. Over-goal and missing/incomplete totals retain honest labels;
  the blue available balance remains separate. Phone editor miniature reflects the footer.
  Checked 390 dark and 320 light, matching
  gradients, no Budget overflow and expense form open/Cancel. Desktop remains combined.
  Budget retains its existing amount, spending bar, period and expense/setup actions. No record readers,
  writers, sync configuration or stored layout schema change.
- Visibility and miniatures now use the selected device mode. Phone Budget uses its saved
  independent position and can be moved/hidden separately; desktop retains combining at
  Training's position and its Include Budget control. Reading defaults writes nothing.
- 671 Node checks pass. Browser checked 390 dark, 320 light empty Budget, independent editor
  reorder/hide/Cancel, expense open/Cancel, and retained desktop grouping at 1280. No app
  errors or horizontal overflow in the phone fixture. Physical iPhone remains unverified.
- Final desktop review at 1280 dark and 1024 light retains the combined card, exact Weather
  scenery/history boundary and bottom alignment, with no Home overflow. No sync writers or
  financial records changed; this pass does not verify production Firebase.
- Local review: http://127.0.0.1:8794/temp-analysis/category-review.html?width=390&theme=dark&scenario=everyday&island=1

## v410 Home refinements — release authorised, 2026-10-28

- Francois explicitly requested committing and pushing all the updates from this pass,
  superseding local-only review. Release base is ef84539 / daily-v409; cache is daily-v410.
  App lettering has a tighter lightly touching spacing revision. Daily uses original mask
  artwork; App is custom vector lettering, not a verified source-font match. Francois supplied
  a Daily TV reference and asked whether the font matches; do not claim it does.
- Francois rejected the first weather mockups: Training must keep its natural size and
  Weather's gray forecast must match BOTH the scenery boundary and the history bottom.
  The corrected ignored mockup measures the unchanged Training body/history, keeps forecast
  visible, puts high/low values on one line, and places condition alongside city ("Sydney,
  mainly clear"). A fixed desktop frame prevents the preview falling into phone layout.
  Francois approved applying this to desktop. Category desktop now keeps forecasts open,
  uses the existing hero observer to align both gray boundaries, and places condition beside
  city. Today/Week keep the same normal footprint. Missing-data recovery can grow naturally
  without stretching Training; reordered or absent Training uses the standalone weather size.
  Phone forecast markup, disclosure, rows and condition placement remain unchanged, as do
  legacy desktop layouts, weather fetching and consent. Mockup remains ignored at
  temp-analysis/weather-alignment-options.html.
- Home again uses --bg and the normal shared app header/divider, as Finance and Stats do.
  Removed the Category-only header relocation into the scrolling Home view. Verified
  Home/Finance/Home at 390 dark, 320 light and desktop 1280 with no horizontal overflow.
  The existing header owns safe-area spacing; no additional top inset was introduced.
- Phone Home Layout now fits its viewport at portrait heights >=600px. Only the miniature
  workspace scrolls; hidden-card restore controls sit inside it and Reset/Cancel/Apply remain
  visible. Short landscape retains natural page scrolling. Mouse capture no longer swallows
  a miniature selection. Phone 320/390 checks cover hiding/restoring, keyboard reorder and
  Cancel; overlay scrollHeight equals clientHeight with actions in view.
- Phone habits show up to six rows directly, growing the card. More than six retain View all;
  desktop keeps two rows. The full-list dialog uses a centred solid raised surface, separated
  header/list/footer, fixed Manage/Done actions and internal scrolling for long lists.
  Completion preserves focused checkbox and list scroll. Existing writers remain unchanged.
  Synthetic browser cases cover 4/6/8/20 habits, both themes and 320/390 widths.
- All 670 Node checks pass. Browser verification covers desktop 1024 light / 1280 dark,
  ordinary and long titles, reordered cards, Today/Week switching, missing forecast recovery,
  and 320 light / 390 dark phone disclosure. Normal paired gray boundaries and bottoms match
  exactly, with no forecast or page overflow. Fresh fixture reports no app errors or changed
  records. Earlier browser-log observer errors were absent from the application error report
  and were not reproduced in the fresh app load.
  Physical iPhone testing and production Firebase remain unverified; no sync writers changed.

## v409 Category Home release authorised — 2026-10-28

- Francois approved releasing the default Category Home and the final expense-button fix.
  This supersedes the local-only restrictions below. He explicitly chose "Release with the
  current checks" when informed that the fresh signed-in production-cloud test was not run.
  Do not describe isolated sync coverage as production Firebase verification.
- Final phone expense action uses the shared Settings button styling and an 18px SVG plus
  centred in a 44px target; hidden label no longer creates an invisible flex gap. Dark/light
  phone rendering and opening/cancelling the existing expense form were checked locally.
- 667 Node checks pass. Publish daily-v409 through the existing main/GitHub Pages flow.
  The v407 connector preparation remains inactive; no backend, billing, OAuth grant,
  Firebase rules or real records are changed. The separate primary checkout stays untouched.

## v409 phone test refinements — local only, 2026-10-27

- App lettering now uses 90% optical height with its baseline aligned to Daily. Food and
  Stats phone footers have more space (76/84px minimum); recipe label/title are stacked and
  the phone Stats chart is slightly shorter. Desktop card footer sizing is unchanged.
- Category weather artwork is anchored to its own scenery area in both disclosure states.
  The legacy collapsed-widget SVG offset had shifted it by over 130px on the phone fixture.
  Repeated open/close and Today/Week checks now retain zero artwork offset on phone and desktop.
- Category Home omits the duplicate Use my location button. The existing city/title button
  still opens Settings > Weather, which retains location setup and permission recovery.
  Legacy weather cards, fetching, consent, stored coordinates and records are unchanged.
- 24 focused weather/category checks pass; browser verified the settings destination,
  repeated disclosure, mobile footer sizing and desktop hero alignment. Local sample server
  serves the changes on reload. Physical Safari confirmation remains with Francois.

## v409 default Home release preparation — local only, 2026-10-27

- Francois chose Category Home as the default and authorised local release integration,
  sync checks and iPhone test preparation. This supersedes the earlier opt-in default.
  categoryProfile uses enabled !== false: an explicit legacy choice survives, while no
  saved profile renders Category Home without a storage write or fresh timestamp.
- Release integration is recorded in CATEGORY-HOME-RELEASE.json. origin/main was fetched
  and remains a9995a1; the prepared v407 base stays intact with its remote switch null.
  The separate v408 Home pass is superseded by this approved design, not applied over it.
  Primary checkout untouched. Local static candidate generated by
  scripts/prepare-home-release.cjs: 53 app files plus hashes, no backend/test/private files.
  What's New v4 explains the default Home, customisation and legacy-layout fallback.
- 667 Node tests pass, including eight new two-device/offline/stale-draft/account-scope
  checks using actual sync helpers and synthetic stores. Browser verified default loading,
  reorder + Apply + reload persistence and Reset on the dedicated phone fixture. Real
  Firebase, physical Safari and HTTPS install/offline/update acceptance remain pending.
- Private Wi-Fi sample server: node tests/serve-category-phone.cjs with DAILY_PREVIEW_HOST
  set to 192.168.1.104, port 8795. It serves mocked app HTML and allowlisted public assets,
  blocks production connections and serves no private/backend files or service worker.
  Current test link: http://192.168.1.104:8795/. Laptop must stay awake on the same Wi-Fi.
  No firewall, hosting, credential, rule, billing or real-record changes were made.
- User suspects too much island space in the desktop mock. Do not reduce hardware clearance
  from that mock alone: assess real-phone top spacing first. The direct phone test inserts
  no artificial island/status spacer. Everything remains uncommitted and unpublished.

## v409 local review correction — header and wordmark, 2026-10-27

- Category Home on phones now places the real header in Home's scrolling content,
  with no bar/border. Profile and Menu retain their actions and 44px targets. Other
  destinations, desktop and legacy Home restore the existing header position.
- App now uses companion vector lettering matching Daily's heavy slant/cap height,
  with a four-point star on the A's left edge like the D, instead of generic italic text. Daily artwork
  and install icons remain intact; the new SVG is registered for offline caching.
- Keep the opaque iOS status-bar arrangement: its system area is already outside
  the app viewport. Do not double-add top safe-area padding. Home respects side
  insets; existing navigation owns bottom safe-area padding. The ignored 8794 review
  adds a labelled island sizing simulation (59px system area, 785px app viewport).
  This is not physical Safari verification. No publication is authorised.
- Automatic approval review blocked copying into the older primary-checkout preview;
  this correction stays solely in the category-home worktree and 8794 review.
- Follow-up: joined the two wordmark parts more tightly using the Manhua Hub reference,
  removed 24px of phone header/date spacing without changing the island/system area,
  and reduced Stats tabs to compact 32px visible selections inside 44px targets.
  Phone Stats now shows its recorded trend, latest date and neutral change comparison;
  sparse data explains when comparison is unavailable. Training compares like metrics
  and repetitions; consistency compares the last two completed weeks.
- Desktop follow-up verified 1024/1280/1440 in both themes after the branding/Stats
  changes: no runtime errors or card/page overflow, 14px headings, matching Training/
  Weather surface boundaries and unchanged mock records. Long, empty, hidden and
  reordered scenarios also pass at 1024 light. Latest automated suite: 659 passing.
  Remaining release gates: physical iPhone/Safari, real sync verification with test
  accounts, integration with other unreleased work and a default-versus-opt-in decision.

## v409 Category Home — local implementation, 2026-10-27

- Francois approved local implementation after the category-card preview. Work is on
  codex/category-home in the managed category-home worktree. Nothing committed, pushed or
  deployed. Base: prepared v407 branch; the primary checkout's separate v408 pass is untouched.
  Review release integration before any publication; remote hosting remains disabled.
- Category Home is opt-in in Settings > Home Layout, also opened from Home. Independent
  account-scoped daily_category_home_mobile / desktop timestamped blobs use existing sync
  and backup registration. Previous Grid/Dashboard layouts remain intact. Apply saves only
  the selected device; Cancel discards its draft. Newer cloud layouts block stale drafts.
- Visual miniatures support mouse dragging, touch grips and Alt+Arrow keys. Automatic card
  sizes preserve saved DOM order. Training/Budget retain independent visibility and Budget's
  standalone position while combining at Training's position. Returning to old layouts works.
- Training retains its original Last 7 days strip. The separate tracker shows habits and
  cumulative spending versus the elapsed share of each week's target. Missing targets,
  undated totals, invalid spending and days without entries are unscored. Prior weeks need
  a saved target; today's pace is provisional. No financial writer or calculation changes.
- Food/Training share one accent gradient; minor cards and footers use neutral gray. Food
  shows per-meal calories, marks unknowns and omits a ring for partial data. Stats compare
  compatible metrics/reps. Review uses its saved training/spending snapshot where available
  and labels food-log days as current records. Actions use existing readers/writers.
- Branding uses the actual Daily artwork mask plus neutral App lettering. Install icons
  stay unchanged. Weather retains scenery, fetching/location consent and recovery, with
  natural forecast height and an aligned Training/Weather surface boundary.
- 658 Node checks pass, including 12 new layout/pace/meal/storage checks. CUA verified long/
  partial, missing, hidden and reordered cases at 320 dark and 1024 light; also 390 light
  and 1280 dark, without runtime errors or card/page horizontal overflow. Drag + Cancel,
  keyboard reorder, Apply/reload persistence, switching back to legacy layouts, expense
  form opening/cancellation and blank Journal cancellation were checked with mock records.
  Same gradients, 14px headings, neutral surfaces and desktop hero alignment were measured.
  Physical Safari and production Firebase remain unverified. No real records were accessed.
- Local review: http://127.0.0.1:8794/temp-analysis/category-review.html (width/theme/sample).
  Server, fixtures and screenshots remain ignored in temp-analysis. Original design preview
  on 8793 also has the spending/habits tracker and real Daily artwork.

## v407 remote connector preparation — NOT deployed, 2026-10-23

- Francois clarified Fuji is his ChatGPT Dot, then asked to prepare everything without paying
  for services now. Work is on codex/daily-remote-connector from live v406/a9995a1. Do not
  activate billing, hosting, credentials, grants, production rules or real test expenses.
  Standing commit/push authorization applies to this preparation branch. No exercise cleanup.
- Read-only inspection of his actual ChatGPT account found Add custom MCP server with URL
  and OAuth; Fuji's cloud computer showed Ready. The blank dialog was cancelled. Official
  Dot documentation supports cloud/mobile plugins, but this account's real OAuth connection
  and laptop-off iPhone use remain unverified. Do not substitute a different assistant.
- remote/ contains an OAuth/PKCE + stateless MCP service, seven narrow identity/bill/ref/
  expense-preview/commit/result/undo tools, encrypted OAuth persistence, Cloud Run Dockerfile,
  inactive operator scripts and candidate rules. Canonical finance functions are extracted
  at build time; expense/idempotency/audit/undo/grant checks share one user-root transaction.
  Stable request IDs and undo tombstones survive retries. No balance/payment/transfer writes.
- Prepared browser bridge uses persisted baselines and server record merges for transactions,
  ledger and aiRequests. Candidate rules block old snapshot clients for enabled users and
  protect receipts/grants. Missing baselines, conflicting edits and interrupted local writes
  fail closed with export/review recovery. Current production rules/config remain untouched.
  The bridge switch is null, so live/default writers retain existing behavior. Cache v407 is
  prepared but unpublished; use a newer cache number if another release precedes activation.
- Assistant UI separates Daily identity from remote authorization, shows real receipts and
  revoke/undo controls only when configured, and retains manual review, Ask AI, Import,
  archives and the reduced savings row. No fake connect action or mobile completion claim.
- Validation: 646 app Node checks; isolated OAuth/MCP/domain/store tests; real local Firebase
  emulator rules/atomic concurrency/encrypted adapter tests; synthetic Assistant browser
  checks at 320/390/844-landscape/1024/1440 in both themes, including enabled controls. No real
  records were accessed or edited. Physical Safari, container build, production OAuth/rules
  and iPhone laptop-off acceptance remain pending. Production npm audit is clear; development
  Firebase emulator dependencies have advisories and are pruned from the runtime image.
- remote/README.md is the authoritative deployment/approval/verification guide. Recommended
  Cloud Run uses existing Firebase and requires billing even if light usage is within free
  allowances. There is no guaranteed no-cost permanent connector. Keep this preparation
  separate from deployed/verified status; no grant or billing approval was given.

## v406 Daily AI assistant workflow and Accounts corrections — 2026-10-23

- Francois requested the Daily AI page update, then added nonzero-account archiving and a
  quieter savings balance check. He explicitly authorised committing and pushing everything.
- Daily AI now opens on Assistant, with a Firebase sign-in check separate from the honestly
  labelled manual assistant connection. Date-filtered bill reports reuse billOccurrences,
  list recorded payments separately and preserve unknown dates/amounts. Expense requests copy
  only the request, Sydney date and existing category/account references. Their replies pass
  strict AUD validation, then the existing Inbox preview/canonical expense writer. Existing
  Ask AI and broad Import actions remain available. No bank/card balance or statement fields
  change through this workflow.
- Account-scoped daily_ai_requests / aiRequests holds durable request IDs, audit results and
  undo tombstones. It is registered in the existing blob sync/restore/backup machinery. Loading
  gates include the actual finance collections. Sign-in changes clear drafts/acknowledgements.
  Cloud receipts require committed acknowledgements for the exact expense and audit record;
  cached reads, aborted transactions and the general Synced badge do not qualify. Explicit
  Retry can recommit identical content without advancing its timestamp or overwriting a newer
  copy. Offline/failure states stay local and explicit. Undo reuses the Inbox path, guards
  subsequent edits/dependencies, and remains available after reload. Recovery never re-applies
  an interrupted request. The legacy Inbox cannot bypass the new request's reviewed apply path.
- Automatic laptop-independent access remains unsupported: no remote MCP server, OAuth grant,
  new credential, billing, Firebase rule or backend deployment was created. AI-ASSISTANT-SETUP.md
  documents the working phone workflow and the proposed hosted OAuth/MCP architecture. Remote
  writes require a server transaction and older-device compatibility work; the current
  timestamped financial blobs are not claimed to be atomic for concurrent remote requests.
- Accounts may be archived with nonzero balances, statements and pending repayments. The
  dialog states exclusion from active totals/reminders and that no debt is settled or payment
  cancelled. Records and history stay intact; linked balance calculation is checkpointed at
  its current value before archival. Restore retains that value. Archived rows show the retained
  balance. Savings balance check is a collapsed row below the account list, with no large
  duplicate balance figure; the existing check action is available on expansion.
- Cache daily-v406. All 640 Node tests pass. Synthetic browser coverage passes both themes at
  320/390/844-landscape/1024/1440px for AI, and 320/390/1440px for full Finance plus nonzero
  archive/cancel/restore. AI checks include retry IDs, exact receipts, reload/undo, offline
  saves and reconnect, revoked sign-in, local-storage failure and changed-record undo guards.
  No real financial/workout records were edited. Physical Safari and production Firebase are
  unverified. Local screenshots and generated fixtures remain ignored.

## v405 expanded weather aligned with the full hero — 2026-10-22

- Francois requested that open weather align with the hero's bottom including Last 7 days,
  while retaining the closed card's blue-section alignment. The existing local observer now
  measures both heights, watches both the hero body and its outer card, and clears both CSS
  values for narrow/absent heroes. Narrow fallback remains 270px closed / 360px open.
- Normal Today and Week forecasts, including old-observation notices, fit the full desktop
  hero height. Reduced gaps/padding provide room without shrinking fonts or icons; forecast
  controls keep 44px targets. Recovery/location/long-error content can still expand naturally
  rather than being clipped or put inside a scrollbar. Existing scenery, disclosure state,
  compact closed framing, saved arrangements and phone styling are retained.
- Cache daily-v405. All 629 Node checks pass. The production-font weather suite checks both
  themes, Grid/Dashboard, 320–1920px, both periods and all six weather states; ordinary open
  cards match the full hero, closed cards match its blue section, and every forecast row and
  control remains visible. Longer-title/resize checks verify observer updates and full-height
  alignment. The Home responsive suite also passes all widths/themes/visibility combinations.
  All browser records are synthetic; no fetching, financial/storage writers or Firebase
  settings change. Physical Safari/production Firebase remain unverified. Standing commit/
  push authorisation applies; local screenshots stay ignored.

## v404 compact collapsed desktop weather — 2026-10-22

- Francois requested that weather, with its forecast hidden, match the blue section of the
  hero rather than extending alongside Last 7 days. This supersedes v400's 360px minimum
  for the collapsed desktop state. Expanded forecasts retain their full, scroll-free layout.
- A local CSS height follows the actual blue section on wide desktop cards. A ResizeObserver
  watches only the hero, reconnects after rendering and reacts to fonts, widths and title
  changes without writing records. Narrow stacked/absent heroes use a compact 270px minimum.
  Weather recovery/location content may grow naturally rather than clipping controls. The
  expanded minimum is at least 360px or the measured blue height, avoiding reverse resizing
  for unusually tall titles. Forecast state remains in memory through existing controls.
- Compact feedback spacing keeps routine stale-reading notices and Retry visible. Scenery
  artwork/selection are unchanged; its collapsed frame stays anchored at the previous 80px
  top so the lower water is cropped instead of shifting landmarks upward. Phone Home,
  layouts, fetch/location rules, financial writers, storage and Firebase remain unchanged.
- Cache daily-v404. All 629 Node checks pass. The production-font weather suite covers both
  themes, Grid/Dashboard, 320/390/768/1023/1024/1100/1280/1440/1920px, fresh/old-observation/
  stale/sample/long-error/unavailable states and both forecast periods. It checks exact
  ordinary wide-card height, retained controls, complete forecasts without inner scrolling,
  observer updates after title/resize changes and unchanged saved data. The Home responsive
  suite passes 320–1920px and all visibility combinations. All data are synthetic; physical
  Safari and production Firebase remain unverified. Standing commit/push authorisation applies.

## v403 quieter combined Home controls and status — 2026-10-22

- Francois requested better styling for Customise and the On track badge. Combined desktop
  cards now use a small sliders icon with a 44px target, accessible Customise Home name,
  native tooltip, hover treatment and focus outline. The filled header needs only 56px of
  reserved room. Standalone and phone Customise controls retain their text labels.
- The combined Budget presentation places its existing status beside Available to spend,
  using readable inline text/checkmark without a pill border or background. Negative budgets
  retain Over budget wording and their semantic colour. Unknown/setup guidance is retained.
  budPeriodHomeCard('combined') changes markup only; existing money readers, calculations,
  stores and writers are unchanged. Phone and standalone Budget markup remain as before.
- The matching action buttons, filled header and dark history footer remain. Cache v403.
  All 629 Node checks pass. The production-font overview suite passes 1024/1100/1280/1440/
  1920px in both themes, both arrangements and all five budget states: status placement,
  styling, accessible icon/hit target, matching buttons, alignment, actions and unchanged
  records. The Home responsive suite passes 320–1920px with all visibility combinations.
  Synthetic data only; physical Safari and production Firebase remain unverified. Standing
  commit/push authorisation applies. Review screenshots/fixtures remain ignored.

## v402 matching combined Home action buttons — 2026-10-22

- Francois liked the filled header and aligned actions but pointed out that the buttons
  still differed. Both combined-card actions now share one CSS rule: 152px wide (capped to
  available space), 44px high, identical typography, padding, colours, border and corners.
  This applies to wide and stacked desktop combined cards. Existing labels, destinations,
  date/Customise placement and bottom alignment remain. Phone/standalone styles are retained.
- Cache daily-v402. All 629 Node checks pass. The overview browser suite checks equal
  dimensions and computed styles in both themes, Grid/Dashboard and every budget state at
  1024/1100/1280/1440/1920px. Existing action/containment/data-preservation assertions remain.
  The Home responsive suite covers 320–1920px and all visibility combinations. Synthetic
  data only; no financial/storage changes. Standing commit/push authorisation applies.

## v401 combined Home spacing and aligned actions — 2026-10-22

- Francois requested using the empty space above Budget and aligning Open workout and Add
  expense. His standing instruction to commit and push completed Daily updates applies.
- In wide combined Training/Budget cards, Budget now spans the date/header row. Its heading
  fills the former gap, with reserved room for the existing Customise control. That control
  remains above Budget's native destination link. Workout and expense/setup actions share
  the same bottom edge. Normal cards retain their usual minimum 360px footprint; long titles
  or review content can expand naturally rather than overlapping the dark Last 7 days footer.
- CSS only: phone Home, narrow stacked combined cards, standalone cards, saved layouts,
  weather, all calculations and record writers are unchanged. Cache daily-v401.
- All 629 Node checks pass. Production-font synthetic geometry checks cover Grid/Dashboard,
  normal/negative/no-goal/unknown/setup budgets, short and long workout titles, both themes
  and 1024/1100/1280/1440/1920px. They verify filled header space, aligned buttons, containment,
  Customise hit targets, existing actions and unchanged saved data. The existing Home suite
  also passes 320–1920px, both themes and all eight visibility combinations. No real records
  are accessed. Physical iPhone/Safari and production Firebase remain unverified.

## v400 full weather forecast without inner scrolling — release authorised, 2026-10-22

- Francois showed a remaining vertical forecast scrollbar after v399. This continues the
  authorised fix/commit/push request. v399 removed the phone's horizontal strip but missed
  the desktop widget's fixed-height forecast and feedback scroll areas.
- The desktop weather wrapper/card now retain 360px as a minimum, with intrinsic height for
  a full forecast, location controls or recovery messages. The forecast dock cannot shrink
  below its contents. Normal content still fits the usual footprint; extra content expands
  the card in ordinary Home flow instead of being clipped or put into an inner scroll box.
  Fonts, icons, forecast rows, actions and scenery are retained. This supersedes the older
  fixed-height/scrolling-error instructions. Phone markup, saved widths/order/visibility,
  forecast fetching, storage and Firebase remain unchanged.
- Cache daily-v400. All 629 Node checks pass. The new weather-overflow-browser.cjs reproduces
  the original vertical overflow and verifies both forecast periods, fresh/stale/sample/
  unavailable/long-error states, disclosure and unchanged saved data at 320/390/768/1023/
  1024/1100/1280/1440/1920px, both themes and desktop Grid/Dashboard arrangements. It checks
  all visible forecast rows vertically, controls and wrapper containment, plus every weather
  descendant for internal scroll areas. Production text and Tabler icon fonts are loaded;
  missing icons in earlier isolated fixtures understated row height. The existing Home
  responsive suite also passes both themes at 320–1920px, preserving layout choices and
  phone Home. All data are synthetic;
  physical iPhone/Safari and production Firebase remain unverified.

## v399 mobile touch and forecast fixes — release authorised, 2026-10-22

- Francois requested fixing mobile text highlighting, unreliable tab swipes and weather
  scrollbars, then committing and pushing. Retain the compact phone Home, desktop overview,
  five tabs, saved layouts and all existing data. No storage, Firebase or financial writers
  change in this release.
- Phone UI text and links suppress selection, touch callouts and browser tap highlights.
  Inputs, textareas, editable content and explicit copy/code areas keep native selection and
  copy/paste. Desktop selection is unchanged.
- The pager waits for horizontal intent before interrupting a transition. Taps and vertical
  scrolling cannot strand a snap halfway. Cancel/multitouch returns to the active tab;
  focus, navigation and resize discard pending gestures. Editing keeps the untransformed
  caret mode, including its correct offset when leaving. Snap cleanup has a bounded fallback
  for missing transitionend. A consumed swipe cannot activate a stretched card link, while
  the next tap and keyboard activation remain available. Pull-to-refresh ignores cancelled
  or horizontal gestures; its existing refresh action is retained.
- Phone forecast hours/days fit six/seven columns without nested scrolling. Touches over
  forecasts participate in normal page scrolling and tab swiping. Forecast disclosure,
  weather fetching/location rules and the desktop weather presentation are unchanged.
- Cache daily-v399. All 629 Node checks and the Home layout suite pass, including saved
  arrangements, all visibility combinations and forecast error states at 320–1920px in both
  themes. New mobile-interactions-browser.cjs keeps animations enabled and uses native
  Chromium touch input plus precise synthetic interruption/cancellation cases; it passes
  at 320x700, 390x844, 430x932 and 844x390 in both themes, with unchanged saved data.
  The existing usability suite also passes at 320–1920px in both themes, including card
  links, Journal routes/resizing, keyboard controls and expense actions. Browser
  verification uses isolated synthetic data; no production records are accessed. Physical
  iPhone/Safari and production Firebase remain unverified.

## v398 expense calculator, layout columns and five phone tabs — release authorised, 2026-10-22

- Francois explicitly requested committing and pushing when complete. He then rejected the
  sixth Journal phone tab: this supersedes v397's six-tab navigation. Keep Home, Finance,
  Log, Food and Stats, with Log central. Journal stays a separate destination, accessible
  from its Home card and the existing sidebar/phone-menu favourite. Its notes identity,
  records, Entries/Notes tabs and Daily styling remain. Restore five-panel swipe geometry;
  do not add a hidden sixth swipe slot. Keep the compact phone Home and desktop overview.
- Add/Edit expense has a collapsed Calculator at the bottom of the scrolling form. It uses
  independent, in-memory scratchpad state and the existing arithmetic helpers. Use result
  explicitly fills only the draft amount, resolving a pending operation and rounding to
  cents. Invalid/zero/unsafe amounts cannot be applied. Opening another expense resets it.
  Cancel writes nothing; the weekly calculator and financial writers remain unchanged.
  Save/Cancel stay outside the scrolling body. Keypad and scoped keyboard input are supported.
- Desktop Dashboard layout controls place Today & activity and At a glance side by side,
  matching the preview's 1.5:1 proportions. Home Layout alone gets a wider Settings detail
  area and narrower Settings navigation. Card rows adapt within each column. Phone editing
  stays stacked. Existing Grid, visibility, placement, draft, Apply and Cancel logic is kept.
- Cache daily-v398. All 629 Node checks pass. Synthetic browser coverage includes calculator
  arithmetic/apply/save/cancel/reset, unchanged balances, separate weekly state, visible
  footer, keyboard use and paired layout controls at 320/390/568/844/1024/1100/1180/1240/
  1440/1920px in both themes. The Home suite passes all eight visibility combinations and
  saved arrangements across 320–1920px; account-link checks pass all six size/theme cases,
  failures and populated mock-cloud restore. The usability suite checks five-tab navigation,
  Home/sidebar/menu Journal routes, history, a saved entry across resizing and retained
  weather/Finance/essential-tag behavior. All records are synthetic; physical iPhone and
  production Firebase remain unverified. Ignored review fixtures stay outside the commit.

## v397 complete Daily usability release — authorised, 2026-10-22

- Francois explicitly instructed "commit and push everything". This supersedes v395's local
  review restrictions and the earlier exclusion of the existing Prompts documents. Include
  the complete usability pass and the existing historical prompt files, not ignored fixtures.
- Integrated the pending usability work onto published phone restoration 0b0893f. Keep the
  compact iPhone Home and original phone Budget placement, the approved desktop overview,
  saved layouts and all financial records. The sixth Journal navigation tab is included.
- Weather keeps automatic fetching and explicit Retry after failures; desktop details have
  more room. Essential / need sits beside the expense amount and uses its existing field and
  writers. Finance's primary This week action resets stale navigation in memory. Native Home
  card links preserve independent controls. Journal adopts shared Daily surfaces and visible
  Entries/Notes switching. No Firebase, auth, billing, backup or data migration changes.
- Cache daily-v397 retains css/home-phone.css. Updated browser checks target the restored
  phone weather card as well as the desktop widget. All 626 Node regressions pass after
  integration. Home browser checks pass at 320/390/768/1023/1024/1280/1440/1920px in both
  themes, including saved order/visibility, forecasts, actions, draft/cancel and resizing. The
  complete usability browser suite passes both themes at 320/390/568/768/844/1023/1024/1100/
  1239/1240/1440/1920px, including phone landscape, all navigation routes, Journal swipe and
  history, an entry preserved across resizing, expense essential create/edit/cancel, unchanged
  balances and records, current-week reset and native card/keyboard destinations. Syntax,
  precache assets, merged page structure and diff checks pass. Physical iPhone and production
  Firebase remain unverified; all browser records were synthetic.
- Prompts/43 through 53 are historical source documents saved as requested. Their text is
  reference material, not instructions to implement additional features in this release.

## v396 restore compact iPhone Home — release correction, 2026-10-21

- Francois rejected the tall shared iPhone Home after reviewing the live v394 release and
  asked to retain the former phone design. This correction supersedes the shared-phone scope
  below. His ongoing instruction to commit and push completed work applies to this correction.
- Phone Home restores the v393 compact workout/date/action and summary rows, grouped scenic
  Weather, initially visible forecast, outside Customise Home control and ordinary Budget card
  in its saved position. Desktop keeps the published v394 combined Training/Budget design,
  in-card date/Customise control, dark Last 7 days footer and independent Weather.
- Existing mobile/desktop orders, hidden flags, Grid widths, Dashboard slots and timestamps are
  retained. Phone grouped Session/Weather positions remain stored; ordinary phone move controls
  skip those slots as before. Home Layout miniatures and controls reflect the restored phone.
  No profile rewrite, migration, financial writer/calculation, auth, Firebase or backup change.
  The v394 inline expense tracking setup fix remains intact.
- Phone-only CSS is isolated in css/home-phone.css and cached in daily-v396. It restores the
  original phone cascade and weather scenery. Screenshot comparisons have zero changed pixels
  against v393 on 320/390/768/1023px phones and against v394 on 1024/1100/1280/1440/1920px
  desktops, in both themes, with fixed-time sample data. All 626 Node checks pass. Responsive
  synthetic browser checks pass at 320/390/768/1023/1024/1280/1440/1920px in both themes,
  including all eight visibility combinations, fresh/stale/long-error forecasts, Log/Budget/
  expense actions, draft/cancel, Grid/Dashboard and resizing without saved-data changes.
  Physical iPhone and production Firebase were not exercised; no real records were accessed.
- Implemented in the isolated codex/restore-compact-phone-home worktree from 6b9f12c. The primary
  checkout contains a separate unpublished v395 usability pass; none of it is included here.
  v396 deliberately skips that pending cache number. Future work must rebase onto this release
  and retain this phone restoration, then use a newer cache version when authorised to publish.
- Ignored sample-data review server: node temp-analysis/phone-preview-server.cjs on 8786. Other
  chats' 8784 review server and unpublished work were left untouched. Do not commit local review
  fixtures, screenshots or unrelated Prompts.

## v395 Daily usability pass — local review only, 2026-10-21

- Francois requested the complete weather, expenses, navigation, Finance and Journal pass for
  review before pushing. He then required waiting for the other Home chat's commit and push.
  That prerequisite completed at `6b9f12c`; this pass starts there. No commit, push or publication
  is authorised for v395. Preserve v394's combined blue Training/Budget card, internal date and
  Customise control, dark Last 7 days footer and saved widget arrangements.
- Weather retains the existing automatic Home-entry/resume/reconnection/visible-interval
  checks and fetching rules. Routine missing/stale/loading states offer no refresh control;
  failures/offline retain Retry. Small details use their own row with larger, spaced text.
  Explicit hidden controls remain hidden despite card display rules. Location and forecasts stay.
- Essential / need already existed. Its existing checkbox now sits beside the amount with
  laundry/medical examples, above payment details. No expense, balance, category, total, reader,
  writer, source store, sync, backup or migration logic changes.
- Finance Overview's primary button says This week. Add expense is secondary; This week resets
  remembered weekly/period navigation in memory before using the existing Budget destination.
- Journal is the sixth phone swipe/bottom tab and retains its sidebar favourite, internal notes
  identity and existing records. Its page heading, cards, tabs and editor surfaces use Daily's
  existing tokens. Entries/Notes switching is always visible; Notes includes Add note.
- Home summary cards use accessible native links over their existing destinations, replacing
  repeated Open/Manage/History labels. Independent note rows, account disclosures, recent-session
  disclosure and other distinct actions remain controls. Layout edit mode disables destination
  links. Journal's header and preview now share one native card destination, independent of its
  note button. Weather, habits and cards with multiple actions keep their necessary controls.
- Review fixture: `http://127.0.0.1:8784/temp-analysis/daily-improvements-review.html` has Desktop/
  iPhone, Home, Finance, Journal, expense and theme controls over the isolated sample app.
  The ignored fixture and unrelated Prompts must remain outside a future release commit.
  Cache prepared locally as daily-v395. All 622 Node tests pass. The new browser suite passes
  both themes at 320/390/568/768/844/1023/1024/1100/1239/1240/1440/1920px, including short phone
  landscape, forecast recovery, card/keyboard destinations, tag create/edit/cancel, unchanged
  sample balances and records, current-budget navigation, Journal swipe/Back/Forward and a saved
  entry across desktop/phone resizing. The existing Home suite passes all eight visibility
  combinations, saved orders/placements and edit draft/cancel across 320–1920px in both themes.
  The existing account-link browser suite passes all sizes/themes, persistence failures, draft
  guards and populated mock-cloud restore. The review wrapper's navigation/theme/expense-cancel
  controls also pass. No real records were accessed or changed; physical iPhone and production
  Firebase remain unverified.

## v394 compact shared Home — release authorised, 2026-10-21

- Francois explicitly authorised committing and pushing the completed update, superseding the
  local-review-only restrictions below. Keep saved records, account/Firebase configuration and
  layout choices intact. Firebase billing, functions and remote notifications remain deferred.
- Budget now joins the blue Training card when BOTH existing widgets are enabled. The date
  and a compact Customise control sit inside its top row; the outside date/customisation strip
  is removed. Francois explicitly chose to KEEP the dark Last 7 days footer. Weather stays
  separate, with the previously verified scenery and responsive forecast controls.
- The same components serve both screen sizes. Wide combined cards use two columns within
  360px; narrow cards stack the workout and budget and grow naturally so actions remain visible.
  When Training is hidden, Budget uses its existing standalone position and neutral card.
  Each hidden flag is respected. There is one Budget, with its existing readout, destination,
  setup and expense actions. This is presentation only: no financial calculations or records change.
- Grouping uses Training's saved placement. Budget's independent order/width/Dashboard slots
  remain stored and are restored visually when it is standalone. Existing drag merging retains
  the absent Budget slot; no migration or profile merge is added. Home Layout miniatures match
  the grouping; Budget's placement controls appear when it is standalone. Its visibility toggle
  remains available. The earlier inline expense tracking setup fix is included unchanged.
- 622 Node checks pass, including grouping/visibility, retained slots, card content and action
  regressions. Synthetic browser checks cover both themes, phone/tablet/desktop widths, Grid
  and Dashboard arrangements, all eight visibility combinations, forecasts, expense/Budget/Log
  actions, draft/cancel and responsive resizing. Rendering/disclosure leave saved sample records
  unchanged. Physical iPhone and production Firebase remain unverified; no real records were read.
- The ignored local review page remains `temp-analysis/home-responsive-review.html` on port
  8784, with a Desktop/iPhone switch. Its current fixture uses revision=6 and synthetic data.
  Service-worker cache is daily-v394. Do not include ignored review fixtures or unrelated Prompts
  in the release commit.

## v394 responsive Home — local review only, 2026-10-21

- Francois authorised a shared Home design for iPhone and desktop, superseding the earlier
  phone-unchanged / pinned-desktop-row scope below. Review is still required: no commit, push
  or publication is authorised. Training, Budget and Weather now use the same three individual
  widget components, controls and card treatments everywhere. All three use a 360px height;
  width and placement follow the existing responsive containers and saved arrangements.
- The combined phone briefing and pinned desktop row are removed. All three existing IDs
  (`session`, `budget`, `weather`) now participate in ordinary ordering, drag, move, hide and
  desktop width/column controls. Original profile orders, hidden flags, Grid widths, Dashboard
  placements and timestamps are preserved; there is no forced merge of different saved phone
  and desktop arrangements. Storage normalisers, writers, backup, auth and Firebase are unchanged.
- The date heading, training action/history, neutral Budget card and scenic weather card share
  the same design at every size. Budget unknown/setup guidance is also shared. Forecast starts
  collapsed on both sizes, retaining the existing in-memory disclosure and period controls.
  Seven daily / six hourly columns fit their card; feedback stays above the forecast and long
  errors scroll within a bounded feedback area. No weather fetching/location rules change.
- Home Layout now has one card list per saved arrangement, with the same move/hide controls.
  Retained desktop Grid/Dashboard choices sit inside a collapsed arrangement disclosure.
  The earlier v394 inline expense tracking setup fix below remains included.
- 620 Node tests pass after replacing retired combined-hero tests with shared-widget regressions.
  Browser checks cover 320/390/768/1023/1024/1280/1440/1920px in both themes: custom orders,
  hidden flags, widths, Grid/Dashboard placements, all eight visibility combinations, fresh/stale/
  long-error forecasts, existing actions, editor draft/cancel and responsive resizing. Separate
  screenshot checks also cover 1100px. Repaint/disclosure/resize leave synthetic saved data intact.
  Physical iPhone and production Firebase were not exercised; no real records were accessed.
- Review server remains `node temp-analysis/home-preview-server.cjs` on 127.0.0.1:8784.
  Open `temp-analysis/home-responsive-review.html` for a Desktop/iPhone switch over the same
  running isolated sample-data app. Direct app: `tests/sync-browser.html?preview&ui=journal&home-cards&accent=006CCF&revision=4#home`.
  Both are ignored local review fixtures, and external API connections are blocked.

## v394 separate desktop Home cards — local review only, 2026-10-20

- Francois requested an unpublished desktop preview replacing the shared mega hero with
  independent training, budget and weather cards. No commit, push or publication is authorised.
  Cards now have equal widths and matching 360px outer heights, including on narrow desktops.
  Date heading is outside the cards. Training retains the accent; its factual Last 7 days strip
  is an integrated neutral footer. Budget is neutral and unknown amounts show a reason-specific
  review prompt on desktop only. Existing budget readers, setup/expense actions and writers stay.
- Weather retains its scenery and existing controls, starts with the desktop forecast collapsed,
  and opens its forecast over the scenery within the same footprint, leaving later cards in place.
  Disclosure remains in memory.
  Mobile's initial choice and markup are unchanged. Existing visibility/profile/layout records
  remain intact; no store, migration, financial calculation, auth or sync changes are added.
  Desktop Home Layout labels/miniature composition now describe separate top cards.
- 2026-10-21 correction: desktop weather has no bright outline or double-rounded scene edge.
  Forecast now uses the remaining space below current conditions and status, rather than an
  absolute overlay that could cover Retry/location controls. Six hourly or seven daily columns
  fit the available width; unusually long status text can scroll inside its own bounded region.
  All three card footprints and the following cards stay fixed. Fresh, five-hour-stale and long
  error states pass at 1024/1100/1240/1280/1440/1920px in both themes without overlap or clipped
  days; phone Home remains unchanged. No weather fetching, data, location or storage behavior
  was changed by this CSS correction.
- Home Layout clarification: session/budget/weather remain the EXISTING widget IDs. Desktop
  can show/hide them independently but still pins them to the top row; they cannot yet be moved
  among ordinary cards. Making these ordinary movable desktop widgets was recommended in chat,
  not implemented or authorised as a broader Home Layout change. Existing order/width values
  are retained. Do not describe this preview as already offering free positioning of all cards.
- Add expense explains why balance updating is unavailable (no account, manual tracking,
  unsupported account or historical entry). New manual-account expenses offer the existing
  balance-tracking confirmation inline, retaining the expense draft beneath the native dialog.
  Cancel writes nothing. A confirmed setup refreshes only that matching draft's record guard and
  leaves balance updating unchecked, so an already-included expense is not applied automatically.
  Changed records, replaced/closed drafts, auth switches and failed account saves remain guarded.
  Existing financial writers/rules are reused; no account is auto-linked and no expense is posted
  by opening or saving tracking setup. Phone expense guidance changes; phone Home remains identical.
- Cache prepared locally as daily-v394. All 627 Node tests, syntax and diff checks pass.
  Synthetic Chrome covers desktop 1024/1280/1440/1920px in both themes, all eight visibility
  combinations, budget unknown/setup states, existing actions, forecast interaction and unchanged
  saved data during repaint/disclosure. Phone Home DOM and screenshots are identical to HEAD at
  320/390/768/1023px in both themes. Physical iPhone and production Firebase were not exercised.
  Linked-entry browser checks cover 320/390/1440px in both themes, including inline setup/cancel,
  preserved drafts, click/keyboard use, manual/linked balances, storage failures and mock restore.
- Review server: `node temp-analysis/home-preview-server.cjs`, local port 8784, opens
  `tests/sync-browser.html?preview&ui=journal&home-cards&accent=006CCF`. This ignored fixture uses
  synthetic training, money and weather plus a fake Firebase/localStorage implementation and
  blocks external API connections. No real saved records were accessed or changed.

## v393 Finance release authorised — 2026-10-20

- Francois explicitly authorised committing and pushing the complete Finance build after the
  final Accounts refinement. This supersedes the local-review-only release restrictions below.
  GitHub Pages publishes main; Firebase billing, remote notifications and backend changes remain
  deferred. No real financial records were accessed or changed during implementation.
- Each account is a keyboard-accessible disclosure: its name and balance remain when minimised.
  Credit-used bars and savings goals remain in the expanded overview. Statement/due and pending
  repayment hints stay in the heading even when collapsed. Detailed tools, tracking preferences,
  statement fields, repayment actions and history are under one Account options disclosure.
- Disclosure choices live in memory, like Log's exercise cards, survive navigation/repaints and
  reset on reload. Edit temporarily opens the cards and restores prior choices afterwards.
  Toggle handlers record choices synchronously and ignore detached nodes; they never write a
  financial record or stored preference. Direct statement-edit-to-payment clicks keep their DOM.
- Cache daily-v393 includes all four Finance helper scripts. Existing/manual account balances,
  historical spending/income and weekly records are retained. Linking is an explicit choice for
  future entries; update Daily on all devices before enabling it. No boot migration is added.
- Validation: all 622 Node tests pass. Full Finance, account tools and linked-entry browser suites
  pass at 320/390/1440px in light/dark, including collapse/keyboard/state preservation, unchanged
  records, payments/imports, failure recovery and populated mock-cloud restore. The original
  statement-settlement browser suite also passes all sizes/themes in weekly and pay-period modes,
  including direct edit-to-payment clicks, exact balances/history and stale-account rejection. Production
  Firebase/fresh-profile sync and a physical iPhone remain unverified, as previously disclosed.

## v393 complete Finance build — local review only, 2026-10-20

- Accounts presentation follow-up keeps the existing card layout and all financial writers.
  Short tracking labels replace repeated instructions; account categories sit with names.
  Shared spacing, typography, button shapes and savings accent align the new tools with Daily.
  Statement add/import actions live inside Statements & charges; daily balance/payment actions
  remain visible. Savings check completion stays visible, with guidance and individual balance
  rows under Balance details. All 622 Node tests pass; complete Finance and account-tools
  browser assertions pass at 320/390/1440px in both themes. The local browser processes were
  stopped after their assertions completed because Chrome cleanup did not return. This polish
  remains unpublished and uses only sample data for browser verification.
- Walkthrough follow-up: the persistent Savings reconciliation card is now Savings balance
  check. It distinguishes Checked today (explicit bank confirmation) from Updated today
  (a saved balance/transfer), and offers Check again after completion. Missing historical
  opening balances explain an unknown monthly change without repeatedly requesting updates.
  Its action opens the real savings-only check-in; it previously only focused a balance input.
  Completion is derived read-only from saved records, with no new status store or migration.
- Francois expanded the request from stage 1 to the complete Finance functionality before
  review. This supersedes the deferred-stage notes below. Existing cards/layout and manual
  balance updates remain. No commit, push, deployment, live bank connection or production
  financial-data access is authorised by this request. Cache is still unreleased daily-v393.
- `finance-accounts.js` and `finance-import.js` load after account-links and before app.js.
  New account helpers use `acctFin*`. All new records remain additive fields inside the existing
  `daily_accounts` blob; original source stores, sync registry/rules and backup paths remain.
  Optional new-entry linking and explicit baseline confirmation work as described in stage 1.
- Statements have stable IDs, immutable closing figures except explicit audited corrections,
  dates, optional minimum/interest/fees and optional opening/purchase/credit/printed-payment
  figures. Replacing the current statement archives it. Printed totals do not generate ledger
  events. Previous closing balances are never summed as debt. Unknown charges stay unknown.
  Legacy erased statements cannot be reconstructed. Current due readers use matched remaining
  amounts; a met minimum is distinct from full repayment and from meeting the original due date.
- Repayments support scheduled, pending, failed, cancelled, posted and retained void records.
  Only explicitly matched posted amounts reduce statement obligations. Updating both balances
  is a separate explicit choice, saved atomically with receipts in the account blob. Card
  overpayments may produce a credit. Existing transfers can be matched without posting twice.
  Reposting, duplicates, mismatched transfers, stale drafts, auth changes and failed saves are
  guarded. Voids can reverse original effects only before either balance has been reconfirmed;
  otherwise the user must keep their newer balances. All status changes retain their audit.
- Account activity combines saved sources, transfers, repayments and reconciliation records.
  Weekly Check balances accepts any subset of accounts; blanks stay unchanged, zero is valid.
  Explicit confirmations start new tracking anchors and preserve older entries/history. A zero
  account may be archived only after clearing current statements and pending repayments; archive
  seals linked tracking so old edits cannot revive hidden debt. Restore retains records in manual
  mode. Categories also include Superannuation and other asset/debt without recategorising data.
- Savings preferences provide optional goals, a usual source, reviewed transfers or manual-only
  updates. Finishing a saved current budget offers its unrecorded savings remainder. Confirmed
  partial transfers share one range key and cannot exceed the allocation or post twice. Budgets
  themselves never move account balances; recording a transfer never makes a bank transaction.
  Review / void retains incorrect transfers, reverses both balances only when their recorded
  starting points still match, and releases that transfer's savings allocation. A matched
  repayment must be voided first; old receipts without starting-point evidence cannot auto-reverse.
- Statement CSV import supports local file/paste, validation, duplicate/conflict preview and
  selected-row confirmation. One account-store write makes a batch atomic; existing statements
  are never overwritten by import. No automatic PDF/OCR ingestion or live bank feed was added.
  Finance export includes raw baselines and source records; Settings retains full-app backup.
- Validation: 622 Node tests pass, including 29 full-flow Finance regressions and two savings
  check-completion regressions. Three synthetic
  browser suites cover 320/390/1440px, both themes, source preservation, payments, imports,
  balance checks, weekly savings, failure/retry and populated mock-cloud restore. No production
  Firebase/fresh-profile or physical iPhone verification. Existing whole-blob sync conflict
  semantics remain; simultaneous offline changes are not newly merged. Refresh older clients
  before enabling linking in a future release because they cannot project linked balances.
- Review fixture: `tests/sync-browser.html?preview&finance-links` uses illustrative accounts,
  statement history and a pending payment only. No real financial records were read or changed.

## v393 Finance stage 1 — local review only, 2026-10-20

- Francois authorised staged functionality, retaining the existing cards/layout and historical
  spending/income. Manual weekly balance updates remain supported. Review is required before
  publishing; no commit, push or deployment is authorised by this request.
- `js/account-links.js` adds optional per-account linking for cash, savings and explicitly
  categorised credit cards. Existing accounts remain manual. Enabling it requires confirmation
  of today's starting balance; it never assigns accounts to old entries or replays history.
- New expense and received-income/bill forms offer an explicit balance-update checkbox.
  A source record's `accountLink` identifies its account, kind and confirmed-balance anchor.
  `loadAccounts()` projects balances from matching saved sources; `saveAccounts()` stores the
  baseline, never the projected current value. No second account write is needed for an expense
  or income effect. Keep these two readers/writers paired. No new storage key or Firebase path.
- Manual balance confirmation (including the same amount), disabling/re-enabling linking and
  statement settlement create a fresh anchor. Previous anchors are retained in balanceCheckpoints;
  source records stay unchanged. Later corrections to already-included entries affect the budget
  only. Balance history remains explicit observations; no historical chart points are fabricated.
  Confirmed transfers adjust both baseline amounts in the single existing account-store save,
  retaining active purchase effects. Repayments do not automatically clear statement obligations.
- Active linked expense edits/deletes/refunds change their one source effect. Legacy edits remain
  budget-only. Imports stay unlinked; AI corrections and balance imports for linked records must
  use the existing review forms. Stale drafts, account switches, older/future linked dates and
  invalid currency amounts are rejected. Repeated submission of a closed expense form is ignored.
- Source saves verify local persistence before changing weekly summaries or reporting success.
  If an income event saves but its legacy weekly summary fails, an explicit recovery form retries
  only that summary, guarding changed records; it cannot duplicate the payment. No boot repair.
- Synthetic checks: 591 Node tests pass; both browser suites cover 320/390/1440px in both themes,
  original statement/transfer flows, manual/linked modes, corrections, disable/re-enable, failed
  saves and summary recovery, settlement, unchanged older records and no overflow/browser errors.
  Populated mock-cloud restore/reload retains raw records and timestamps and reconstructs balances.
  `tests/sync-browser.html?preview&finance-links` is an isolated sample-data review fixture.
- Existing whole-blob sync conflict semantics are unchanged; simultaneous offline edits are not
  newly merged. Production Firebase/fresh-profile sync and physical iPhone remain unverified.
  Refresh all clients before enabling linking in a future release: old clients cannot project
  these balances. No real financial data was read or changed. Cache remains unreleased daily-v393.
  Full statement allocation/partial repayments and bank reconciliation/import automation are later
  stages. The statement-history and confirmed-transfer prototype below remains included.

## v393 Accounts records and confirmed transfers — local, not released, 2026-10-19

- Accounts exposes categories at creation and beneath balances. Savings/card creation preselects
  the existing Savers/statement flags visibly; existing accounts are not recategorised.
- `js/accounts-tools.js` adds current/previous statement entry, optional minimum/interest/fees,
  duplicate/date validation and visible historical settlements. Replacing a current statement
  archives it with payment unconfirmed. Historical statements never change running balances.
  Existing settlement confirmation retains the statement metadata. Old erased history cannot
  be reconstructed. All new fields stay inside the registered `daily_accounts` store.
- Record transfer requires two eligible accounts, an amount and confirmation that money has
  posted and is not already included in Daily balances. It previews results and persists both
  balances, today's history and matching receipts together via `saveAccounts`. Debt payments
  reduce recorded debt without automatically settling a statement. No bank transaction occurs.
- Finish current week/period offers a review of the saved savings allocation. Draft saves,
  past periods and cancel do not change accounts. A saved range key prevents repeated Finish
  actions, including the same range in weekly/period modes, from applying a second transfer.
  Auth switches, stale account snapshots, invalid amounts and failed local saves are rejected.
- Savings reporting deduplicates the paired account receipts. A matching existing transfer
  from today must be explicitly linked in the form before it can update balances, and cannot
  apply twice. An imported ledger transfer may reference `accountMovementId`; automatic bank
  matching/import reconciliation is not implemented. No ledger, purchase or income is invented.
- Cache prepared as `daily-v393`. 575 Node tests pass. Synthetic browser checks cover
  320/390/1440px, both themes, statement preservation, transfers, category setup, weekly/period
  repeat saves, no overflow and unchanged unrelated stores. Production Firebase/fresh-profile
  sync and physical iPhone remain unverified. No real financial records were changed. Commit,
  push and deployment have not been authorised for this update.

## v392 unframed Daily signature — 2026-10-18

- Removed the decorative frame and its padding from the small grey Daily signature under
  the Manhua Hub wordmark, matching the Hub header. Reduced the inter-logo gap to 1px and
  updated Home Layout previews. Original artwork, install icons, links and data are unchanged.
- Cache `daily-v392`. All 561 Daily tests pass; synthetic checks cover 320/390/1440px in
  both themes and both layout previews, without overflow or browser errors. Hub's 94 app
  tests pass; its deferred Firebase catalogue test cannot run without the absent cheerio
  dependency and was not required by this CSS-only change. Physical iPhone is unverified.

## v391 paired-star Manhua Hub wordmark — release authorised, 2026-10-18

- The matching wordmark in Home and Home Layout previews adds a smaller four-point star
  to the first H of HUB. Both apps use the same `manhua-hub-wordmark-stars.png` alpha mask;
  MANHUA remains purple, HUB follows the theme, and the Daily signature remains grey.
  The existing square install/browser icons and native shortcut destination are unchanged.
- Cache `daily-v391` includes the new asset. All 561 Node tests and syntax/diff checks pass.
  Synthetic browser checks cover 320/390px phones, 1440px desktop, both themes, loaded and
  contained wordmarks, icon-free layout previews, safe links, no overflow and no browser errors.
  The separate Hub has 94 passing tests and matching responsive checks. No reading progress,
  balances, saved layouts, account/storage code or Firebase settings changed. Physical iPhone
  remains unverified. Francois explicitly requested implementing, committing and pushing this.

## v390 text-only Manhua Hub shortcut — 2026-10-18

- Removed the square icon from Home's Manhua Hub action and its Home Layout previews,
  retaining the approved purple/white wordmark and grey Daily signature. The link's accessible
  name, fixed Daily-return URL, new-tab behavior and safety attributes remain unchanged.
  Unused icon-rendering helper/styles were removed; existing icon assets are retained.
- Cache `daily-v390`. All 561 Node tests and syntax/diff checks pass. Synthetic browser
  checks cover 320/390px phones, 1440px desktop, both themes, wordmark containment, no card
  overflow, icon-free previews and no browser errors. No reading/budget records, saved layout,
  accounts, Firebase or installed-app icons were changed. Physical iPhone remains unverified.

## v389 Manhua Hub heading cleanup — 2026-10-18

- Removed the repeated Manhua Hub heading from Home's card and its illustrative layout
  previews. The approved branded action, copy, accessible link name and destination remain.
- Cache `daily-v389`. All 561 Node checks, syntax/diff checks and synthetic browser checks
  pass: 320/390px phones, 1440px desktop, both themes, no card overflow and matching previews.
  No saved data or Firebase behavior changed; physical iPhone remains unverified.

## v388 matching Manhua Hub branding — 2026-10-18

- Home's existing shortcut and Home Layout previews reuse the exact approved Hub wordmark:
  purple MANHUA, white HUB in dark mode (dark ink in light mode), and the four-point star
  integrated into the M. The original framed Daily logo sits underneath in neutral `#777`.
  The folded-M icon, copy, fixed `?from=daily` destination and new-tab safety attributes remain.
- The native link retains an explicit Open Manhua Hub accessible name. The matching raster
  mask is local at `assets/manhua-hub-wordmark-star.png` and precached in `daily-v388`.
  No reading, financial, balance, layout-store, account or Firebase behavior changed.
- All 561 Node checks and JavaScript syntax/diff checks pass. Synthetic browser checks cover
  320/390/1440px, light/dark themes, loaded artwork, contained wordmark, 66px link target,
  safe destination/attributes, matching layout previews and no browser errors. Physical iPhone
  remains unverified. Francois asked to match the approved branding and finish the changes;
  commit and push follow the existing release authorisation. Billing remains off.

## v387 Manhua Hub icon background — 2026-10-18

- The user requested a richer app-icon background and a clearer Daily brand connection.
  The Hub's folded M now sits over layered blue/violet artwork, shared by the Home shortcut
  and Home Layout previews at `assets/manhua-hub-mark-v2.png`. The separate Hub adds a small
  `by Daily` header signature; Daily's existing card copy and destination stay intact.
- Cache `daily-v387`. All 561 Node checks pass; the new image loads in the synthetic 390px
  phone card in light/dark themes, with no overflow or browser errors. Hub's 94 checks pass
  and its signature fits 320/390/1440px. No saved data, reading or financial behavior changed.

## v386 Manhua Hub identity and return link — 2026-10-18

- Home and Home Layout previews use the Hub's new generated folded-page M mark at
  `assets/manhua-hub-mark.png`, replacing the sword. The external shortcut now includes
  `?from=daily`; Hub uses this to show a fixed Back to Daily Home link, retained for that tab.
  Existing new-tab behavior and `noopener noreferrer` remain. An installed iPhone app handoff
  is not guaranteed; the return destination is Daily's website.
- Cache `daily-v386` includes the new icon. All 561 Node checks pass. Synthetic browser checks
  cover 320/390/1440px, both themes, loaded icon, safe destination/attributes and no overflow.
  No reading progress, financial stores, balances, account/sync code or billing were changed.
  The separate Hub source has 94 passing checks, including navigation-context isolation,
  fixed return destinations and denied session storage. Physical iPhone remains unverified.

## v385 Budget card and Home Layout previews — release authorised, 2026-10-18

- Home's Budget card opens the existing Budget view through a native stretched link, with
  an accessible name and focus ring. View budget/View week copy is removed. Add expense and
  setup buttons remain independent; layout edit mode disables the card link and its tab stop.
  No budget calculations, balances, stores, writers or saved layout values changed.
- Home Layout's profile switch explicitly removes the shared sticky strip's bleed shadow,
  preventing it from painting over the introduction. All 16 illustrative card thumbnails and
  the composition preview now share current miniature graphics and destination labels.
  The phone preview scrolls within its frame and remains keyboard accessible. Sample values
  are explicitly labelled illustrative and never read from or written to user records.
- Cache prepared as `daily-v385`. All 561 Node checks pass. Synthetic Chrome checks cover
  320/390/1440px, light and dark themes, card destination, independent expense entry, the
  unobscured profile switch, all 16 preview graphics and no horizontal page overflow. No
  real financial records were read or changed. Physical iPhone remains unverified.
- Francois authorised committing and pushing after tests pass. Firebase notification setup
  and billing remain deferred. Manhua Hub's separate Sites source-date lookup is independent.

## v384 Manhua Hub card refinement — release authorised, 2026-10-18

- The Home shortcut uses the Hub's actual sword logo from its owned Site source, retained at
  `assets/manhua-hub.svg`, inside the Open Manhua Hub action. The separate oversized icon block
  is removed; “A little escape.” replaces “Your reading library”. Neutral card chrome and a
  faint purple action keep the design restrained. The layout-picker preview uses the same logo.
- Link destination/attributes, widget move/hide behavior and saved layouts are unchanged.
  No reading integration, Firebase, store, account or balance changes. Cache prepared as
  `daily-v384` and includes the logo. Francois reviewed the design and explicitly authorised
  committing and pushing this refinement on 2026-10-18.
- All 561 Node checks pass. Synthetic browser checks cover 320/390/1440px, both themes,
  logo loading, link safety, focus/touch size, overflow, move/hide and unchanged saved data.
  Physical iPhone handoff remains unverified; that limit was disclosed before release approval.

## v383 Manhua Hub shortcut — release authorised, 2026-10-18

- Home has one movable/hideable Manhua Hub card through the existing widget/layout system.
  It appends to the phone/Grid order and desktop Dashboard's At a glance column without a
  boot-time layout write. Restrained purple and a simple inline sword symbol match the reviewed
  preview; the Hub's exact icon was unavailable.
- The fixed external link opens `https://manhua-hub.exactbear128.chatgpt.site/` with
  `target="_blank"` and `rel="noopener noreferrer"`. It adds no reading data, Firebase connection,
  stores or billing. It cannot guarantee launching the installed Hub or enabling Safari helpers.
- Cache `daily-v383`. All 561 Node checks pass; synthetic Chrome checks cover 320/390/1440px,
  both themes, link attributes, focus/touch size, overflow, move/hide and preserved saved data.
  Physical iPhone handoff remains unverified. Francois reviewed the card and explicitly
  authorised committing and pushing the shortcut. Live reading integration remains deferred.

## v382 credit-card statements — release authorised, existing balances retained, 2026-10-17

- Investigation confirmed `accountMarkPaid()` only cleared the statement amount/date; it
  deliberately left `current` unchanged. Statement field blur also rebuilt the payment button
  before a direct tap could finish. Francois clarified “expiry” means the repayment due date.
- Mark statement as paid now opens one native confirmation dialog. The user confirms the
  actual remaining debt (including zero) before any save. The suggested balance subtracts the
  statement only when it does not exceed recorded debt; already-adjusted balances can be kept
  explicitly. Cancel/Escape write nothing. Repeated confirms, changed records, an auth-account
  switch and failed local saves cannot silently apply a settlement.
- Confirmation uses the existing `saveAccounts` / `daily_accounts` writer and sync path,
  retains unrelated saved accounts, updates today's usual balance-history observation, clears
  this statement's amount/date, and retains the previous values in `statementSettlements` on
  that same account. It does not invent a bank transfer, expense, source account or next date.
  Statement edits preserve the button DOM and verify local persistence. Existing sync, account
  namespaces, stores and security rules are unchanged; no migration or boot repair is added.
- Zero-amount statements no longer create due/overdue alerts. Due dates are validated as real
  calendar dates; invalid dates do not roll into another month. Account summaries and Budget
  tools/due warnings refresh after settlement. Historical “paid” actions cannot be reconstructed
  because the old action erased the statement values; correct remaining balances explicitly.
- Cache prepared as `daily-v382`. All 561 Node checks pass, including 13 statement regressions.
  Synthetic Chrome checks cover 320/390/1440px, both themes, weekly/pay-period modes, direct edit-to-pay, confirmation,
  cancellation, stale-record rejection, exact balances/history and preserved financial stores.
  Production Firebase was blocked; no real saved budget data was read or changed. Physical
  iPhone and fresh-profile production sync remain unverified. Francois explicitly authorised
  committing and pushing these fixes after disclosure of those limits, with existing balances
  unchanged. Release must not apply historical-payment corrections or any automatic balance
  adjustment; only subsequent explicit edits or confirmed settlements may change balances.
  Firebase notification setup remains deferred as authorised for v381.

## v381 notifications — client release authorised, Firebase deferred, 2026-10-09

- Existing `daily_reminders` settings and acknowledgement dates are retained. Separate workout,
  budget-update and weekly-report prompts default off. Weekdays, times, frequency limits,
  quiet hours and rotating wording share `js/notification-schedule.js` between page and backend.
  Permission is requested only by an explicit enable button; category edits never request it.
- `js/notifications.js` replaces the startup-only reminder functions. Open-app delivery uses a
  visible-only timer plus resume checks and `ServiceWorkerRegistration.showNotification`.
  Closed-app delivery uses the new Firebase callable/scheduler in `functions/`, standard Web
  Push and a private `notificationDevices` server registry. Existing user stores/rules are not
  changed. Device settings remain account-specific and retain their existing backup behavior;
  subscriptions, bindings and receipts are device-local IndexedDB state outside backups.
- Account changes revoke the notification token before reload. Sign-out/master opt-out revoke
  it, unsubscribe and disable the connection. Scheduler transactions and worker receipts prevent
  duplicates. Workout suppression reads actual dated sessions plus the device's completion signal.
  Offline workouts on another device cannot be known until synced. Delivery is at most once:
  an ambiguous transport failure is not retried. Alerts expire within 15 minutes, before quiet
  hours/midnight; short missed scheduling windows catch up, hours-old alerts do not.
- Client push configuration remains disabled with no VAPID key. No billing, secrets or backend
  deployment was performed. Firebase Blaze, contact/key setup and production approval are still
  required. Francois explicitly authorised committing and pushing the client update while
  deferring Firebase setup until a future request. Do not enable billing, deploy functions or
  activate remote push as part of this release. See `NOTIFICATIONS-SETUP.md` for activation.
- Cache prepared as `daily-v381`. All 548 Node checks pass, including 25 notification checks.
  Chrome synthetic browser checks cover 320/390/1440px and both themes; real IndexedDB claims,
  native worker display with synthetic push events, click URLs under `/daily-app/`, opt-out and
  account rejection pass. Dependency audit found no known vulnerabilities. Local runtime was
  Node 24; backend targets Node 22. Physical iPhone, remote push, deployed Node 22 and fresh-profile
  production Firebase checks remain unverified. Francois authorised the client release after
  those verification limits were disclosed.

## v380 Food Today catalogue announcement — 2026-10-06

Food → Today now places a persistent light editorial “What’s new in Food” card immediately
after the chooser hero and before Recipe options. The existing Birria artwork and Explore
the catalogue action open the catalogue directly; this entry remains after introduction
dismissal. It stays mounted with the chooser during filter/data refreshes. The existing Recipes
entry, slideshow, seeding and save paths are unchanged. Cache: `daily-v380`. All 49 targeted
Food checks pass; browser checks cover 320/390px phones and 1440px desktop, light/dark themes,
placement, no horizontal overflow, catalogue opening, focus return and preserved recipe data.

## v379 Food catalogue — release authorised, 2026-10-06

- `catalogue/food-catalogue.json` is the six-recipe import bundle and the only recipe source.
  Its quantities, authored steps, nutrition provenance and tablespoon notes are retained.
  Blank amounts are labelled in catalogue preview, saved recipe details and cooking mode.
- Food's first visit shows a three-slide light editorial introduction using original raster
  artwork: Birria reveal, six-dish collection, then cooking/shopping guidance. Close/Escape,
  Back/Next, keyboard arrows and swipe work; motion respects reduced motion. Recipes has a
  persistent Recipe catalogue entry with introduction replay, full previews and JSON download.
- Existing users choose individual recipes or the remaining collection. Stable catalogue IDs
  and normalised-name checks skip saved copies; no recipe is replaced. Adds use the existing
  `kitchen_recipes` / `kitRecipes` writer and verify local storage before reporting success.
- New users receive all six after first successful setup. `profile.foodCatalogueStarter`
  records that explicit setup intent (1 pending, 2 settled). Account/cloud readiness, an absent
  local book and an empty-cloud transaction guard seeding. An existing or deliberately empty
  book wins; setup replay and later deletion never reseed it. The old sample-recipe boot write
  is removed. This supersedes the older no-recipe-onboarding statement below.
- `profile.foodCatalogueSeen` acknowledges dismissal/exploration; both catalogue flags merge
  monotonically through existing profile sync. No new store, onboarding version or Firebase
  path. `js/food-catalogue.js` loads before `app.js`; scoped CSS loads after finance-periods.
- Cache `daily-v379` includes the bundle and three compressed artwork assets (~798 KiB).
  523 automated tests pass. Synthetic browser checks cover 320/390px phones and desktop,
  preserved edited recipes, first-setup seeding, repeat adds, deletion, JSON download, cooking,
  failure/retry and reduced motion. Physical iPhone and production Firebase were not exercised.
  Francois explicitly authorised completing, committing and pushing the full update.

## v378 pay-cycle overflow — release authorised, 2026-10-05

Shared Finance setup dialog fields can shrink within the form; date inputs have explicit
block sizing and native WebKit appearance removed. The heading wraps beside its close button.
Browser checks at 320/390px covered followed paydays and custom dates with no horizontal dialog
overflow. No date calculations or save behavior changed. Cache prepared as `daily-v378`.

## v377 weight and phone Budget polish — release authorised, 2026-10-05

On phones, the existing Log training and weight content use separate gradient and ordinary
card surfaces; desktop retains the shared hero. Log weight and Home's Add expense use full-width
phone actions. Home warning badges also use orange, including the shared `tstat.warn` variant.
The weight editor has compact summary/history styling and a dedicated responsive chart container.
`openLogWeight()` opens the dialog before chart creation so Chart.js measures visible geometry.
Existing weigh-in/goal writers, history and sync are unchanged. Cache prepared as `daily-v377`.
Validation: 512 tests pass, including visible-dialog chart initialization on open/reopen.
Browser checks cover 320/390px phone fields, chart sizing, a synthetic weigh-in save, full-width
Home expense action and the preserved light desktop hero. Physical iPhone was not exercised.

## v376 phone weather disclosure — release authorised, 2026-10-04

The phone forecast dock now contracts to a 48px scenery strip when hidden instead of reserving
the full forecast height. Its grid row animates with the existing slide/fade; reduced motion
settles immediately. This supersedes v368's fixed-space disclosure on phones only. Desktop,
weather refresh/data, period selection and inert/aria-hidden behavior are unchanged.
Cache prepared as `daily-v376`. All 21 weather/Home checks pass; phone hidden/Today/Week
states and the unchanged desktop forecast sizing were checked in the browser.

## v375 phone Log refinement — release authorised, 2026-10-04

Below 1024px, the Log hero's Weight & goal section shows the latest reading and date beside
Log weight, followed by the target/Edit goal row. The recent-readings strip and calorie-plan
caption remain on desktop. Phone training spacing is tighter without removing its facts or
actions. This is responsive CSS only: all readers, writers, history, training states and editor
actions are unchanged. Cache prepared as `daily-v375`. The 59 targeted tests and diff check pass;
browser checks covered a populated 390px phone, empty 320px phone and retained desktop history.

## v374 UI refinements — release authorised, 2026-10-04

- Log › Today now includes Weight & goal inside the briefing hero. `logWeightSummaryHtml()`
  reads `weightGoalAnalysis()` and shows at most three actual readings, oldest to newest.
  The saved calorie mode is a separate label; weight targets do not choose calorie settings.
  This supersedes the older “weight is not in Log” guidance below.
- `openLogWeight()` opens the single existing weigh-in/goal forms, now housed in
  `#log-weight-dialog`. Settings and Stats shortcuts reach them; the existing weight and goal
  writers, post-workout prompt, stores, sync and Stats charts remain. Goal/weight changes refresh
  the visible Log summary. No forms or IDs were duplicated.
- Journal retains its 1240px two-pane breakpoint and phone editor. One writing CTA, one optional
  reflection link, labelled optional title/body prompt, labelled Add note and quieter recorded
  context. Local save feedback stays visible and verifies the edited values exist in local storage;
  autosave debounce and flush timing are unchanged.
- Expense categories precede the amount; note/essential fields are always visible. The date uses
  explicit left alignment, including WebKit date internals. Settings rows omit most subtitles.
- Fixture: `tests/sync-browser.html?preview&ui=journal`, optional `light`, `weights=0..4`,
  `nogoal`; `ui=empty` leaves Journal empty. Synthetic data only. Cache prepared as `daily-v374`.
- Validation: 511 automated tests pass, JavaScript syntax and diff checks pass. Browser checks
  covered desktop/narrow desktop/phone layouts, Journal autosave, weigh-in and goal saves, Settings
  shortcuts and expense fields. Physical iPhone/Safari, real Firebase and installed-PWA updates
  were not exercised. Francois authorised committing and pushing this pass after local review.

## v373 implementation — release authorised, 2026-10-04

- Income & paydays is one shared Finance dialog, also linked from Settings' Budget setup.
  Fixed/variable choice is `payMode` on the existing income category; fixed pay uses `payAmount`
  to prefill a received-payment draft. Only explicit confirmation writes a ledger event and
  updates the matching legacy weekly total. Duplicate same-day entries need acknowledgement;
  future dates and stale settings are rejected. Hours × saved rate is an optional estimate.
- Budget config can follow an income category via `sourceId`, resolved read-only on load.
  Twice-monthly periods use `secondDay` and clamp/deduplicate month-end days. Saved periods and
  old weekly totals remain available. Archiving a followed source freezes its current dates.
  These are additive fields in existing registered stores; no new key, migration or boot write.
- The native current-week Income section uses the same received-payment flow. Undated weekly
  totals retain a review/edit path; past weekly history keeps its original controls.
- Add expense has a prominent amount, compact category choices, paired account/date fields,
  and optional Note/Essential details. Existing viewport/keyboard handling and save paths stay.
- Food Today recipe options use smaller icons, linked titles, compact nutrition and Cook/Compare
  actions. Missing nutrition is stated once; partial nutrition stays labelled. Provenance is
  shown in recipe details. No recipe, nutrition or cooking data behavior changes.
- `daily-v373` prepared locally. 502 tests pass, including new income/period regressions.
  Synthetic browser checks covered fixed and variable pay, confirmation/duplicate handling,
  expense entry, recipe view/cook/compare, and light/dark desktop/phone layouts. No production
  Firebase account or physical iPhone was tested. The user authorised commit and push after
  those remaining verification limits were disclosed.

## v372 corrections — 2026-10-04

- Weather forecast text/icons and controls sit directly over the scene: no inner background
  or rounded panel. Period changes slide 24px over 320ms; reduced-motion behavior stays static.
- Home's period budget pairs remaining money and received income, keeps progress together and
  places both actions on one row. The desktop section no longer stretches its content to fill
  the hero height. No money calculation or stored layout changes.
- `nwHistoryPoints()` preserves every dated account-history point even when a newer account
  lacks dates or starts later. Only balances recorded on/before each date are included; missing
  histories never fall back to current balances. Partial totals are labelled, coverage changes
  use dashed joins, and changes across different account coverage are not compared. Existing
  account records and the separate Stats growth calculations are untouched.
- `daily-v372` cache; 495 tests pass. Accounts chart regression tests and the synthetic
  `?accounts` browser fixture cover delayed/undated accounts, zero balances and full history.
  The user explicitly authorised commit and push of these three corrections.

## v371 local correction — 2026-10-04

The user rejected v370's presentation overhaul, then authorised committing and pushing the
completed quality-of-life corrections on 2026-10-04. These points supersede the presentation notes below:

- Home and Finance retain their original accent-gradient hero styling and status. The compact
  desktop briefing remains, with the existing weather scene inset.
- Budget uses its existing Spending, Fixed expenses, Week/Budget plan, Outlook, Close out and
  History & tools card shells and controls. Overview retains Needs attention and Coming up.
  Period-aware rows use the same cards; exact Monday-to-Sunday plans retain native weekly edits.
- Exact weekly ranges read saved/frozen allocations and goals without migration or confirmation.
  Partial overlapping undated history still needs review. Explicit period allocations win.
- The inline release banner is replaced by a simple three-page launch dialog, with swipe,
  keyboard arrows, Back/Next and dismissal. `profile.budgetRhythmSeen=2` acknowledges it using
  the existing monotonic profile sync; no new store or onboarding-version bump.
- Cache is prepared as `daily-v371`. See tests/FINANCE-PERIOD-VALIDATION.md for local evidence.
- The desktop weather panel spans the hero header and body, with the date inside the scene.
  Without weather, the shared header retains the date. The three swipeable quality-of-life
  pages summarise Finance, Home/weather and onboarding/account improvements from this session.
- Follow-up polish: Home has one Customise Home entry (the bottom Edit layout strip was
  removed). Spending cautions are muted orange. Both desktop and phone weather now use
  Today/Week plus a bottom-anchored forecast drawer; CSS slides only after a user choice,
  retains the card's space, and respects reduced motion. Hidden contents remain inert and
  aria-hidden. Disclosure choices remain independent per layout and in memory only.

## v370 implementation — 2026-10-04

This section supersedes older single-account, weekly-only and script-count descriptions below.
Release was authorised by the user on 2026-10-04 after disclosure that real-account
verification remains outstanding. See tests/FINANCE-PERIOD-VALIDATION.md for test evidence.

- Script order is `account-storage.js`, `nutrition.js`, `finance-periods.js`, then `app.js`.
  `account-storage.js` binds application `localStorage` to one account for the lifetime of the
  document. Native Firebase auth storage stays untouched. Account changes reload into the next
  namespace; late callbacks remain bound to the previous account. Existing unscoped data stays
  retained and requires an ownership choice before attachment. Sign-out uses a separate guest
  namespace. The device weather cache remains shared and excluded from backup.
- A staged onboarding draft may use account-addressed **sessionStorage** across the first auth
  reload. It is consumed once after successful cloud readiness, discarded for an existing cloud
  profile, never synced/backed up, and never applied as evidence that cloud data is empty.
- Finance's visible Week tab is now **Budget**; the internal `week` route/ids remain stable.
  `finance-periods.js` owns weekly, fortnightly, monthly and custom date ranges and the shared
  `budPeriodMoney()` reader. Income comes from actual ledger events, purchases from transactions,
  bill payments consume their reserves once, and savings allocations are not account deposits.
  Expected pay schedules stay separate, including twice-monthly calendar paydays.
- `daily_budget_cycles` is a timestamped blob registered at `budgetCycles` through the existing
  registry. There is no boot seed. Configuration and dated allocation plans are saved only by
  user actions. Old weekly records remain accessible; partial undated weeks never acquire guessed
  transaction dates. Older weekly allocations require review before a spendable figure is shown.
- Plan and Stats lead with recorded calendar facts. Their original weekly reports remain behind
  labelled legacy disclosures. Current calendar months use today's month when period mode is on.
- The desktop hero uses three columns and a compact shared header; mobile retains its existing
  composition. Fresh desktop profiles use Dashboard with Review/Journal/Habits first on the left
  and Accounts/Nutrition/Weight first on the right. Existing layouts, including legacy Grid, stay
  intact. The recommended Dashboard reset uses the new hierarchy. Customise Home is directly visible.
- The graphical release banner uses `profile.budgetRhythmSeen`; the customisation hint uses
  `profile.homeCustomiseSeen`. Both acknowledgements merge monotonically and have live listeners.
  They are independent of onboarding and general What's New versions.
- CSS additions are appended in `css/finance-periods.css`; cache name is prepared as `daily-v370`.
  Run `node --test tests/*.test.cjs` and regenerate `tests/sync-browser.html` with
  `node tests/build-sync-browser.cjs`. The fixture is synthetic and cannot reach production Firebase.
  `?period` supplies dated finance examples, `?light` tests light mode, and `?switch=<unique-run>`
  exercises populated-account → fresh-account → original-account reloads in one browser tab.


Technical reference for a coding agent (Codex/ChatGPT or otherwise) picking up this repo.
Factual as of 2026-09-01. This doc replaces an earlier copy that duplicated `CLAUDE.md`
almost verbatim — if you find `CLAUDE.md` still present, treat it as the longer-form design
history/rationale doc and this file as the safety-critical operating reference. Where they
disagree, re-grep the code; both files have gone stale before.

## What the app is

"Daily" — Francois Peters's personal lifestyle web app. Single user in practice (one Google
account signs in), no multi-tenant concerns beyond what the Firebase rules already enforce.
Four main areas plus supporting screens:

- **Home** — dashboard of independently show/hideable widget cards (session hero, budget
  snapshot, calorie ring, net worth, notes, habits, etc.)
- **Log** — the workout hub: four sections behind one sub-tab strip (Today / Splits /
  Exercises / History). **Today is a training BRIEFING** — a state-aware hero containing
  Last 7 days, followed by Today's plan (or Up next) and Recent sessions — and it opens the
  set logger from there.
  `logTodayBrief()` is the ONE canonical training-state reader behind it, shared with Home's
  session hero. Splits is the current split and a compact collection to preview and choose from;
  Exercises and History
  are the screens that used to be a separate tab and two full-screen overlays. Body weight is
  NOT in Log — it lives in Stats › Body, Home's weight card and the post-save prompt. See the
  Workout hub notes below and `CLAUDE.md` for the traps.
- **Stats** — overview/review/training/body/nutrition/finance sub-tabs, charts, PRs.
- **Food** — one destination for what is eaten, cooked, bought and held: Today (a recipe-first
  overview whose chooser is the screen's accent hero since v347, with the existing food log as a
  secondary screen),
  Recipes, Shopping, Pantry, plus Food library and Nutrition Review as supporting screens.
  This is the former **Kitchen** and **Nutrition** tabs merged (v321) — see the Food hub
  section below before touching navigation, and note that `nut*`/`kit*` functions, DOM ids and
  storage keys all kept their names.
- **Finance** (internal view id `budget`) — five views: **Overview** (the landing screen: what
  is available this week, what needs attention, what is due over the next fortnight, the
  accounts position and the month so far), Week, **Plan**, Bills and **Accounts**. Plan keeps
  This month's recorded facts together with a Year-ahead schedule of dated recurring bills and
  the existing Year-so-far actuals; it must never present income, balances or everyday spending
  as a forecast.
  `BUD_VIEWS` in `js/app.js` is the single source for which views exist — id, tab button,
  panel, nav row and renderer. Weekly income/expense tracking, CSV export, charts.
  The DESTINATION is named Finance; the budgeting CONCEPT is still called the budget. The view
  id, the `bud*` prefixes, the DOM ids, the storage keys and the `#budget` route are unchanged.
- **Accounts** — net worth / debt payoff tracking. A FINANCE VIEW since v329, not an overlay.
  Since v347 it uses the same desktop canvas the other Finance views use (see below). Since
  v356, assets deliberately marked **Savers** establish the real savings balance; the Budget's
  `sav_amount` remains a weekly allocation plan, not a deposit claim.
- **Plans**, **Notes**, **Settings** — secondary screens (see `CLAUDE.md` for full detail per
  area if you need it; not reproduced here). Plans holds imported HTML plan DOCUMENTS only —
  saved workout splits live in Log › Splits.

## Sidebar navigation

- `NAV_QUICK` and `NAV_TREE` remain the shared source for desktop and the mobile hamburger.
  Quick access keeps Home, Finance, Log, Food, Stats and Settings. Groups are Today, Log,
  Finance, Food, Stats and More; the renamed Log/Finance groups retain IDs `training`/`money`
  so existing `daily_nav_ui` expansion preferences survive. Only a header press toggles a
  group. Navigation and boot neither expand groups nor persist new defaults.
- Finance children follow **Overview · Week · Plan · Bills · Accounts**. The single
  **Weekly review** row (`wkr`, `stats/review`) now belongs to Stats after Overview. Today keeps
  Today's session and Food log; Log keeps Splits (`program`), Exercises and History. Food
  library, Nutrition Review, Journal/Notes, Plans and Daily AI remain reachable. Routing,
  aliases and selected states still come from the existing readers and dispatch helpers.
- Desktop styling starts at 1024px and keeps the 260px width and brand size. Quick access has
  a subtle selected fill; an indented selected child has text emphasis and a small dot, without
  another filled pill. `#ds-nav` contains opaque non-shrinking quick access and a separate
  `.nv-groups` scroller with `min-height:0`; the account footer remains outside that scroller,
  with wrapping names. At heights of 460px or less, one whole-sidebar scroller replaces the
  inner scroller so no destination is stranded. Mobile styling stays separate. The footer's
  existing **Synced** / **Local only** text and all account/sync behavior remain unchanged.

## Weather refresh and Home card (v340)

**v367 phone presentation:** below 1024px, one compact overview combines the briefing and the
existing weather scene. The briefing reuses `logTodayBrief()` with its action beside it and
at most two supporting summaries: the visible budget's weekly remainder,
its next scheduled bill, or the saved training-day count. Bill schedules are not unpaid status.
Today / Week stays visible above the forecast. **v368:** Hide / Show forecast removes its overlay
to reveal the scenery without resizing the card. Hidden content is inert and excluded from
assistive technology; the existing in-memory mobile disclosure choice survives Home entry and
weather repaints. Selecting Today or Week reopens it. No saved preference was added.
The in-memory period selection survives Home entry and
weather repaints; old caches show Today until Week is requested or daily data arrives. Week
requests use the same coordinator and saved location. Daily fields are optional in the existing
device cache and use forecast-city calendar dates, including DST. Unknown values stay unknown.
Desktop composition/disclosure, saved visibility/order/width, freshness policy and sync stay intact.

- **Daily solar times must be current before they choose a scene.** `weatherPhase()` may render
  from cached weather while a request recovers, but sunrise/sunset values whose midpoint is more
  than 16 hours from now belong to a different forecast day. Fall back to the existing local
  clock phase in that case; never let yesterday's sunset make a daytime card look like night.
  Do not change the device-local cache, explicit location rule, provider or freshness policy to
  solve this presentation problem.

- **One coordinator, one device cache.** `weatherRefresh()` owns sample-city, saved-coordinate,
  retry and explicit current-location requests. `WEATHER_FRESH_MS` remains one hour for both
  refresh eligibility and weather-driven appearance. `daily_weather_cache` stays device-local,
  excluded from backup/sync; no new store, migration or Home-layout preference was added.
- **Lifecycle checks do not rely on background timers.** `weatherEnsureFresh()` checks on
  initial use, Home entry, visible resume/pageshow and reconnection. `weatherStartLifecycle()`
  installs listeners once; its one-minute timer runs only while visible and stops on hide or
  pagehide. Fresh successful data avoids a request; otherwise each location has a five-minute
  cooldown after an automatic attempt. Forced retry and reconnecting after offline bypass that
  cooldown. With no cache, lifecycle recovery uses `S.view==='home'` plus the actual weather
  card element, not an out-of-scope layout list; explicit Home requests and weather-driven
  appearance also remain eligible. Initial failures can recover on online/resume. Repeated
  rendering must never multiply listeners or timers.
- **Requests cannot roll the card backwards.** The coordinator deduplicates a matching request;
  explicit location changes/clearing invalidate earlier generations and abort where supported.
  Fetch/location timeouts end loading, and late successes or failures are ignored. Routine
  refresh reuses saved coordinates; only an explicit location action invokes geolocation.
  An accepted geolocation result updates the in-memory `_weatherPerm` on grant or refusal, so
  Settings cannot keep saying Allowed after that request was denied. There is no manual city
  selector in the existing app; do not infer one or add a second source.
- **Failed refreshes keep the last successful reading and `fetchedAt`.** The card shows its
  update age, a discreet stale/failure/offline notice and an accessible retry. Successful data
  patches the existing weather DOM rather than rebuilding Home, preserving nearby controls and
  scroll. `observedAt` is the provider's model-valid instant, not a measured observation or the
  time of download; stale model data remains distinguishable from a newly successful fetch.
- **Forecasts are optional cache fields.** Open-Meteo returns epoch timestamps with
  `timeformat=unixtime`, timezone/offset and seven days of hourly and daily data. Missing
  values remain null. `weatherForecastHours()` selects up to six upcoming hours;
  `weatherForecastTime()` uses the forecast timezone (including DST), then an explicit offset,
  never the device timezone as a guess. `weatherForecastSummary()` distinguishes precipitation
  probability from forecast amounts and names rain/snow only when the WMO code supports it.
  Clear copy requires several contiguous clear hours; missing evidence means no sentence.
- **Phone composition grows naturally.** The slightly taller card reuses the existing
  condition scenes, illustration and Dashboard neighbourhood, followed by evidence copy and
  a compact inner hourly scroller. Location/details, current temperature, condition, high/low
  and freshness stay legible. It has no clipping fixed height and respects reduced motion.
  Desktop geometry and saved compact/wide placements remain intact. Settings > Weather is the
  existing details destination; there is no duplicate weather overlay.

## Weather colour capture and custom preview (v351)

- Save to favourites snapshots the displayed resolved colour using the existing favourites
  store, without changing Weather mode. Use as fixed colour is a separate explicit action.
- The custom picker lives in `#accent-picker-dialog`, outside rebuilt Settings content.
  Input/change only preview a draft; Apply saves, Cancel/Escape write nothing. Preserve its DOM
  and draft during weather/sync repaints. No new stores, sync paths or startup defaults.
- The selectable green preset is now Purple (`#533B7E`). `DEFAULT_ACCENT` and saved green
  choices are unchanged; this is not a migration. See appearance-colours tests.

## Cooking mode and recipe quantities (v349)

**v365 presentation:** recipe details use a sticky Cook recipe / Log meal footer and a
header More disclosure for Edit, Share and Delete. Existing handlers and confirmations are
unchanged. Portrait detail overlays clear the measured bottom navigation height, which
already includes the safe area. No data, quantities, stores or sync paths change.

**v363 update:** each cooking step now owns an independent timer in `kitCookState.timers`.
Starting another step's timer preserves running, paused and finished timers. A single interval
patches all clocks, and the stationary strip keeps other steps' timers reachable while scrolling.
Reset affects only the viewed step; Exit/Finish clear the session. There is no timer persistence
across closing or reloading the app, new store, sync path or background notification service.
The earlier single-timer/replacement-confirmation notes below are superseded by this behavior.
Authored short headings and line breaks render in both the recipe detail and cooking guide;
ingredient references are expandable and remain labelled as recipe totals.
Import/editor saves reject missing, duplicate or orphaned protein slots before writing.

**v350 hardening:** all protein ingredient/extras import, export and editor amounts also use
`kitQtyStore`. Counted/custom units preserve fractional counts above 10; shopping keeps repeated
range/text contributions rather than deduplicating them. `nutIngResolve` accepts scalar fractions
and honors confirmed gram resolutions only for their saved food, never guesses a range midpoint.
The step bar and timer controls are now truly patched in place, including pause and completion.
The other-step shortcut remains available when its timer finishes. Finish and replacing an active
(including paused) timer use a scoped native `<dialog>` with app styling, safe initial focus and
session/step validation. Repeated Next presses cannot write `lastCooked`; confirmation is required.
No new stores, sync paths, seeds or food-log writes. Regression checks live in the cooking tests.

- **The session shell is mounted once.** `kitCookMount()` builds the topbar, progress, full
  ingredient reference and Prev/Next; `kitCookRenderStep(dir)` patches them. The nav buttons are
  the same nodes for the whole session, so focus and an in-flight press survive a step change.
- **Only a real step change animates** (240ms in / 150ms out, ±22px). The retained outgoing page
  has its ids stripped and is `aria-hidden`, `inert` and untabbable, removed on `animationend`
  with a timeout fallback; `kitCookSlideSettle()` prevents queued transitions; reduced motion
  retains nothing, including a preference change mid-transition.
- **A timer belongs to `kitCookState.timerStep`, not to a duration.** Equal-duration steps no
  longer share a countdown, browsing away keeps it running with a chip naming its step, and only
  one timer exists — replacing it needs an explicit confirmation. Ticks patch the clock and ring
  only. Exit and Finish clear the interval, the slide and the wake lock; a wake lock resolving
  after the session ended is released via the `session` token. Finish is still the only writer of
  `lastCooked`, and the session owns its protein and servings.
- **`kitQty*` replaces `parseFloat` for recipe amounts.** `kitQtyValue` / `kitQtyParse` /
  `kitQtyScale` / `kitQtyFormat` / `kitQtyStore` handle numbers, decimals, `1/2`, `1 1/2`, `½`,
  ranges and written amounts, and refuse to read an expression partially. `kitSaveForm`,
  `kitParseImport` and `kitRecipeToExport` now store through `kitQtyStore`, so opening and saving
  a recipe no longer rewrites "1/2" as 1. `scaledNum` stays exact for shopping; `display` is the
  formatted string; `amountUnscaled` marks what could not be adjusted. **Do not reroute this
  through `kitTrim()`** — that serves Food/Home/Stats figures and keeps its own rounding.
- **`kitStepIngredients()` will not match on a shared or generic word.** See `CLAUDE.md` for the
  rule and the traps; `tests/cooking-mode.test.cjs` covers all of the above.
- `tests/harness.cjs` `extract()` now skips regex literals — it used to read the `"` inside
  `kitEsc`'s `.replace(/"/g, …)` as a string and swallow the rest of the file. `extractConst()`
  pulls a real top-level `const` so fixtures use the app's own tables.

## Onboarding, Food's hero and the Accounts canvas (v347)

**Motion refinement (v348):** onboarding page styling now follows each `.ob-page`'s own
`data-ob-step`, so an outgoing Welcome preview keeps its composition. The incoming page takes
250ms and the outgoing text clears in 140ms. Animation-end cleanup has a timeout fallback;
changing to reduced motion settles immediately. In-place choice updates preserve keyboard
focus and text selection. `obDismiss()` clears transition resources. Home no longer staggers
cards on render/startup. Food's shared sheet enters only when first opened (240ms), never on
servings/protein refresh; closing still acts immediately. Toast entrance is 160ms without
overshoot, with static reduced-motion feedback. Selected Food chips use `--accent-hero-2`
for their small text. No save, sync, route, chart or onboarding-version changes.

- **Onboarding: the story was refreshed, the machinery was not.** `OB_CATALOGUE`, the branching
  `obSteps()`, `obCaptureCurrent()` staging, `finishOnboarding()`'s seeding guards, the
  welcome-screen restore, `isEmbeddedBrowser()` guidance, the 12s blocked-popup watchdog and the
  `_cloudWorkoutReady` / `_cloudReadFailed` gate on Finish are unchanged. **`OB_VERSION` stays at
  2** — do not bump it to re-show this.
- **Visible language is the app's current language; stored ids are frozen.** `OB_FOCUS` shows
  Log & workouts, Finance & accounts, Body & nutrition, **Food** and Habits & journal while still
  storing `training` / `budget` / `health` / **`kitchen`** / `habits`, so a replayed profile and
  the Budget setup card keep working. This is a rename, not a migration. "Kitchen" is not shown.
- **No invented data anywhere.** The welcome preview names destinations instead of printing
  figures (it used to show a fabricated "$378 left this week" and "$12.4k net worth"). Food
  collects nothing: no seeded recipe, no shopping selection, no pantry item, no logged meal, no
  calorie target. The finish's Food line states availability, not configuration, and
  `obFocusPicked()` — explicit tick required, unlike `obFocusOn()` — gates it. Stats is named as
  where progress is reviewed and has no setup form.
- **Weather is a part of Appearance, not a step.** Revealed by the Weather accent mode;
  `weatherRefresh({force:true,useCurrentLocation:true})` is still called only from the button, so
  geolocation always follows a press. No new store, provider, location source, city picker, sync
  path or history; cancellation, stale-result protection, error copy and `_weatherPerm` updates
  are untouched. Declining leaves a working app and points at Settings > Weather.
- **Only real step changes animate.** `renderObStep(dir)` slides only when `obGo()` passes a
  direction (250ms, slight opacity, no autoplay/bounce/parallax/swipe); every in-place re-render
  passes nothing. `obSlideSettle()` prevents queued or overlapping transitions. A retained
  outgoing page is stripped of all ids, `aria-hidden`, `inert` and untabbable, and is removed at
  the end — the settled DOM has exactly one interactive step. `prefers-reduced-motion: reduce`
  retains and animates nothing. `.ob-stage` clips horizontal travel only; no fixed height, no
  vertical clipping, no horizontal page overflow.
- **Food > Today's chooser is the screen's accent hero.** `.fo-chooser` dropped `.fo-card` and
  uses `--accent-hero` / `--accent-hero-2` in the scoped `fo-*` block. Every id, handler,
  `foodOverviewState` field, filter rule and the DOM-preserving refresh are unchanged; the one JS
  change is the class name. Fields and unselected chips are darkened, not whitened (white text
  measures 5.86-6.30:1 across accents); the selected chip is solid white inked in `--accent-hero-2`.
  The rest of the screen stays matte. `.kitchen-hero-card` is untouched.
- **Accounts takes the whole Finance canvas on desktop.** `#view-budget .accounts-wrap` is
  `max-width:none` from 1024px, so it ends on the same content edge as Overview, Week and Bills;
  the app-wide 2200px section cap is unchanged and the 760px `.bud-topnav` cap is deliberately
  left alone. `#accounts-list` becomes two columns at 1500px and three at 2000px, the add form is
  capped at 460px there, and the hero's text keeps a 720px measure — so the added width carries
  the chart and the cards rather than one very wide form row. `daily_accounts`, account ids and
  shapes, sync, history and every total are byte-identical; opening Accounts still writes nothing.

## Tech stack, hosting, structure

- Vanilla HTML/CSS/JS. **No build step, no bundler, no package.json, no npm scripts.**
- Entry point `index.html`, loads NINE CSS files in a fixed cascade order (do not reorder the
  `<link>` tags; new ones are appended, never inserted) and TWO scripts: `js/nutrition.js`
  (~340 lines — the food catalogue, the day log and the Nutrition tab) then `js/app.js`
  (~27,600 lines, everything else). Both are plain `<script defer>` in one global scope. The
  "all app logic in one file" claim in this doc was stale for a long time after nutrition.js
  was split out, and both line counts have gone stale before — `wc -l` and
  `grep rel="stylesheet" index.html` rather than trusting them.
- PWA: `manifest.json` + `service-worker.js` (cache-first fetch handler).
- External deps loaded from CDN, no local copies: Chart.js (cdnjs), Tabler Icons (jsdelivr),
  Google Fonts (Manrope + Space Grotesk), Firebase compat SDK.
- Repo: `github.com/SourGitS/daily-app` (renamed from `workout-tracker` 2026-08-09).
- **Hosting/deploy: GitHub Pages serving `main` directly.** There is no CI, no staging
  environment, no PR review gate found in this repo — pushing to `main` **is** the deploy.
  Live at `sourgits.github.io/daily-app`.
- **Run locally**: no dev server config exists. Serve the folder statically (e.g.
  `npx serve .` or `python -m http.server`) and open `index.html` — anything that serves
  static files over HTTP works; `file://` will break the service worker and Firebase auth
  popup origin checks.

## Finance setup and cadence (v369)

- Fresh Finance setup has no personal income sources, fixed bills or amounts. Missing
  category lists recover only ids evidenced by saved weekly fields/defaults; existing saved
  lists are preserved. Do not reintroduce the author's employers or memberships as defaults.
- Billing supports weekly, fortnightly, monthly and yearly. A current fixed charge's weekly
  equivalent comes from its billed `amount` and `cycle`; historical `fixRates` remain frozen.
  Empty amounts stay empty. Cycle changes retain the original billed amount.
- Income schedules use `payCycle`, `payDate` and optional `payAmount` in the existing income
  category blob. Legacy weekly weekday settings remain readable. Expected pay never creates
  deposits or weekly income. Unspecified schedules do not invent a payday.
- Read-time `_budgetType` tags are non-enumerable and never enter storage/backup/sync JSON;
  billing metadata retained after moving a category out of Fixed is inactive there.
- Category sections may be empty. Archiving the last category preserves historical amounts;
  deletion keeps the existing warning and stored weekly fields.
- Regression checks: `tests/finance-cadence.test.cjs`; `tests/sync-browser.html?fresh` checks
  a new synthetic account, and the default fixture checks restoration of saved Finance data.
  These fixtures do not replace a real Firebase fresh-profile test before release.

## Firebase

Config lives in plaintext at the top of `js/app.js` (lines ~4–13) — this is normal for a
Firebase **web** client key (it's not a secret; access control is enforced by the database
rules below, not by hiding this value). Project: `workout-tracker-5dd55`.

- **Auth**: Google Sign-In only, via `firebase.auth.GoogleAuthProvider()` and
  `signInWithPopup` (not redirect) — see `handleAuth()` at `js/app.js:31`.
- **Database**: Firebase Realtime Database (not Firestore). Root ref pattern is
  `users/<uid>/<path>`.
- **Storage**: no Firebase Storage usage found — recipe/profile images etc. are not
  file-uploaded anywhere in this codebase.
- **Security rules** (`database.rules.json`, deployed via `firebase.json` /
  `firebase deploy --only database` — Firebase CLI, not part of the GitHub Pages deploy):
  ```json
  {
    "rules": {
      ".read": false,
      ".write": false,
      "users": {
        "$uid": {
          ".read": "auth != null && auth.uid === $uid",
          ".write": "auth != null && auth.uid === $uid"
        }
      }
    }
  }
  ```
  Each user can only read/write their own `users/<uid>` subtree. If you change these rules,
  they must be deployed separately with the Firebase CLI — editing the JSON file alone does
  nothing to the live database.
- **Data model**: `localStorage` is the source of truth on-device; Firebase mirrors it only
  when signed in. Two sync mechanisms coexist:
  - **Keyed collections** (sessions, weights, savings log) — synced item-by-item under their
    own Firebase path, keyed by id/date.
  - **Blob stores** (most simple settings: budget data, profile, personal info, habits,
    budget defaults, exercise library, training split, kitchen data, etc.) — synced as a
    `{v: <JSON string>, t: <ms timestamp>}` envelope under `users/<uid>/<path>`, compared by
    timestamp. Registered dynamically in `SYNC_BLOB_REG` (`js/app.js:149`) as each store's
    listener attaches — **do not hardcode a second list of sync paths anywhere**; a store
    that isn't in `SYNC_BLOB_REG` will sync fine day-to-day but silently be skipped by a full
    restore (`restorePushToCloud()`, `js/app.js:5163`).
  - Newer-timestamp-wins is the general conflict rule. Budget week data instead **merges**
    per-week (`mergeBudgetWeeks()`, `js/app.js:92`) since weeks are never deleted, so a union
    is safe and a stale device can't wipe a different week than the one it touched.
  - **Weekly Review** adds two stores, and they use the two different mechanisms deliberately:
    - `daily_review_plan` → `reviewPlan` is one config blob on the ordinary timestamped
      listener (`syncBlobListen`), so it self-registers in `SYNC_BLOB_REG`.
    - `daily_reviews` → `weeklyReviews` is a **keyed collection** (one child node per Monday
      week key), attached by `wkrAttachSync()` and merged per record by `wkrMergeReviews()` —
      union, newer `updatedAt` wins, ties keep the cloud, same rule as `mergeBudgetWeeks`.
      Writes go to `ref.child(week).set(...)`, never to the whole node, so a device that has
      only ever reviewed one week cannot replace the others. Because it is keyed rather than a
      blob it is NOT in `SYNC_BLOB_REG`, so it needs its own explicit line in
      `restorePushToCloud()` — it has one, next to the Journal's, for exactly the reason the
      Journal's exists (without it a restore never reaches the cloud and the reload that
      follows silently replaces the restored data with the older cloud copy).
    Neither store is written during boot: the review plan stays absent until the user finishes
    setup, and a review record is created only on a meaningful edit — opening the screen must
    never leave a blank review behind.

## Known bugs / risk areas

### Google sign-in inside embedded/in-app browsers
Google refuses to render its OAuth popup inside in-app WebViews (ChatGPT, Instagram,
Messenger, Facebook, Line, Twitter/X, WhatsApp, Snapchat, LinkedIn — and any iOS in-app
WebView, which reports Safari's engine but omits "Safari" from the UA string). The popup opens
blank and never resolves. This is Google's behavior, not an app bug, but it used to strand
users on a spinner forever because `handleAuth()` ended in an empty `.catch()` that swallowed
every rejection.

**Status: mitigated, not eliminated.** `isEmbeddedBrowser()` (`js/app.js:55`) detects the
known UA patterns up front and `authErrorMessage()` (`js/app.js:43`) turns Firebase auth error
codes into an actionable message ("open Daily in Safari or Chrome"), with a 12s watchdog for
the case where a blocked popup hangs without ever rejecting. This is UA-sniffing against a
fixed list — a new embedded browser (or a UA string that changes upstream) will not be
detected and will silently fail again until someone adds it to the regex in
`isEmbeddedBrowser()`. If a sign-in failure report comes in, check `navigator.userAgent` from
the affected device first.

### Cloud data appearing reset/missing after sign-in (fixed, but read the mechanism before touching sync)
Multiple related incidents, most recently commit `9f151a2` (2026-08-25, "URGENT: stop a fresh
device overwriting cloud data on sign-in"). Root cause: `lsSave`/`lsSaveTS` stamp every write
with `Date.now()`, and the app performs writes **during boot** — default seeding
(`splitCfg()`) and several one-time migrations all save as they run. On a fresh device with no
data, those boot writes stamped local *defaults* with the current time; signing in then ran
the timestamped sync listeners, which resolve by age, so the fresh device's seconds-old
defaults beat the real cloud data that was actually days old — silently replacing a user's
training split and budget categories with blank defaults.

Fix: a `_bootPhase` flag (`js/app.js:209`) makes writes during init keep whatever timestamp
the store already had (0 if never edited on this device) instead of stamping `Date.now()`, so
boot-time defaults can never outrank a genuine edit synced from elsewhere. `_bootPhase` clears
once init finishes, on both the success and failure path, so an init error can't strand a
device permanently unable to win a sync conflict.

**This is the load-bearing invariant for the whole sync system**: anything that writes during
app init/boot MUST go through `lsSave`/`lsSaveTS` (or otherwise respect `_bootPhase`/
`stampFor()`), never write with a raw `Date.now()` stamp directly. This exact class of bug
(untimestamped or wrongly-timestamped writes silently overwriting newer cloud data) has
recurred at least three times in this repo's history (`a86d2c2`, `7fb9395`, `9f151a2`) — treat
any change touching boot-time writes, migrations, or default-seeding as sync-sensitive by
default, even if the change looks unrelated to sync.

A related fix, commit `8a53cd8` ("Restore: make importing a backup authoritative over the
cloud"): restoring a backup writes old `_ts` values from the backup file, which used to lose
the restore on the very next sync (cloud looked newer than the just-restored data). Restored
keys are now re-stamped to "now" so the restore wins.

## Auth-related changes already made (most recent first)

All committed to `main`, all in `js/app.js` unless noted:

| Commit | Summary |
|---|---|
| `9f151a2` | Stop boot-time default writes from outranking real cloud data on sign-in (`_bootPhase`). |
| `4d143fb` | `handleAuth()` no longer swallows errors; added `authErrorMessage()`, embedded-browser detection, 12s watchdog. |
| `04059c6` | Added a "sign in" option on the onboarding welcome screen (previously sign-in was buried at step 6 of 7). Dismisses onboarding on successful restore rather than calling `finishOnboarding()`, which would otherwise overwrite the restored data with onboarding answers. |
| `8a53cd8` | Backup restore re-stamps timestamps to "now" so a restored file wins the next sync instead of being overwritten by cloud. |
| `9b6a3ee` | Backup restore also accepts pasted text, not just a file upload; shares the same restore path (and therefore the same timestamp fix) as the file picker. |

No changes to the Firebase project config, OAuth client, or `database.rules.json` are in this
list — auth work so far has all been client-side error handling and sync-timing fixes.

## Data-preservation rules — do not violate without explicit approval from Francois

- **Never write a boot-time/migration/default value with a fresh `Date.now()` stamp.** Use
  `lsSave`/`lsSaveTS` and respect `_bootPhase`. This is the exact bug class in `9f151a2`,
  `7fb9395`, and `a86d2c2` — three separate incidents.
- **Never add a new sync-relevant `localStorage` key without registering it** the same way
  existing blob stores are (through `syncBlobListenTS`/`SYNC_BLOB_REG`, or the keyed-collection
  pattern for arrays). An unregistered store will not be reachable by `restorePushToCloud()`
  and will silently be dropped from every future backup/restore.
- **Never replace a synced store wholesale** unless the operation is explicitly a restore
  (i.e. the user has said "this file is the truth"). Ordinary syncs must merge/compare by
  timestamp, not overwrite. Budget week data specifically must stay merged per-week, not
  blob-replaced — see `mergeBudgetWeeks()`.
- **Never silently drop or downgrade the Firebase security rules** (`database.rules.json`) to
  something more permissive to work around a bug — the `.read`/`.write` scoping to
  `auth.uid === $uid` is the only thing stopping one signed-in user from reading another's
  data.
- **Never bump the service worker cache name without a real content change**, and always bump
  it (`CACHE_NAME` in `service-worker.js`) when shipping any change to a cached asset — the
  fetch handler is cache-first, so a same-name deploy reaches nobody who already has the app
  installed to a home screen.
- **Treat any change to boot sequencing, migrations, onboarding-finish, or restore/backup code
  as sync-sensitive by default** — verify against a fresh (no local data) profile signing into
  an account that already has cloud data, not just against a single already-synced device.

## Coding conventions

- No semicolon-free style, no ES modules — everything is global-scope functions/consts in one
  script, loaded via a plain `<script defer>` tag.
- Functions and localStorage keys use short prefixes by feature area: `kit*`/`daily_kitchen*`
  (Kitchen), `bud*`/`daily_budget*` (Budget), `wt_*` (workout/legacy keys), `acct*`/
  `daily_accounts` (Accounts), `ob*`/`.ob-*` (onboarding). Follow the existing prefix for the
  area you're touching rather than inventing a new one.
- Comments are sparse and reserved for **why**, not what — matches the existing style; don't
  add explanatory comments for self-evident code, but do explain non-obvious constraints (sync
  timing, iOS quirks, a past bug this code prevents).
- Shared card UI vocabulary exists in `css/kitchen-extras.css` (loads last, wins cascade ties)
  — `cardHeader()`, `CARD_ICONS`/`cardIcon()`, `.card-hd`/`.card-fig`/`.card-shape`/`.card-cap`,
  `.card-bar`, `.card-split`, `sparkline()`. Use it for any new card rather than hand-rolling
  another header/figure pattern — see `CLAUDE.md` for the full anatomy if adding one.
- `js/app.js` sometimes builds CSS class names via string concatenation (e.g. `` `kit-card
  kit-c-${category}${sel}` ``) — grep for concatenation patterns, not just literal class names,
  before renaming/removing a CSS class.
- Full design-token list, navigation structure, and per-area layout history/gotchas (Home's
  2-column desktop grid, status-bar safe-area handling, the three separate collapse/expand
  systems, etc.) are documented in `CLAUDE.md`, not repeated here — read it before doing
  layout or CSS work outside a small, obviously-scoped fix.

## Recipe import and the ingredient-unit bug

- Recipes are imported by **paste only** — there is no file upload or backend endpoint. An
  assistant (Claude, ChatGPT, etc.) is given the schema via `kitBuildExportText()`
  (`js/app.js:12472`) or independently produces matching JSON, the user pastes it into
  Kitchen → Recipe Book → Import, and `kitParseImport()` (`js/app.js:12397`) validates it
  strictly — a bad paste is rejected with a specific error, never half-applied.
- Import schema: `{recipes:[{name, emoji, category, servings, description, cookTime,
  ingredients:[{name, amount, unit}], steps, tags, calories, protein, carbs, fat}]}`. `category`
  must be one of `breakfast|lunch|dinner|dessert` (defaults to `dinner` if invalid). `unit`
  must be one of `KIT_UNITS` (`g, kg, ml, L, cup, tbsp, tsp, piece, oz, lb`) **or `""` for a
  countable ingredient** (e.g. "4 salmon fillets") — `""` is a valid, deliberate value, not a
  missing one.
- **Ingredient-unit bug (fixed in `19d1623`, 2026-08-25)**: the recipe editor's unit `<select>`
  only ever offered the options in `KIT_UNITS`. Two failure modes:
  1. A countable ingredient (`unit:""`) has no matching `<option value="">`, so nothing in the
     dropdown is actually selected and the browser silently defaults to the first option
     (`g`) — opening and saving the recipe **without touching the unit field at all** silently
     rewrote it to grams.
  2. `KIT_UNITS` was missing `kg` and `L` entirely, even though two of the preloaded recipes
     use them — same failure, wider blast radius.

  Fix, in `kitFormAddIng()` (`js/app.js:12616`): the ingredient's own current unit is always
  injected into the `<select>` as an option, even if `KIT_UNITS` has never heard of it, so
  nothing already saved can be swapped out just by opening the editor. `kg` and `L` were also
  added to `KIT_UNITS` itself. **If you touch `kitFormAddIng`, `KIT_UNITS`, or the recipe
  editor's save path again, re-verify this specific case**: open an existing recipe with a
  countable ingredient (or a `kg`/`L` ingredient), save without changing any unit dropdown,
  and confirm the stored unit is unchanged.

## Multiple pantries and pantry-aware shopping

- `kitchen_pantry` / Firebase path `kitPantry` remains one timestamped synced blob. Its current
  shape is versioned (`schemaVersion: 2`) and contains `activePantryId`, pantry `order`, and a
  `pantries` object. Pantry IDs are stable and independent of editable names; every pantry owns
  its own explicit item map. Never make missing catalogue entries appear implicitly — a new
  pantry created with “Start empty” must remain genuinely empty.
- `kitPantryLoad()` normalises current data and losslessly migrates the legacy single item map
  into the stable `pantry_home` location named Home. Built-in and custom item metadata/statuses
  are made explicit. Boot seeding and migration go through `lsSave` while respecting
  `_bootPhase`; do not restore the old raw `localStorage.setItem('kitchen_pantry', ...)` write.
  The same normalisation runs when legacy data arrives later through the Firebase listener.
- `kitShopComputePlan()` is the single classification path for Shopping, Home and AI context.
  It combines recipe quantities first, then matches against the active pantry. In-stock matches
  are informational “Already in [name]” rows and do not count as shopping. Low/Out matches are
  one Pantry-needs row carrying any recipe quantity requirements. Untracked ingredients and
  manual rows remain things to buy; manual rows are never suppressed by a pantry match.
- Ingredient matching is exact-first and conservative. `kitPantryCanonicalName()` removes only
  known display parentheticals and applies the explicit `KITPANTRY_ALIASES` map. Do not replace
  this with substring/fuzzy matching: onion vs spring onion and ground coriander vs coriander
  leaves are deliberate non-matches.
- `kitchen_shopping_checked` is a versioned map partitioned by pantry ID. Existing flat checked
  keys migrate into Home. Generated/manual checked rows must always be read and written through
  the pantry-aware helpers so state cannot leak when switching locations; deleting a pantry
  removes only its checked namespace.
- `daily_pantry_ui` remains device-local and excluded from sync/backup. It stores presentation
  preferences only, including filters, collapsed categories and the stocked-section disclosure.

## Testing / release checklist

**Isolated Node tests live in `tests/`; there is no linter config or CI pipeline.**
Run `node --test tests/*.test.cjs` plus local browser verification before every push to `main`
(which is the deploy).

Before pushing to `main`:
1. Serve the folder locally (see Run locally, above) and open it in a browser — check the
   console for JS errors on load.
2. Exercise the specific feature you changed end-to-end, including its empty/edge states.
3. **If you touched anything sync-related** (boot writes, migrations, onboarding finish,
   backup/restore, any `lsSave`/`lsSaveTS`/`SYNC_BLOB_REG` call site): test against a signed-in
   account with real cloud data, from a "fresh" profile (clear localStorage or use a private
   window) — not just from an already-synced device. This is the scenario every past sync
   incident was missed by testing only the common case.
4. **If you touched anything in `js/app.js`, `index.html`, or the CSS files**: bump
   `CACHE_NAME` in `service-worker.js` to a new value and update the version comment above it.
   A same-name deploy will not reach anyone with the PWA already installed.
5. Check both light and dark theme if the change touches colour/CSS.
6. Check mobile viewport (this is primarily a phone PWA) in addition to desktop if the change
   touches layout.
7. Francois is not a developer. When an implementation brief is useful, deliver it plainly in
   the conversation with clear scope and an eyeballable verification checklist. Do not save or
   number a prompt file unless he explicitly asks for a reusable repository artifact.

No staging environment exists — a push to `main` is live immediately at
`sourgits.github.io/daily-app`.

## Workout hub (Log)

Log holds Today / Splits / Exercises / History. **Today is a briefing, and
`logTodayBrief()` decides what it says** (v330). Read this before touching either:

- **One canonical reader, four states.** `suggestDay()` answers "which rotation day is NEXT"
  and advances the moment a session is saved; `S.dayIdx` answers "which day is loaded in the
  logger" and `saveSession()` does not move it; a session dated today is a third fact again.
  Combining them by hand is how the overview came to say "Session saved", print the name of the
  next rotation and open a third thing. `logTodayBrief()` resolves, in precedence order:
  **in progress** (a MEANINGFUL draft → the draft's actual `S.dayIdx`, outranking a session
  saved earlier the same day), **saved today** (the record's own `sessionType`, figures and
  `completed` flag, with the next rotation named on a separate line — a partial save is *Saved
  today*, never *Completed today*), **ready** (`suggestDay()`, and the action opens exactly that
  day), **no usable exercises** (offer split setup, never an empty logger).
- **A meaningful draft** is a running timer, a completed check, an entered weight or rep value,
  a session-only exercise or a typed note. Merely opening the logger — which initialises one
  blank working row per exercise — is not one. **And it only outranks a session already saved
  TODAY when it has moved since that save**: `saveSession()` clears `wt_setdata` but leaves the
  entered sets on screen so a partial workout can be carried on, so the sets that produced the
  record are not a newer workout. `logDraftTouchedSinceSave()` first checks for a non-empty
  trimmed `S.sessionNote`, a new `S.sessionStart` or non-empty `S.sessionAdds` — all explicitly
  cleared by `saveSession()` — then reads today's `wt_setdata` for set/check changes. A note
  alone need not recreate that marker. The reader never writes; note keystrokes stay unchanged.
- **A retained partial workout has a guarded route back (v333).** The saved hero keeps
  **View in history →** primary. **Continue saved workout →** appears only for today's latest
  record with `completed:false` when `logCanContinueSaved()` finds the same day index/type,
  a complete current logger row map (no missing or orphan rows), and meaningful sets matching
  the saved exercise names, order and numeric weight/reps/set types. It uses the save path's
  normalisation only to establish continuation eligibility; it does not replace the draft
  tie-break. A matching rotation index or blank rows alone prove nothing. Completed records,
  missing retained data and ordinary reloads without a matching draft get no action.
  `logContinueSavedWorkout()` revalidates before opening the existing logger: no day init,
  clearing, timer start or storage write. Merely opening and returning stays **Saved today**;
  a meaningful edit then becomes **In progress** through the existing reader. No draft is
  reconstructed from history or persisted by this action. Saving again keeps the existing
  append semantics: it creates another record and leaves the earlier save intact.
- **A historical planned total is NEVER reconstructed.** A session records its performed
  exercises, working sets, duration, effort and `completed` flag; it does not snapshot how many
  exercises were planned at the time. Deriving that from the current program at the record's
  `dayNum` meant editing the program silently rewrote an old partial workout's progress. A
  partial save therefore shows only recorded facts — no "X of Y", no percentage, no bar — and
  only a `completed` record shows a full progress state, from its own exercise count. Do not
  reintroduce `plannedCount`, and do not backfill one onto old records or into
  `saveSession()` to support a presentation.
- **The reader is PURE.** It writes nothing, seeds nothing, migrates nothing and never sorts
  `S.sessions` in place; `logRecentSessions()` sorts a clone. Browsing the overview performs
  zero localStorage writes, and a test asserts it.
- **Home reads the same helper.** `renderHome()` must not recompute training state — that
  second calculation is what let Home and Log describe the same session differently. Home opens
  Log › Today's OVERVIEW and must never bypass it or begin a workout.
- **`logOpenPlannedDay()`, not `selectDay()`.** `selectDay` resets the rest timer, dismisses
  the post-save prompt and writes over the loaded day — it means "discard this workout". The
  new helper initialises the advertised day ONLY when there is nothing meaningful to lose, so
  Continue can never erase a draft.
- **Progression targets come from `poShouldIncrease()` and nothing else**, in kilograms only
  where `exerciseMetricInfo().kind === 'load'`. The step is the shared `PO_STEP_KG`. The
  "Last:" line uses `lastWorkingSetsFor()` + `exerciseUnit()` + `fmtLoggedSet()` — the logger's
  own readers — so timed, bodyweight, assisted and legacy movements read honestly.
- **Weight and the "3 / 7 days" consistency score are gone from Log.** Weight is Stats › Body's
  subject; seven training days was never a goal anyone set. Last 7 days states sessions, days
  trained and logged time, and invents no score, target, warning or advice.
- **Log Overview vs Stats › Training:** the overview is a briefing about now — what to train,
  what to prepare for, this week's facts, the last few sessions. Longer-term analysis, charts
  and per-exercise progression belong to Stats › Training and must not migrate here.

### Split picker (v336)

- **Visible Splits, internal `program`.** The Log tab, navigation links, overview setup action
  and Settings destination say Splits. `LOG_TABS.program`, existing DOM IDs,
  `#log/program`, `logGoto('program')` and compatibility helpers stay unchanged.
- **One compact picker and one preview.** `renderLogProgram()` leads with Current split and
  Edit split, then Your splits with Create split and Import. The current live split remains
  usable without a saved copy. `logSplitRotation()` reads the schedule in order, including
  repeated days. `logProgSelect()` opens `#view-split-preview`; it never applies or saves.
  Closing preserves the collection's scroll position and in-memory selection. Preview, menu,
  pending decision and return-focus state live above `init()` and are never persisted.
- **In use means an actual configuration match.** `logActiveProgram()` filters through the
  existing `planAppliedState()` comparison first, then chooses one match by `lastAppliedAt`,
  `activePlanId` as a tie-break, and original order. Neither selection nor the stored ID can
  make a mismatching split active. Identical copies get one collection marker; their previews
  may both say Currently in use because either has the same configuration. The comparison
  remains `planCfgFingerprint()` (day/exercise names and order plus schedule); it does not
  compare planned-set counts or other metadata. Do not add a second comparison or active store.
- **Applying owns the workout decision.** `plansApply()` uses `logConfirmSplitChange()` before
  changing a different split. Protection is `logDraftIsMeaningful()` plus the existing
  saved-today/post-save tie-break, so retained saved sets alone do not demand discard, while
  a new note, timer, session-only exercise or set marker does. Keep current workout cancels
  without changing any draft field. Discard workout and switch invokes the pending apply;
  the saved target is re-read and validated before any reset. `logResetWorkoutForSplit()` uses
  `initDay()` with the clamped current index, clears `wt_setdata` and resets the rest timer and
  post-save UI. It does not save a blank draft or touch workout history, swaps or customisations.
  Editing the live split uses the same guard when saving a changed configuration.
- **Create is an isolated editor draft.** `openNewSplitEditor()` uses the existing editor in
  new mode. Cancelling leaves the live split, saved splits and staged custom exercises alone.
  Save uses `plansSaveNewSplit()` to add a named saved split; it does not activate it. Save as a
  new split reuses the current-split workflow. Update saved copy is an explicit menu action.
- **Existing stores, explicit management.** Rename, duplicate, update, delete and import use
  `savePlans()`; application uses `saveSplit()`. Duplicate deep-clones nested data and obtains
  a new collision-free ID. Deleting a saved copy preserves the live split and history. JSON
  import adds to the collection without applying; an ID collision creates a new copy instead
  of replacing an existing record. Older workout formats remain viewable and manageable but
  cannot be applied to the logger. HTML documents remain in Plans. No key, migration, sync
  registration, timestamp safeguard or backup/restore contract changes for this presentation.

Three more things a future change must not undo:

- **No migration, and none is needed.** Saved splits and imported HTML plan documents share the
  existing `wt_plans` store and are separated at render time (`planIsWorkoutSaved()` vs
  `type==='html'`). Nothing was rewritten, moved between stores or deleted. The retired Plans
  streak's `streak` field is still stored and simply never read — removing it would BE a
  migration. Each view's selection (`logProgSel`, `plansDocSel`) is in-memory so that merely
  browsing a split cannot write to a synced store.
- **Hub state is declared above `init()`** (beside `NAV_ORDER`). `init()` calls `setView()` to
  restore a `#hash` view, and `setView` reads `logTodayView`; `let`/`const` do not hoist, so a
  late declaration aborts boot with a TDZ error for anyone reloading on a hash.
- **`setLogTab()` must not call `scrollIntoView()`.** Log is a `.swipe-panel` in the transformed
  `#swipe-deck`; it nudges the strip's own `scrollLeft` by a measured rect offset, like
  `setStatsTab()`.

Exercise Library and Workout history no longer have overlay wrappers. `openExerciseLibrary()`
and `openWorkoutHistory()` navigate to their Log section, so every existing caller — the
sidebar, the hamburger, Home's recent-sessions card, Stats evidence, the Journal day context —
keeps working against one copy of the markup. `Settings > Training setup` keeps its persisted
`training` key and its visible row, and opens Log > Splits.

## The Food hub, and Stats back in the deck (v321)

Kitchen and Nutrition became ONE top-level destination, **Food**, and the slot that freed went
back to Stats. The phone's bottom nav is **Home · Budget · Log · Food · Stats**, with Log still
in the centre. Presentation and routing only — nothing about the data moved.

- **`NAV_ORDER = ['home','budget','log','food','stats']` IS the deck**, and
  `#view-*{order:n}` in `css/layout.css` must agree with it position for position. A
  disagreement gives you a tab you can tap but not swipe to. `tests/food-nav.test.cjs` asserts
  both, and that the bottom-nav buttons match in order.
- **Stats is a `.swipe-panel` inside `#swipe-deck` again**, not an `#app-main > section`. One
  copy of the markup; every section (Overview, Review, Training, Body, Nutrition, Finance)
  behaves as before and `statsSubTab` still remembers the last one. Its **evidence overlay
  stays OUTSIDE the deck** — `position:fixed` resolves against the nearest transformed
  ancestor and the deck has one, so an overlay moved inside it would be positioned against a
  500%-wide box (verified: the evidence screen measures top 0 / left 0 / full viewport width).
  `#view-stats` was also removed from the landscape overlay-padding list in
  `kitchen-extras.css`, since deck panels take their padding from `.swipe-panel`.
- **Food state is IN MEMORY and must stay that way.** `foodState.tab` names the primary
  section, `foodState.todayView` names `overview` or `log`, and `foodOverviewState` holds recipe
  filters and a comparison recipe ID. A fresh session opens Today's overview; within a session,
  leaving and returning through the Food button remembers the last
  primary section. Persisting it would be a boot-time write, which is the `_bootPhase` trap
  above. It is declared beside `NAV_ORDER`, well above `init()`, for the same TDZ reason the
  Log hub's state is: `init()` restores a `#hash` through `setView()`, `setView()` reads
  `foodState`, and `const` does not hoist. `js/nutrition.js` still loads FIRST and must never
  read it at load time — its calls are all inside functions.
- **One central legacy mapping, not two screens kept alive.** `NAV_VIEW_ALIAS`
  (`nutrition`/`kitchen` → `food`) and `FOOD_LEGACY_ROUTES` feed `navResolve(view, sub)`, and
  `setView()` applies the alias as its FIRST statement — before the history push — so
  resolving an old destination writes one canonical Food entry, never an intermediate one for a
  screen that no longer exists. Verified by direct-link reload: `#nutrition` → Food › Today
  › food log (`#food/log`), `#kitchen` → Food › Recipes (`#food/recipes`), `#kitchen/pantry` → Pantry,
  `#nutrition/foods` → Today + Food library, `#nutrition/recipes` → Recipes + Nutrition Review.
- **Today is an overview with one secondary logger (v334).** `#food` opens the overview;
  `#food/log` opens the existing `nutRender()` / `#nutrition-main` logger. `foodOpenLog()` and
  `foodOpenOverview()` switch the two mounts through `foodSetTodayView()` without storage writes.
  `openFoodToday()`, `nutOpen()`, Home's calorie actions, the sidebar Food log row and legacy
  Nutrition links intentionally open the logger, including entry highlighting. Back and Forward
  restore the active Today screen. Selecting the primary Today tab opens its overview.
- **Food library and Nutrition Review are peer overlays**, using the same `.app-overlay` +
  `.detail-topbar` shell as the Stats evidence screen, registered in `APP_PEER_OVERLAYS`. They
  are NOT in `NAV_NO_ROW_OVERLAYS`: each lights its own sidebar row (`nut-foods` /
  `nut-review`) while the pinned **Food** item stays lit. Local shortcuts return to their origin:
  Nutrition Review opened from Today returns to the overview, and Food library opened from the
  logger returns to the logger. Sidebar and legacy routes use canonical parents (Today / Recipes).
- **`updateKitFab()` now means Food › Recipes only** — never Today, Shopping, Pantry, a
  supporting screen, an open sheet/form/import/cook overlay, or another view.
- **Renamed, and only what the structure required**: `kitSetTab()` and `kitRender()` survive as
  thin delegates (`foodSetTab` / `foodRefreshActive`), `nutSetTab()` survives as the
  old-sub-tab shim, `nutRender()` still renders the day log into the unchanged
  `#nutrition-main`, and `nutRenderFoods()` / `nutRenderRecipes()` just target their own panes.
  `nutTab` is retired (nothing read it once the strip merged). Every `nut*`/`kit*` storage key,
  Firebase path and DOM id is untouched.
- **Sync dispatch, not sync contract.** Listeners now ask `foodShowing(section)` instead of
  `S.view==='kitchen'/'nutrition'`, and also refresh an open supporting screen. No listener,
  merge rule, registration or timestamp behaviour changed. `foodRenderToday()` dispatches to
  the overview or logger; incoming nutrition refreshes must use `foodRefreshToday()`, never
  render the logger over the overview. Recipe, target, pantry and shopping refreshes follow the
  same active-screen dispatch. The overview keeps its search and filter DOM nodes alive during
  refresh, and retains comparison selection by recipe ID until that recipe disappears.

### Food overview readers and preservation (v334)

- **The overview remains useful without logging.** Mobile order is chooser, recipe options,
  calorie goal, shopping, food-log summary. Desktop uses independent main and supporting
  columns. Filters are optional user choices, default to all categories and never change the
  Recipes section's own search/filter state. There is no saved meal plan or new nutrition engine.
- **Recipes use canonical values.** `foodOverviewRecipe()` reads `kitResolve()` for the default
  protein option and per-serving nutrition; `nutRecipeState()` is the existing provenance reader
  (`kitNutritionState()` does not exist). Never divide calories by recipe servings again or use
  unaccepted `nutritionCalculation.perServing` suggestions. Missing values stay unknown; partial
  review and manual/calculated distinctions stay visible. The advertised option is passed to
  `kitOpenDetail(id, optionId)` and `kitStartCooking(id, optionId)`. Invalid options are not offered
  for cooking. `foodOverviewMinutes()` accepts reliable duration forms only; a protein-step time
  is labelled separately and does not establish a whole-recipe cooking time for a ceiling.
- **Comparison is not intake.** `nutTarget()` supplies the existing daily target. Comparing a
  recipe states one serving's kcal and percentage of that target; it never changes servings,
  writes a food entry, derives a remaining allowance or invents a target. `nutDaySummary()`
  supplies the compact food-log summary. Its `complete` status means recorded entries have
  known calories, not that the day's intake was fully logged. No on/off-track or exact remaining
  intake claims belong here.
- **Shopping uses the same classification and count as Shopping.** `kitShopComputePlan()` and
  `kitShopCountLeft(plan)` supply the active pantry, things-to-buy count and first three rows.
  Pantry needs count; checked normal rows and informational stocked rows do not. In-stock status
  proves neither enough quantity for a recipe nor that the user can cook it now. Shopping recipe
  selections are not today's meal plan. Browsing changes no pantry/check namespace.
- **Recipe/cook overlays return to Today.** Today detail always uses the existing overlay,
  including desktop and landscape (`.kit-detail-from-today`); Recipes retains its split pane.
  Closing detail or exiting cooking reveals the original screen with filters/comparison intact.
  Starting from Today ignores stale scaling in a hidden recipe detail; a deliberate visible
  detail's serving choice still applies. Viewing and cooking never automatically log food.
- **No new storage, migration or schema.** Overview browsing, filtering, comparison, opening
  the logger and returning write nothing. Preserve recipe IDs, protein options, ingredient units
  including `""`, `kg` and `L`, manual values and explicit calculation acceptance, historical food
  snapshots, active pantry/check namespaces, all sync keys/paths and boot/restore behavior.

## Weekly Review (Stats → Review)

Opt-in review of one finished week against a saved weekly plan. `wkr*`/`WKR_*` in
`js/app.js`, `.wkr-*` in `css/review.css`. Full design rationale is in `CLAUDE.md`; the
safety-critical parts:

- **It never writes to existing data.** Money is read through the canonical Finance readers
  (`statsWeekParts`, `weekIncome`/`weekIncomeKeys`, `varCatAmount`, `weekSavedAmt`,
  `weekLeftover`) and nothing here recomputes a figure one of those already answers.
  Completing a review writes the review record only — the budget week's saved/finished state,
  its transactions, accounts and the training Plans screen are untouched.
- **A completed review is frozen** against the plan (`planSnapshot`) and the figures
  (`actualSnapshot`) as they stood. Editing the plan later cannot rewrite it. When Budget
  moves underneath a completed review, a banner offers the explicit
  `wkrRefreshActuals()` — which re-takes the actuals only and leaves `planSnapshot` alone.
  Never make that automatic.
- **The prefix is `wkr`, not `wr`** — `.wr-row*`/`.wr-chip*` belong to Home's Week in review
  card and `css/review.css` loads after the file that styles it. See `CLAUDE.md`.
- **Daily AI handoff sends nothing.** `wkrAskDailyAI()` seeds `aiHubState` (a `review` scope,
  the week as a custom range, a review-specific request) and opens the existing Ask AI screen;
  the user still has to press Copy there. No API, no key, no automatic transmission.
- **The presentation was rebuilt in v322 and the numbered local rail is gone.** One compact
  header (title / week `<select>` / review-status chip / horizontal section row) at every width,
  a landing that leads with the selected week's figures beside a COMPACT dated next-week
  summary, insights with a prominent figure and a methodology disclosure, and everything
  left-aligned on the Stats canvas at `--wkr-measure` (880px) except the landing
  (`--wkr-canvas`, 1240px). Retired: `.wkr-rail*`, `.wkr-tab-n`, `.wkr-tab-d`, `.wkr-tab-c`,
  `.wkr-mainhd*`, `rev-railed`, `--wkr-rail-w`, `--wkr-gap` and `WKR_SECTIONS[].desc`.
  Design rationale and the traps are in `CLAUDE.md`; the ones that bite here:
  `wkrSetSection()` must keep flushing pending edits and must never call `scrollIntoView()`
  (`#view-stats` is a `.swipe-panel` in the transformed deck — use `segScrollToTab`), and its
  DOM lookup is guarded on `document.querySelector` being a FUNCTION because the Review
  regression suite runs these helpers against a stub document. `tests/review-presentation.test.cjs`
  guards the retired rail, the `.rev-list` cascade and the visible/disclosed split.

## Current unfinished work

### Continue a retained partial workout — v333 (local, uncommitted)

The saved Log › Today hero now keeps **View in history →** primary and offers the secondary
**Continue saved workout →** only when `logCanContinueSaved()` verifies today's explicit
partial record against meaningful retained sets in a complete matching logger row map.
The guarded opener only displays that logger. Draft state, note input, save semantics,
session schema and persistence are unchanged; no historical draft is reconstructed.

Thirteen behavioral regressions bring `node --test tests/*.test.cjs` to **159/159**.
Eligibility, a non-mutating opener and saved-to-edited transitions are covered; syntax and
diff checks pass. `CACHE_NAME` is `daily-v333`.

**Local browser verification with production controls:** entered and saved a partial
workout, returned to **Saved today**, pressed **Continue saved workout**, and confirmed every
retained draft field was unchanged. Returning without edits stayed **Saved today**. Reopened
through the secondary action, typed only a note, and returned to **In progress**;
**Continue workout** preserved the note. A set edit also became **In progress**. Saving again
appended a second record with 60 kg × 7 while the earlier 60 kg × 8 record stayed intact.
Opening and browsing recorded **zero storage writes**. This production route resolves the
v332 verification limitation below; no temporary navigation control was used.

The secondary action was also absent after **Finish workout** saved a completed record,
after switching the logger to a different day with blank rows, and after reloading a saved
partial without a retained draft. The pure eligibility regressions separately cover blank
rows on the same rotation index. At **320px, 375px and 1440px in both themes**, the secondary
button stayed within the hero, measured 46px high, and had no clipped text or horizontal
overflow. Zero console errors across the local fixtures. Test instrumentation only counted
storage calls and compared draft snapshots; all workout navigation used production controls.

### Log post-save note tie-break — v332 (local, uncommitted)

`logDraftTouchedSinceSave()` now recognises a non-empty trimmed `S.sessionNote`, a new
`S.sessionStart` or non-empty `S.sessionAdds` before checking today's `wt_setdata`. These
fields are explicitly cleared by `saveSession()`, so their presence means the logger moved
since the save. Retained saved sets alone still resolve to **Saved today**; the existing
marker still covers set edits and completion toggles. No saved-record comparison, storage
write on note keystrokes, logger/save/schema/sync change or migration was added.

Six regressions bring `node --test tests/*.test.cjs` to **146/146**. The new note, timer and
session-add cases fail against the original helper and pass with the correction. Syntax and
diff checks pass. `CACHE_NAME` is `daily-v332`.

**Local browser verification:** used an invented split in an unsigned-in local origin.
Entered 60 kg × 8 in the real set inputs and saved a partial workout; the overview read
**Saved today**. Reopened the retained logger, typed only a new note, and returned through
**Workout overview**: **In progress**, with `wt_setdata` still absent, timer stopped and no
session-only additions. **Continue workout** retained the note in the textarea. Repeating
the original save without a post-save edit again read **Saved today**. Instrumented
`localStorage.setItem`/`removeItem`/`clear` recorded **zero writes and zero changed keys**
through overview navigation, reopening, note entry and Continue. Zero console errors.

**Historical verification limitation, resolved by v333 above:** the v332 saved overview
offered only **View in history**, with no route back to the retained logger. A temporary control
in the test server called the existing `logOpenSession()` solely to reopen it. Save, note
entry, return to overview and Continue used the real app controls. This test-only control
and storage instrumentation were not added to the repository.

### Log › Today: honest saved-session facts and Home's empty state — v331 (local, NOT pushed)

Three corrections to v330's overview, all in the state presentation. **No session schema,
storage key, migration, Firebase path or sync helper changed** — `saveSession()`'s record is
field-for-field identical and nothing was backfilled onto existing sessions.

- **`plannedCount` is removed.** It derived a saved session's denominator from the CURRENT
  program at the record's `dayNum`, which is not historical evidence — editing or replacing the
  program changed an old partial workout's displayed progress. A partial save now states only
  what the record holds (duration, exercises saved, working sets, effort): no "1 of 5", no
  percentage, no progress bar. A record whose canonical `completed` is true still shows a full
  progress state, from its OWN exercise count.
- **Home's empty state agrees with Log.** `state:'empty'` fell through to the `UP NEXT`
  eyebrow; it now reads `NO EXERCISES YET` / "No exercises configured" / *Set up program*, with
  the progress row, percentage and track omitted. Home's action still opens Log › Today's
  overview, and the overview's own action opens Log › Program. `.hero-flat` closes the bottom
  margin `.hero-meta` would otherwise leave dangling.
- **A draft no longer outranks the record it produced.** `saveSession()` clears `wt_setdata`
  but deliberately leaves the entered sets in `S.setData` so a partial workout can be carried
  on — so those sets kept reading as a meaningful draft and the overview said *In progress* the
  instant Save was pressed. `logDraftTouchedSinceSave()` breaks the tie by reading `wt_setdata`
  back (every set edit rewrites it); the reader stays pure. **This was found by the end-to-end
  save run**, which the v330 report listed as not performed — the in-memory fixtures could not
  see it.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture**
(invented split, exercise library and sessions — no real account signed into, read or written,
and no production Firebase data or deployed rule touched), including the END-TO-END save that
was missing before: opened the Ready workout through the overview's hero, typed weights and
reps into two of five exercises through the real `.set-kg` / `.set-reps` inputs, pressed the
existing **Save partial workout** button, and confirmed the written record
(`Push`, 2 exercises, `completed:false`, no `plannedCount`, `wt_setdata` cleared). Log and Home
then both read **"SAVED TODAY · Push · 2 exercises saved · 2 working sets"** with no fraction,
no percentage and no bar (`hero-progress-row` and `hero-progress-track` absent, `hero-flat`
applied). The Push day was then edited from 5 exercises to 7 through `saveSplit()` and the
saved summary was **byte-identical** on both surfaces. A fully completed workout (both
exercises ticked, `completed:true`) still reads **"COMPLETED TODAY"** with Home at 2 of 2 /
100%. An empty training day reads **NO EXERCISES YET / "No exercises configured" / Set up
program** on Home and Log, Home's action lands on the overview and the overview's lands on
Program. Read-only navigation recorded **zero localStorage writes and zero changed keys**; the
save and the program edit used their own existing write paths. 320 / 375 / 932-landscape /
1440 in both themes: `.hero-meta`'s bottom gap measures 0px with the progress omitted, the
action stays inside the card, nothing clipped, no page overflow. Zero console errors.
`node --check js/app.js` passes, `git diff --check` is clean, and
`node --test tests/*.test.cjs` → **140/140**, with eight new checks (no `plannedCount` on the
brief or in the code, no X-of-Y or percentage in the saved branch, a program edit not moving a
saved summary, completed still completing, Home's empty eyebrow and omitted progress, Home/Log
wording parity across all four states, the schema/store/sync audit, and the
draft-versus-just-saved tie-break in four configurations).
`CACHE_NAME` is `daily-v331`.

**NOT verified:** no real signed-in account, production Firebase data or deployed rule was
touched — the sync suites are isolated, so none of this is a cloud test, and the signed-in
fresh-profile check has still not been run (this change registers no store and performs no
migration). No physical device: phone and landscape layouts were checked at the equivalent
CSS-pixel viewport, so safe-area insets are inferred from the existing CSS. The post-save
weight and effort prompts appear after a save and were not separately exercised in this run.
**Nothing has been committed or pushed.**

### Log › Today rebuilt as the training overview — v330 (local, NOT pushed)

Presentation plus one new canonical READER. **No localStorage key, Firebase path, sync
registration, migration, boot write or save/restore path was added or changed** — audited, and
every logger, session and sync helper was byte-compared against the previous commit.

- **`logTodayBrief()` is the canonical training-state reader**, with `logDraftIsMeaningful()`,
  `logSavedToday()`, `logLastOfType()` and `logSessionSetCount()` beside it. Pure: no write, no
  seed, no migration, no in-place sort of `S.sessions`. The four states, their precedence and
  the meaningful-draft definition are in the Workout hub section above.
- **Home's session hero reads it too.** `renderHome()`'s own `type(S.dayIdx)` + `S.checked.size`
  calculation is gone; it now shares state, day name, exercise count, progress and the
  saved/active distinction with Log. Home still opens the overview and starts nothing.
- **`logOpenPlannedDay(idx)`** prepares the advertised day without `selectDay()`'s discard
  semantics — it initialises only when no meaningful draft exists and the logger is not already
  on that day.
- **v364: the state-aware hero and Last 7 days share one accent surface.** Current workout
  above history on phones; side by side on desktop and short landscape screens. The plan and
  recent sessions follow in independent `.lg-cols` columns, stacked on phones. Workout actions
  close the combined hero, after the history in DOM and reading order. Seven-day
  calculations, history links and workout actions are unchanged; rendering writes nothing.
  `#log-overview` retains its own landscape scroller because `#view-log` is `overflow:hidden`.
- **Removed, with an audit confirming no other caller:** `renderLogWeightCard()`,
  `logTodayWeight()`, `renderLogImprovementCard()`, `logImprovementSuggestions()`,
  `renderLogConsistencyCard()` (replaced by `logWeekCardHtml()`), `#log-weight-input`, every
  `.lg-weight-*` rule and `.lg-consistency-score`. `addWeightEntry()`, `loadWeights()`, the
  weight sync, Stats › Body and the post-save weight prompt are untouched.
- **One shared constant added:** `PO_STEP_KG` (2.5), which `showPOModal()` now reads as well —
  same value, one source.
- **The session cloud listener refreshes Log › Today and Home** when either is the visible
  surface. Registration, Firebase path, record merging and timestamp behaviour are unchanged.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture**
(invented split, exercise library, sessions and weights — no real account was signed into, read
or written, and no production Firebase data or deployed rule was touched), with
`localStorage.setItem`/`removeItem` intercepted and a before/after key diff around the
read-only runs: **Ready** (advertises `suggestDay()`'s day while the logger sits on another,
and `Open workout` loads exactly the advertised one), **in progress with entered sets and no
timer**, **in progress with a running timer** ("1 of 5 exercises done · 22m elapsed"), **a
meaningful draft outranking a session saved today**, **saved partial** ("SAVED TODAY · Pull ·
40m · 1 exercise · 1 working set" with "Up next: Legs · 3 exercises" on its own line),
**completed today** ("COMPLETED TODAY"), **multiple sessions today** (latest record, "2 sessions
saved today — this is the latest", `S.sessions` order unchanged), **no sessions**, **no
exercises** (Set up program → reaches Log › Program), **blank initialised rows not counting as a
draft**, and the plan rows for a loaded exercise with a rising-rep streak ("Last: 60kg × 9 ·
reps up 3 sessions running" + "Try 62.5 kg"), a bodyweight one ("Last: 16 reps"), a timed hold
("Last: 45s"), an assisted one ("Last: -10kg × 8") and one with no history. Home matched Log's
state and session name in every state. Continuing a draft preserved every set value, check,
timer, note, session-only exercise and swap (diffed field by field). **Zero localStorage writes
and zero changed keys** while browsing. Widths 320 / 375 / 390 / 414 / 720 (≈200% zoom of 1440)
/ 932-landscape / 1024 / 1440 in both themes: no page overflow, no clipped element, and the two
desktop columns keeping independent heights (170/185 beside 196/233 at 1440). Zero console
errors throughout.
`node --check js/app.js` passes, `git diff --check` is clean, and
`node --test tests/*.test.cjs` → **132/132**, including a new `tests/log-overview.test.cjs`
(23 checks covering the state model, draft detection, saved wording, the next-rotation split,
purity, recent-session sorting, unit-aware plan rows, target gating, the removed cards, the
Home/Log contract, the two-column composition and the logger invariants).
`CACHE_NAME` is `daily-v330`.

**NOT verified:** no real signed-in account was used, read, written or cleared, and no
production Firebase data or deployed rules were touched — the sync suites pass but they are
isolated, so nothing here is a cloud test. The signed-in fresh-profile check has NOT been run;
this change registers no store and performs no migration, so it does not carry the risk that
scenario exists to catch, but the claim stands as untested either way. No physical device —
phone, landscape and 200%-zoom layouts were checked at the equivalent CSS-pixel viewport in a
desktop browser, so safe-area insets and the standalone status bar are inferred from the
existing CSS rather than observed. A real end-to-end save (logging sets and pressing Save) was
NOT performed against the fixture; the saved-today states were exercised by writing session
records directly, so `saveSession()` itself is covered by its unchanged code and the existing
suites rather than by a fresh manual run. **Nothing has been committed or pushed.**

### The Finance hub: the destination is renamed and Accounts joins it — v329 (local, NOT pushed)

Structural navigation. **No storage key, Firebase path, sync registration, migration, boot
write or calculation was added or changed** — audited, and the accounts store, its readers and
its writer were byte-compared against the previous commit.

- **Budget → Finance, user-facing only.** The bottom-nav button, the sidebar's pinned
  destination (`NAV_QUICK_LABELS.budget`), the tablist `aria-label`, Home's *Open Finance →*
  action, the Home Layout editor's per-card `tab` field and the copy that tells a reader where
  to go now say Finance. The internal view id stays `budget`, and with it every `bud*` prefix,
  every DOM id, every storage key, every Firebase path and the `#budget` route — an existing
  `#budget` link still works and there is deliberately no `#finance` hash. The budgeting
  CONCEPT keeps its own name: weekly budget, over budget, budget goal, **Budget setup**, budget
  categories, budget CSV, budget reminder, the AI Budget data scope.
- **Accounts is the sixth registered Finance view.** `BUD_VIEWS` gained
  `{id:'accounts', btn:'bv-accounts-btn', panel:'budget-accounts-view', row:'accounts',
  render:'renderAccountsPage'}` in the order Overview · Week · Month · Bills · Accounts ·
  Yearly, and it is now the single source for a view's renderer as well — `setBudgetView()`
  dispatches through `budRenderView()` instead of an if/else chain. `render` is a NAME rather
  than a reference because `tests/budget-overview.test.cjs` evaluates this array in a bare VM.
- **The overlay is gone.** `#view-accounts`, its `.detail-topbar`, its `data-back="closeAccounts"`
  button, `closeAccounts()`, `_acctReturnFocus`, the `.bud-nav-act` launcher and its CSS, the
  `#view-accounts` entry in `AI_PEER_OVERLAYS`, `setView()`'s explicit close, the
  `navCurrentRow`/`navCurrentQuick` overlay branches, `navGo`'s `viewId==='accounts'` special
  case and every `#view-accounts` CSS rule (the desktop back-button hide, the landscape overlay
  padding, the landscape canvas cap) are all removed. The markup moved unchanged, so there is
  still exactly ONE `#accounts-hero` / `#accounts-chart` / `#accounts-list-head` /
  `#accounts-list` / `#accounts-addform` and one renderer.
- **`openAccounts()` is the compatibility navigation helper.** It assigns `budgetView='accounts'`
  FIRST, then `setView('budget')` from another destination (so the history entry exists and Back
  returns) or `setBudgetView('accounts')` from inside Finance (so no intermediate panel is
  painted and no history entry is pushed for a tab switch). It still takes and ignores the
  launcher argument its callers pass. No caller had to change.
- **`NAV_TREE`'s Money › Accounts row is `{view:'budget', sub:'accounts'}`**, so the ordinary
  registry answers it. Finance stays lit in the bottom nav and the sidebar while Accounts is
  open, the Accounts row is selected, and the selection is remembered for the session.
- **Account data refreshes reach both surfaces.** The sync listener asks
  `S.view==='budget' && budgetView==='accounts'` instead of probing an overlay's display, and
  `saveAccounts()` rebuilds the Overview's account card when Finance is the live view — a string
  build that writes nothing.
- **Accessibility.** Six `role="tab"` buttons each carrying `aria-controls`, six
  `role="tabpanel"` panels each carrying `aria-labelledby`, exactly one `aria-selected="true"` in
  the strip, and hidden panels behind `.hidden` (`display:none`) so none is exposed as selected.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture**
(invented income sources, categories, transactions, accounts and balances — no real account was
signed into, read or written, and no production Firebase data or deployed rule was touched),
with `localStorage.setItem`/`removeItem` intercepted and a before/after key diff around every
read-only run: Finance opens on Overview; all six tabs show their own panel and hide the other
five; the Accounts tab is revealed and `aria-selected="true"` at 320–1440; Overview → *Open
accounts*, Week → History & tools → Accounts, Home's net-worth *Manage →*, Stats › Finance's
*Open account records →*, the Stats EVIDENCE screen's link and the sidebar row all reach the
same panel with `navCurrentRow()==='accounts'` and the Finance destination still lit; browser
Back from Home → Accounts returns to Home; leaving Finance for Log and returning lands back on
Accounts. **Zero localStorage writes and zero changed keys** across all of it. Account add
(asset and tracked debt), rename, balance update (history grew, hero and Overview both moved),
statement balance, Mark statement as paid and delete-with-confirm all still work through the
unchanged `saveAccounts()` + `renderAccountsPage()` path. Five account states checked — none,
assets only, debts only, debt fully covered, and accounts with no history (the chart's own empty
state) — in the panel and in the Overview card. Widths 320 / 375 / 390 / 414 / 720 (≈200% zoom
of 1440) / 932-landscape / 1024 / 1440 in both themes: no page overflow, no overlay top bar or
Back button left in the panel, and no clipped control except a **pre-existing** one at 320px
(the account card's balance-row label column squeezes below its text; the card's content box is
256px there, exactly what the overlay produced, so it is unchanged by this work and does not
occur at 375+). Zero console errors throughout.
`node --check js/app.js` passes, `git diff --check` is clean, and
`node --test tests/*.test.cjs` → **109/109**, with `tests/budget-overview.test.cjs` rewritten
around the new contract (Accounts in `BUD_VIEWS` exactly once, one tab and one panel, the
overlay/launcher/`closeAccounts` all gone from markup, source and every stylesheet,
`openAccounts()` free of overlay manipulation, the nav tree routing through the subview, the
store and sync registration unchanged, rendering write-free, and the tablist's six tabs and six
panels). `CACHE_NAME` is `daily-v329`.

**NOT verified:** no real signed-in account was used, read, written or cleared, and no
production Firebase data or deployed rules were touched — the sync suites pass but they are
isolated, so nothing here is a cloud test. The signed-in fresh-profile check has NOT been run;
this change registers no store and performs no migration, so it does not carry the risk that
scenario exists to catch, but the claim stands as untested either way. No physical device —
phone, landscape and 200%-zoom layouts were checked at the equivalent CSS-pixel viewport in a
desktop browser, so safe-area insets and the standalone status bar are inferred from the
existing CSS rather than observed; in particular the overlay's old
`padding-bottom: env(safe-area-inset-bottom)` is now the deck panel's, which was not observed on
hardware. **Nothing has been committed or pushed.**

### Budget: "This month" opens this month — v328 (local, NOT pushed)

One correction to the Overview below, nothing else. Budget › Overview's **This month** card
always describes the CURRENT calendar month (`getMonthDate(0)`), but its *Open month →* action
was the plain `setBudgetView('month')`, which preserves `currentMonthOffset` — so after paging
Month back to June, the card showing September's figures opened June.

- **New helper `openBudgetCurrentMonth()`** (beside `openBillsCalendar()`): sets
  `currentMonthOffset=0`, then `setBudgetView('month')`. Two lines, in memory exactly like
  `currentWeekIdx`. It deliberately does NOT call `setView()` — it is only ever pressed from
  inside Budget, unlike `openBudgetWeek()` / `openBudgetOverview()` / `openBillsCalendar()`.
- **Exactly one caller**, the `budOvMonthHtml()` header action. **Every other Month entry point
  is untouched and still remembers the browsed month**: the `bv-month-btn` tab and the History
  & tools link in `index.html`, `navGo()`'s `setBudgetView(t.sub)` for Money › Month,
  `returnFromSourceView()`'s `setBudgetView(dest.tab||'month')`, and `setView('budget')`'s
  `setBudgetView(budgetView)`. Those name the Month WORKSPACE, not a month, and a control that
  silently rewound your position would be the worse bug.
- **No storage, migration, Firebase path, sync registration or calculation changed** — the diff
  is a two-line function, one onclick, comments, the tests and the cache name. The Overview is
  still read-only.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture** (no
real account signed into, read or written): Month paged back three months, back to Overview —
the card still describes September and still prints September's figures — then *Open month →*
lands on September with `currentMonthOffset` at 0. The Month tab, History & tools → Month and
Money › Month all still return to the browsed month after the same detour. Repeated at 375px
and 1440px. Zero console errors, and a `setItem`/`removeItem` interceptor plus a before/after
key diff recorded **zero localStorage writes** across the whole sequence.
`node --test tests/*.test.cjs` → **102/102**, with two new checks: the helper run against a
stubbed `setBudgetView` proving the reset lands before the switch (and that it is idempotent
and touches no storage), and an assertion that the other five entry points were not converted
to it. `node --check js/app.js` passes and `git diff --check` is clean. `CACHE_NAME` is
`daily-v328`. **Nothing has been committed or pushed.**

### Budget: the Overview — v327 (local, NOT pushed)

Budget gains a fifth view, **Overview**, as its first tab and the screen a fresh session lands
on: Overview · Week · Month · Bills · Yearly, with the Accounts button unchanged beside the
strip and still outside the `role="tablist"`. It is a current-position and decision screen —
available to spend this week, Needs attention, Coming up (the pay-cycle projection plus a
preview of the existing 14-day bill window), an Accounts snapshot and a This-month summary —
and it leads into Week, Bills, Month and Accounts to act. Stats › Finance is untouched and is
still where completed weeks and longer ranges are ANALYSED. Design rationale is in
`CLAUDE.md`; the safety-critical parts are here.

- **No new store, path, registration, migration or boot write.** The diff contains no
  `localStorage` / `lsSave` / `lsSaveTS` / `SYNC_BLOB_REG` / `firebase` / `schemaVersion` /
  `_bootPhase` / `Date.now()` / `updatedAt` line at all (audited), and a before/after
  localStorage diff across opening the Overview and cycling all five views plus Home and Stats
  recorded **zero writes** — no `setItem`, no `removeItem`. The one write the screen can cause
  is Add expense, through the existing `openTxnModal()` / `txnCommitSave()` path.
- **Every canonical helper is unchanged.** 96 finance, schedule, account, transaction and sync
  helpers were byte-compared against the previous commit — `weekIncome`, `weekFixedTotal`,
  `weekVarTotal`, `weekSavedAmt`, `weekLeftover`, `statsWeekParts`, `varCatAmount`,
  `billOccurrences`, `catOccurrencesBetween`, `payCycleForecast`, `budTimelineWindow`,
  `billRowHtml`, the account totals, `budWriteFields`/`budSaveDraft`, `lsSave`/`lsSaveTS`,
  the `syncBlob*` family and the rest — all identical once comments are stripped.
- **Nine functions changed, all deliberately**: `setBudgetView` (registry-driven, five views,
  `segScrollToTab`), `setView` (Budget now applies the remembered view), `navCurrentRow`
  (reads the row off `BUD_VIEWS`), `renderBudgetTab` (renders the Overview from its tail when
  it is the active view), `budRecalc` (goes through `budAvailable()` and `budPaceText()` —
  same arithmetic, same output), `renderOutlookCard` (uses the extracted `budForecastPart()`),
  `buildFinanceCheckinCard` (uses `budWeekMoney()`, and its Open Budget action now opens the
  Overview), `openBudgetSetup` (switches to Week first, since it is reachable from a view that
  does not show the cards it unlocks) and `monthSpendBreakdown` (an optional
  `{register:false}` that skips evidence registration for a summary caller). Fourteen functions
  were added; none were removed.
- **"Available to spend" now has one definition**, `budAvailable(income, committed, spent,
  saved)`, returning NULL — not zero — when no income has been entered. `budWeekMoney(d, key)`
  supplies its components from the canonical readers. Home's Finance check-in had its own copy
  of that subtraction (and read `sav_amount` directly rather than through `weekSavedAmt()`);
  it goes through the shared reader now. Verified in the browser: the Week hero and the
  Overview print identical Available / Spent / Committed / Saved and an identical pace line
  from the same week, and the Overview follows a typed savings figure the moment it is entered.
- **The tab strip became `.seg-scroll`.** `.seg-fill`'s buttons never shrink, so five labels
  plus the Accounts button spill over each other on a phone; Stats' six tabs already scroll for
  this reason. `#view-budget .bud-topnav > .seg-tabs` is `flex:1 1 0; min-width:180px` — basis
  0 because a wrapping flex row breaks lines on the hypothetical size, and with `auto` the
  Accounts button wrapped onto a second row at 375px where both fit. One row measured at 320 /
  375 / 390 / 414 / 932-landscape / 720 / 1024 / 1440.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture**
(invented income sources, categories, transactions, accounts and balances — no real account was
signed into, read or written, and no production Firebase data or deployed rule was touched):
the Overview renders and is the landing view on a cold load and on a `#budget` reload; the
Week hero and the Overview agree to the dollar; Add expense saves through the existing modal
and refreshes the Overview in place without leaving the view; Accounts opens from the Overview
and closes back to it with launcher focus restored and the nav row correct; Home's Finance
check-in opens the Overview while `openBudgetWeek()`, `openBillsCalendar()` and Stats'
source-week link still open their own views; the selected week index, the month offset and a
typed draft all survive a trip through every view; zero console errors across a full cycle of
five views plus Accounts, Home and Stats. Seventeen states checked by swapping the fixture: no
setup at all, income with no spending, spending with no income, on track, overspent, a tight
before-pay position, a negative before-pay forecast, no configured payday, no bills in the next
14 days, undated recurring charges, a bill due today, no accounts, assets only, debts only,
debt fully covered, an overdue statement, an upcoming statement, no recorded month history and
a legacy aggregate-only month (which correctly refuses to name a biggest category). Widths
320 / 375 / 390 / 414 / 720 (≈200% zoom of 1440) / 932-landscape / 1024 / 1440 in both themes:
no page overflow, no clipped element, the top row one line at every one of them, and the two
desktop columns keeping independent heights (590×169 / 590×581 beside 491×216 / 491×217 at
1440). `node --test tests/*.test.cjs` → **100/100**, including a new
`tests/budget-overview.test.cjs` (18 checks: the registry against the markup in both
directions, the default view, the Accounts-is-not-a-tab rule, the nav mapping, the entry
points, the canonical arithmetic and its null rule against fixtures, the pace rule, the shared
projection, the read-only source, `BUD_CARDS` staying the Week layout, the evidence-free month
read, the three-item attention cap and the truncated-preview/complete-total split).
`CACHE_NAME` was `daily-v327` at this release; it is `daily-v328` after the correction above.

**NOT verified:** no real signed-in account was used, read, written or cleared, and no
production Firebase data or deployed rules were touched — the sync suites pass but they are
isolated, so nothing here is a cloud test. The signed-in fresh-profile check has not been run:
this change registers no store and writes nothing, so it does not carry the risk that scenario
exists to catch, but the claim stands as untested either way. No physical device — phone,
landscape and 200%-zoom layouts were checked at the equivalent CSS-pixel viewport in a desktop
browser, so safe-area insets and the standalone status bar are inferred from the existing CSS
rather than observed. **Nothing has been committed or pushed.**

### Budget: Outlook projection wording — v326 (local follow-up)

The projection unit now reads “estimated left before your next pay” or “estimated shortfall
before your next pay.” This is shorter and does not imply the upcoming pay is included in the
figure. The coloured `.fc-card` left-rail declarations were removed: the rail had never won
the card border cascade, and the figure remains the one visible green/amber/red state signal.
Presentation only; no calculation, storage, sync or Firebase path changed. `CACHE_NAME` is
`daily-v326`. `node --test tests/*.test.cjs` remains 82/82.

### Budget: Outlook projection polish — v325 (released; see git log)

Presentation only, on the Outlook card's *Until next pay* half. No store, sync
registration, Firebase path, migration, boot write or finance calculation added or
changed; the 47-helper byte-compare against v324 is clean, and `payCycleForecast` is
untouched.

- The three supporting facts were stacked grey sentences at one size and weight, under a
  figure with nothing structural beneath it. They are **cells** now, via a new `fcSplit()`
  over the app's own `.card-split` vocabulary: **Payday** / date / countdown and **Bills
  before then** / total / count. The half now has the same shape as the timeline's
  labelled header row beneath it, which is what it was failing to match.
- Copy: the unit says what the number means (“projected to still be available on payday” /
  “projected shortfall by payday”) instead of naming the operation; “dated in the list
  below” is gone, since it pointed at a list already on screen; the no-income state's
  middot run-on became a caption under the cells.
- **One real bug fixed:** the no-projection state had `tone=''`, so with no income entered
  the figure — which is then the BILLS DUE — was painted `--positive`. It is `is-plain`
  now, the same as the no-payday branch, on the same reasoning: nothing has been judged.
- `.fc-line`, `.fc-line-2` and `.fc-ok` lost their only caller and are gone.

Verified in the in-app browser against a synthetic fixture, all four states: healthy
(green), tight (amber), shortfall (red) and no-income (neutral). 375px light and 1200px
dark, no clipping and no overflow, cells even at 140px each on a phone.
`node --test tests/*.test.cjs` — 82/82. `CACHE_NAME` is `daily-v325`.

The coloured left rail was still only a reported dead declaration at this release; v326
removed it deliberately and retained the figure as the state signal.

### Budget: Fixed expenses card corrections — v324 (released; see git log)

Two follow-ups to v323, both on the Fixed expenses card. No store, sync registration, Firebase
path, migration, boot write or finance calculation added or changed; the 47-helper byte-compare
against the v323 commit is clean.

- **`#sum-fix` prints cents** (`fmtMoneyExact`), because it heads the itemised rows. A $201
  header above a $201.08 recurring subtotal read as a discrepancy when it was only rounding —
  the same fault `#calc-variable` was already fixed for. `#plan-fix-sum` deliberately stays
  `toFixed(0)`: it sits in a whole-dollar column whose subtraction is printed under it.
- **The recurring breakdown remembers whether it is open**, in the existing device-local
  `daily_budget_ui` blob as `recurOpen`. This also fixed a quieter bug: the old inline toggle
  wrote `style.display` over a hardcoded `display:none`, so it shut on every re-render (week
  change, Edit, typing an amount), not just on reload. **`daily_budget_ui` is now written
  read-modify-write** (`budUiLoad()` / `budUiSave(patch)`) — `budSetSpendView()` used to
  stringify a fresh single-key object, which would have erased `recurOpen` on the next
  breakdown switch. Still plain `setItem`, never the three-argument `lsSave`, still excluded
  from `exportAllData()`. The disclosure head became a real control: `role="button"`,
  `tabindex="0"`, `aria-expanded`, Enter/Space, and a `:focus-visible` ring (needed, because
  the app suppresses the UA outline globally).

Verified in the in-app browser against a synthetic fixture: the open state survives a full
reload and a week round trip; changing the spending breakdown keeps the list open and toggling
the list keeps the breakdown — the clobbering case; Enter toggles from the keyboard; a fresh
device gets closed/category defaults and reading a preference writes nothing (it runs during a
render). `node --test tests/*.test.cjs` — **82/82**, with three new checks covering the
read-modify-write, the defaults, and a corrupt blob. `CACHE_NAME` is `daily-v324`.

**Worth knowing:** the stale-CSS confusion hit during this work was the service worker doing
exactly what it is designed to do — a cached `budget-home.css` from before the edit. If a CSS
change appears not to apply locally, clear the caches and unregister the worker before
suspecting the rule.

### Budget: Fixed expenses, Accounts access, 14-day outlook — v323 (released; see git log)

Presentation, navigation and one read-only schedule window. **No localStorage key, Firebase
path, sync registration, timestamp, category rewrite, boot write, migration, security rule or
finance calculation was added or changed.** Audited two ways: the diff contains no
`localStorage` / `lsSave` / `lsSaveTS` / `SYNC_BLOB_REG` / `firebase` / `schemaVersion` /
`_bootPhase` line at all, and every canonical finance, schedule and sync helper was
byte-compared against `HEAD` — 47 of them, all identical once comments are stripped
(`payCycleForecast`'s only diff is a comment naming the renamed caller). Design rationale in
`CLAUDE.md`.

Three changes:

1. **Fixed expenses is its own card again**, directly below Spending in the phone stack and in
   the desktop left column — one line added to `BUD_CARDS`, which stays the single source for
   both layouts. `renderPlanFixSection()` became `renderFixedCardBody()`: same rows, same
   `fix-<id>` input ids, same recurring disclosure with its `/wk` units, same Edit/Done through
   the unchanged `data-action="bud-edit-toggle"` contract. `#sum-fix` moved to the new card's
   header and is **always** visible there (`.bud-head-sum.is-always`) rather than only while
   collapsed — that visibility is the whole point of the move. Week plan keeps a quiet,
   non-editable echo on a distinct id, `#plan-fix-sum`, written from the same `totalFixed` in
   the same `budRecalc` pass, so income − fixed − savings still reads there. The card's collapse
   key is `fix`, which is what the pre-v320 Fixed card used, so an existing collapsed preference
   is honoured and everyone else gets it open.
2. **An Accounts button beside the four view tabs.** `#budget-view-tabs` is now wrapped in
   `.bud-topnav`, which takes over the sticky + bleed treatment; the button sits OUTSIDE the
   `role="tablist"` because Accounts is an overlay, not a fifth `budgetView`. It calls the
   existing `openAccounts()`; `setBudgetView('accounts')` is never invoked and no fifth tab is
   faked. `openAccounts(from)` now records the launcher (defaulting to `document.activeElement`,
   so every existing entry point is covered) and `closeAccounts()` returns focus to it when it
   is still on screen. The row wraps to a second line below ~340px rather than letting the
   never-shrinking `.seg-fill` buttons spill over the button beside them.
3. **Outlook holds two labelled parts.** *Until next pay* is the unchanged
   `payCycleForecast(available, week)` projection. *Next 14 days* is a complete schedule from
   `billOccurrences(today, today+13)` — inclusive at both ends, calendar arithmetic
   (`new Date(y, m, d+n)`), drawn with the Bills calendar's own `billRowHtml`, so the two
   surfaces cannot disagree. It is never truncated, never stopped at payday, has no 30-day
   fallback and no nested scroll box, and carries its own total, labelled to say when card
   statements are in it. **The fortnight total is never subtracted from anything**: the weekly
   hero holds one week of accrual, and the card says so in words. On a past week the projection
   is suppressed and the timeline is labelled as counted from today.
   `budUpcomingRowHtml()` and the `upcomingCharges(30)` fallback branch lost their last caller
   and are gone, with `.up-title` / `.up-account` / `.up-warn` / `.fc-bill*` / `.fc-more` /
   `.fc-card .up-list`. `upcomingCharges()` itself stays — the AI context export still calls it.
   `billRowHtml()` gained a `trial` badge on its meta line (not its title, which is a
   nowrap/ellipsis block); the Bills calendar shows it too, which is correct.

**Verified locally in the in-app browser on `localhost:8765` against a synthetic fixture**
(invented categories, accounts and balances — no real account was signed into, read or written):
Fixed expenses shows its heading and weekly total collapsed and expanded; a fixed edit moves
`#sum-fix`, `#plan-fix-sum`, `#plan-avail`/`#sum-plan` and the hero's Committed/Available
together and by the exact arithmetic, and leaves the spending goal, By category and By day
untouched; Edit/Done, add, rename, delete, the recurring disclosure, the empty state and the
explicit past-week unlock all work; focus survives `budRecalc()` + `budApplyLayout()` mid-typing;
values, savings and notes survive a Home→Log→Stats→Month→Week round trip and reach the store.
Accounts opens from beside the tabs on all four sub-views and closes back to the same sub-view,
week index, tab selection, nav highlight and launcher focus, with a typed draft intact; the
sidebar row and the History & tools link still reach it. The timeline's seven rows and their
exact sum are **identical to the Bills calendar's rows for the same dates**, including a
statement and two bills sharing 19 Sept (biggest first); a weekly bill appears twice; day 13 is
in and day 14 is out with payday tomorrow. Empty states checked: only-undated (empty list, hint
retained), archived/cancelled only, nothing in range, no fixed costs, no named income source (no
projection, timeline still shown), and income not yet entered. Logos: working (18px, `alt=""`),
failed load falling back to the initial, missing site, a legacy emoji prefix stripped, a
50-character account name ellipsised without crowding the amount, and the statement's account
icon — all identical in both themes. Widths 320 (≈120% zoom of a phone) / 375 / 390 / 414 /
932-landscape / 1024 / 1440 / 1920 in both themes: no page overflow, no clipped label, cards
keep independent heights, and in landscape the pinned row and the compact week nav stack without
overlapping. Zero console errors throughout. Home's Finance check-in and the Bills calendar are
unchanged apart from that trial badge.

`node --test tests/*.test.cjs` → **79/79**, including a new `tests/budget-outlook.test.cjs`
(13 checks: window edges, repeated weekly occurrences, month-end clamping, month/year
boundaries, an Australia/Sydney daylight-saving boundary in both directions with the saved
anchor proven read-only, archived/cancelled/non-recurring/undated exclusion, statement
inclusion and ordering, forecast-vs-timeline independence, and the `BUD_CARDS` position).
`CACHE_NAME` was `daily-v323`.

**NOT verified:** no real signed-in account or production Firebase data was used, and no
deployed rule was touched — the sync suites pass but they are isolated, so nothing here is a
cloud test. No physical device: phone and zoom layouts were checked at the equivalent CSS-pixel
viewport in a desktop browser, so safe-area insets and the standalone status bar are inferred
from the existing CSS rather than observed. Logo images come from DuckDuckGo's icon service, so
which specific sites resolve depends on that service, not on this code.

**One pre-existing inconsistency this change makes more visible, and deliberately did not
touch:** the Recurring disclosure lists `activeCats(loadFixCats()).filter(catIsRecurring)`,
which includes a paused or cancelled charge, while `#sum-fix` comes from `weekFixedTotal()`,
which does not. So the recurring subtotal plus the weekly rows can exceed the header figure by
exactly the paused charges. That was equally true inside Week plan before v323 — the rows and
the totals are unchanged — but the card is more prominent now. Fixing it means deciding whether
a paused subscription should stop being listed at all, which is a product call, not a bug fix.

### Weekly Review presentation — v322 (released; commit `4344d83`)

Presentation and copy. No canonical money reader, review record, optional page answer, saved
allocation, draft rule, stale-draft guard, completed snapshot, reopen rule, current-week
restriction, storage key, Firebase path, sync registration or migration was touched — audited,
and verified by a before/after localStorage diff across every section, every selectable week
and every disclosure, twice: zero writes. Full rationale in `CLAUDE.md`.

**Verified locally in an isolated browser profile on `localhost` against a synthetic fixture:**
the rail is gone and Review left-aligns with the Stats tab strip (header, landing and insights
all start at the same x); the week `<select>` shows the full label without clipping at 320–1920;
the landing's two summaries sit side by side from 1024 and stack on a phone; insight cards fill
their column at every width (the shrink bug measured 802/620/584px in an 875px list before, 880
/880/880 after, and 367×3 equal in landscape); the review-status chip and the plan chip are
separate statements; not-started, draft, completed, reopened, in-progress-week, no-insight,
switched-off, never-set-up and eight-optional-pages states all render; draft save/cancel and the
stale-draft guard (warning, Save disabled, Reload offered) still work; pending page answers flush
before a section change; a disclosure stays open across a re-render. Widths 320/390/414/720
(≈200% zoom of 1440)/844-landscape/1024/1440/1920 in both themes, no overflow anywhere.
`node --test tests/*.test.cjs` → 66/66, including a new `tests/review-presentation.test.cjs`.
`CACHE_NAME` is `daily-v322`.

**NOT verified:** no real signed-in account was used, read, written or cleared; no production
Firebase data or deployed rules were touched. No physical device — phone and 200%-zoom layouts
were checked at the equivalent CSS-pixel viewport in a desktop browser, so safe-area insets and
the standalone status bar are inferred from the existing CSS rather than observed. At 200% zoom
on a desktop the viewport matches the landscape-phone media query, so insights show two-up
there; that is pre-existing behaviour for all of Stats, not new.

### Food hub + Stats in the deck — v321 (released; see git log)

Navigation and presentation. No localStorage key, Firebase path, sync registration, timestamp,
calculation, migration or security rule was added or changed — audited, and verified by a
before/after localStorage diff across every reorganised screen (see below). Design rationale
and the traps are in the Food hub section above and in `CLAUDE.md`.

**Verified locally, in an isolated browser profile on `localhost` against a synthetic fixture:**
five bottom-nav destinations by tap AND by swipe in the same order; Food opens on Today on a
fresh session and remembers its section within one; all four sections and both supporting
screens render and return; the four logging paths (catalogue / custom My Food / recipe /
manual-Unknown); pantry-scoped shopping checks with a second empty pantry staying empty; an
unchanged recipe save preserving `""`, `kg` and `L` units; every Stats section, its charts on
first entry, return visit and rotation, and the evidence overlay's viewport positioning;
Back/Forward across ten steps with no blank, duplicate or mismatched screen; eleven direct-link
reloads including every legacy route, with no console errors; sidebar and hamburger agreement
with a single Stats quick item; empty-data and populated renders; 320/375/932-landscape/1440 in
both themes with no overflow. `node --test tests/*.test.cjs` → 59/59, including a new
`tests/food-nav.test.cjs` (10 routing checks).

**NOT verified, and it should not be described otherwise:** no real signed-in account was used,
read, written or cleared, and no production Firebase data or deployed rules were touched. The
fresh-profile-signing-into-populated-cloud check has not been run for this change — it is a
navigation change that registers no store, so it does not carry the sync risk that scenario
exists to catch, but the claim stands as untested either way. There is no real iOS/Android
device check: the phone layouts were verified in a desktop browser at phone viewport sizes, so
safe-area insets and the standalone-PWA status bar are inferred from the existing CSS rather
than observed. `CACHE_NAME` is `daily-v321`. **Nothing has been pushed.**

**One thing the prompt asked for that does not exist to preserve:** Food › Today has no DATE
SELECTOR, and never had one — `nutRender()` reads `getLocalDate()` and `nutLogSelected()` /
`nutSaveManual()` / `nutLogRecipeSnapshot()` all stamp `date: getLocalDate()`. Every new entry
is dated today; past days are read-only through Stats › Nutrition and the "copy yesterday's
meal" action. That behaviour is unchanged by this work (verified: four new entries all dated
today, the previous day's entry untouched). Adding back-dated logging would be a feature
change to the save path, not a navigation change, so it was deliberately not attempted.

### Weekly reset — v317

- Personal public starter template removed. Fresh setup has Money and Next Week as core;
  optional/custom pages are configured in the private baseline editor. The landing leads
  with the dated next-week allocation and What Daily noticed.
- Additive fields: `daily_review_plan.pages`; each `daily_reviews` record's `pageAnswers`
  and `nextWeek`. Same stores, paths, registration and schemaVersion. See CLAUDE.md for field
  shapes, snapshot protection, old-client limits and responsive boundaries.
- Next-week drafts save explicitly and detect changed local/cloud revisions. Following-week
  comparisons use the accepted allocation; completed snapshots stay frozen. No Budget,
  Accounts, workout, Journal or nutrition mutation occurs.
- Review uploads use per-week timestamp transactions, cloud winning ties. Boot/cloud-apply
  uploads are suppressed; local saves preserve newer same-week records and unrelated weeks.
- Verification uses synthetic local browser data and mocked Firebase. No production account
  or deployed Firebase rules were inspected. Source rules require auth.uid to match the
  user subtree; source inspection does not verify which rules are currently deployed.

### Home desktop Dashboard + the rebuilt Home Layout editor — 2026-09-07 (RELEASED as `daily-v310`, `7192075`)

Presentation plus one additive change to an existing synced store. Live on `main`.

- **Home gains a second DESKTOP composition.** `composition:'dashboard'` renders two
  independent vertical stacks (`dashboard.main` / `dashboard.summary`) instead of the row
  grid, so a tall card stops stretching the card beside it. Grid is unchanged, is still the
  default, and is what a profile carrying neither field means — **there is no migration and
  nothing is switched on at boot**. Full design rationale, the resolver rules and the CSS
  decisions are in `CLAUDE.md`; the safety-critical parts are here.
- **The synced store `daily_home_layout` gains two fields on its DESKTOP profile only:**
  `composition` (`'grid'|'dashboard'`) and `dashboard` (`{main:[ids],summary:[ids]}`). No new
  localStorage key, no new Firebase path, no new sync registration, no `schemaVersion` change,
  no boot migration. `homeLayoutProfileNormalise()` is the one place they are defaulted, and
  it defaults to Grid.
- **Boot is still stamp-safe.** Reading the store canonicalises it (adding the two fields) and
  writes back through `lsSave`, which respects `_bootPhase` — verified against a pre-v310
  layout with a fixed `updatedAt`: both per-profile `updatedAt` values and
  `daily_home_layout_ts` came back unchanged and Home rendered Grid. Never restore a raw
  `Date.now()` here.
- **Settings > Home Layout now edits DRAFTS.** `saveHomeLayout()` is still the only write path
  and still stamps one profile; nothing else in the editor writes. Cancel, preview, switching
  the profile tab, resizing, opening Home or Settings, and an incoming cloud snapshot all write
  nothing. Applying the desktop profile cannot stamp the iPhone one or the reverse — the
  per-profile `updatedAt` that `homeLayoutsMerge()` compares depends on that.
- **A cloud update arriving under an open draft is surfaced, never resolved silently.**
  `hlStale()` compares the saved profile's `updatedAt` against the value the draft was forked
  from; Apply refuses while it differs and the user picks *Keep my changes* or *Use the updated
  layout*.
- **Old-client limit, documented rather than assumed.** A device still on a pre-v310 build
  strips both new fields when it normalises the store. It will not write the stripped copy back
  on its own, but editing the Home layout there uploads a desktop profile without them, and the
  updated device then reads Grid (Grid order and widths intact, column arrays lost). Refresh
  the old device; there is no client-side fix.
- **Backup/restore round-trips.** `exportAllData()` copies the key verbatim and the restore
  path's re-stamp block goes through `homeLayoutsNormalise()`, which preserves both fields —
  checked end to end on an isolated fixture.
- **Testing, and what was NOT tested.** `node --test tests/sync-safety.test.cjs
  tests/sync-extra.test.cjs` — 32/32 pass, unchanged. A 50-check behavioural suite
  (`temp-analysis/layout-tests.js`, a working file, not a repo asset) passes against an
  isolated localhost fixture in a disposable headless-Chrome profile: partition order, apply /
  cancel / revert, per-profile isolation, hide-show position, unknown and duplicate ids,
  normalise round trips, merge, stale-draft detection, and the copy directions. Home was
  pixel-diffed against the same commit's Grid build at 375, 414 and 932-landscape — identical
  apart from the weather card's time-driven moon, which also differs between two runs of the
  same build. **No real signed-in account was used, read, written or cleared, and no
  production data was touched**; the fixture is the user's own already-taken export, seeded
  into a throwaway browser profile on `localhost` and never signed in. The signed-in
  fresh-profile check has therefore NOT been run for this change either — same limitation as
  v308, and it should not be described as verified against real cloud data.
- `CACHE_NAME` is `daily-v310`.

**Follow-up, `daily-v312`: Home's card family.** Presentation only — the diff touches no
storage, sync, timestamp, calculation or review-record path (audited). Every Home card now uses
`cardHeader()`; the session hero is recomposed as a grid (241px → 187px at 1440, phone hero
pixel-identical) with its action labelled from the live set state; Week in review names the
week its figures cover and the older week still awaiting a review; Nutrition reads its state
from `nutDaySummary` so an unlogged day says so instead of showing its untouched target as a
green remaining figure, and shows snacks. Full design notes in `CLAUDE.md`. Two things a future
change should not undo:

- **`#view-home .home-grid-cols > .home-card > .hero-workout-card{display:grid}`** — the legacy
  Grid's stretch rule sets `display:flex` on every card's inner element and would otherwise
  flatten the hero back into one column.
- **The phone's nutrition composition is restored deliberately** (`display:contents` + `order`).
  A first attempt let the desktop grouping reach the phone and grew that card by 121px. Portrait
  Home is now 19px taller in total, landscape 28px, and the hero is unchanged.

Verified in an isolated headless profile against an existing export: 1024/1440/1920/2560,
375/390/414, landscape 932, 200% zoom, both themes, both compositions, and the empty, partial,
complete, legacy, over-target and missing-goal nutrition states. 32/32 sync tests unchanged. No
real device and no signed-in account were used.

**Follow-up, same day, `daily-v311`: the Dashboard weather card's height.** Sized to its own
content the card is a 5:1 letterbox — in the Grid it never showed, because a row partner
happened to stretch it. It now takes `min-height:clamp(150px, 42cqw, 230px)` in a Dashboard
column, from a container declared on its own wrapper. Two things learned here and worth not
rediscovering:

- **`aspect-ratio` with a min/max-height transfers those limits back into min/max-WIDTH.** The
  first attempt (`aspect-ratio:12/5;min-height:150px;max-height:210px`) made the card 360px
  wide inside a 280px column at 1024 and only 504px inside a 631px one at 1920. Container
  units ask the wrapper how wide it is and leave the width alone.
- **Rain and snow travel a fixed pixel distance** tuned when this card was ~100px tall, so a
  taller one left a dry band under them. `--wfx-fall-n` / `--wfx-snow-n` scale the travel AND
  the animation duration together, so the precipitation reaches the bottom edge at the same
  falling speed. They are unitless because CSS cannot divide a length by a length to recover
  the number a duration needs, and they **default to 1** — the Grid, the phone and landscape
  are byte-identical, verified by a same-minute pixel diff at 375, 414, 932-landscape and
  desktop Grid 1024 / 1440 / 1920 (0 differing pixels at every one).

### Local sync hardening — 2026-09-07 (RELEASED as daily-v308, isolated tests only)

- `syncBlobPush` and `lsSaveTS` suppress uploads during `_bootPhase` and cloud-apply callbacks.
  `syncBlobCommit` compares timestamps in a Firebase transaction, so a stale initial read
  cannot authorize a later overwrite. Never turn timestamp 0 into `Date.now()` on upload.
  Equal content still adopts the cloud timestamp; read-time normalisation keeps that age.
- Sessions and weights use `wtAttachRecords` / `wtPersistRecords` / `wtPushRecords` and
  transactions on individual children. Do not reintroduce whole-collection `.set()` for
  ordinary saves or sign-in. Actual edited records receive `updatedAt`; explicit deletions
  retain `deletedAt` markers in the EXISTING `wt_sessions` / `wt_weight` arrays and cloud
  paths. `load()` / `loadWeights()` expose only live records. Backups retain the markers.
  There is no new synced store or boot migration. Explicit restore remains authoritative
  and re-stamps record timestamps as well as blob timestamps.
- A legacy weight source is removed only after the canonical upload resolves successfully.
- `_cloudWorkoutReady` gates onboarding completion after sign-in. Auth success or a six-second
  timer is not evidence that the user's cloud data is empty.
- Second pass, same day: the paths pass 1 had left out. The savings log and budget weeks were
  still whole-node writes (`pushSavings`, `syncBudgetDataToFirebase`, the budgetData listener) —
  now per child through `wtPushRecords` / `budPushWeeks`. `budgetConfig` converges through
  `budPushConfig` by its own `updatedAt`, and `saveBudgetConfig` no longer stamps `Date.now()`
  during boot or a cloud apply. Every `if(!snap.exists()) set(...)` seed goes through
  `fbSeedIfEmpty`, which re-checks emptiness inside the transaction. `syncApply()` wraps every
  cloud-apply block so a render triggered by an incoming snapshot cannot echo it back as a
  fresh edit. `syncTrack()`/`syncDetachAll()` release EVERY listener on an account change —
  the old per-callback `let` refs meant sign-out detached nothing but sessions and weights.
  The nutrition log's convergence is a transaction rather than a set of an earlier merge.
- `_cloudReadFailed` distinguishes "still loading" from "the read failed". A failure asks the
  user before finishing setup rather than blocking forever; it is still never read as proof
  that the account is empty. `_cloudApplied` makes the gate wait for the workout listeners to
  have applied a snapshot, not just for a parallel `once()` to resolve.
- Tests: `node --test tests/sync-safety.test.cjs tests/sync-extra.test.cjs` (32 checks; the
  shared VM fixture is `tests/harness.cjs`). To run the isolated complete-app browser fixture,
  first `node tests/build-sync-browser.cjs`, serve the repo, then open `/tests/sync-browser.html`.
  It replaces Firebase and localStorage with synthetic in-memory stores and never contacts the
  real database. The generated HTML is not a production asset.
- Local browser and isolated fresh-profile checks pass. The real signed-in fresh-profile check
  was offered as the release gate and **deliberately waived by the user**, who accepted the
  remaining risks; it was never run, and no production account was read, modified or cleared.
  Do not describe this work as verified against real data. See `tests/SYNC-SAFETY-REVIEW.md`
  for what was and was not tested — in particular that an un-updated older device can still
  issue whole-store writes until it is refreshed.
- Cache version prepared as `daily-v308`, now covering the logo integration as well: the
  wordmark is a CSS mask inked with `--accent-text` (`css/brand.css`, appended last) and the
  runtime brand assets live in `assets/brand/`; `assets/brand/refined/` is source only and is
  never precached.

The Prompt 42 pantry work described here previously is committed and shipped.

Nothing is uncommitted as of 2026-09-05 beyond documentation. Recently shipped, newest
first: five targeted presentation fixes — the hero surface follows the accent (so Accounts and
Budget > Month/Year stop being the only graphite screens) and the dead `.hm-card` /
`budHeroMetric()` component is deleted; Accounts states net worth once, on the chart card, with
the hero panel reduced to one cell for the debt payoff position; Budget > Month's spending rows
get fixed label/amount columns so every bar starts at one x, and every magnitude bar squares off
behind a new `--radius-bar` token; the Budget week's card order is rebuilt from ONE `BUD_CARDS`
list both layout modes derive from; and Home's weight card shows the last three readings via
`statsSplit()` instead of a sparkline. None of it touches data, storage, calculation or
Firebase. Before that: one navigation registry (`NAV_TREE` drives the desktop sidebar AND the mobile hamburger
as six accordion groups; `MENU_NAV`/`MENU_SECTIONS`/`buildSideMenu()` and the quick-settings
popover are gone) together with a visual-consistency pass (one `.seg-tabs` segmented control
replacing five, a three-step uppercase micro-label scale, Log's cards on the matte
content-card surface with `cardHeader()` headers, the `--accent-hero` migration finished
across every hero, and Nutrition on the radius tokens with a real empty state). Its only new
persisted value is the device-local, backup-excluded `daily_nav_ui`; it performs no migration
and touches no synced store. Before that: Budget › Month's ranked spending breakdown (the donut is gone), Budget › Week's Day by
day card, the hero-card consolidation (one `.hero-panel` for
Budget › Month, Year and Accounts),
Budget/Accounts hierarchy wording, Log Today weight cards, the Log training hub
(`83f9969` then `54073ce`), the Weekly Review, and the Kitchen favourite change.
`CACHE_NAME` is at `daily-v300`.

The workout hub adds **no** synced store and performs **no** migration, so it does not carry
the fresh-profile sync risk the Weekly Review does. The Weekly Review's two stores
(`daily_review_plan`, `daily_reviews`) still want a check against a real signed-in account
with existing cloud data if that has not happened yet.

`.claude/settings.local.json` is a local working file unrelated to the app implementation.

## Uncertain / not verified — flagging rather than guessing

- No Google Cloud Console / OAuth consent screen configuration (authorized domains, consent
  screen publishing status, test-user list) is visible from this repo — if a sign-in failure
  is domain- or consent-screen-related rather than embedded-browser-related, that needs
  checking in the Firebase/Google Cloud console directly, not in this codebase.
- No record in this repo of whether `firebase deploy` (for `database.rules.json`) has ever
  been run for the current rules content, or who has the Firebase CLI credentials to do so —
  confirm the rules file matches what's actually live before assuming a rules change here is
  the same as a rules change deployed.
- No explicit multi-user/multi-account handling was found beyond the single Google account
  Francois uses — if a second user ever signs in, behavior is untested.
