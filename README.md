# JobTrack

## Description
JobTrack is a full-stack job application tracker. It stores company, role,
application stage, location, job URL, salary, applied date, and notes in one
place.

## Features
- Create, view, edit, and delete applications
- Record an optional follow-up date and highlight overdue follow-ups
- Change status with a card dropdown
- Filter with status counts
- Search company and role
- Sort and server-side paginate
- Client and server validation
- Loading, empty, and retry states
- Responsive layout with automatic dark mode

## Tech stack
- MongoDB and Mongoose
- Express.js and Node.js
- React and Vite
- Jest, Supertest, and mongodb-memory-server

## Architecture
The Vite client sends HTTP requests to `/api`. In development, Vite proxies those
requests to Express on port 5000. Express routes call controllers, which use the
Mongoose `Application` model to read or write MongoDB. The controller response
returns JSON back to React.

Request flow:

`React form -> applicationApi -> Express route -> controller -> Mongoose model -> MongoDB -> JSON response -> React state`

## Setup
Requirements: Node.js 18 or newer and npm.

```bash
cd jobtrack
npm run install:all
cp server/.env.example server/.env
```

Edit `server/.env` and set `MONGO_URI` to a local or hosted MongoDB URI.

## Quick start (no database needed)

With an empty or missing `MONGO_URI`, JobTrack automatically starts
`mongodb-memory-server`. MongoDB runs only in memory and all application data
resets when the server is restarted. No manual database setup is required.

```bash
cd jobtrack
npm install
npm run install:all
npm run server
```

In a second terminal:

```bash
cd jobtrack
npm run client
```

Open http://localhost:5173.

To use persistent storage with MongoDB Atlas, create a database and obtain a
MongoDB connection string. Set it in `server/.env`:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/jobtrack
```

Replace `USERNAME`, `PASSWORD`, and `CLUSTER` with your Atlas values. Do not
commit the real connection string or credentials.

## How to run
In separate terminals:

```bash
npm run server
npm run client
```

- API: http://localhost:5000
- Frontend: http://localhost:5173

## Tests

```bash
npm test
```

The Jest suite uses an in-memory MongoDB server and does not require a database
for test execution.

## Known limitations
- The app has no authentication or per-user isolation.
- There is no server-side user session or authorization.
- Search and pagination are not persisted in the URL.
- MongoDB must be running for normal server use.
- The status filter and search reset page state during data changes.

## Screenshots / Demo

### Application list
![Application list](docs/list.png)

### Add application form
![Add application form](docs/form.png)

### Form validation error
![Form validation error](docs/error.png)

## AI development experience with Code0

**TODO:** Add a short reflection about how Code0 was used.

**TODO:** List prompts or tasks where Code0 was helpful.

**TODO:** Explain one bug or design decision identified during development.

**TODO:** Describe what you learned and what you would improve next.
