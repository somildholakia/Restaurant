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
