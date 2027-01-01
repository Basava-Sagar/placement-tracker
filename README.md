# Placement Drive Tracker

I'm a Student Placement Coordinator at my college, and I chose this problem because checking who is eligible for each company drive is a task close to my role.

A MERN app for a college placement coordinator: record company drives, keep student eligibility data, and follow each application from **Applied** to **Selected** or **Rejected**. It replaces the manual spreadsheet step of checking who meets each company's CGPA, backlog and branch rules.

## Features
- Add, edit and delete drives (role, CTC, minimum CGPA, backlogs allowed, branches, deadline)
- Add, edit and delete students (unique USN)
- Per-drive eligibility list that shows why a student is ineligible
- Status pipeline: Applied → Shortlisted → Interview → Selected, with rejection at any open stage
- Student search by name or USN, with a branch filter
- CSV export of a drive's applications, protected against spreadsheet formulas
- Undo for status changes, enforced on the server
- Server-side rules: eligibility, deadline (Indian time), one application per student per drive, valid status moves
- Clear error messages for invalid input, duplicates, missing records and an unreachable server

## Technologies
MongoDB, Mongoose, Express, React, React Router, Vite, Node.js. Tests use `node:test`, Supertest and mongodb-memory-server.

## Architecture
```
React (client) --/api, JSON--> Express routes --> Mongoose models --> MongoDB

server/src   models/  routes/  middleware/ (errors)  utils/ (rules)  app.js  server.js
server/tests API tests
client/src   api/ (fetch wrapper, loading hook)  components/  pages/
```
`app.js` is separate from `server.js` so tests can run the API without opening a port.

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/api/drives` | List, create |
| GET, PUT, DELETE | `/api/drives/:id` | Read, update, delete |
| GET | `/api/drives/:id/eligibility` | Students with ineligibility reasons |
| GET, POST | `/api/students` | List, create |
| PUT, DELETE | `/api/students/:id` | Update, delete |
| GET, POST | `/api/applications` | List (`?drive=id`), create |
| PATCH | `/api/applications/:id/status` | Move along the pipeline |
| PATCH | `/api/applications/:id/undo` | Undo the last status change |
| DELETE | `/api/applications/:id` | Remove |
| GET | `/api/meta` | Branches and allowed status moves |

## Setup
Requires Node.js 22 or later and MongoDB (local, or a MongoDB Atlas connection string).

```bash
cd server
npm install
cp .env.example .env    # Windows: copy .env.example .env  (then set MONGODB_URI)
npm run seed            # optional sample data. WARNING: deletes existing records first

cd ../client
npm install
```

## Run
In two terminals:
```bash
cd server && npm run dev     # API on http://localhost:5050
cd client && npm run dev     # App on http://localhost:5173
```

## Testing
```bash
cd server && npm test
```
Ten API tests cover validation, duplicates, bad ids and JSON, eligibility, deadline, status moves, undo and cascade delete. The first run downloads a temporary MongoDB, so it needs internet access.

Browser workflows to check: add, edit and delete a drive; add an application; move its status and undo it; search and filter students; export a CSV; try a duplicate USN.

## Screenshots
![Drives](docs/screenshots/drives.png)
![Drive detail](docs/screenshots/drive-detail.png)
![Validation](docs/screenshots/students-validation.png)
![Student search](docs/screenshots/students-search.png)
![CSV export](docs/screenshots/csv-export.png)

## Known limitations
- **No login.** Anyone who can reach the app can read and change student data. Run it locally with sample data only.
- Status changes made before undo was added cannot be undone.
- Editing a student or drive does not re-check existing applications.
- Cascade deletes are not wrapped in a transaction.
- No pagination.
- No automated frontend tests.

## AI development experience
The initial version of this project was generated with Claude (Anthropic). I then used the Code0 VS Code extension, with GitHub Copilot, for four tasks.

| # | Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|---|
| 1 | Understand the Add application flow | Traced it from React to MongoDB | Compared the trace with the files it cited | Understood the request flow and server checks |
| 2 | Student search and branch filter | Edited `StudentsPage.jsx` and ran the build | Searched by name in the browser | Working |
| 3 | CSV export | Added export with quote and formula escaping | Exported a student named `=1+1, "Test"` and opened it in Excel | Stayed as text in one cell |
| 4 | Undo status change | Planned and built the model, route, button and test | Ran `npm test` and tried Undo in the browser | Working, 10 tests pass |

![Code0 trace](docs/screenshots/code0-trace.png)
![Code0 search](docs/screenshots/code0-search.png)
![Code0 CSV](docs/screenshots/code0-csv.png)
![CSV special characters](docs/screenshots/csv-special-characters.png)
![Code0 undo plan](docs/screenshots/code0-undo-plan.png)
![Code0 undo result](docs/screenshots/code0-undo.png)
