# DevTrack

DevTrack is a starter MERN workspace. It contains a Vite/React frontend and a minimal Express/Mongoose backend; application features have not been added.

## Requirements

- Node.js and npm
- Git
- MongoDB Community Server running locally

## Setup

From the project root in PowerShell, create local environment files:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Install dependencies if they are not already installed:

```powershell
Push-Location client; npm install; Pop-Location
Push-Location server; npm install; Pop-Location
```

Start the backend and frontend in separate terminals:

```powershell
Push-Location server; npm run dev
```

```powershell
Push-Location client; npm run dev
```

The backend connects to the local MongoDB URI in `server/.env`. The frontend API base URL is configured in `client/.env`.

## Structure

```text
client/
  public/
  src/
    assets/
    components/
    pages/
    layouts/
    hooks/
    services/
    context/
    utils/
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
  tests/
docs/
screenshots/
```
