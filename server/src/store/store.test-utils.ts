import {
  HandlerConfig,
  RouteConfig,
  RouteState,
} from "./store";

export const buildRouteConfig = (
  override: Partial<RouteConfig> = {}
): RouteConfig => ({
  name: "name",
  path: "/name",
  method: "GET",
  handlers: [],
  ...override,
});

export const buildHandlerConfig = (
  override: Partial<HandlerConfig> = {}
): HandlerConfig => ({
  name: "handler",
  status: 200,
  handler: () => {},
  ...override,
});

export const buildRouteState = (
  override: Partial<RouteState> = {}
): RouteState => ({
  id: "00000",
  name: "name",
  path: "/name",
  method: "GET",
  currentHandlerIdx: null,
  handlers: [],
  delay: 0,
  ...override,
});