require("dotenv").config();

const express = require("express");
const cors = require("cors");
const si = require("systeminformation");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Database Connection
db.connect((err) => {
  if (err) {
    console.error("Database connection failed");
    console.error(err);
    return;
  }

  console.log("Connected to RDS");

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS server_health (
      id INT AUTO_INCREMENT PRIMARY KEY,
      cpu_usage FLOAT,
      memory_usage FLOAT,
      uptime BIGINT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.query(createTableQuery, (err) => {
    if (err) {
      console.error("Table creation failed:", err);
      return;
    }

    console.log("Table ready");
  });
});

// Health API
app.get("/health", async (req, res) => {
  console.log("Health endpoint hit");

  try {
    const load = await si.currentLoad();
    const memory = await si.mem();
    const time = await si.time();

    const data = {
      cpu: Number(load.currentLoad.toFixed(2)),
      memory: Number(
        ((memory.used / memory.total) * 100).toFixed(2)
      ),
      uptime: Math.floor(time.uptime),
    };

    db.query(
      "INSERT INTO server_health (cpu_usage, memory_usage, uptime) VALUES (?, ?, ?)",
      [data.cpu, data.memory, data.uptime],
      (err, result) => {
        if (err) {
          console.error("Insert failed:", err);
          return;
        }

        console.log("Inserted row:", result.insertId);
      }
    );

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json(error);
  }
});

// History API
app.get("/history", (req, res) => {
  db.query(
    "SELECT * FROM server_health ORDER BY id DESC LIMIT 20",
    (err, results) => {
      if (err) {
        console.error("History query failed:", err);
        return res.status(500).json(err);
      }

      res.json(results);
    }
  );
});

// Root route
app.get("/", (req, res) => {
  res.send("Server Health Dashboard API Running");
});

app.listen(process.env.PORT || 5000, () => {
  console.log(
    `Server running on port ${process.env.PORT || 5000}`
  );
});
