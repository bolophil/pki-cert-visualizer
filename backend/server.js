// backend/server.js
import express from "express";
import cors from "cors";
import { getMockChainForHost } from "./opensslParser.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Simple endpoint: /api/chain?host=github.com
app.get("/api/chain", (req, res) => {
  const host = (req.query.host || "example.com").toString();
  // For now just return a mocked chain
  const chain = getMockChainForHost(host);
  res.json({ host, chain });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
