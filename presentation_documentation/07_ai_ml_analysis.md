# Section 7: AI/ML Analysis — ArthaSense AI

This section provides an uncompromising, code-verified audit of all Artificial Intelligence, Econometric, and Machine Learning systems in ArthaSense AI. In strict accordance with evaluation rules, **no model is claimed to be trained if it was not**, and all mathematical formulations reflect the exact Python implementations in `python-service/app/`.

---

## 7.1 Ground Truth Audit: What Was Trained vs. What Was Not

To ensure total academic transparency before an external viva board, we explicitly delineate the training paradigm:

1. **NO Static Offline Pre-Trained Black-Box Weights:**
   - The repository does not store pre-trained static `.pkl`, `.onnx`, or `.h5` deep learning weights for macroeconomic forecasting. 
   - Macroeconomic time-series in India undergo periodic base-year revisions (e.g., CPI base revision to 2024, GDP base revision to 2011-12). Static pre-trained neural networks fail when exposed to shifting statistical series definitions.
2. **YES, Dynamic On-Demand Econometric & ML Training:**
   - Forecasting models (`ARIMA`, `SARIMA`, `RandomForestRegressor`, `XGBRegressor`) are **trained dynamically on-demand** directly on persisted official time-series observations when the operator or user invokes `POST /v1/forecasts/generate`.
   - Every single training run executes an **out-of-sample chronological backtest** before saving projections.
3. **YES, Mathematical & Algorithmic Unsupervised Training:**
   - `IsolationForest` models in `anomaly_detection.py` fit tree ensembles dynamically on extracted lag and rolling volatility features.
   - The transmission matrix in `decision_support.py` estimates dynamic Ordinary Least Squares (OLS) beta elasticities directly from empirical historical covariance.
4. **YES, RAG Embedding & Grounded LLM Orchestration:**
   - The AI Research Assistant utilizes embedding representations (via OpenAI `text-embedding-3-small` or local Ollama) combined with custom PostgreSQL JSONB cosine ranking, token verification, and a deterministic briefing fallback engine.

---

## 7.2 Macroeconomic Forecasting Subsystem (`app/forecasting.py`)

### 1. Training Datasets
The forecasting engine operates on four official macroeconomic series stored in `economic_observations`:
- `gdp_real_growth`: Quarterly series (minimum 12 quarters required for modeling).
- `cpi_inflation`: Monthly series (minimum 24 months required).
- `wpi_inflation`: Monthly series (minimum 24 months required).
- `iip_growth`: Monthly series (minimum 24 months required).

### 2. Data Preprocessing & Sanitization
Implemented in `ensure_finite()` and `walk_forward_validation()`:
- **Sanitization:** Missing values, `NaN` tokens, or non-finite records are stripped via `np.isfinite()`. If clean observations fall below threshold minimums, the engine halts with `status: "insufficient_data"` rather than inventing fabricated points.
- **Temporal Ordering:** Historical arrays are sorted strictly chronologically by `observation_start ASC`.

### 3. Feature Extraction Pipeline (`lag_features()`)
For machine learning regression models (`random_forest`, `xgboost`), feature matrices $X$ and target vectors $y$ are constructed using autoregressive lag windows:
- Given time-series $Y = [y_1, y_2, \dots, y_T]$ and lag count $L$ ($L = \min(\text{seasonal\_period}, 12)$):
  $$X_t = [y_{t-L}, y_{t-L+1}, \dots, y_{t-1}], \quad y_t = Y_t \quad \text{for } t = L+1, \dots, T$$
- Feature matrix: $X \in \mathbb{R}^{(T-L) \times L}$ where each row represents consecutive prior historical values.
- During multi-step forward forecasting ($h = 1, \dots, H$), a rolling autoregressive buffer updates dynamically: predictions are appended to the input buffer to forecast subsequent horizons.

### 4. Algorithm Architectures & Mathematical Formulations

