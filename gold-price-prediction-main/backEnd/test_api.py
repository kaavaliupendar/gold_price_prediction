import requests
import json
import time
import sys

# Base URL for the API
BASE_URL = "http://localhost:8000"

def print_colored(text, color="white"):
    """Print colored text to the console"""
    colors = {
        "red": "\033[91m",
        "green": "\033[92m",
        "yellow": "\033[93m",
        "blue": "\033[94m",
        "magenta": "\033[95m",
        "cyan": "\033[96m",
        "white": "\033[97m",
        "reset": "\033[0m"
    }
    print(f"{colors.get(color.lower(), colors['white'])}{text}{colors['reset']}")

def test_health():
    """Test the health endpoint"""
    print_colored("\n🔍 Testing health endpoint...", "cyan")
    try:
        response = requests.get(f"{BASE_URL}/health")
        response.raise_for_status()
        data = response.json()
        print_colored(f"Status: {data['status']}", "green")
        print(json.dumps(data, indent=2))
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def test_fetch():
    """Test the fetch endpoint"""
    print_colored("\n🔍 Testing fetch endpoint...", "cyan")
    try:
        response = requests.post(f"{BASE_URL}/fetch")
        response.raise_for_status()
        data = response.json()
        print_colored("Data fetched successfully!", "green")
        print(f"Current gold price: ₹{data['fetched_data']['mcx_gold_price']} per 10g")
        print(f"USD/INR rate: {data['fetched_data']['usd_inr']}")
        print(f"Nifty50: {data['fetched_data']['nifty50']}")
        print(f"News sentiment: {data['fetched_data']['news_sentiment']}")
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def test_train():
    """Test the train endpoint"""
    print_colored("\n🔍 Testing train endpoint...", "cyan")
    try:
        response = requests.post(f"{BASE_URL}/train")
        response.raise_for_status()
        data = response.json()
        print_colored("Model trained successfully!", "green")
        print(json.dumps(data, indent=2))
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def test_predict():
    """Test the predict endpoint"""
    print_colored("\n🔍 Testing predict endpoint...", "cyan")
    try:
        response = requests.get(f"{BASE_URL}/predict")
        response.raise_for_status()
        data = response.json()
        print_colored("Predictions generated successfully!", "green")
        print(f"Next price prediction: ₹{data['predicted_price']} per 10g")
        print(f"1-day forecast: ₹{data['forecasts']['one_day']['price']} (on {data['forecasts']['one_day']['date']})")
        print(f"1-year forecast: ₹{data['forecasts']['one_year']['price']} (on {data['forecasts']['one_year']['date']})")
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def test_predict_timeframes():
    """Test the predict/timeframes endpoint"""
    print_colored("\n🔍 Testing predict/timeframes endpoint...", "cyan")
    try:
        response = requests.get(f"{BASE_URL}/predict/timeframes")
        response.raise_for_status()
        data = response.json()
        print_colored("Timeframe predictions generated successfully!", "green")
        predictions = data['predictions']['prices']
        dates = data['predictions']['dates']
        for timeframe in predictions:
            print(f"{timeframe}: ₹{predictions[timeframe]} (on {dates[timeframe]})")
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def test_historical():
    """Test the gold/historical endpoint"""
    print_colored("\n🔍 Testing gold/historical endpoint...", "cyan")
    try:
        response = requests.get(f"{BASE_URL}/gold/historical")
        response.raise_for_status()
        data = response.json()
        print_colored("Historical data retrieved successfully!", "green")
        for timeframe, price in data['historical_prices'].items():
            print(f"{timeframe}: ₹{price}")
        return True
    except Exception as e:
        print_colored(f"Error: {str(e)}", "red")
        return False

def run_all_tests():
    """Run all tests"""
    print_colored("\n🚀 Starting API tests...", "magenta")
    
    # Test health endpoint
    health_ok = test_health()
    if not health_ok:
        print_colored("\n❌ Health check failed. API may not be running.", "red")
        print_colored("Please make sure the API is running at http://localhost:8000", "yellow")
        return False
    
    # Test fetch endpoint
    fetch_ok = test_fetch()
    if not fetch_ok:
        print_colored("\n❌ Fetch test failed.", "red")
        return False
    
    # Test train endpoint
    train_ok = test_train()
    if not train_ok:
        print_colored("\n❌ Train test failed.", "red")
        return False
    
    # Test predict endpoint
    predict_ok = test_predict()
    if not predict_ok:
        print_colored("\n❌ Predict test failed.", "red")
        return False
    
    # Test predict/timeframes endpoint
    timeframes_ok = test_predict_timeframes()
    if not timeframes_ok:
        print_colored("\n❌ Predict timeframes test failed.", "red")
        return False
    
    # Test gold/historical endpoint
    historical_ok = test_historical()
    if not historical_ok:
        print_colored("\n❌ Historical data test failed.", "red")
        return False
    
    # All tests passed
    print_colored("\n✅ All tests passed successfully!", "green")
    print_colored("The Gold Price Prediction API is working correctly.", "green")
    return True

if __name__ == "__main__":
    try:
        # Check if the API is running
        print_colored("Checking if the API is running...", "yellow")
        try:
            requests.get(f"{BASE_URL}/health", timeout=5)
        except requests.exceptions.ConnectionError:
            print_colored("\n❌ Cannot connect to the API at http://localhost:8000", "red")
            print_colored("Please make sure the API is running before running the tests.", "yellow")
            sys.exit(1)
        
        # Run all tests
        success = run_all_tests()
        if not success:
            sys.exit(1)
    except KeyboardInterrupt:
        print_colored("\n⚠️ Tests interrupted by user.", "yellow")
        sys.exit(1)