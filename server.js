const express = require("express");
const { CosmosClient } = require("@azure/cosmos");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Cosmos DB configuration
const client = new CosmosClient(process.env.COSMOS_CONNECTION_STRING);
const database = client.database("RideauCanalDB");
const container = database.container("SensorAggregations");

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// API: Get latest aggregation for each location
app.get("/api/latest", async (req, res) => {
  try {
    const query = {
      query:
        "SELECT * FROM c ORDER BY c.windowEnd DESC OFFSET 0 LIMIT 30",
    };
    const { resources } = await container.items.query(query).fetchAll();

    // Group by location and get the latest for each
    const latest = {};
    for (const doc of resources) {
      if (!latest[doc.location]) {
        latest[doc.location] = doc;
      }
    }

    res.json(Object.values(latest));
  } catch (error) {
    console.error("Error fetching latest data:", error.message);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

// API: Get historical data for charts (last hour)
app.get("/api/history", async (req, res) => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const query = {
      query:
        "SELECT * FROM c WHERE c.windowEnd >= @oneHourAgo ORDER BY c.windowEnd ASC",
      parameters: [{ name: "@oneHourAgo", value: oneHourAgo }],
    };
    const { resources } = await container.items.query(query).fetchAll();
    res.json(resources);
  } catch (error) {
    console.error("Error fetching history:", error.message);
    res.status(500).json({ error: "Failed to fetch historical data" });
  }
});

// API: Get overall system status
app.get("/api/status", async (req, res) => {
  try {
    const query = {
      query:
        "SELECT * FROM c ORDER BY c.windowEnd DESC OFFSET 0 LIMIT 30",
    };
    const { resources } = await container.items.query(query).fetchAll();

    const latest = {};
    for (const doc of resources) {
      if (!latest[doc.location]) {
        latest[doc.location] = doc;
      }
    }

    const statuses = Object.values(latest).map((d) => d.safetyStatus);
    let overall = "Safe";
    if (statuses.includes("Unsafe")) overall = "Unsafe";
    else if (statuses.includes("Caution")) overall = "Caution";

    res.json({
      overall,
      locations: Object.values(latest).length,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching status:", error.message);
    res.status(500).json({ error: "Failed to fetch status" });
  }
});

app.listen(PORT, () => {
  console.log(`Dashboard server running on http://localhost:${PORT}`);
});
