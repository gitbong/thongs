import _isEmpty from "lodash/isEmpty";

export interface RootState {
  config: RouteConfig[];
  routes: RouteState[];
}

export interface RouteConfig {
  name: string;
  path: string;
  method: string;
  handlers: HandlerConfig[];
}

export interface RouteState extends RouteConfig {
  id: string;
  currentHandlerIdx: number | null;
  delay: number;
}

export interface HandlerConfig {
  name: string;
  status: number;
  handler: (req: Request, res: Response) => unknown;
}

export const MAX_DELAY_SECONDS = 60;

export class ValidationError extends Error {}

const state: RootState = {
  config: [],
  routes: [],
};

const initializeRoutesConfig = (
  id: string,
  config: RouteConfig
): RouteState => ({
  ...config,
  id: id.padStart(5, "0"),
  currentHandlerIdx: _isEmpty(config.handlers) ? null : 0,
  delay: 0,
});

export const store = {
  getState: () => state,
  initialise: (routesConfig: RouteConfig[]) => {
    state.config = [];
    state.routes = [];
    routesConfig.forEach((config) => {
      state.config.push(config);
      const routeId = state.routes.length;
      state.routes.push(initializeRoutesConfig(String(routeId), config));
    });
  },
  updateRoute: (routeId: string, patchedData: Partial<RouteState>) => {
    const { routes } = state;

    const foundRoute = routes.find((route) => route.id === routeId);
    if (!foundRoute) throw new Error(`Route with id ${routeId} not found`);

    const data: Record<string, unknown> =
      patchedData && typeof patchedData === "object" ? patchedData : {};

    // Only these fields may be changed at runtime; everything else is ignored.
    if (Object.prototype.hasOwnProperty.call(data, "currentHandlerIdx")) {
      const idx = data.currentHandlerIdx;
      if (
        !Number.isInteger(idx) ||
        (idx as number) < 0 ||
        (idx as number) >= foundRoute.handlers.length
      ) {
        throw new ValidationError(
          `currentHandlerIdx must be an integer between 0 and ${
            foundRoute.handlers.length - 1
          }`
        );
      }
    }
    if (Object.prototype.hasOwnProperty.call(data, "delay")) {
      const delay = data.delay;
      if (
        typeof delay !== "number" ||
        !Number.isFinite(delay) ||
        delay < 0 ||
        delay > MAX_DELAY_SECONDS
      ) {
        throw new ValidationError(
          `delay must be a number between 0 and ${MAX_DELAY_SECONDS}`
        );
      }
    }

    if (Object.prototype.hasOwnProperty.call(data, "currentHandlerIdx"))
      foundRoute.currentHandlerIdx = data.currentHandlerIdx as number;
    if (Object.prototype.hasOwnProperty.call(data, "delay"))
      foundRoute.delay = data.delay as number;
  },
};
