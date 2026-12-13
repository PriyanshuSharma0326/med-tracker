# MedTrack

MedTrack is an installable, local-first medicine tracker. Plan a prescription for any date range, record the doses you take, and see how much medicine is left in your cabinet. The app runs entirely in the browser using React, JavaScript, Vite, and Tailwind CSS 4.

## Run locally

Use Node.js 22.12 or newer and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. A new workspace starts empty. On first launch you can create a profile, choose an icon, and take a skippable tour. You can edit your profile or replay the tour from **Settings**.

## Track your first medicine

1. Open **Medicine cabinet → Add medicine**. Enter a name, choose the form, and optionally enter a strength in mg or g and choose a label color.
2. In **Expenses → Add expense**, choose **Medicine purchase**. For each medicine, enter the number of packets and units per packet. Enter one total for the receipt in rupees.
3. In **Prescriptions → New prescription**, choose the start and end dates or enter the number of days. Select medicines from your cabinet and set the morning, afternoon, and evening quantities. Tablets support half units and capsules use whole units. Expand a medicine’s timing options for instructions, weekly dosing, or its own dates within the course.
4. Use **Overview** to mark a dose as taken. To log a different day, choose it in **Calendar**. The cabinet calculates stock from purchases and doses logged through today. For example, buying two packets of ten tablets and logging a half-tablet dose leaves 19.5 tablets. Undoing the dose restores the half tablet.

## Journal, expenses, and follow-ups

- **Health journal** records daily pain, balance, energy, side effects, and notes. In **Care summary**, choose a week, month, year, or custom date range to download an Excel workbook. It opens on the medicine log, with one row per scheduled dose showing medicine, strength, quantity, instructions, prescription, and logging status. Daily check-ins and totals have their own worksheets.
- **Expenses** also tracks hospital visits, tests, scans, and miscellaneous hospital spending. Select a week, month, year, or custom date range and use **Download expense log** beside **Expense history** to export receipts and their purchase lines together. Each receipt carries its total once, with category and period totals on separate worksheets.
- **Follow-up visits** stores appointments and reminder lead times. MedTrack checks for dose and visit reminders while the app is running. For a follow-up alert when the app is closed, export the visit’s calendar file and import it into your phone calendar.

## Build and deploy

```sh
npm run build
npm run preview
```

Use the preview URL to test the production build and offline behavior. For deployment, publish the contents of `dist/` at the root of an HTTPS site. Configure the static host to serve existing files directly and fall back to `index.html` for app routes such as `/medicines` and `/expenses`. This lets users open or refresh those pages directly. The build generates the app manifest and service worker.

### Install on a phone

- **Android:** Open the deployed site in Chrome and choose **Install** from the browser menu.
- **iPhone:** Open the site in Safari, choose **Share → Add to Home Screen**, and enable **Open as Web App** if offered.

Open the deployed app online once so its files can be cached. To check offline installation, close the app, turn on airplane mode, and reopen it from the home screen.

## Storage and backups

MedTrack saves your workspace in local browser storage for the site you use. Each device has its own data. **Settings → Export backup** downloads a JSON file with your records and preferences. To move a workspace from localhost to the deployed app, or to a new phone, export it from the old location and import it at the new one.

**Confirming an import replaces the current workspace.** Export a copy first if you want to keep it. MedTrack also accepts JSON backups from the original HTML tracker. Clearing the site’s storage removes its local records.

## Development

Keep `test/` with the source and run `npm test` when changing tracking logic. The production build excludes these tests. You can delete `dist/` between builds. Run `npm run build` to recreate it before previewing or deploying.

Use Tailwind CSS 4 utilities in JSX for component layout, spacing, color, and responsive states. Shared theme tokens and control styles live in `src/index.css`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with hot reload |
| `npm test` | Run the Node.js test suite |
| `npm run lint` | Check JavaScript and JSX with ESLint |
| `npm run format` | Apply the project’s four-space formatting |
| `npm run build` | Generate the deployable PWA in `dist/` |
| `npm run preview` | Serve the production build locally |

### Project layout

| Path | Contents |
| --- | --- |
| `src/pages/` | Overview, calendar, journal, expenses, care management, and settings screens |
| `src/components/` | Shared controls, editors, onboarding, and charts |
| `src/routes/` | Application shell, sidebar, and breadcrumbs |
| `src/context/` | Shared workspace state, updates, and reminder checks |
| `src/lib/` | Scheduling, inventory, reporting, storage, and backup migration |
| `public/` | App icons and banner artwork |
| `test/` | Automated tests for tracking, expenses, backups, and onboarding |
| `vite.config.js` | Build, PWA manifest, and offline caching configuration |
