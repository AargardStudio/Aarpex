import assert from "node:assert/strict";
import { createRequire } from "node:module";

process.env.VERCEL = "1";
const app = createRequire(import.meta.url)("../dist/server.cjs").default;
assert.equal(typeof app.listen, "function");
const { simpleParser } = await import("mailparser");
const message = await simpleParser("Content-Type: text/html\r\n\r\n<strong>Ready</strong>");
assert.match(message.text, /Ready/);
