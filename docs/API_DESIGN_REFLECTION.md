# API Design Reflection

**Public Repository**: https://github.com/thandy1/task-manager-app 

## Client-Server Architecture Reflection

### Client and server components, and how they communicate

The client is the React + TypeScript frontend, which handles the UI and sends requests to the server. The server is the Express + TypeScript REST API, which validates input, applies the business logic, and reads and writes PostgreSQL through Prisma. They communicate over HTTP using JSON at `/api/v1/tasks`. The frontend reads the API address from the `VITE_API_BASE_URL` environment variable, and the backend allows the frontend's origin through `CORS_ORIGIN`. The frontend's API client is hand-written. Its types come from `openapi-typescript`, which generates them from `openapi.yaml`, so the contract is shared but the client code is not generated.

### What would change if one side were swapped

If I replaced the frontend (for example with a mobile app), the backend would not change, because it returns JSON and never renders UI. The only exception is `CORS_ORIGIN`, which matters only for browsers. If I replaced the backend, the frontend would need no code changes as long as the new server followed the same OpenAPI contract. Only `VITE_API_BASE_URL` would change. My design makes both swaps easy because the contract is explicit and the base URL is not hardcoded.

### One place where they are more tightly coupled than they should be

The frontend generates its types from the backend's spec through a relative path (`../backend/openapi.yaml`), so the frontend cannot generate its types unless the backend folder sits next to it. I would fix this in one of two ways: move `openapi.yaml` to the repository root so neither side owns it, or publish it as a build artifact so an independent frontend project can download the spec and generate its own types.

## Service Decomposition

### How the backend is broken up, and why

The backend has four layers: routes, controllers, services, and repositories. Supporting modules hold schemas (Zod), mappers, errors, config, and shared utilities. Routes map URLs to controllers and attach validation; controllers handle HTTP only; services hold business rules; the repository is the only layer that talks to Prisma. I drew the boundaries so that each layer can be tested on its own (unit tests for services, schemas, and middleware, and integration tests through HTTP), so that invalid input is rejected before it reaches the database, and so that changing one thing, such as the ORM, touches one layer.

### One responsibility that could live elsewhere

