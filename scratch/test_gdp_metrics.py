import sys
sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")
import numpy as np
import pandas as pd
from app.forecasting import calculate_metrics, arima_forecast

# 14 quarterly values for GDP from DB
values = np.array([9.6, 9.3, 9.5, 8.3, 6.5, 5.6, 6.3, 7.3, 7.8, 8.2, 7.8, 7.2, 6.8, 7.1])
dates = pd.date_range("2022-04-01", periods=14, freq="QS-APR")

# Backtest on last 4 quarters
actual = []
predicted = []
for split in range(10, 14):
    train = values[:split]
    fc, _ = arima_forecast(train, 1)
    actual.append(values[split])
    predicted.append(fc[0])

metrics = calculate_metrics(np.array(actual), np.array(predicted))
print("GDP Backtest Metrics on last 4 quarters:", metrics)
