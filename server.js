const express = require("express");
const cors = require("cors");
const path = require("path");
const { processBfhlData } = require("./src/processBfhl");

const app = express();

app.use(cors());
app.use(express.json({ limit: "100kb" }));

const identity = {
  fullName: process.env.FULL_NAME || "J Pradeep",
  dob: process.env.DOB_DDMMYYYY || "20012006",
  email: process.env.COLLEGE_EMAIL || "pj9034@srmist.edu.in",
  roll: process.env.COLLEGE_ROLL || "RA2311003020358"
};

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/bfhl", (req, res) => {
  const payload = req.body;

  if (!payload || !Array.isArray(payload.data)) {
    return res.status(400).json({
      error: "Invalid request body. Expected JSON: { \"data\": [\"A->B\"] }"
    });
  }

  const result = processBfhlData(payload.data, identity);
  return res.json(result);
});

app.use(express.static(path.join(__dirname, "public")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
