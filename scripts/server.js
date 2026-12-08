const express = require("express");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.use(express.static(ROOT));

app.use((_req, res) => {
  res.sendFile(path.join(ROOT, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Gagamba: Tingting Clash running at http://${HOST}:${PORT}`);
});
