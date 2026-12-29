// Starts the *built* thongs package (server/dist + dashboard in dist/www)
// with a fixed set of routes for the e2e tests.
import Thongs from "thongs";

const port = Number(process.env.PORT ?? 3100);

Thongs([
  {
    name: "List books",
    path: "/api/books",
    method: "GET",
    handlers: [
      { name: "success", status: 200, handler: () => [{ title: "Dune" }] },
      { name: "server error", status: 500, handler: () => ({ error: "boom" }) },
    ],
  },
  {
    name: "Create book",
    path: "/api/books",
    method: "POST",
    handlers: [
      { name: "created", status: 201, handler: (req) => ({ created: req.body }) },
      { name: "invalid", status: 400, handler: () => ({ error: "invalid" }) },
    ],
  },
  {
    name: "Delete author",
    path: "/api/authors/:id",
    method: "DELETE",
    handlers: [{ name: "deleted", status: 204, handler: () => "" }],
  },
]).start(port);
