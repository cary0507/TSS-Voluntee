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

## Preview behavior and data

- Search, filters, sorting, club pagination, navigation, dialogs, profile editing/image preview, job saving, and feedback preview work locally.
- Search history is stored in this browser's local storage. Clear removes it. Storage failures do not block searching.
- Profile edits, saved jobs, and feedback last for the current application visit and reset on refresh. No passwords are stored or sent.
- Login and signup demonstrate form validation and preview navigation; they do not authenticate or create an account. Provider buttons explain that the connection is unavailable.
- Jobs, organizations, and public ratings are clearly marked sample data. Account hours start at zero; no verified hours or real friends are invented.
- The map is an illustrative diagram. It does not show real locations, distances, or the user's position.
- Applications, live reviews, friend requests, reporting, and verified volunteer records require backend integration.

## Validation

The production build prerenders the fixed routes and renders dynamic job details on the client. The full suite has 24 passing tests. Browser checks cover all ten screens at 1360, 390, and 320 pixels, plus signup confirmation, profile editing, developer mode, club pagination, job search, saved state, feedback/catalogue state, review dialogs, and map/detail links.

The Home template's stylesheet exceeds the 4 kB warning budget but remains below the 8 kB build error limit. No build limits were changed.
