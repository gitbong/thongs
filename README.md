# 🩴 Thongs
Thongs is a mock server with a fancy dashboard for local development. It is built in Express.js.

## Key Features
- setup several responses for one API
- easy to switch responses for an API call on dashboard
- mock a delay for API call

## Quick start

Step 1: Make a new directory and install the package:
```sh
$ mkdir mock && cd mock
$ npm init
$ npm install thongs
```

Step 2: Create a index.js file and paste the example below:
```javascript
var { default: Thongs } = require("thongs");

const routes = [
  {
    name: "Get all books",
    path: "/v1/books",
    method: "GET",
    handlers: [
      {
        name: "success",
        status: 200,
        handler: (request, response) => {
          return [
              {
                  name: 'Harry Potter 1',
                  author: 'J.K. Rowling',
              },
              {
                  name: 'Harry Potter 2',
                  author: 'J.K. Rowling',
              }
          ];
        },
      },
      {
        name: "fail",
        status: 500,
        handler: (request, response) => {
          return 'Server error';
        },
      },
    ],
  },
];
const port = 3000;
const mockServer = Thongs(routes);
mockServer.start(port);
``` 

Step 3: In the terminal run the command below:
```sh
$ node index.js
> Thongs mock server is running on http://localhost:3000
```
Step 4: Enjoy it. 


## Use case: picking responses in e2e tests
Beyond switching responses by hand in the dashboard, Thongs can drive your app's end-to-end tests. Before each test, pick the response every endpoint should return. Then render the page and assert what the user sees. The same mock routes then cover the success, error, empty and slow-loading states without changing app code or adding request interception.

The dashboard uses a small admin API, and tests can call it too:

| Request | Purpose |
|---|---|
| `GET /thongs/routes` | List routes with their `id`, `method`, `path`, `handlers` (names) and current selection |
| `PATCH /thongs/routes/:id` with `{ "currentHandlerIdx": 1, "delay": 2 }` | Choose a handler by index and/or set a delay in seconds (0–60) |

Example with Playwright. The mock server runs on `:3000`, and your app (configured to call it) on `:5173`:

```js
// helpers/thongs.js
const MOCK = "http://127.0.0.1:3000";

// Select a handler by name instead of a hard-coded route id or index.
async function useResponse(request, method, path, handlerName, { delay = 0 } = {}) {
  const { routes } = await (await request.get(`${MOCK}/thongs/routes`)).json();
  const route = routes.find((r) => r.method === method && r.path === path);
  const idx = route.handlers.findIndex((h) => h.name === handlerName);
  await request.patch(`${MOCK}/thongs/routes/${route.id}`, {
    data: { currentHandlerIdx: idx, delay },
  });
}

// Put every route back to its first handler with no delay.
async function resetAll(request) {
  const { routes } = await (await request.get(`${MOCK}/thongs/routes`)).json();
  for (const r of routes) {
    await request.patch(`${MOCK}/thongs/routes/${r.id}`, {
      data: { currentHandlerIdx: 0, delay: 0 },
    });
  }
}
module.exports = { useResponse, resetAll };
```

```js
// books.spec.js
const { test, expect } = require("@playwright/test");
const { useResponse, resetAll } = require("./helpers/thongs");

test.beforeEach(({ request }) => resetAll(request));

test("shows the book list", async ({ page, request }) => {
  await useResponse(request, "GET", "/v1/books", "success");
  await page.goto("http://localhost:5173/books");
  await expect(page.getByText("Harry Potter 1")).toBeVisible();
});

test("shows an error banner when the API fails", async ({ page, request }) => {
  await useResponse(request, "GET", "/v1/books", "fail");
  await page.goto("http://localhost:5173/books");
  await expect(page.getByRole("alert")).toHaveText(/something went wrong/i);
});

test("shows a spinner while loading", async ({ page, request }) => {
  await useResponse(request, "GET", "/v1/books", "success", { delay: 2 });
  await page.goto("http://localhost:5173/books");
  await expect(page.getByRole("progressbar")).toBeVisible();
});
```

Things to know:
- **Run tests serially** (for example `workers: 1` in Playwright). The selection lives in the mock server's memory and is shared by every client.
- **Switch responses from the test runner, not from the page.** The admin API refuses cross-origin requests from browsers, so your app's page cannot change it; Node-side calls such as Playwright's `request` work.
- **Look routes up by method and path, and handlers by name.** Route ids are positions in the routes array, so they change when routes are reordered.
- A handler receives the Express request, so it can also echo request data back, for example to assert what your app sent in a POST body.
- Thongs' own e2e suite ([`e2e/`](e2e/)) uses this pattern.

## Development
This repo is a pnpm workspace: `client` (dashboard), `server` (the `thongs` package) and `e2e` (Playwright tests).

```sh
pnpm install   # install everything
pnpm dev       # dashboard on :8080 (hot reload) + mock server on :3000 (auto-restart)
pnpm test      # unit tests
pnpm e2e       # end-to-end tests against the built package
pnpm build     # build server + dashboard into server/dist
```

## Releasing
Bump `version` in `server/package.json` in your PR. When it is merged to `master`, the Release workflow runs CI, publishes the new version to npm and creates a GitHub Release with generated notes. Merges without a version bump publish nothing.

---
### ☕
If you feel Thongs is making your life easier, please consider buy me a coffee.

PayPal: [click me](https://www.paypal.com/paypalme/gitbong)


支付宝: gitbong@qq.com