import { expect, test } from "@playwright/test";
import { resetRoutes } from "./helpers";

test.beforeEach(async ({ request, page }) => {
  await resetRoutes(request);
  await page.goto("/");
});

const rowFor = (page, name: string) =>
  page.getByRole("row").filter({ hasText: name });

test("lists every configured route", async ({ page }) => {
  await expect(page.getByText("mock server dashboard")).toBeVisible();
  await expect(rowFor(page, "List books")).toContainText("GET");
  await expect(rowFor(page, "List books")).toContainText("/api/books");
  await expect(rowFor(page, "Create book")).toContainText("POST");
  await expect(rowFor(page, "Delete author")).toContainText("/api/authors/:id");
});

test("switching the response changes what the mock API returns", async ({
  page,
  request,
}) => {
  let res = await request.get("/api/books");
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual([{ title: "Dune" }]);

  const select = rowFor(page, "List books").getByTestId("handler");
  const patched = page.waitForResponse(
    (r) => r.url().includes("/thongs/routes/") && r.request().method() === "PATCH",
  );
  await select.selectOption({ label: "server error" });
  await patched;

  res = await request.get("/api/books");
  expect(res.status()).toBe(500);
  expect(await res.json()).toEqual({ error: "boom" });

  // Selection survives a reload because it lives on the server.
  await page.reload();
  await expect(rowFor(page, "List books").getByTestId("handler")).toHaveValue("1");
});

test("POST handler receives the request body", async ({ request }) => {
  const res = await request.post("/api/books", { data: { title: "Emma" } });
  expect(res.status()).toBe(201);
  expect(await res.json()).toEqual({ created: { title: "Emma" } });
});

test("delay setting slows down the mock API", async ({ page, request }) => {
  const patched = page.waitForResponse(
    (r) => r.url().includes("/thongs/routes/") && r.request().method() === "PATCH",
  );
  await rowFor(page, "List books").getByTestId("delay").selectOption({ label: "2s" });
  await patched;

  const start = Date.now();
  const res = await request.get("/api/books");
  expect(res.status()).toBe(200);
  expect(Date.now() - start).toBeGreaterThanOrEqual(2000);
});

test("search filters routes by name, path and method", async ({ page }) => {
  const search = page.getByLabel("Search:");

  await search.fill("authors");
  await expect(rowFor(page, "Delete author")).toBeVisible();
  await expect(rowFor(page, "List books")).toHaveCount(0);

  await search.fill("POST");
  await expect(rowFor(page, "Create book")).toBeVisible();
  await expect(rowFor(page, "List books")).toHaveCount(0);

  await search.fill("nothing-matches-this");
  await expect(page.getByText("No route found")).toBeVisible();

  await search.fill("");
  await expect(rowFor(page, "List books")).toBeVisible();
});
