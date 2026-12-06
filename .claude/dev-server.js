// Servidor de desenvolvimento local.
// - Serve os arquivos estaticos do site (HTML/JS/CSS/imagens) a partir da raiz.
// - Implementa /api/pix-create e /api/pix-status reaproveitando os MESMOS
//   handlers de api/*.js usados na Vercel (adaptador estilo Vercel/Express).
// Assim o QR Code PIX funciona em http://localhost igual a producao.
//
// Uso:
//   node .claude/dev-server.js            (porta 3000)
//   set PORT=8080 && node .claude/dev-server.js   (Windows cmd)
//   $env:PORT=8080; node .claude/dev-server.js    (PowerShell)
//
// Configure HORIZON_API_KEY no ambiente antes de iniciar o servidor.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const PORT = parseInt(process.env.PORT, 10) || 3000;

// ---- handlers serverless existentes ----
const pixCreate = require(path.join(ROOT, "api", "pix-create.js"));
const pixStatus = require(path.join(ROOT, "api", "pix-status.js"));

// ---- adaptador: req/res do Node -> estilo Vercel/Express ----
function adapt(handler, req, res, query, body) {
  req.query = query;
  req.body = body;
  res.status = function (code) { res.statusCode = code; return res; };
  res.json = function (obj) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(obj));
    return res;
  };
  Promise.resolve(handler(req, res)).catch(function (err) {
    if (!res.headersSent) { res.statusCode = 500; res.end(JSON.stringify({ error: String(err) })); }
  });
}

function readBody(req) {
  return new Promise(function (resolve) {
    let data = "";
    req.on("data", function (c) { data += c; });
    req.on("end", function () {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (e) { resolve(data); }
    });
  });
}

// ---- estaticos ----
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".eot": "application/vnd.ms-fontobject",
  ".mp3": "audio/mpeg", ".mp4": "video/mp4",
};

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === "/" || rel === "") rel = "/index.html";
  // impede path traversal
  const filePath = path.normalize(path.join(ROOT, rel));
  if (!filePath.startsWith(ROOT)) { res.statusCode = 403; res.end("Forbidden"); return; }

  fs.stat(filePath, function (err, st) {
    if (err || !st.isFile()) { res.statusCode = 404; res.end("404 Not Found: " + rel); return; }
    res.setHeader("Content-Type", MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream");
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(function (req, res) {
  const u = new URL(req.url, "http://localhost");
  const pathname = u.pathname;
  const query = Object.fromEntries(u.searchParams.entries());

  if (pathname === "/api/pix-create") {
    readBody(req).then(function (body) { adapt(pixCreate, req, res, query, body); });
    return;
  }
  if (pathname === "/api/pix-status") {
    adapt(pixStatus, req, res, query, undefined);
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, function () {
  const hasKey = !!process.env.HORIZON_API_KEY;
  console.log("Servidor local em  http://localhost:" + PORT);
  console.log("HORIZON_API_KEY:  " + (hasKey ? "OK (carregada)" : "AUSENTE -> /api/pix-create vai falhar"));
  console.log("Abra, por exemplo, http://localhost:" + PORT + "/index.html");
});
