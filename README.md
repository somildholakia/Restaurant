# Saffron & Ember

A fictional Mumbai restaurant, built as a client-facing Dyvona demo. It showcases a responsive restaurant site, a menu with course and vegetarian filters, and a sample reservation flow with date, party size, availability and confirmation.

## Run and verify

- Start any static server in the repository root, e.g. `python3 -m http.server 8000`, then open http://localhost:8000/.
- Run the business-rule tests with `node --test` (no dependencies).
- Run `npm run build` and deploy `dist` to a static host. No dependencies, credentials or environment variables are needed.

## Demo data

All dishes, services and the restaurant brand are fictional. The booking flow does not collect personal data, create real reservations, call external APIs or take payments. It uses Mumbai time, sample opening rules and deterministic demonstration inventory. For a real restaurant, integrate the restaurant’s approved booking provider, live inventory, policies and business details before accepting bookings.

Photography: food and restaurant interior images from [Unsplash](https://unsplash.com/license), tracked as local files. Images illustrate the demo and are not photographs of a real Saffron & Ember venue. The portfolio image was captured from the running demo in Chromium.
