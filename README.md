# Saffron & Ember

A fictional Mumbai restaurant, built as a client-facing Dyvona demo. It showcases a responsive restaurant site, a menu with course and vegetarian filters, and a sample reservation flow with date, party size, availability and confirmation.

## Run and verify

- Start any static server in the repository root, e.g. `python3 -m http.server 8000`, then open http://localhost:8000/.
- Run the business-rule tests with `node --test` (no dependencies).
- Run `npm run build` and deploy `dist` to a static host. No dependencies, credentials or environment variables are needed.

## Demo data

All dishes, services and the restaurant brand are fictional. The booking flow does not collect personal data, create real reservations, call external APIs or take payments. It uses Mumbai time, sample opening rules and deterministic demonstration inventory. For a real restaurant, integrate the restaurant’s approved booking provider, live inventory, policies and business details before accepting bookings.

Photography: food and restaurant interior images from [Unsplash](https://unsplash.com/license), tracked as local files. Images illustrate the demo and are not photographs of a real Saffron & Ember venue. The portfolio image was captured from the running demo in Chromium.

## Five-pass refinement

1. **Visual:** Reduced hero height so the menu begins to come into view, replaced decorative indices with separators, and gave the menu opening specific dish copy.
2. **Workflow:** Added the next three sample dates as shortcuts, with a date picker still available for the full booking window.
3. **Mobile and accessibility:** Explicitly labeled date, time, and guest controls; kept date and party compact on mobile; tested keyboard dismissal and trigger focus restoration.
4. **Edge cases and load:** Rejects dates that roll into a different month, avoids stale service times, and uses local WebP assets (about 20% smaller than the source JPEGs). Static deployment has a restrictive content policy.
5. **Verification:** Node rule tests and a Chromium desktop/mobile walkthrough cover filtering, unavailable dates, party-dependent times, sample confirmation and editing, navigation, and browser errors.

To replay the browser check: install Playwright locally (`npm install --no-save playwright`, then `npx playwright install chromium`), run `npm run build`, and execute `node qa/browser.cjs`. Set `DEMO_URL` for a deployed version, `CHROME_BIN` for an existing Chromium executable, or `SCREENSHOT_PATH` for a 1440 × 900 JPEG screenshot.

## Expanded interactive demo

| Feature | Refinement and evidence |
| --- | --- |
| Keyword menu search | Tokenized whitespace and case, combines with course and dietary state, and has a keyboard-focusable reset for empty results. Unit and Chromium checks find the dish using two uppercase terms. |
| Vegan filtering | Vegan implies vegetarian and clearing vegetarian clears the incompatible vegan state. Chromium verifies four matches and preserves working course filtering. |
| Listed ingredient exclusions | Fixed ingredient vocabulary, collapsible controls, and a prominent cross-contact disclaimer. A search that matches corn yields no dishes when peanuts are excluded. |
| Dish details | Native focus-trapped dialog with prep context, category, price and listed ingredient notes. Browser checks the pumpkin detail and dismisses it. |
| Saved shortlist | Persists only known IDs, tolerates inaccessible or bad storage, and moves focus to the shortlist toggle when its active result disappears. Browser checks save and reload. |
| Set-menu estimates | Lists actual catalogue items and computes INR per-person and table totals; validates both serving count and available menu key. Unit and browser checks cover different plans and guests. |
| Service-week calendar | Shows party-aware slot counts, closed dates, five pages and a partial final week without a fake disabled-date action. Tests cover Monday, six-person inventory and week offsets. |
| Reservation review | Separates availability selection from final confirmation, validates again at confirmation and preserves inputs when returning to edit. Chromium checks review, back and final confirmation. |
| Local reservation management | Validates loaded sample data and allows rescheduling with stable confirmation ID or explicit cancellation. Persisted cancellation verified after a reload. Stores no personal data. |
| Calendar export | Validates the booking, converts Mumbai times to UTC, distinguishes the event as fictional and offers a local download; tests inspect ICS payload and the browser download. |

## Phone-first third pass

- **À-la-carte table planner:** Add dishes from details, adjust servings in a private editable estimate, and download the plan as plain text. The plan persists only in this browser and never places an order. Unit checks reject unknown dishes and invalid quantities. The browser test verifies adjust, reload and exported totals.
- **Shareable dish cards:** Copy a direct public link or select it manually where clipboard access is unavailable. A recipient opens the correct detail without sharing saved items, dietary preferences, or table-plan state. Tests cover strict IDs, deep-link opening and invalid input.
- **Mumbai service clock:** Shows whether the current Mumbai time is within the fictional service hours and the next sample service if not. It tracks Sunday close/Monday off and refreshes when the tab becomes visible. This is not a live restaurant or capacity feed.
- **Phone usability:** Both hero actions fit in the first screen at 320 and 390px. Responsive two-column phone navigation, 44px touch targets, 16px form inputs to avoid iOS focus zoom, scrollable dialogs bounded to the dynamic viewport, and deliberate focus return. Playwright uses touch contexts at both widths and checks navigation, dish details, planning, the reservation form and focus restoration. Browser emulation does not substitute for a physical-device keyboard test.

## Content release: twelve fresh review passes

This release keeps the restaurant entirely fictional. It expands eight dishes to sixteen, with new writing for a whole sample evening, and leaves bookings, reminders, plans, and downloads local-only.

| Pass | Inspected and improved | Evidence |
| --- | --- | --- |
| 1 | Filled gaps in small plates, hearth sides and mains, desserts, and alcohol-free drinks. | Tests verify sixteen unique dishes and real category counts for the fixtures. |
| 2 | Wrote longer dish notes about method, texture, and serving order instead of generic filler. | Unit checks cover every story and linked pairing; browser opens the details. |
| 3 | Moved metadata into each dish record instead of joining by array position; stable public/saved/plan IDs remain unchanged. | Unit checks match all known taxonomy and pairing references; reload and deep links still work. |
| 4 | Added a mustard disclosure for the banana cutlet while keeping all filters explicitly limited to listed ingredients. | Metadata tests verify vegetarian/vegan relationships and known disclosure keys; browser exercises exclusions. |
| 5 | Added keyboard-accessible kitchen, low/high price, and alphabetical sort options. | Unit checks sorting after compound filters; live-like browser checks both price directions. |
| 6 | Kept per-course counts visible across active filters and made reset restore original kitchen order. | Browser checks small plates and result counts after searching, then resets. |
| 7 | Stopped recreating dish cards when equivalent queries produce the same ordered results. | Browser stores a DOM marker and verifies that case/whitespace changes retain the actual element. |
| 8 | Added a kitchen notebook about arranging a meal from crisp to hot to cool, with three entry points into real dish details. | Browser opens the mushroom note directly. |
| 9 | Added suggested pairings in the same modal, with a focused heading after a swap and original trigger restored on close. | Browser follows the mushroom pairing to guava soda and verifies focus. |
| 10 | Added a four-course coast sample and per-menu story/allergen notes distinct from à-la-carte prices. | Tests resolve every menu dish and verify the four course lines and disclosures. |
| 11 | Expanded visit guidance without inventing a real address, phone number, payment, or booking; kept Mumbai sample hours and sample availability. | Browser opens visit guide and reruns time, reservation, amendment, cancellation, and calendar tests. |
| 12 | Added keyboard focus directly to the first matching card and a lightweight plaintext filtered-menu export; rechecked 320/390px and reduced-motion mode. | Browser inspects the file's filtered contents, focus destination, 44px controls, first-screen actions, and touch dialogs. |

## Visual composition pass

Saffron & Ember uses the contrast of a dark wine dining room and warm, uncoated-paper menu screens. Bold compact system typography keeps labels readable without a font request. Clay controls, restrained dividers and the real venue/dish photography carry the identity; the phone keeps its first-screen actions and 44px touch targets. This is a visual-only update; the fictional catalogue and local-only workflows are unchanged.
