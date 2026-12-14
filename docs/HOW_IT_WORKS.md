# How JobTrack Works

This guide explains JobTrack using simple terms.

## One request, start to finish

Imagine the user adds a job application.

1. **React form**
   - The form is [client/src/components/ApplicationForm.jsx](../client/src/components/ApplicationForm.jsx).
   - It checks that company and role are filled and builds a JavaScript object.

2. **API client**
   - [client/src/api/client.js](../client/src/api/client.js) sends that object with `fetch`.
   - The request goes to `/api/applications`.
   - Vite forwards `/api` to Express on port 5000.

3. **Express route**
   - [server/src/routes/applicationRoutes.js](../server/src/routes/applicationRoutes.js) receives `POST /api/applications`.
   - It sends the request to the application controller.

4. **Controller**
   - [server/src/controllers/applicationController.js](../server/src/controllers/applicationController.js) keeps only allowed fields.
   - It calls Mongoose to create the record.

5. **Mongoose model**
   - [server/src/models/Application.js](../server/src/models/Application.js) describes the fields and validation rules.
   - Mongoose turns the JavaScript object into MongoDB data.

6. **MongoDB**
   - MongoDB saves the document.
   - If no real URI is set, `mongodb-memory-server` provides temporary MongoDB memory.

7. **Back to React**
   - Express sends JSON containing the saved application.
   - React updates its state and reloads the list.
   - [client/src/components/ApplicationList.jsx](../client/src/components/ApplicationList.jsx) displays the card.

## Every important file

### Server
- `server/src/server.js`: starts MongoDB and the Express server.
- `server/src/app.js`: configures Helmet, CORS, logging, JSON parsing, routes, and errors.
- `server/src/models/Application.js`: the Application data structure.
- `server/src/controllers/applicationController.js`: create, read, update, delete, search, sort, pagination, and statistics.
- `server/src/routes/applicationRoutes.js`: connects API paths to controller functions.
- `server/src/middleware/validateId.js`: rejects malformed MongoDB IDs.
- `server/src/middleware/errorHandler.js`: returns clear JSON errors.
- `server/src/utils/AppError.js`: creates errors with status codes.
- `server/src/utils/asyncHandler.js`: passes async controller errors to the error handler.
- `server/tests/application.test.js`: API tests using an in-memory test database.

### Client
- `client/src/App.jsx`: main React state and API loading flow.
- `client/src/api/client.js`: sends HTTP requests and handles API errors.
- `client/src/components/ApplicationForm.jsx`: add/edit form and client validation.
- `client/src/components/ApplicationList.jsx`: application cards and status dropdown.
- `client/src/components/StatsBar.jsx`: status totals that act as filters.
- `client/src/styles.css`: responsive layout and dark mode.
- `client/vite.config.js`: development server and `/api` proxy.

## Interview questions

1. **What is MERN?**
   MERN means MongoDB, Express, React, and Node.js.

2. **What happens in an Express route?**
   A route matches an HTTP method and URL, then calls a controller.

3. **Why use Mongoose?**
   Mongoose gives MongoDB documents a schema and useful validation.

4. **What is a REST API?**
   It is an API that uses HTTP methods and URLs to perform CRUD operations.

5. **Why does the controller whitelist fields?**
   Whitelisting prevents unknown or dangerous fields from being saved.

6. **What is server-side pagination?**
   MongoDB sends only the current page instead of every application.

7. **How does search work?**
   The controller builds a case-insensitive regular expression for company and role.

8. **Why are regex characters escaped?**
   Escaping stops user text such as `.*` from changing the search expression.

9. **How are validation errors returned?**
   Mongoose creates validation errors, and the error middleware formats field details.

10. **Why use in-memory MongoDB in development?**
    It lets the app run locally with no database account or configuration.
