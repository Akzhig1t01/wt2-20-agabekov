# Student Clubs and Attendance

**Course:** Web Technologies 2 (Back End)  
**Assignment:** A3 — PostgreSQL and External API  
**Variant:** 20  
**Student:** Akzhigit  
**Student ID:** 252301  
**Repository:** https://github.com/Akzhig1t01/wt2-20-agabekov

## Project Description

Student Clubs and Attendance is a web application for managing student clubs and checking attendance.

The application was first created for A1 using Node.js and extended with Express and EJS in A2. In A3, PostgreSQL and the Nager.Date API were integrated.

## Main Features

- View all student clubs
- Create, edit and delete clubs
- Search clubs by text
- Filter clubs by category
- Sort clubs by name or maximum members
- View club information
- JSON API for clubs
- Server-side form validation
- Attendance calculator
- Calculation history
- CSV export
- Request logging
- Automated tests

## Technologies

- Node.js
- Express 5
- EJS
- JavaScript
- HTML and CSS
- PostgreSQL storage
- Club memberships and reports
- Nager.Date holiday integration
- node:test
- Supertest
- PostgreSQL 16+
- pg

## Installation

Install the packages:

```bash
npm install
```

Create a PostgreSQL database, copy `.env.example` to `.env`, and set `DATABASE_URL`.

Set up the database:

```bash
npm run db:setup
```

Start the application:

```bash
npm start
```

For development:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

## Tests

Run all tests:

```bash
npm test
```

The project uses Node.js test runner and Supertest.

Tests cover the attendance calculator, input validation, club search, sorting, API responses, CRUD operations and error handling.

## Project Structure

```text
app.js
server.js
controllers/
  calculator.controller.js
  clubs.controller.js
  database-api.controller.js
  history.controller.js
middlewares/
  error-handler.js
  load-item.js
  logger.js
  not-found.js
  validate.js
models/
  clubs.repository.js
  memberships.repository.js
routes/
  api.routes.js
  calculator.routes.js
  clubs.routes.js
  history.routes.js
  pages.routes.js
services/
  club-schema.js
  clubs.service.js
  nager-date.client.js
db/
  schema.sql
  seed.sql
  pool.js
  setup.js
views/
  clubs/
  partials/
  about.ejs
  calculator.ejs
  error.ejs
  home.ejs
lib/
  calculator.js
  validate.js
  storage.js
  http-utils.js
public/
  style.css
tests/
  a2.test.js
  a3.test.js
  nager-date.test.js
  calculator.test.js
  validate.test.js
screenshots/
```

## Club Information

Each club contains:

- Name
- Category
- Description
- Meeting day
- Room
- Maximum members

Club data is stored in PostgreSQL. Students join clubs through the memberships table.

Club names must be unique. The maximum number of members must be between 1 and 500.

## Web Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Home page |
| GET | `/clubs` | Club list |
| GET | `/clubs/new` | New club form |
| POST | `/clubs` | Create a club |
| GET | `/clubs/:id` | Club details |
| GET | `/clubs/:id/edit` | Edit club form |
| POST | `/clubs/:id` | Update a club |
| POST | `/clubs/:id/delete` | Delete a club |
| GET | `/calculator` | Attendance calculator |
| POST | `/calculator` | Calculate attendance |
| GET | `/history` | Calculation history |
| GET | `/about` | About page |

## JSON API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/clubs` | Get all clubs |
| GET | `/api/clubs/:id` | Get one club and its memberships |
| POST | `/api/clubs` | Create a club |
| PUT | `/api/clubs/:id` | Update a club |
| DELETE | `/api/clubs/:id` | Delete a club |
| GET | `/api/clubs/:id/memberships` | Get memberships |
| POST | `/api/clubs/:id/memberships` | Add a membership |
| DELETE | `/api/clubs/:id/memberships/:membershipId` | Remove a membership |
| GET | `/api/students` | Get students |
| GET | `/api/reports/club-memberships` | Club membership report |
| GET | `/api/external/nager-date` | Kazakhstan holidays |
| GET | `/api/clubs/:id?include=external` | Check next meeting for a holiday |
| GET | `/api/calculate` | Calculate attendance |
| GET | `/api/history` | Get calculation history |
| DELETE | `/api/history` | Clear calculation history |
| GET | `/api/history.csv` | Export history as CSV |

Club list supports query parameters:

```text
/api/clubs?q=programming
/api/clubs?category=Technology
/api/clubs?sort=name&order=asc
/api/clubs?sort=maxMembers&order=desc
```

