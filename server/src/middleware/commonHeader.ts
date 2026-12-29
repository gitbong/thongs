export default function (request, response, next) {
  response.header("Content-type", "application/json; charset=utf-8");
  // The admin API (/thongs/*) is only used by the bundled UI, which is served
  // from the same origin. Don't allow cross-origin access to it, so arbitrary
  // websites can't reconfigure the mock server from the developer's browser.
  if (request.path.startsWith("/thongs/")) return next();
  response.header("Access-Control-Allow-Origin", "*");
  response.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Content-Length, Authorization, Accept, X-Requested-With"
  );
  response.header(
    "Access-Control-Allow-Methods",
    "PUT, PATCH, POST, GET, DELETE, OPTIONS"
  );
  next();
}
