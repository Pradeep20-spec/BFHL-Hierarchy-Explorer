# BFHL Hierarchy API + Frontend

Full-stack implementation for the SRM Full Stack Engineering Challenge.

## Features

- `POST /bfhl` with `application/json`
- Full rule handling:
  - Edge validation (`X->Y`, uppercase single letters, no self-loop)
  - Whitespace trim before validation
  - `invalid_entries` collection
  - `duplicate_edges` collection (reported once per repeated edge)
  - Multi-parent handling (first parent wins, later parent edges silently discarded)
  - Multiple independent hierarchy groups
  - Cycle detection (`tree: {}` + `has_cycle: true`)
  - Depth calculation for acyclic trees
  - Summary (`total_trees`, `total_cycles`, `largest_tree_root`)
- CORS enabled
- Single-page frontend to test and visualize response

## Project Structure

- `server.js` - Express API + static hosting
- `src/processBfhl.js` - Core graph processing logic
- `public/index.html` - UI markup
- `public/styles.css` - UI styles
- `public/app.js` - frontend logic and rendering

## Local Run

1. Install dependencies

```bash
npm install
```

2. (Optional) add identity values via environment variables:

- `FULL_NAME` (e.g. `johndoe`)
- `DOB_DDMMYYYY` (e.g. `17091999`)
- `COLLEGE_EMAIL`
- `COLLEGE_ROLL`

3. Start server

```bash
npm start
```

4. Open:

- API health: `http://localhost:3000/health`
- Frontend: `http://localhost:3000`
- API endpoint: `http://localhost:3000/bfhl`

## Deploy

You can deploy this on Render/Railway/Vercel.

### Render quick steps

1. Push repo to GitHub.
2. Create new Web Service on Render.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add env vars for identity fields.
6. Deploy.

## Submission Checklist

- Hosted API URL (evaluator will call `<base-url>/bfhl`)
- Hosted frontend URL
- Public GitHub repository URL

## Important

Before submission, set identity fields to your real values (`FULL_NAME`, `DOB_DDMMYYYY`, `COLLEGE_EMAIL`, `COLLEGE_ROLL`) so API output matches challenge requirements.
