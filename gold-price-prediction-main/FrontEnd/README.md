# Gold Price Prediction Dashboard

## Overview
This application provides gold price predictions and historical data visualization. It includes a React frontend and a simple Express server to handle updating the data.json file when new data is fetched from the API.

## Setup

### Option 1: Standard Setup

#### Install Dependencies
```bash
npm install
```

#### Running the Application

##### Start the Server
First, start the Express server that handles updating the data.json file:
```bash
npm run server
```
This will start the server on port 3002.

##### Start the Client
In a separate terminal, start the React client:
```bash
npm run dev
```
This will start the Vite development server, typically on port 5173.

### Option 2: Docker Setup

#### Build and Run with Docker Compose
```bash
docker-compose up --build
```
This will build the Docker image and start the container with both the server and client.

#### Build Docker Image Manually
```bash
docker build -t gold-price-prediction-app .
```

#### Run Docker Container Manually
```bash
docker run -p 3002:3002 -p 5173:5173 -e PORT=3002 -e VITE_SUPABASE_URL=your_supabase_url -e VITE_SUPABASE_ANON_KEY=your_supabase_key gold-price-prediction-app
```

### Option 3: Offline Docker Setup

If you're experiencing network issues with Docker Hub, you can use the provided offline build method:

#### Build Using Local Base Image
```bash
./build-docker-offline.ps1
```
This script builds a Docker image using an existing local image as the base.

#### Run the Offline-Built Container
```bash
docker run -p 3002:3002 -p 5173:5173 -e PORT=3002 -e VITE_SUPABASE_URL=your_supabase_url -e VITE_SUPABASE_ANON_KEY=your_supabase_key gold-price-prediction-frontend:local
```

### Option 4: One-Click Docker Setup (Recommended)

For the easiest setup, use the provided one-click run scripts:

#### Using PowerShell
```bash
./run-docker.ps1
```

#### Using Batch File
```bash
run-docker.bat
```

These scripts will:
1. Stop any existing containers with the same name
2. Build the Docker image using Dockerfile.local
3. Run the container with all necessary environment variables
4. Display access URLs for the application

## How It Works

### Data Flow
1. The application fetches data from the gold price prediction API
2. When new data is successfully fetched, it's stored in localStorage
3. The application also sends the data to the Express server
4. The server updates the data.json file in the public folder
5. This ensures that the data.json file is always up-to-date with the latest fetched data

### Benefits
- The data.json file serves as a persistent backup of the latest data
- It provides fallback data when the API is unavailable
- It ensures consistent data across page refreshes and application restarts

## Troubleshooting

### Server Issues
If you encounter issues with the server:
- Make sure port 3001 is available
- Check the server logs for error messages
- Verify that the server has write permissions to the public folder

### Client Issues
If you encounter issues with the client:
- Check the browser console for error messages
- Verify that the client can connect to the server at http://localhost:3002
- Try clearing localStorage and refreshing the page

### Server Not Running
If the server is not running:
- The application will still function normally using data from localStorage
- You will see a warning in the console: "Update data.json request timed out. Server may not be running."
- The data.json file will not be updated until the server is running again
- To update data.json, start the server with `npm run server` and refresh the application