// Minimal local server for the exercise bike meter counter.
// No dependencies: run with `node server.js` and open http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");
const PUBLIC_DIR = path.join(__dirname, "public");

function loadEntries() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  // Write to a temp file first so a crash mid-write can't corrupt the data
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(entries, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

let entries = loadEntries();

function summary() {
  const total = entries.reduce((sum, e) => sum + e.meters, 0);

  // Sum meters per rider (case-insensitive name); anonymous rides don't compete
  const riders = new Map();
  for (const e of entries) {
    if (e.name === "Anonymous") continue;
    const key = e.name.toLowerCase();
    const rider = riders.get(key) || { name: e.name, meters: 0, rides: 0 };
    rider.meters += e.meters;
    rider.rides += 1;
    riders.set(key, rider);
  }
  const top = [...riders.values()].sort((a, b) => b.meters - a.meters).slice(0, 3);

  return { total, count: entries.length, top, recent: entries.slice(-10).reverse() };
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 10_000) req.destroy();
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function serveStatic(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === "/api/total" && req.method === "GET") {
      return sendJson(res, 200, summary());
    }

    if (req.url === "/api/entries" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const meters = Math.round(Number(body.meters));
      if (!Number.isFinite(meters) || meters <= 0 || meters > 100_000) {
        return sendJson(res, 400, { error: "Enter a number of meters between 1 and 100000." });
      }
      const name = String(body.name || "").trim().slice(0, 40) || "Anonymous";
      entries.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, meters, at: new Date().toISOString() });
      saveEntries(entries);
      return sendJson(res, 201, summary());
    }

    if (req.url === "/api/reset" && req.method === "POST") {
      entries = [];
      saveEntries(entries);
      return sendJson(res, 200, summary());
    }

    const del = req.url.match(/^\/api\/entries\/([\w-]+)$/);
    if (del && req.method === "DELETE") {
      entries = entries.filter((e) => e.id !== del[1]);
      saveEntries(entries);
      return sendJson(res, 200, summary());
    }

    if (req.method === "GET") return serveStatic(req, res);

    res.writeHead(405);
    res.end();
  } catch (err) {
    sendJson(res, 400, { error: "Bad request" });
  }
});

// Only this computer can reach the counter, so nobody else on the network can add rides or reset it
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Meter counter running at http://localhost:${PORT}`);
});
