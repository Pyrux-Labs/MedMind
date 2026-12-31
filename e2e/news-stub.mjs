// Stands in for the news database in CI: every question gets an empty list.
import { createServer } from "node:http";

createServer((_, res) => {
    res.setHeader("content-type", "application/json");
    res.end("[]");
}).listen(54321, "127.0.0.1");
