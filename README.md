# Expense Tracker (Full Stack)

An expense tracker with a JavaScript frontend, a Node.js REST API and an SQLite database.

## Tech Stack
HTML, CSS, JavaScript, Node.js, Express, SQLite

## Features
- Add, view and delete income and expense transactions
- Data saved in an SQLite database through a REST API
- Charts: income vs expenses and spending by category
- Input validation and proper HTTP status codes (200, 201, 400, 404)
- Tested with Postman

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | /expenses | Add a transaction |
| GET | /expenses | List transactions |
| PUT | /expenses/:id | Update a transaction |
| DELETE | /expenses/:id | Delete a transaction |
| GET | /summary | Spending total by category |

## How to Run
1. Install Node.js
2. cd backend
3. npm install
4. node server.js
5. Open expense-tracker.html in the browser

## Screenshots
![Dashboard](app-dashboard.png)








![API data](api-data.png)
