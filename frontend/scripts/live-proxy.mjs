import http from "node:http";

function localOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname)) {
    throw new Error("The disposable browser test requires a loopback HTTP origin.");
  }
  return url;
}
const api = localOrigin(process.env.KHE_API_ORIGIN);
const site = localOrigin(process.env.KHE_TEST_NEXT_ORIGIN);
const server = http.createServer((incoming, outgoing) => {
  const target = incoming.url.startsWith("/api/") ? api : site;
  const forwarded = http.request({
    hostname: target.hostname, port: target.port, method: incoming.method,
    path: incoming.url, headers: { ...incoming.headers, host: target.host },
  }, response => {
    outgoing.writeHead(response.statusCode, response.headers);
    response.pipe(outgoing);
  });
  forwarded.on("error", () => {
    if (!outgoing.headersSent) outgoing.writeHead(502);
    outgoing.end();
  });
  outgoing.on("close", () => forwarded.destroy());
  incoming.pipe(forwarded);
});
server.listen(Number(process.env.KHE_TEST_WEB_PORT), "127.0.0.1");
