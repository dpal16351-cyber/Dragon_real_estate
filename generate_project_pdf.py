from pathlib import Path

from matplotlib import pyplot as plt


summary = """Dragon Real Estate Price Predictor

Dragon Real Estate Price Predictor is a machine learning project that predicts property prices using the Boston Housing dataset. It analyzes important housing features such as crime rate, average number of rooms, pollution level, property tax, and distance to employment centers to estimate the approximate market value of a property. The project demonstrates a practical application of data science and predictive analytics in the real estate industry.

The project begins with data loading and exploratory data analysis (EDA). It checks the dataset structure, missing values, and data types, and then uses descriptive statistics and visualizations to understand the distribution of each feature. A correlation matrix is used to identify the variables most strongly associated with the target variable, medv (median house value). After this analysis, the dataset is divided into training and testing sets so a machine learning model can be trained and validated.

Python libraries such as pandas, NumPy, matplotlib, and scikit-learn are used throughout the project. These tools help clean and process the data, visualize patterns, and build a predictive model. The final outcome is a practical and data-driven system for estimating real estate prices, which can be useful for buyers, sellers, and investors who need a quick, informed property valuation.

Conclusion:
This project shows how raw housing data can be transformed into actionable insights through data analysis and machine learning. It highlights the value of feature selection, statistical exploration, and model training in solving a real-world problem in the housing market.
"""

output_path = Path(__file__).resolve().parent / "Dragon_Real_Estate_Project_Summary.pdf"

fig = plt.figure(figsize=(8.27, 11.69), dpi=100)
fig.patch.set_facecolor("white")

fig.text(0.08, 0.96, "Dragon Real Estate Price Predictor", fontsize=20, fontweight="bold")

lines = summary.splitlines()
y_position = 0.90
for line in lines:
    if not line.strip():
        y_position -= 0.03
        continue
    fig.text(0.08, y_position, line, fontsize=12, ha="left", va="top")
    y_position -= 0.05

fig.savefig(output_path, format="pdf", bbox_inches="tight")
print(f"PDF created successfully: {output_path}")