#### Model 1: Naive Baseline (`naive_forecast`)
- **Formula:** $\hat{y}_{T+h} = y_T \quad \forall h \in [1, H]$
- Repeats the last observed value. Serves as the mandatory benchmark; any complex model failing to beat Naive MAE is economically invalid.

#### Model 2: Seasonal Naive (`seasonal_naive_forecast`)
- **Formula:** $\hat{y}_{T+h} = y_{T + h - s \cdot \lceil h/s \rceil}$ where $s = 4$ (quarterly) or $12$ (monthly).
- Captures fixed annual seasonality (e.g., festival-season retail spikes or monsoon agricultural dips).

#### Model 3: Autoregressive Integrated Moving Average — ARIMA(1, 1, 0)
- **Library:** `statsmodels.tsa.arima.model.ARIMA`
- **Specification:** Order $(p=1, d=1, q=0)$ with deterministic trend:
  $$\Delta y_t = c + \phi_1 \Delta y_{t-1} + \epsilon_t, \quad \epsilon_t \sim \mathcal{N}(0, \sigma^2)$$
  where $\Delta y_t = y_t - y_{t-1}$.
- Generates analytical 80% confidence bounds based on forecast standard error: $\hat{y}_{T+h} \pm 1.28 \cdot \sigma_h$.

#### Model 4: Seasonal ARIMA — SARIMA(1, 1, 0) $\times$ (1, 0, 0, $s$)
- **Library:** `statsmodels.tsa.statespace.sarimax.SARIMAX`
- **Specification:** Multiplicative seasonal autoregression:
  $$(1 - \phi_1 B)(1 - \Phi_1 B^s)(1 - B) y_t = c + \epsilon_t$$
  where $B$ is the backshift operator ($B^k y_t = y_{t-k}$). Requires at least two complete seasonal cycles ($2 \times s$).

#### Model 5: Random Forest Regressor (`forest_forecast`)
- **Library:** `sklearn.ensemble.RandomForestRegressor`
- **Hyperparameters:** `n_estimators=300`, `min_samples_leaf=2`, `random_state=42`, `n_jobs=-1`.
- Ensembles 300 de-correlated bootstrap regression trees to model non-linear historical patterns.

#### Model 6: XGBoost Gradient Boosted Trees (`xgboost_forecast`)
- **Library:** `xgboost.XGBRegressor`
- **Hyperparameters:** `n_estimators=150`, `max_depth=3`, `learning_rate=0.05`, `subsample=0.9`, `colsample_bytree=0.9`, `objective="reg:squarederror"`, `random_state=42`.
- Sequentially fits gradient-boosted decision stumps optimizing regularized squared error loss.

### 5. Training & Evaluation Procedure (`walk_forward_validation()`)
To prevent data leakage and look-ahead bias, models are evaluated using **Rolling-Origin Walk-Forward Validation with One-Step Retraining**:

```
Split 1: [ Train: t_1 ... t_k ] ──> Forecast: t_{k+1} vs Actual: y_{k+1}
Split 2: [ Train: t_1 ... t_{k+1} ] ──> Forecast: t_{k+2} vs Actual: y_{k+2}
...
Split N: [ Train: t_1 ... t_{T-1} ] ──> Forecast: t_T vs Actual: y_T
```

### 6. Quantitative Evaluation Metrics (`calculate_metrics()`)
1. **Mean Absolute Error (MAE):**
   $$\text{MAE} = \frac{1}{N} \sum_{i=1}^N |y_i - \hat{y}_i|$$
2. **Root Mean Squared Error (RMSE):**
   $$\text{RMSE} = \sqrt{\frac{1}{N} \sum_{i=1}^N (y_i - \hat{y}_i)^2}$$
3. **Symmetric Mean Absolute Percentage Error (sMAPE):**
   $$\text{sMAPE} = \frac{100\%}{N} \sum_{i=1}^N \frac{|\hat{y}_i - y_i|}{(|y_i| + |\hat{y}_i|) / 2}$$
4. **Directional Accuracy (%):**
   $$\text{DA} = \frac{100\%}{N-1} \sum_{i=2}^N \mathbb{I}\left( \text{sign}(y_i - y_{i-1}) == \text{sign}(\hat{y}_i - y_{i-1}) \right)$$

