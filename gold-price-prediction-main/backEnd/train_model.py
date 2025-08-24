import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.callbacks import EarlyStopping
import joblib
import os
import matplotlib.pyplot as plt

def train_model():
    print("Starting model training...")
    
    # Check if data file exists
    if not os.path.exists("data/gold_data.csv"):
        print("Error: data/gold_data.csv not found. Please fetch data first.")
        return False
    
    # Load data
    df = pd.read_csv("data/gold_data.csv")
    print(f"Loaded data with shape: {df.shape}")
    
    # Ensure we have enough data for training
    if len(df) < 30:
        print(f"Warning: Not enough data for reliable training. Only {len(df)} records found.")
        print("Proceeding anyway, but model may not be accurate.")
    
    # Features for the model
    features = ["mcx_gold_price", "usd_inr", "nifty50", "news_sentiment"]
    
    # Normalize the data
    scaler = MinMaxScaler()
    scaled_data = scaler.fit_transform(df[features])
    
    # Save the scaler for later use in predictions
    os.makedirs("models", exist_ok=True)
    joblib.dump(scaler, "models/scaler.save")
    
    # Create sequences for LSTM
    X, y = [], []
    sequence_length = 5  # Use 5 days of data to predict the next day
    
    for i in range(len(scaled_data) - sequence_length):
        X.append(scaled_data[i:i + sequence_length])
        # We only want to predict the gold price, which is the first feature
        y.append(scaled_data[i + sequence_length, 0])
    
    X = np.array(X)
    y = np.array(y)
    
    # If we don't have enough sequences, we can't train the model
    if len(X) < 10:
        print(f"Error: Not enough sequences for training. Only {len(X)} sequences created.")
        print("Need at least 10 sequences. Please fetch more data.")
        return False
    
    print(f"Created {len(X)} sequences for training")
    
    # Split into training and validation sets (80/20)
    split = int(0.8 * len(X))
    X_train, X_val = X[:split], X[split:]
    y_train, y_val = y[:split], y[split:]
    
    # Build the LSTM model
    model = Sequential()
    model.add(LSTM(50, return_sequences=True, input_shape=(X_train.shape[1], X_train.shape[2])))
    model.add(Dropout(0.2))
    model.add(LSTM(50, return_sequences=False))
    model.add(Dropout(0.2))
    model.add(Dense(1))
    
    # Compile the model
    model.compile(optimizer='adam', loss='mean_squared_error')
    
    # Early stopping to prevent overfitting
    early_stop = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True)
    
    # Train the model
    print("Training LSTM model...")
    history = model.fit(
        X_train, y_train,
        epochs=100,
        batch_size=32,
        validation_data=(X_val, y_val),
        callbacks=[early_stop],
        verbose=1
    )
    
    # Save the model
    model.save("models/lstm_model.h5")
    print("Model saved to models/lstm_model.h5")
    
    # Save normalized data for reference
    normalized_df = pd.DataFrame(scaled_data, columns=features)
    normalized_df.to_csv("data/gold_data_normalized.csv", index=False)
    
    # Evaluate the model
    val_loss = model.evaluate(X_val, y_val, verbose=0)
    print(f"Validation loss: {val_loss}")
    
    # Make predictions on validation data to check accuracy
    val_predictions = model.predict(X_val)
    
    # Inverse transform to get actual gold prices
    val_pred_actual = np.zeros((len(val_predictions), len(features)))
    val_pred_actual[:, 0] = val_predictions.flatten()
    val_pred_actual = scaler.inverse_transform(val_pred_actual)[:, 0]
    
    # Get actual gold prices from validation data
    val_actual = np.zeros((len(y_val), len(features)))
    val_actual[:, 0] = y_val
    val_actual = scaler.inverse_transform(val_actual)[:, 0]
    
    # Calculate mean absolute percentage error
    mape = np.mean(np.abs((val_actual - val_pred_actual) / val_actual)) * 100
    print(f"Mean Absolute Percentage Error on validation data: {mape:.2f}%")
    
    print("Model training completed successfully!")
    return True

if __name__ == "__main__":
    train_model()