The due date conversion is split across two layers. On the way in, the service converts the validated `YYYY-MM-DD` string to a `Date`. On the way out, `../backend/src/mappers/task.mapper.ts` converts the `Date` (UTC midnight, from Prisma's date-only column) back to a `YYYY-MM-DD` string. I considered putting both directions in one place, such as the Zod schema or a single mapper module. I kept the output conversion in the mapper because the response format is part of the API contract, and one function means the calendar day cannot shift with the server's time zone. The tradeoff is that the inbound conversion sits in the service, where a wire-format detail does not really belong, and the two directions live in different files. Both conversions rely on the same assumption: a date-only value is treated as UTC midnight in both directions.

### Decomposition at scale

The backend is layered but still a single deployable application. A feature like the v0.2.0 archive purge job would be a candidate for a separate worker, because it runs on a schedule rather than per request.


## State Management

### What is stateless, and how each request carries what it needs

The API is stateless. It uses no sessions, cookies, or in-memory data between requests. Each request carries everything the server needs: the resource ID is in the path (`/tasks/{id}`), the data is in the JSON body, and the operation is in the HTTP method. The server validates the request, runs the operation, and keeps nothing afterward. No request depends on a previous one, and the endpoints can be called in any order. 

### Where the system maintains state, and the tradeoff

State exists in three places, none of them in the API's request handling. PostgreSQL holds the persistent task data. The Prisma client holds a connection pool, which is infrastructure rather than application state. The React frontend holds the task list and modal state in memory. I kept all durable state in the database so any API instance can serve any request, and so the Render free-tier instance can sleep and restart without losing anything. The tradeoff is that the client must hold its own view state and re-sync with the server after changes, and the server cannot remember anything per user.

### What would force state

Authentication in v0.2.0 is the feature most likely to force it. A server-side session would add state to the API and tie a user to one server's memory. Issuing a token that the client sends with every request keeps the API stateless, at the cost of token storage and expiry rules on the client. Because the rest of the app is CRUD, authentication is the only planned feature that makes this choice necessary.

## REST API & Resource Design

### Core resources and URL structure

The API has one core resource, `Task`, exposed as a collection and as individual items under a versioned base path:

- `/api/v1/tasks` is the collection (create, list, delete all)
- `/api/v1/tasks/{id}` is a single task (get, update, delete)

Paths use a plural noun and never contain verbs. The HTTP method says what to do. The `{id}` is a positive integer validated before it reaches the service. Versioning lives in the path (`/v1`), so a breaking change can ship as `/v2` without breaking existing clients.

### One resource I would redesign

I would redesign how the `Task` collection is returned. `GET /tasks` returns every task in one array, with no pagination, filtering, or sorting. That is fine for an MVP with a small list, but the response grows with the data, and the client has to download everything to show anything. I would add `limit` and `cursor` (or `page`) query parameters and return the total count alongside the items. That change belongs with the v0.2.0 sort and filter work, since those are query parameters on the same endpoint.

### How the design supports what the client needs

Each client feature maps directly to one endpoint: the list view calls `GET /tasks`, the details modal calls `GET /tasks/{id}`, the add and edit modals call `POST` and `PATCH`, and the two confirmation modals call the two `DELETE` endpoints. The footer counts are computed on the client from the list, so no extra endpoint is needed. The OpenAPI spec gives the client typed request and response shapes.

### Departures from REST conventions

`DELETE /tasks` removes the entire collection. Bulk deletion on a collection is valid HTTP but is unusual, because it is destructive and easy to trigger by accident. I kept it because the "Clear all" requirement (FR6) needs it, and one request is simpler and atomic compared with the client deleting tasks one by one. The UI protects it with a confirmation modal. The API itself has no authentication, so before v0.2.0 adds auth, anyone who can reach the API could call it.

## HTTP Methods, CRUD & Response Design

### CRUD operations and response categories

I use `POST /tasks` to create a task and return the created task with `201 Created`. `GET /tasks` lists tasks and `GET /tasks/{id}` reads one; both return task data with `200 OK`, and the collection returns an empty array when there are no tasks. `PATCH /tasks/{id}` updates only the fields sent and returns the updated task with `200 OK`. I chose `PATCH` rather than `PUT` because the edit form can change one field without replacing the rest of the task. `DELETE /tasks/{id}` removes one task, and `DELETE /tasks` clears the collection; both return `204 No Content` with no response body. Clearing an already empty collection also succeeds with `204`.

## How the API distinguishes categories of success/failure 

The response separates successful outcomes from failed requests in two ways. Successful reads, creates, and updates return the requested task data; deletes signal success without a body. Failures return a consistent JSON `error` object with machine-readable code and a readable message. Invalid input and malformed JSON are client request errors, a valid request for a missing task is a not-found error, and unexpected server problems use a generic internal-error response that does not expose implementation details. Validation errors can also include per-field details. The frontend can therefore show or handle the kind of failure without interpreting database or server internals.

### A response choice that affects the client

The delete operations' `204 No Content` response affects how the frontend handles success. Its shared request function checks for `204` before trying to parse JSON and returns `undefined`; otherwise, parsing the empty response as JSON would fail and the UI would treat a successful deletion as an error. The delete functions are typed as returning `Promise<void>`, and after deletion the app reloads the task list. The API's empty-array response for an empty `GET /tasks` similarly lets the list remain a normal array when it has no tasks.

## API Specification & Documentation

### How I document the API

I maintain the OpenAPI 3.1 specification by hand in [`backend/openapi.yaml`](../backend/openapi.yaml). It describes the paths, request and response schemas, status outcomes, and error format. The frontend's API client is hand-written, but its TypeScript types are generated from this spec with `openapi-typescript`. Contract tests also compare real API responses with the documented schemas, and a version test checks that the spec version matches `backend/package.json`. This gives me one written contract that informs frontend types and can be checked against backend behavior, while leaving the endpoint implementation itself hand-written.

### An excerpt I value

The [ErrorResponse schema in the spec](../backend/openapi.yaml#L214) defines a common error envelope and limits its machine-readable codes:

```yaml
ErrorResponse:
  required: [error]
  properties:
    error:
      required: [code, message]
      properties:
        code:
          enum: [VALIDATION_ERROR, INVALID_JSON, NOT_FOUND, INTERNAL_ERROR]
        message:
          type: string
        details:
          type: array
```

I value this part because every failure gives the client a predictable place to find the error code and message. Validation failures can also explain which fields need attention, while unexpected errors do not expose stack traces or internal details.

### A documentation gap

The `servers` section currently lists the local development URL, while the README also points to the deployed API. Someone opening the spec alone would not see the production base URL. I would close that gap by adding the deployed base URL as another server entry and keeping both URLs aligned with the README and deployment configuration.

## Synchronous vs. Asynchronous API Design

### Current request behavior and future background work

All v0.1.0 task endpoints are synchronous from the client's perspective: the request stays open while the API waits for the database operation, then returns its result. For example, `POST /tasks` waits for PostgreSQL to save the task and returns the created task with `201`; the frontend then reloads the list. The handlers use asynchronous TypeScript functions to wait for Prisma, but that does not make the HTTP operation asynchronous, the client still waits for the response.

There is no asynchronous task endpoint in the current API. The planned v0.2.0 archive purge job is the work I would make asynchronous, because it runs on a schedule and could take longer than a normal request. If it were implemented as an HTTP-triggered job, the API should acknowledge that the work was accepted and let the purge finish in the background instead of keeping the request open until every archived task is removed. Making the current create operation asynchronous instead would change the client contract: the frontend currently expects the saved task before it reloads, so an early acknowledgement could make it reload before the new task exists. It would need a way to check completion or refresh later.

## API Testing & Conformance

### Testing strategy

I use unit tests for rules that can be checked without a database, including Zod request schemas, middleware, and service behavior with a mocked repository. Integration tests use Supertest to send HTTP requests through the real Express app and check behavior against a separate PostgreSQL test database. This catches issues across the route, validation, controller, service, repository, and database path. Contract tests exercise the API and compare response bodies with schemas loaded from `backend/openapi.yaml`; they check both successful responses and documented error responses. For `204` deletes, which have no JSON schema, the tests instead check the status, empty body, and that the spec declares the response. CI runs typechecking and the test suite on Node 22 and 24 against PostgreSQL.

### How I check the contract and a coverage gap

The contract tests do more than confirm that requests appear to work: they select the OpenAPI response schema for an endpoint, method, and status, then validate the actual response with Ajv. A separate test keeps the OpenAPI version aligned with the backend package version. One known gap is that the testing guide explicitly leaves the React UI out of scope. The backend tests cannot catch a problem in how a modal or the frontend API client handles a response, so those client behaviors are not verified by this test suite.

## Real-World Grounding & Lessons Learned

### A production concern behind my design

One production concern I considered was maintainability as the application and development team grow. I separated the backend into routes, controllers, services, and repositories so each layer has a clear responsibility. That organization helped me find and test a specific behavior without searching through one large module. In a production codebase, this can also help other developers locate where a change belongs and reduce the chance that an HTTP or database concern is mixed into the wrong part of the application. The tradeoff is that one request passes through several files, so the boundaries need to stay clear and documented.

### What I would change if I rebuilt the API layer

I would define the OpenAPI contract earlier, alongside the initial endpoint design, rather than adding the specification after implementing the core CRUD operations. My plan put CRUD implementation before the OpenAPI work, and the finished project now uses the spec to generate frontend types and check response shapes in contract tests. Writing the request and response expectations earlier would make the contract available to both sides sooner and give me a reference while implementing each endpoint.

### AI use and my understanding

I used AI tools while working on Docker containerization, frontend UI design, and the API, especially when I was learning unfamiliar libraries and frameworks. I also delegated some tasks to an agent when they were repetitive or involved an implementation approach I did not know yet. I made the decisions about project scope and functionality, and I can explain and defend the design choices in this reflection without relying on AI.