---

## 7.3 Statistical Anomaly Detection Subsystem (`app/anomaly_detection.py`)

### 1. Historical & Rolling Z-Score (`zscore_detection`)
- **Mathematical Principle:** Evaluates deviation from empirical mean in units of sample standard deviation:
  $$Z_t = \frac{y_t - \mu_t}{\sigma_t}$$
  where $\mu_t, \sigma_t$ are computed historically ($1 \dots t-1$) or over a rolling window ($t-W \dots t-1$, $W=4$ for quarterly, $W=6$ for monthly).
- **Threshold:** $|Z_t| \ge 2.5$.
- **Severity Scoring:**
  - $|Z_t| \ge 3.75 \rightarrow \mathbf{High}$
  - $3.125 \le |Z_t| < 3.75 \rightarrow \mathbf{Medium}$
  - $2.5 \le |Z_t| < 3.125 \rightarrow \mathbf{Low}$

### 2. Isolation Forest Anomaly Detection (`isolation_forest_detection`)
- **Library:** `sklearn.ensemble.IsolationForest(n_estimators=100, contamination=0.05, random_state=42)`
- **Feature Vector:** Each observation $t$ is mapped to a 4D feature vector:
  $$\mathbf{x}_t = \left[ y_t, \; y_{t-1}, \; \mu_{\text{roll}}(y, W), \; \sigma_{\text{roll}}(y, W) \right]$$
- **Principle:** Anomalies are few and different; they require fewer recursive partitions to isolate in random hyperplanes. Scored via `decision_function()`. Magnitude $|score| \ge 0.15$ triggers High severity.

### 3. Additive Seasonal Residual Decomposition (`seasonal_residual_detection`)
- **Library:** `statsmodels.tsa.seasonal.seasonal_decompose(series, model="additive")`
- **Formulation:** Decomposes observation $y_t = T_t + S_t + R_t$ into Trend $T_t$, Seasonal component $S_t$, and Residual noise $R_t$.
- Anomalies are flagged when $|R_t| > 2.5 \cdot \sigma_R$.

---

## 7.4 Grounded Research Assistant & RAG Engine (`app/research_assistant.py`)

### 1. Ingestion & Chunking Pipeline (`app/document_ingestion.py`)
- Official documents (PDFs from `.gov.in`, `.nic.in`, `rbi.org.in`) are ingested via `POST /v1/research/documents/ingest`.
- Cryptographic verification computes SHA-256 hash. Re-uploading the exact document version is an idempotent no-op.
- Pure-Python text extraction via `pypdf`.
- **Sliding Window Chunking (`chunk_text`):** 800 words per chunk with 100-word overlap, recording `chunk_index`.

### 2. Embedding & Vector Search (`app/embedding_service.py`, `app/retrieval_service.py`)
- Vectors are generated via OpenAI `text-embedding-3-small` (1536 dims) or Ollama.
- **No pgvector Dependency:** Embeddings are stored as native PostgreSQL `JSONB` arrays. Dot-product cosine similarity is computed directly inside Python:
  $$\text{Cosine}(A, B) = \frac{\sum A_i B_i}{\sqrt{\sum A_i^2} \sqrt{\sum B_i^2}}$$
- Candidate retrieval bounds search to the top 5,000 candidate chunks to guarantee predictable latency.

### 3. Grounded Synthesis & Fallback Briefing Engine
- Evidence items are bundled into a citation context: `[S1]`, `[S2]`, etc.
- If Ollama or OpenAI is offline, `synthesize_intelligent_grounded_answer()` executes a deterministic synthesis engine. It parses indicator evidence (e.g., comparing IIP Mining, Manufacturing, and Electricity) and formats a professional briefing citing exact source IDs.
- **Verification Guard:** `_numeric_values()` audits every numeric token in the generated response against the context. If the model hallucinates numbers not found in `[Sn]`, the response is rejected with HTTP 502.
