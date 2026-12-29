import express from "express";
import path from "path";
import commonHeader from "./middleware/commonHeader";
import router from "./router/router";
import { selectRouteById, selectRoutes } from "./selector/route";
import { Route } from "./shared/types";
import {
  RouteConfig,
  RouteState,
  store,
  ValidationError,
} from "./store/store";
import { useSelector } from "./selector/useSelector";

export default (routesConfig: RouteConfig[]) => {
  const app = express();
  app.use(express.static(path.join(__dirname, "www")));

  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(commonHeader);

  store.initialise(routesConfig);

  app.use("/", router());

  app.get("/thongs/routes", (req, res) => {
    const routes = useSelector<RouteState[]>(selectRoutes);

    res.send({
      routes: routes.map(
        (route) =>
          ({
            ...route,
            handlers: route.handlers.map(({ name, status }) => ({
              name,
              status,
            })),
          } as Route)
      ),
    });
  });
  app.patch("/thongs/routes/:id", (req, res) => {
    const routeId = req.params.id;
    if (!useSelector(selectRouteById(routeId))) {
      res.status(404).send({ error: `Route with id ${routeId} not found` });
      return;
    }
    try {
      store.updateRoute(routeId, req.body);
    } catch (e) {
      if (e instanceof ValidationError) {
        res.status(400).send({ error: e.message });
        return;
      }
      throw e;
    }

    res.send(useSelector(selectRouteById(routeId)));
  });

  return {
    __expressIns: () => app,
    // Binds to loopback by default so the mock server and its admin API are
    // not reachable from other machines. Pass "0.0.0.0" to expose it.
    start: (port = 3000, host = "127.0.0.1") => {
      app.listen(port, host, () => {
        console.log(`Thongs mock server is running on http://${host}:${port}`);
      });
    },
  };
};
