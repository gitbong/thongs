import { APIRequestContext } from "@playwright/test";

/** Reset every route to its first handler with no delay. */
export async function resetRoutes(request: APIRequestContext) {
  const { routes } = await (await request.get("/thongs/routes")).json();
  for (const route of routes) {
    await request.patch(`/thongs/routes/${route.id}`, {
      data: { currentHandlerIdx: 0, delay: 0 },
    });
  }
}
