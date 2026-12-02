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

## Configure Mapbox

Copy the default public access token (beginning with `pk.`) from your Mapbox account. [Mapbox access tokens](https://account.mapbox.com/access-tokens/)

For local development, create `.env` inside `Voluntee-Main` with the following line, substitute your token, then restart `npm start`. Git ignores this file.

```dotenv
MAPBOX_PUBLIC_TOKEN=pk.your-public-token
```

For a Node deployment, set `MAPBOX_PUBLIC_TOKEN` in the server environment. For static hosting, place `maps-config.json` next to `index.html` with the contents `{"publicToken":"pk.your-public-token"}`. The browser requests this configuration when a visitor opens `/map`.

## Preview behavior and data

- Search, filters, sorting, club pagination, navigation, dialogs, profile editing/image preview, job saving, and feedback preview work locally.
- Search history is stored in this browser's local storage. Clear removes it. Storage failures do not block searching.
- Profile edits, saved jobs, and feedback last for the current application visit and reset on refresh. No passwords are stored or sent.
- Login and signup demonstrate form validation and preview navigation; they do not authenticate or create an account. Provider buttons explain that the connection is unavailable.
- Jobs, organizations, and public ratings are clearly marked sample data. Account hours start at zero; no verified hours or real friends are invented.
- The map uses Mapbox Streets with six example pins in Toronto. The sample opportunities have no verified meeting points. Selecting a pin or list item shows the same job details, and searching filters both. Visitors can browse the list and open job details if Mapbox is unavailable.
- Applications, live reviews, friend requests, reporting, and verified volunteer records require backend integration.

## Validation

The production build prerenders the fixed routes and renders dynamic job details on the client. The browser test suite uses a simulated Mapbox map to check selection, search, job links, and configuration failures.

The Home template's stylesheet exceeds the 4 kB warning budget but remains below the 8 kB build error limit. No build limits were changed.
