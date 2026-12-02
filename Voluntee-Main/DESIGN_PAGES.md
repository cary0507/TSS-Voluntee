# Voluntee design pages

Implemented from the supplied `Voluntee (1).zip` references. The PNGs are design references, not runtime assets.

| Route | Reference | Component |
| --- | --- | --- |
| `/home` | Group 16 | Homepage |
| `/login` | Group 15 | LoginScreen |
| `/signup` | Group 9 | SignUp |
| `/clubs` | Group 10 | VolunteerOpportunity |
| `/jobs` | Group 12 | JobOption |
| `/jobs/:id` | Group 11 | JobInfo |
| `/profile` | Group 14 | Profile |
| `/profile/developer` | Group 13 | ProfileDevMode |
| `/catalogue` | Group 17 | Catalogue |
| `/map` | Section 1 | MapPage |

Each page keeps its CSS in its HTML template and its TypeScript separately. All page components have at most six methods, including lifecycle methods. Shared navigation and preview data live under `src/app/shared/`.

## Run and check

From `Voluntee-Main`:

```sh
npm ci
npm start
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The application starts at `/home`. The main menu reaches every design page. Job search supports a `q` query parameter, so club cards and Home search link into filtered results.

## Configure Google Maps

Enable the Maps JavaScript API in a billing-enabled Google Cloud project. Create a browser key restricted to that API and to your deployment's website referrers. Add your localhost origin to a development key for local testing. [Google Maps setup guide](https://developers.google.com/maps/documentation/javascript/advanced-markers/start)

Set `GOOGLE_MAPS_API_KEY` in the environment of the process running `npm start` or the built Node server, then restart it. Set `GOOGLE_MAPS_MAP_ID` to your JavaScript map ID for production. Local previews default to Google's `DEMO_MAP_ID`.

The app loads the key and map ID from `maps-config.json` when someone opens `/map`. The included Node server serves this file from those environment variables. A static-only deployment can serve a JSON file with the same two fields, `apiKey` and `mapId`, next to `index.html`. The browser key is visible to visitors, so use website restrictions.

## Preview behavior and data

- Search, filters, sorting, club pagination, navigation, dialogs, profile editing/image preview, job saving, and feedback preview work locally.
- Search history is stored in this browser's local storage. Clear removes it. Storage failures do not block searching.
- Profile edits, saved jobs, and feedback last for the current application visit and reset on refresh. No passwords are stored or sent.
- Login and signup demonstrate form validation and preview navigation; they do not authenticate or create an account. Provider buttons explain that the connection is unavailable.
- Jobs, organizations, and public ratings are clearly marked sample data. Account hours start at zero; no verified hours or real friends are invented.
- The map uses Google Maps with six example pins in Toronto. The sample opportunities have no verified meeting points. Selecting a pin or list item shows the same job details, and searching filters both. Visitors can browse the list and open job details if Google Maps is unavailable.
- Applications, live reviews, friend requests, reporting, and verified volunteer records require backend integration.

## Validation

The production build prerenders the fixed routes and renders dynamic job details on the client. The browser test suite includes map selection, search, job links, and configuration failures. Map interaction tests can run without a billable Google Maps key.

The Home template's stylesheet exceeds the 4 kB warning budget but remains below the 8 kB build error limit. No build limits were changed.
