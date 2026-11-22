import numpy as np
import math

# Maharashtra historical GSDP growth rates
years = ["2018-19", "2019-20", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25"]
growth_rates = np.array([6.10, 4.56, -9.50, 11.16, 9.56, 8.00, 7.30])
constant_crore = np.array([1957381, 2046614, 1852132, 2058845, 2255708, 2435259, 2613033], dtype=float)

n = len(growth_rates)
t = np.arange(n)

print(f"Sample size n = {n}")

# 1. Old naive OLS on growth_rates
old_coeffs = np.polyfit(t, growth_rates, 1)
old_fitted = np.polyval(old_coeffs, t)
old_residuals = growth_rates - old_fitted
old_se = np.sqrt(np.sum(old_residuals**2) / (n - 2))
t_bar = (n - 1) / 2.0
denom = np.sum((t - t_bar)**2)

print("\n--- OLD OLS (Naive on Growth Rate) ---")
for h in [1, 2, 3]:
    future_t = n - 1 + h
    pred = np.polyval(old_coeffs, future_t)
    sf = old_se * math.sqrt(1.0 + 1.0/n + (future_t - t_bar)**2 / denom)
    lower = pred - 1.96 * sf
    upper = pred + 1.96 * sf
    print(f"h={h}: Pred={pred:.2f}%, 95% CI=[{lower:.2f}%, {upper:.2f}%] (width: {upper-lower:.2f} pp)")

# 2. Robust Econometric Outlier-Adjusted / Damped Mean-Reverting Model
# For growth rates: identify COVID shock outlier (2020-21) and compute robust trend
# Using Theil-Sen or MAD-robust residual estimation
slopes = []
for i in range(n):
    for j in range(i+1, n):
        # Skip pairs involving COVID shock year 2020-21
        if i == 2 or j == 2:
            continue
        slopes.append((growth_rates[j] - growth_rates[i]) / (j - i))

robust_slope = float(np.median(slopes))
# Potential trend average excluding COVID outlier
non_covid_growth = np.delete(growth_rates, 2)
mu_potential = float(np.mean(non_covid_growth))

# Robust residual standard deviation (excluding COVID outlier)
non_covid_t = np.delete(t, 2)
intercept = float(np.median(non_covid_growth - robust_slope * non_covid_t))
robust_fitted = intercept + robust_slope * non_covid_t
robust_residuals = non_covid_growth - robust_fitted
# MAD estimate of sigma
mad = float(np.median(np.abs(robust_residuals - np.median(robust_residuals))))
sigma_robust = 1.4826 * mad

print(f"\n--- ROBUST ECONOMETRIC ESTIMATION ---")
print(f"Potential Growth mu = {mu_potential:.2f}%")
print(f"Robust Trend Slope = {robust_slope:.2f}%/yr")
print(f"Robust Residual Sigma = {sigma_robust:.2f}% (vs Naive OLS {old_se:.2f}%)")

# AR(1) Damped Mean-Reverting Projection for Growth Rate
# Growth converges towards long-term steady-state potential
phi = 0.5  # standard macroeconomic persistence parameter
print("\n--- DAMPED MEAN-REVERTING PROJECTIONS (Economic Growth Rate) ---")
curr = growth_rates[-1]  # 7.30%
for h in [1, 2, 3]:
    pred = mu_potential + (phi**h) * (curr - mu_potential)
    # Variance of forecast error h-steps ahead for AR(1)
    var_factor = sum(phi**(2*i) for i in range(h))
    # Confidence interval for conditional expectation:
    se_ci = sigma_robust * math.sqrt(1.0/len(non_covid_growth) + (h**2)/denom)
    # Prediction interval for realization:
    se_pi = sigma_robust * math.sqrt(var_factor + 1.0/len(non_covid_growth))
    ci_lower = max(0.0, pred - 1.96 * se_ci)
    ci_upper = pred + 1.96 * se_ci
    pi_lower = max(-2.0, pred - 1.96 * se_pi)
    pi_upper = pred + 1.96 * se_pi
    print(f"h={h}: Point={pred:.2f}% | 95% Mean CI=[{ci_lower:.2f}%, {ci_upper:.2f}%] | 95% Pred Interval=[{pi_lower:.2f}%, {pi_upper:.2f}%]")

# 3. Log-linear compounding for constant GSDP (Stock series)
print("\n--- LOG-LINEAR COMPOUNDING (Constant GSDP ₹ Crore) ---")
log_y = np.log(constant_crore)
log_coeffs = np.polyfit(t, log_y, 1)
g_rate = float(log_coeffs[0])
print(f"Implied Real Compound Growth Rate g = {g_rate*100:.2f}% per year")
log_residuals = log_y - np.polyval(log_coeffs, t)
log_se = float(np.sqrt(np.sum(log_residuals**2) / (n - 2)))
for h in [1, 2, 3]:
    future_t = n - 1 + h
    pred_log = np.polyval(log_coeffs, future_t)
    pred_val = np.exp(pred_log + 0.5 * log_se**2)  # Log-normal mean correction
    se_h = log_se * math.sqrt(1.0/n + (future_t - t_bar)**2 / denom)
    lower = np.exp(pred_log - 1.96 * se_h)
    upper = np.exp(pred_log + 1.96 * se_h)
    print(f"h={h}: Pred=₹{pred_val:,.0f} Cr | 95% CI=[₹{lower:,.0f} Cr, ₹{upper:,.0f} Cr]")
