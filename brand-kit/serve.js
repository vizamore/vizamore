// Read-only static server for the brand kit, so the guide page can load its
// fonts (browsers block fonts from file://). No dependencies.
//   node brand-kit/serve.js            → http://localhost:5180
//   node brand-kit/serve.js 5181       → another port
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = __dirname;
const PORT = Number(process.argv[2]) || 5180;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") url = "/vizamore-brand-guidelines.html";
  const p = path.join(ROOT, path.normalize(url));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(p).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(p).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`Brand kit on http://localhost:${PORT}`));
