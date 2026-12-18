# Student Clubs and Attendance

**Course:** Web Technologies 2 (Back End)  
**Assignment:** A2 — Express, MVC and CRUD  
**Variant:** 20  
**Student:** Akzhigit  
**Student ID:** 252301  
**Repository:** https://github.com/Akzhig1t01/wt2-20-agabekov

## Project Description

Student Clubs and Attendance is a web application for managing student clubs and checking attendance.

The application was first created for A1 using Node.js. In A2, it was extended with Express, EJS and the MVC structure.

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
- JSON file storage
- node:test
- Supertest

## Installation

Install the packages:

```bash
npm install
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
  history.controller.js
middlewares/
  error-handler.js
  load-item.js
  logger.js
  not-found.js
  validate.js
models/
  clubs.repository.js
routes/
  api.routes.js
  calculator.routes.js
  clubs.routes.js
  history.routes.js
  pages.routes.js
services/
  club-schema.js
  clubs.service.js
data/
  clubs.json
  history.json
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

Club data is stored in `data/clubs.json`.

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
| GET | `/api/clubs/:id` | Get one club |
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

The club repository stores data in a JSON file. The service contains the main club rules, while middleware checks input and handles errors.

The attendance calculator from A1 remains part of the application.

## Screenshots

## Screenshots

### A1 — Attendance Calculator
![Attendance form](screenshots/form.png)
![Calculation result](screenshots/result.png)
![Validation error](screenshots/validation-400.png)
![A1 API](screenshots/api-postman.png)

### A2 — Student Clubs
![Club list](screenshots/clubs.png)
![Create club](screenshots/club-form.png)
![Club details](screenshots/club-details.png)
![Edit club](screenshots/club-edit.png)
![Club validation](screenshots/club-validation.png)

### A2 — JSON API
![Clubs API](screenshots/api-clubs-postman.png)
![Club search](screenshots/api-search-postman.png)
![Club details API](screenshots/api-club-details.png)
![API not found](screenshots/api-404.png)