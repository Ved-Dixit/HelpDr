# HelpDr

HelpDr is an Expo/React Native app for two related workflows:

1. Searching a bundled remedy repertory dataset locally on-device.
2. Capturing patient cases with notes, voice input, and AI-assisted symptom analysis.

The project is structured as a lightweight mobile prototype. It stores case data locally with SQLite, loads a large CSV dataset at runtime, and layers voice and analysis features on top of the basic case workflow.

## Disclaimer

This project is a software prototype, not a medical device or a source of clinical advice. Any remedies or symptom suggestions produced by the app should be reviewed by a qualified practitioner before use.

## Current Feature Set

### 1. Remedy Search

- Loads the bundled CSV file at `assets/data/oorep_data_complete.csv`.
- Parses the dataset in-app with `papaparse`.
- Supports local keyword search against both rubric text and remedy names.
- Limits results to the top 50 matches for responsiveness.
- Falls back to a small built-in sample dataset if CSV loading fails.

The bundled CSV currently contains `74,617` lines including the header row.

### 2. Case Management

- Stores cases locally in SQLite using `expo-sqlite`.
- Creates a `cases` table on app startup if it does not already exist.
- Lists saved cases in reverse chronological insert order.
- Opens a full detail view for each saved case.
- Allows new case creation from a dedicated form.

### 3. Voice-Assisted Case Entry

- Provides record/stop controls in the Add Case screen.
- Uses `expo-av` to record audio.
- Uses the browser Web Speech API for live transcription when running on web in a supported browser.
- Uses `expo-speech` for text-to-speech playback of analysis output.

### 4. AI-Assisted Analysis

- Extracts symptom candidates from free text using local heuristic logic in `services/AIService.js`.
- Runs database lookups for detected symptoms and groups the matching remedies.
- Computes a confidence score and a simple recommendation payload.
- Lets the clinician select which remedies to keep before saving the case.

### 5. Localization

- Uses `i18n-js`, `expo-localization`, and AsyncStorage for language preferences.
- English and Hindi are currently wired into the app.
- Translation JSON files exist under `assets/i18n/`.

## Important Implementation Notes

The README should reflect the code as it exists today:

- The "AI" layer is currently a local simulated service. `services/AIService.js` does not ship with a real API key or a live LLM integration.
- Real voice transcription is primarily a web-path feature. When real transcription is unavailable, the app currently falls back to demo/sample symptom inputs for analysis.
- `services/cloudSync.js` is only a placeholder and does not sync anything yet.
- Case storage is local-only.
- There is a Spanish translation file in the repository, but the active language configuration currently exposes English and Hindi only.

## Tech Stack

- Expo 54
- React 19
- React Native 0.81
- React Navigation
- React Native Paper
- Expo SQLite
- Expo AV
- Expo Speech
- i18n-js
- Papa Parse

## Project Structure

```text
HelpDr/
├── App.js
├── app.json
├── assets/
│   ├── data/
│   │   └── oorep_data_complete.csv
│   └── i18n/
│       ├── en.json
│       ├── es.json
│       └── hi.json
├── navigation/
│   └── AppNavigator.js
├── screens/
│   ├── AddCaseScreen.js
│   ├── CaseDetailScreen.js
│   ├── CaseListScreen.js
│   ├── HomeScreen.js
│   └── QAScreen.js
├── services/
│   ├── AIService.js
│   ├── DBLite.js
│   ├── QAService.js
│   ├── VoiceService.js
│   ├── cloudSync.js
│   └── i18n.js
└── package.json
```

## Screen Overview

### Home

The home screen is a simple launcher with entry points to:

- Remedy Search
- Case Management

### Remedy Search

The QA screen:

- loads the repertory data on mount,
- shows a loading state while the dataset is prepared,
- searches as the user types,
- displays rubric, count, and remedies for each hit.

### Case List

The case list screen:

- refreshes when focused,
- fetches all stored cases from SQLite,
- shows a FAB for creating a new case.

### Add Case

The add case screen supports:

- title and description entry,
- language switching,
- voice recording,
- live transcription display when available,
- text analysis,
- remedy group review,
- manual remedy selection before save.

### Case Detail

The detail screen renders the stored case title, date, and full description.

## Data Flow

### Remedy Data Flow

1. `App.js` initializes the database and calls `loadData()`.
2. `services/QAService.js` loads and parses the CSV asset.
3. `QAScreen` calls `searchData(query)` to filter the in-memory dataset.

### Case Data Flow

1. `services/DBLite.js` opens `helpdr.db`.
2. `initDB()` creates the `cases` table.
3. `insertCase()` writes new entries.
4. `fetchCases()` returns saved rows for the case list.

### Analysis Flow

1. The clinician enters or dictates symptoms.
2. `AIService.analyzeTranscription()` extracts symptom signals.
3. The service searches the repertory dataset for matching terms.
4. The UI displays grouped remedy matches.
5. Selected remedies and analysis summary are appended to the saved case text.

## Getting Started

### Prerequisites

- Node.js 18+ is recommended.
- npm is used in this repository.
- Expo CLI support through `npx expo`.
- For iOS or Android device testing, a working Expo/mobile simulator setup.

### Installation

```bash
npm install
```

### Run the App

```bash
npm start
```

Platform shortcuts:

```bash
npm run android
npm run ios
npm run web
```

## Available Scripts

- `npm start`: Start the Expo development server.
- `npm run android`: Launch through Expo for Android.
- `npm run ios`: Launch through Expo for iOS.
- `npm run web`: Run the app in the browser.

## Usage Walkthrough

### Search the Remedy Dataset

1. Open the app.
2. Tap the Remedy Search card.
3. Enter a symptom, rubric fragment, or remedy name.
4. Review the returned rubric cards.

### Create a Case

1. Open Case Management.
2. Tap the `+` action button.
3. Enter a title and case description.
4. Optionally record voice input or run analysis on the typed text.
5. Review detected symptoms and remedy groups.
6. Select remedies to keep.
7. Save the case.

## Known Limitations

- No automated tests are configured in this repository yet.
- The analysis service is heuristic/demo logic, not a production medical AI integration.
- Web speech transcription depends on browser support and microphone permissions.
- Mobile voice capture does not currently perform a true speech-to-text transcription path.
- Search is a simple in-memory substring search, not ranked full-text indexing.
- Cloud sync and backend persistence are not implemented.
- The repertory dataset is bundled in the app package, which may affect startup time and app size.

## Suggested Next Steps

- Replace the simulated AI service with a real transcription and analysis backend.
- Add a proper search index or preprocessed lookup tables for faster and more relevant remedy search.
- Expand localization wiring to include Spanish if it is intended to ship.
- Add edit/delete workflows for cases.
- Add automated tests for data loading, search, and database operations.
- Implement secure sync/export for case records.

## Repository

GitHub: [Ved-Dixit/HelpDr](https://github.com/Ved-Dixit/HelpDr)
