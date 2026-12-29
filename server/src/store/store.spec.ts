import { MAX_DELAY_SECONDS, store, ValidationError } from "./store";
import {
  buildHandlerConfig,
  buildRouteConfig,
} from "./store.test-utils";

describe("store", () => {
  const handler0 = (req, res) => {};
  const handler1 = (req, res) => {};
  describe("saveRouteConfig()", () => {
    it("should save route config with id and currentHandlerIdx", () => {
      const routeConfig = buildRouteConfig({
        handlers: [buildHandlerConfig()],
      });

      store.initialise([routeConfig]);

      expect(store.getState()).toEqual({
        config: [routeConfig],
        routes: [
          {
            ...routeConfig,
            id: "00000",
            currentHandlerIdx: 0,
            delay: 0,
          },
        ],
      });
    });

    it("should set currentHandlerIdx to null when handlers is empty", () => {
      const routeConfig = buildRouteConfig({
        handlers: [],
      });

      store.initialise([routeConfig]);

      expect(store.getState()).toEqual(
        expect.objectContaining({
          routes: [
            expect.objectContaining({
              currentHandlerIdx: null,
            }),
          ],
        })
      );
    });
  });
  describe("updateRoute()", () => {
    const routeConfig = buildRouteConfig({
      handlers: [
        buildHandlerConfig({ handler: handler0 }),
        buildHandlerConfig({ handler: handler1 }),
      ],
    });
    it("should set currentHandlerIdx when routeId and handlerId are valid", () => {
      store.initialise([routeConfig]);
      store.updateRoute("00000", { currentHandlerIdx: 1 });
      expect(store.getState()).toEqual(
        expect.objectContaining({
          routes: [expect.objectContaining({ currentHandlerIdx: 1 })],
        })
      );
    });
    it("should throw error when routeId is invalid", () => {
      store.initialise([routeConfig]);
      expect(() => {
        store.updateRoute("unknown-route-id", { currentHandlerIdx: 1 });
      }).toThrow("Route with id unknown-route-id not found");
    });
    it.each([[-1], [2], [1.5], ["1"], [null]])(
      "should reject invalid currentHandlerIdx %p",
      (value) => {
        store.initialise([routeConfig]);
        expect(() =>
          store.updateRoute("00000", { currentHandlerIdx: value as any })
        ).toThrow(ValidationError);
        expect(store.getState().routes[0].currentHandlerIdx).toBe(0);
      }
    );
    it.each([[-1], [MAX_DELAY_SECONDS + 1], [Infinity], ["5"]])(
      "should reject invalid delay %p",
      (value) => {
        store.initialise([routeConfig]);
        expect(() =>
          store.updateRoute("00000", { delay: value as any })
        ).toThrow(ValidationError);
        expect(store.getState().routes[0].delay).toBe(0);
      }
    );
    it("should ignore fields other than currentHandlerIdx and delay", () => {
      store.initialise([routeConfig]);
      const route = store.getState().routes[0];
      const { handlers, path, method, id } = route;
      store.updateRoute(
        "00000",
        JSON.parse(
          '{"handlers":[],"path":"/x","method":"POST","id":"1","__proto__":{"polluted":true},"delay":2}'
        )
      );
      expect(route).toEqual(
        expect.objectContaining({ handlers, path, method, id, delay: 2 })
      );
      expect((route as any).polluted).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });
  });
});
