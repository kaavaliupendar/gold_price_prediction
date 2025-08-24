# PowerShell script to run the Gold Price Prediction API locally

Write-Host "Starting Gold Price Prediction API locally..." -ForegroundColor Green

# Check if Python is installed
try {
    python --version
} catch {
    Write-Host "Error: Python is not installed or not in PATH." -ForegroundColor Red
    Write-Host "Please install Python from https://www.python.org/downloads/" -ForegroundColor Red
    exit 1
}

# Check if requirements are installed
Write-Host "Checking requirements..." -ForegroundColor Yellow
$requirementsInstalled = $true

try {
    python -c "import fastapi, uvicorn, tensorflow, yfinance, pandas, numpy, sklearn, joblib" 2>$null
} catch {
    $requirementsInstalled = $false
}

if (-not $requirementsInstalled) {
    Write-Host "Installing requirements..." -ForegroundColor Yellow
    python -m pip install -r requirements.txt
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: Failed to install requirements." -ForegroundColor Red
        exit 1
    }
    
    Write-Host "Requirements installed successfully." -ForegroundColor Green
} else {
    Write-Host "Requirements already installed." -ForegroundColor Green
}

# Create necessary directories
if (-not (Test-Path "data")) {
    Write-Host "Creating data directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "data" | Out-Null
}

if (-not (Test-Path "models")) {
    Write-Host "Creating models directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "models" | Out-Null
}

# Check if we need to fetch initial data
if (-not (Test-Path "data/gold_data.csv")) {
    Write-Host "Fetching initial data..." -ForegroundColor Yellow
    python -c "from fetcher import fetch_data; fetch_data()"
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: Failed to fetch initial data." -ForegroundColor Red
        exit 1
    }
    
    Write-Host "Initial data fetched successfully." -ForegroundColor Green
}

# Check if we need to train the model
if (-not (Test-Path "models/lstm_model.h5")) {
    Write-Host "Training initial model..." -ForegroundColor Yellow
    python -c "from train_model import train_model; train_model()"
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: Failed to train initial model." -ForegroundColor Red
        exit 1
    }
    
    Write-Host "Initial model trained successfully." -ForegroundColor Green
}

# Start the API
Write-Host "Starting the API..." -ForegroundColor Yellow
Write-Host "API will be available at: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the API" -ForegroundColor Yellow

uvicorn main:app --reload