Archived original project documentation. Historical claims below are superseded by the current audit and release criteria.

# 🏙️ Dubai Property Price Prediction using Machine Learning

A machine learning project that predicts residential property prices in Dubai using structural and location-based features. The project demonstrates a complete end-to-end ML workflow — from data preprocessing and exploratory analysis to model training, evaluation, and deployment as an interactive web application — showing how ML can support real estate valuation, investment decisions, and pricing strategy in the UAE property market.

<p align="left">
  <img src="https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Model-Random%20Forest-2E8B57" alt="Model">
  <img src="https://img.shields.io/badge/R²%20Score-0.82-brightgreen" alt="R2 Score">
  <img src="https://img.shields.io/badge/Streamlit-App-FF4B4B?logo=streamlit&logoColor=white" alt="Streamlit">
  <img src="https://img.shields.io/badge/status-complete-success" alt="Status">
</p>

---

## 📖 Overview

This project develops a machine learning model to predict residential property prices in Dubai, using structural and location-based features. It covers the full ML lifecycle — data preprocessing, exploratory data analysis, model training, evaluation, and deployment as an interactive web application — with the goal of demonstrating how machine learning can support real estate valuation, investment decisions, and pricing strategies in the UAE property market.

---

## 🗂️ Dataset

- **Source:** Bayut property listings dataset
- **Total records after cleaning:** 17,405 properties

**Key features used:**
- Bedrooms
- Bathrooms
- Property area (sqft)
- Property type
- Location

### Data Preparation

- Removed missing and invalid values
- Converted numeric columns to correct data types
- Filtered unrealistic price and area outliers
- Encoded categorical variables using one-hot encoding

---

## 🧠 Models Trained

Two regression models were evaluated:

1. Linear Regression
2. Random Forest Regressor

### 📊 Model Performance

| Model               | Mean Absolute Error (MAE) | R² Score |
|----------------------|------------------------------|-----------|
| Linear Regression     | 954,396 AED                  | 0.62      |
| **Random Forest**     | **456,522 AED**               | **0.82**  |

**Best model:** Random Forest Regressor — explains **82% of the variance** in property prices.

---

## 💡 Key Business Insights

- Bedroom count is the strongest price driver
- Property area is the second most important factor
- Premium locations significantly increase property value
- Luxury property types such as penthouses command higher prices
- Bathroom count also contributes to price variation

---

## 🌐 Web Application

The project is deployed as an interactive **Streamlit** app where users can:

- Select property type
- Choose a location
- Enter bedrooms, bathrooms, and area
- Get an instant price prediction

---

## 🛠️ Technologies Used

- Python
- Pandas, NumPy
- Scikit-learn
- Matplotlib, Seaborn

---

## ✅ Project Outcome

- Built a machine learning model with **R² = 0.82**
- Performed full data cleaning and feature engineering
- Compared multiple regression models
- Deployed a real-time prediction web app

This project demonstrates an end-to-end machine learning pipeline suitable for real estate analytics and pricing applications.

---

## 👤 Author

**Nihal Lopez**
Aspiring Data Scientist

---
