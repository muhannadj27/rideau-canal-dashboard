# Rideau Canal Skateway - Web Dashboard

Real-time monitoring dashboard for the Rideau Canal Skateway ice conditions.

## Features

- Real-time data display with 3 location cards (Dow's Lake, Fifth Avenue, NAC)
- Safety status badges (Safe / Caution / Unsafe)
- Auto-refresh every 30 seconds
- Historical trend charts (last hour) using Chart.js
- Overall system status indicator

## Technologies

- **Backend:** Node.js with Express
- **Frontend:** HTML, CSS, JavaScript
- **Charts:** Chart.js
- **Database:** Azure Cosmos DB (@azure/cosmos SDK)

## Prerequisites

- Node.js (v18 or higher)
- Azure Cosmos DB account with data from Stream Analytics

## Installation

```bash
git clone https://github.com/muhannadj27/rideau-canal-dashboard.git
cd rideau-canal-dashboard
npm install
```

## Configuration

1. Copy `.env.example` to `.env`
2. Get your Cosmos DB connection string from Azure Portal → Cosmos DB → Keys
3. Paste the Primary Connection String into `.env`

```
COSMOS_CONNECTION_STRING="AccountEndpoint=https://rideaucanaldb-mj27.documents.azure.com:443/;AccountKey=your-key;"
```

## Usage

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/latest` | GET | Returns latest aggregation for each location |
| `/api/history` | GET | Returns historical data from the last hour |
| `/api/status` | GET | Returns overall system safety status |

### Example Response — `/api/latest`

```json
[
  {
    "location": "Dow's Lake",
    "avgIceThickness": 32.5,
    "minIceThickness": 28.1,
    "maxIceThickness": 36.9,
    "avgSurfaceTemperature": -4.2,
    "safetyStatus": "Safe",
    "readingCount": 30
  }
]
```

## Deployment to Azure App Service

```bash
az webapp up --name rideau-canal-dashboard-mj27 --resource-group rideauCanalRG --runtime "NODE:18-lts" --location westus3
```

Then set the environment variable:

```bash
az webapp config appsettings set --name rideau-canal-dashboard-mj27 --resource-group rideauCanalRG --settings COSMOS_CONNECTION_STRING="your-connection-string"
```

## Troubleshooting

- **No data showing?** Make sure the sensor simulator and Stream Analytics job are both running
- **Connection error?** Verify your Cosmos DB connection string in `.env`
- **Charts empty?** Wait for at least one 5-minute window to complete
