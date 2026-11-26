require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { queryOne } = require("./db");

const app = express();
const origins = (process.env.CLIENT_ORIGINS || "")
  .split(",").map(value => value.trim()).filter(Boolean);

app.use(cors(origins.length ? { origin: origins } : { origin: true }));
app.use(express.json());

app.get("/", (req, res) => {
  const base = `${req.protocol}://${req.get("host")}`;
  res.status(200).send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>IT Support Desk API</title>
<style>
body{font-family:Arial,sans-serif;max-width:1000px;margin:40px auto;padding:0 20px;line-height:1.5}
code{background:#f2f2f2;padding:2px 5px;border-radius:4px} table{border-collapse:collapse;width:100%}
th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#eee}
</style></head><body>
<h1>IT Support Desk API</h1>
<p><b>ICT251 Activity 7 Backend Development</b></p>
<p><b>Student number:</b> 202504072</p>
<p>This API manages student IT support requests for the IT Support Desk system from Activity 6.</p>
<p><b>Live API base URL:</b> ${base}</p>
<ul><li><a href="/health">Health check</a></li><li><a href="/api/records">View all records</a></li></ul>
<h2>Required routes</h2>
<table><tr><th>Method</th><th>Route</th><th>Purpose</th></tr>
<tr><td>GET</td><td>/</td><td>API guide</td></tr>
<tr><td>GET</td><td>/health</td><td>Database health check</td></tr>
<tr><td>GET</td><td>/api/records</td><td>Read all records</td></tr>
<tr><td>GET</td><td>/api/records/:id</td><td>Read one record</td></tr>
<tr><td>POST</td><td>/api/records</td><td>Create a record</td></tr>
<tr><td>PUT</td><td>/api/records/:id</td><td>Replace a record's editable fields</td></tr>
<tr><td>DELETE</td><td>/api/records/:id</td><td>Delete a record</td></tr>
</table>
<h2>Input fields</h2>
<p><code>title</code>: 3–80 chars; <code>category</code>: 2–40 chars; <code>description</code>: 5–300 chars; <code>status</code>: Pending, In progress, Completed.</p>
<h3>POST / PUT body</h3>
<pre>{
  "title": "Broken classroom light",
  "category": "Hardware",
  "description": "The light in Room B12 does not switch on.",
  "status": "Pending"
}</pre>
<h2>Status codes</h2>
<p>200 success, 201 created, 400 invalid input/malformed JSON, 404 missing route/record, 503 database health failure, 500 unexpected server failure.</p>
<p><i>Note: a hosted idle service may take some time to wake up on the first request.</i></p>
</body></html>`);
});

app.get("/health", async (req, res, next) => {
  try {
    queryOne("SELECT 1 AS ok");
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    error.status = 503;
    next(error);
  }
});

app.use("/api/records", require("./routes/records"));

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Malformed JSON request body." });
  }
  const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
  res.status(status).json({ message: status === 500 ? "Unexpected server failure." : (error.message || "Database unavailable.") });
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on port ${port}`);
});
