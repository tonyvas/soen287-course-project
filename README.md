# Taskman

Taskman (short for **Task Manager**) is an interactive household task-management web application. It is intended to help people organise shared responsibilities, assign work to household members, and track task progress.

## Authors
- Antony Vasiliev 40208538

## Features

### Accounts
- Create an account and sign in.
- Sign out of the current session.
- View account details.

### Households
- Create a household.
- View households the signed-in user belongs to.
- View a household's members and tasks.
- Add a member to a household by email.
- Remove a member from a household.
- Delete a household.

> **Current limitation:** Leaving a household is not currently supported.

### Tasks
- Create, view, edit, complete, and delete household tasks.
- Assign a task to a household member.
- Set a task's priority and status.
- Create and edit tasks through a modal on the household page.

A task has the following fields:
- **Title** — required task name.
- **Description** — optional additional information.
- **Owner** — account that created the task; assigned automatically.
- **Assigned member** — household member responsible for the task.
- **Status** — `not started`, `in progress`, or `completed`.
- **Priority** — `low`, `medium`, or `high`.

### Planned role-based permissions

Roles are intended to be assigned separately within each household:

- **Admin:** manages household membership and member roles, and has full control within the household. The household creator should become its first admin, and every household must always have at least one admin.
- **Adult:** can create, edit, assign, reassign, complete, and delete household tasks, and can assign tasks to any member.
- **Child:** can see only tasks assigned to them. A child can create tasks assigned automatically to themselves and can edit, complete, or delete tasks they created. They can complete tasks assigned by adults, but cannot otherwise manage those adult-created tasks. Adults may optionally require approval before a child completes a task.

> **Implementation status:** Household roles and their permission rules are not yet implemented. At present, household members effectively have admin-level task and membership capabilities. The role descriptions above document the intended design, not current behaviour.

## Technology stack

- **Runtime:** Node.js
- **Server framework:** Express
- **View templates:** EJS
- **Data storage:** JSON files
- **Front end:** EJS-rendered pages, reusable EJS partials, static CSS/JavaScript assets, and client-side API requests
- **Application architecture:** Express web routes and API routes, controllers, service modules, and JSON-backed storage controllers

Pages are rendered with EJS, primarily to reuse shared page components. Application data is retrieved and rendered client-side through the server API.

## Application routes

### Web pages

| Route | Purpose |
|---|---|
| `/` | Static home page |
| `/about` | Static about page |
| `/login` | Account creation and sign-in forms |
| `/logout` | Sign-out confirmation page |
| `/account` | Current account details |
| `/households` | Household dashboard; create, view, and delete households |
| `/households/:hid` | Household view; manage members and tasks |

The household page uses a modal for task creation and editing rather than separate task pages.

### API endpoints

The following authentication endpoints do not require an existing signed-in session:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/sign-up` | Validate registration details, create an account, hash its password, and issue an authentication cookie |
| `POST` | `/api/sign-in` | Verify credentials and issue an authentication cookie |
| `POST` | `/api/sign-out` | Clear the client cookie and invalidate the server-side session token |

The following endpoints require a valid authentication token. The authentication middleware retrieves and validates the session before allowing the request to proceed.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/households` | List households the current user belongs to |
| `POST` | `/households` | Create a household with the current user as a member |
| `DELETE` | `/households/:hid` | Delete a household |
| `GET` | `/households/:hid/members` | List household members |
| `POST` | `/households/:hid/members` | Add a member to a household |
| `DELETE` | `/households/:hid/members/:aid` | Remove an account from a household |
| `GET` | `/households/:hid/tasks` | List household tasks |
| `POST` | `/households/:hid/tasks` | Create a task in a household |
| `PUT` | `/households/:hid/tasks/:tid` | Update a household task |
| `DELETE` | `/households/:hid/tasks/:tid` | Delete a household task |

Authentication and resource authorization are separate checks: a valid session identifies the requester, while each protected operation must also verify that the requester is allowed to access the specified household or resource.

## Project structure

```text
.
├── app.js
├── router.js
├── controllers/
│   ├── middleware/
│   │   └── auth.controller.js
│   ├── api.controller.js
│   └── web.controller.js
├── public/
│   ├── css/
│   ├── js/
│   └── img/
├── services/
│   ├── account.service.js
│   ├── auth.service.js
│   ├── household.service.js
│   ├── session.service.js
│   └── task.service.js
├── storage/
│   ├── controllers/
│   │   ├── AccountController.js
│   │   ├── BaseController.js
│   │   ├── HouseholdController.js
│   │   ├── SessionController.js
│   │   └── TaskController.js
│   ├── data/
│   └── models/
└── views/
```

- `app.js` starts the HTTP server and attaches the main router.
- `router.js` logs requests, mounts the web and API routers, applies authentication middleware where required, and handles errors.
- `controllers/` contains the web, API, and authentication controllers.
- `services/` contains application logic and helpers used by controllers.
- `storage/controllers/` manages model persistence and JSON file reads/writes. `BaseController.js` provides shared storage functionality.
- `storage/models/` contains model classes and input validation.
- `storage/data/` contains the JSON data files. Its contents are gitignored.
- `views/` contains EJS page templates and reusable partials.
- `public/` contains static CSS, JavaScript, and image assets.

## Setup and running

### Prerequisites

- Node.js
- npm

### Install

1. Clone or download the repository.
2. Open a terminal in the project directory.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the application using either command:

   ```bash
   npm run start
   ```

   or:

   ```bash
   node app.js
   ```

5. Open the local address and port printed by the server in your terminal.

No `.env` file or additional environment variables are currently required.

### Data storage

Application data is stored in JSON files under `storage/data/`. This directory is gitignored, so a fresh checkout will not contain the repository's runtime data. The application must be able to create or write to this directory when it runs. If the project does not initialise the required files automatically, create the expected JSON files using the structure required by the storage controllers before starting the server.

## Current implementation notes

- Household role-based permissions are planned but not implemented.
- Users currently cannot leave a household; they can view and delete households they belong to, subject to the server's authorization checks.
- Task creation and editing are handled in a modal on the household page.
- JSON files are used for persistence rather than a database.
- The household and task API is protected by authentication middleware, with resource-level authorization checks performed by the API operations.

## Security notes

- Registration validates submitted account information and checks that the email address is not already registered.
- Passwords are salted and hashed before being stored; sign-in verifies the submitted password against the stored hash.
- Authenticated API requests use a token stored in a client cookie and a server-side session record.
- Protected resource operations must verify that the authenticated account is entitled to access the household identified by the request. Do not rely on URL identifiers alone.
- Ensure EJS renders untrusted values with escaped output (for example, `<%=` rather than unescaped `<%-`) and review any client-side DOM insertion to prevent cross-site scripting (XSS).