Example attendance request:

```text
/api/calculate?totalSessions=20&attendedSessions=16&excusedAbsences=2
```

## Attendance Calculation

Excused absences are not counted as missed sessions.

```text
countableSessions = totalSessions - excusedAbsences

attendancePercentage =
attendedSessions / countableSessions * 100
```

The attendance status is:

- Eligible: 75% or higher
- At risk: 70% or higher, but below 75%
- Not eligible: below 70%

## Project Structure and Decisions

The application uses MVC to separate routes, controllers, services and data access.

Express handles HTTP requests. EJS is used to generate HTML pages.

The club repository uses PostgreSQL through a shared pg pool. The service contains the main club rules, while middleware checks input and handles errors.

The attendance calculator from A1 remains part of the application.

### Database decisions

The application uses one `pg` pool so requests reuse connections and SQL remains visible for the defense. User values are bound as parameters. Sort identifiers come from a fixed whitelist. The pool closes on SIGINT and SIGTERM. PostgreSQL errors are mapped to HTTP responses without exposing database messages.

Adding a membership starts a transaction, locks the club row with `FOR UPDATE`, checks capacity, inserts the membership and updates the club timestamp. A failure rolls back both writes. The lock serializes concurrent joins to the same club.

The report uses a LEFT JOIN to include clubs with no members.

```sql
SELECT c.id, c.name, c.max_members AS "maxMembers",
  count(m.id)::int AS "memberCount",
  count(m.id) FILTER (WHERE m.role='lead')::int AS "leadCount"
FROM clubs c LEFT JOIN memberships m ON m.club_id=c.id
GROUP BY c.id ORDER BY "memberCount" DESC, c.name;
```

### Data model

```mermaid
erDiagram
  students ||--o{ memberships : has
  clubs ||--o{ memberships : contains
  students {
    uuid id PK
    text student_number UK
    text full_name
    timestamptz created_at
  }
  clubs {
    uuid id PK
    text name UK
    text category
    text description
    text meeting_day
    text room
    int max_members
    timestamptz created_at
    timestamptz updated_at
  }
  memberships {
    uuid id PK
    uuid student_id FK
    uuid club_id FK
    text role
    timestamptz joined_at
    timestamptz created_at
  }
  calculator_history {
    uuid id PK
    jsonb input
    jsonb result
    timestamptz created_at
  }
```

Students and clubs each have a one-to-many relationship with memberships. Students and clubs have a many-to-many relationship through memberships. The pair of foreign keys is unique. Both foreign keys use `ON DELETE RESTRICT` to prevent removing a student or club while a membership references it. Remove the memberships first. The schema checks category, meeting day, capacity, text lengths and role. It indexes the foreign keys and club name.

### External calendar

The server calls Nager.Date using `NAGER_DATE_BASE_URL`. It returns date, name, local name and a weekday calculated on the server. Club details can check the next scheduled meeting against this calendar. Dates are calculated in UTC. Successful calendars are cached for ten minutes per base URL and year. A five-second timeout maps to 504, upstream failures or invalid JSON to 502, missing calendars to 404 and invalid years to 400.

### Postman

Import both files in `postman/` and select the local environment. Run the collection in order. It saves the created club, student and membership IDs, checks success and error responses, and cleans up the created records.

For the 502 test, start a second server with `NAGER_DATE_BASE_URL=http://127.0.0.1:1` and set `upstreamFailureMode` to `true` in Postman. On PowerShell set the variable with `$env:NAGER_DATE_BASE_URL='http://127.0.0.1:1'` before starting the server. Run the final request individually against the fresh server. The normal collection skips it. Restore the normal environment after testing.

## Screenshots

### A3 — Student Clubs

Club list served by Express with PostgreSQL data.

![Club list](screenshots/a3-site-clubs.png)

Club details and editing options.

![Club details](screenshots/a3-site-details.png)

New club form.

![Club form](screenshots/a3-site-form.png)

Attendance calculator retained from A1.

![Calculator](screenshots/a3-site-calculator.png)

### A3 — Postman collection

The following requests were sent from Postman Desktop to the local A3 API.

Club list and pagination, 200 OK.

![Postman club list](screenshots/a3-postman-clubs.png)

Membership report with member and lead counts, 200 OK.

![Postman membership report](screenshots/a3-postman-report.png)

Kazakhstan holiday calendar from Nager.Date, 200 OK.

![Postman holiday calendar](screenshots/a3-postman-holidays.png)
