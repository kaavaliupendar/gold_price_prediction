# Gold Price Prediction API

This API predicts gold prices based on historical data and market factors using an LSTM (Long Short-Term Memory) neural network model. It provides predictions for various timeframes, from 1 day to 10 years.

## Features

- Fetches real-time gold price data from Yahoo Finance
- Retrieves USD/INR exchange rates and Nifty50 index values
- Analyzes news sentiment related to gold
- Trains an LSTM model for accurate predictions
- Provides predictions for multiple timeframes (1 day, 1 week, 1 month, 1 year, 5 years, 10 years)
- Containerized with Docker for easy deployment
- Scheduled data updates and model retraining

## API Endpoints

- `/` - API information
- `/health` - Health check endpoint
- `/fetch` - Fetch latest gold price data (POST)
- `/train` - Train the prediction model (POST)
- `/predict` - Get gold price predictions (GET)
- `/predict/timeframes` - Get predictions for all timeframes (GET)
- `/gold/historical` - Get historical gold prices (GET)

## Installation and Setup

### Prerequisites

- Python 3.11+
- pip
- Docker and Docker Compose (for containerized deployment)
- News API key (get it from [https://newsapi.org](https://newsapi.org))

### Local Setup

1. Clone the repository

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Run the application:
   ```
   uvicorn main:app --reload
   ```

4. Access the API at http://localhost:8000

### Docker Setup

1. Build and start the container:
   ```
   docker-compose up -d
   ```

2. Access the API at http://localhost:8000

## Usage

### Initial Setup

1. Fetch initial data:
   ```
   curl -X POST http://localhost:8000/fetch
   ```

2. Train the model:
   ```
   curl -X POST http://localhost:8000/train
   ```

3. Get predictions:
   ```
   curl http://localhost:8000/predict
   ```

### Automated Updates

The application includes a scheduler that automatically:
- Fetches new data
- Retrains the model
- Updates predictions

To run the scheduler locally:
```
python scheduler.py
```

In Docker, the scheduler runs automatically within the container.

### GitHub Actions Scheduler

This repository includes a GitHub Actions workflow that runs the scheduler on a regular basis and updates the Docker image:

1. The workflow runs hourly to fetch new data and retrain the model
2. It pushes the updated data and model to Docker Hub
3. The Docker image is automatically updated with the latest data and model

To set up the GitHub Actions workflow:

1. Fork or clone this repository to your GitHub account
2. The Docker Hub credentials are already configured in the workflow file
3. Add the `NEWS_API_KEY` secret to your GitHub repository
4. The workflow will automatically run according to the schedule

You can also manually trigger the workflow from the Actions tab in your GitHub repository.

#### Testing the GitHub Actions Workflow Locally

To test the GitHub Actions workflow locally before pushing to GitHub:

- On Windows:
  ```
  .\test_github_action.ps1
  ```

- On Linux/macOS:
  ```
  chmod +x test_github_action.sh
  ./test_github_action.sh
  ```

These scripts will:
1. Check if all requirements are installed
2. Run the scheduler job to fetch data and train the model
3. Verify that all necessary files were created
4. Optionally test building the Docker image locally

## Deployment Guides

- [Setting Up GitHub Repository](setup_github_repo.md) - How to set up your GitHub repository with the necessary secrets and enable GitHub Actions
- [Setting Up Render Deployment](setup_render_deployment.md) - How to deploy the API on Render using the Docker image
- [Workflow Diagram](workflow_diagram.md) - Visual representation of how GitHub Actions, Docker Hub, and Render work together

## Monitoring and Verification Tools

### Monitoring Tools

This project includes tools to help you monitor the status of your GitHub Actions workflows and Docker Hub image updates:

- `monitor_updates.py` - Python script to check the status of your GitHub Actions workflows and Docker Hub image updates
- `monitor_updates.ps1` - PowerShell script for Windows users to run the monitoring tool
- `monitor_updates.sh` - Shell script for Linux/macOS users to run the monitoring tool

#### Usage

**Windows:**
```
.\monitor_updates.ps1
```

**Linux/macOS:**
```
chmod +x monitor_updates.sh
./monitor_updates.sh
```

These tools will help you verify that your automated data updates are working correctly.

For detailed information about the monitoring tools, including setup instructions and advanced usage, see [Monitoring Tools Documentation](monitoring_tools.md).

### Verification Tools

This project also includes tools to verify that all components of the automated workflow are properly set up:

- `verify_setup.py` - Python script to check if all components are properly configured
- `verify_setup.ps1` - PowerShell script for Windows users to run the verification tool
- `verify_setup.sh` - Shell script for Linux/macOS users to run the verification tool

#### Usage

**Windows:**
```
.\verify_setup.ps1
```

**Linux/macOS:**
```
chmod +x verify_setup.sh
./verify_setup.sh
```

The verification tool checks:
- Local environment (Python, required packages, Docker)
- Project files (Dockerfile, docker-compose.yml, scheduler.py)
- GitHub Actions workflow configuration
- Git repository setup

It provides a summary of what's working and what needs attention, along with next steps to complete your setup.

## Model Details

The prediction model uses an LSTM (Long Short-Term Memory) neural network architecture, which is particularly effective for time series forecasting. The model:

- Uses 5 days of historical data to predict the next day's price
- Considers multiple factors: gold price, USD/INR rate, Nifty50 index, and news sentiment
- Is retrained regularly to adapt to changing market conditions

## Data Sources

- Gold price data: Yahoo Finance (GC=F)
- USD/INR exchange rate: Yahoo Finance (INR=X)
- Nifty50 index: Yahoo Finance (^NSEI)
- News sentiment: NewsAPI

