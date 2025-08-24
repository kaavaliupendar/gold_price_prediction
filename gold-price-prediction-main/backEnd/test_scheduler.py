import os
import logging
import sys
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger('scheduler-test')

# Import the job function from scheduler
from scheduler import job

def test_scheduler():
    """
    Test function to verify the scheduler job works correctly.
    This can be used to test the GitHub Actions workflow locally.
    """
    logger.info("Starting scheduler test")
    
    # Check if NEWS_API_KEY is set
    if 'NEWS_API_KEY' not in os.environ:
        logger.warning("NEWS_API_KEY environment variable is not set. Some features may not work correctly.")
    
    try:
        # Run the scheduler job
        logger.info("Running scheduler job...")
        job()
        
        # Verify data files exist
        data_files = [
            os.path.join('data', 'gold_data.csv'),
            os.path.join('data', 'historical_prices.json')
        ]
        
        model_files = [
            os.path.join('models', 'lstm_model.h5'),
            os.path.join('models', 'scaler.save')
        ]
        
        # Check data files
        for file_path in data_files:
            if os.path.exists(file_path):
                logger.info(f"✅ Data file exists: {file_path}")
                # Get file size and last modified time
                size = os.path.getsize(file_path)
                modified = datetime.fromtimestamp(os.path.getmtime(file_path))
                logger.info(f"   Size: {size} bytes, Last modified: {modified}")
            else:
                logger.error(f"❌ Data file missing: {file_path}")
                return False
        
        # Check model files
        for file_path in model_files:
            if os.path.exists(file_path):
                logger.info(f"✅ Model file exists: {file_path}")
                # Get file size and last modified time
                size = os.path.getsize(file_path)
                modified = datetime.fromtimestamp(os.path.getmtime(file_path))
                logger.info(f"   Size: {size} bytes, Last modified: {modified}")
            else:
                logger.error(f"❌ Model file missing: {file_path}")
                return False
        
        logger.info("Scheduler test completed successfully!")
        return True
    
    except Exception as e:
        logger.error(f"Error during scheduler test: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        return False

if __name__ == "__main__":
    success = test_scheduler()
    if success:
        logger.info("✅ All tests passed! The scheduler is working correctly.")
        logger.info("   This confirms that the GitHub Actions workflow should work correctly.")
        sys.exit(0)
    else:
        logger.error("❌ Test failed! Please check the logs for details.")
        sys.exit(1)