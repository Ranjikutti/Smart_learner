# LearnX Focus

LearnX Focus is a React learning platform with a separate Flask focus engine.

## Run the project

Frontend:

```bash
npm install
npm run dev
```

Focus engine backend:

```bash
python backend/app.py
```

Optional extension:

1. Open `chrome://extensions`
2. Enable Developer mode
3. Click `Load unpacked`
4. Select the `learnx-extension` folder

## Build the frontend

```bash
npm run build
npm run preview
```

The Flask backend still needs to be running separately for focus tracking.

## Project structure

- `src/` React UI, dashboard, notes, browser workspace, and extension handoff
- `backend/app.py` Flask API for face detection and focus scoring
- `learnx-extension/` Chrome extension for distraction blocking
