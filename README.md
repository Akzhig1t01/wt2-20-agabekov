# Student Clubs and Attendance

**Course:** Web Technologies 2 (Back End)  
**Assignment:** A1 — Server-Side Programming with Node.js  
**Variant:** 20
**Link:** https://github.com/Akzhig1t01/wt2-20-agabekov

## Project Description

Student Clubs and Attendance is a small web application. It calculates student attendance and checks attendance status.

The user enters:
- Total sessions
- Attended sessions
- Excused absences

The application validates the input, calculates the attendance result, and saves successful calculations in a JSON file.

## Main Features

- Attendance percentage calculation
- Attendance status: Eligible, At risk, or Not eligible
- Calculation of how many more sessions can be missed
- Server-side input validation
- HTML form and result page
- JSON API
- Calculation history stored in a JSON file
- Request logging
- CSV export of calculation history
- Automated tests

## Attendance Calculation

This implementation does not count excused absences as missed sessions.

```text
countableSessions = totalSessions - excusedAbsences
attendancePercentage = attendedSessions / countableSessions * 100
```

The status is:

- **Eligible:** 75% or higher
- **At risk:** 70% or higher, but below 75%
- **Not eligible:** below 70%

The application also calculates the maximum number of additional sessions that can be missed while keeping attendance at or above 70%.

## Technologies

- Node.js built-in HTTP module
- JavaScript
- HTML
- CSS
- JSON file storage
- Node.js test runner (`node:test`)

No Express or runtime packages are used.

## Requirements

- Node.js
- npm

## Installation and Run

Install the project packages:

```bash
npm install
```

Run the tests:

```bash
npm test
```

Start the server:

```bash
npm start
```

For development with automatic restart:

```bash
npm run dev
```

Open the application in a browser:

```text
http://localhost:3000
```

The server uses port `3000` by default. The port can be changed with the `PORT` environment variable.

## Project Structure

```text
server.js
lib/
  calculator.js
  validate.js
  storage.js
  http-utils.js
public/
  index.html
  style.css
tests/
  calculator.test.js
  validate.test.js
data/
  history.json
```

## API Endpoints

| Method | Endpoint | Description | Success response |
|---|---|---|---|
| GET | `/` | Opens the attendance form | 200 HTML |
| GET | `/style.css` | Loads the page styles | 200 CSS |
| POST | `/calculate` | Calculates attendance from the form | 200 HTML |
| GET | `/api/calculate?totalSessions=20&attendedSessions=16&excusedAbsences=2` | Calculates attendance and returns JSON | 200 JSON |
| GET | `/api/history` | Returns the latest 20 calculations | 200 JSON |
| GET | `/api/history?limit=5` | Returns the latest 5 calculations | 200 JSON |
| DELETE | `/api/history` | Clears the calculation history | 204 No Content |
| GET | `/about` | Shows project and student information | 200 HTML |
| GET | `/history` | Shows the latest 10 calculations | 200 HTML |
| GET | `/api/history.csv` | Downloads the calculation history as CSV | 200 CSV |

The API returns `400` for invalid input, `404` for an unknown route, `405` for a wrong HTTP method, and `413` when the form body is larger than 10 KB. Internal server errors return `500`.

## Example API Request

```text
http://localhost:3000/api/calculate?totalSessions=20&attendedSessions=16&excusedAbsences=2
```

## Data Storage

Successful calculations are saved in `data/history.json`. Each record contains an ID, the input values, the result, and the creation date.

The history is kept when the server is restarted. File operations use Node.js `fs/promises`.

## Tests

Run all automated tests with:

```bash
npm test
```

The tests cover attendance calculations, result categories, boundary values, and input validation.

## Screenshots

### Main Form

![Main attendance form](screenshots/form.png)

### Calculation Result

![Attendance calculation result](screenshots/result.png)

### Validation Error — HTTP 400

![Validation error page](screenshots/validation-400.png)

### API Response in Postman

![API response in Postman](screenshots/api-postman.png)