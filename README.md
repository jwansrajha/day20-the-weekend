# The Weekend · Day 20

A demo for discovering and booking fictional weekend experiences. The Angular UI uses **Bootstrap 5** and Signals; the Spring Boot API stores demo bookings in SQL. No real reservations, payments, or user accounts. This version does not use Kendo UI.

## Live demo

[**Open The Weekend in your browser →**](https://jwansrajha.github.io/day20-the-weekend/)

No installation required. Explore, filter, and try booking or cancelling with sample details. The GitHub Pages demo runs entirely in your browser; demo bookings reset when you reload. For the full Spring Boot + SQL app and its tests, follow the steps below.

## Run the full app locally

Requirements: Node.js 22.12+ (or another Angular 21-compatible version), npm, Java 17+, and Maven.

Terminal 1:

```sh
cd backend
mvn spring-boot:run
```

Terminal 2:

```sh
cd frontend
npm ci
npm start
```

On the computer running both servers, open [the local app](http://localhost:4220). The frontend proxies calls to the Spring Boot API on [port 8085](http://127.0.0.1:8085/api/events). The default local H2 database is created automatically. The seven generated WebP photos are stored locally, with the original SVG illustrations as fallbacks.

## Tests and build

| Layer                                                | Run from                         | What it covers                                                                                                                                          |
| ---------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular utilities, component, and service/HTTP mocks | `frontend/`: run `npm test`      | 19 tests: filters and total, image selection, booking form, success and error states, cancellation, and GET/POST/DELETE requests.                       |
| Real Spring Boot HTTP + SQL                          | `backend/`: run `mvn test`       | 8 tests: event listing, server-calculated price, persistence, cancellation, unknown events and input validation. Uses a separate in-memory H2 database. |
| Angular build                                        | `frontend/`: run `npm run build` | Compiles the application for production.                                                                                                                |

The Angular HTTP tests use mocked responses, not the running server. The Spring Boot suite starts a real HTTP server on a random port. A separate local smoke check exercised listing, creating and cancelling an example booking through the Angular proxy. There is no automated browser end-to-end suite or automated PostgreSQL run.

**Code tour:** Start with [the component tests](frontend/src/app/app.spec.ts), then [the service and HTTP tests](frontend/src/app/event-service.spec.ts), then [the backend integration tests](backend/src/test/java/com/weekend/BookingApiTest.java).

## API

- `GET /api/events` lists experiences.
- `GET /api/bookings` lists demo bookings.
- `POST /api/bookings` validates the form and calculates the total on the server.
- `DELETE /api/bookings/{id}` cancels a booking.

## Optional PostgreSQL profile

Create an empty database named `weekend` in pgAdmin, then run from `backend/`:

```sh
DB_USER=postgres DB_PASSWORD='your-password' mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

Never commit your real password. The H2 and PostgreSQL databases are separate. This is a local learning demo with no authentication; do not enter real booking details or expose the API publicly.
