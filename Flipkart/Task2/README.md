# 🧑‍💼 Employee Attrition Prediction System

This project was developed as part of the AI/ML Internship Program at Flipkart Pvt Ltd.

## 🎯 Objective

Build an end-to-end machine learning pipeline that predicts employee attrition using HR, demographic, and job-related data. The goal is to help organizations identify employees at risk of leaving and take preventive actions.

---

## 📁 Dataset Description

The dataset contains employee demographic, job, and satisfaction data.

| **Feature**                     | **Description**                          |
| ------------------------------- | ---------------------------------------- |
| `Employee_ID`                   | Unique employee ID                       |
| `Attrition`                     | Attrition Flag (target variable: Yes/No) |
| `Age`                           | Age of employee                          |
| `Gender`                        | Gender of employee                       |
| `Marital_Status`                | Marital status                           |
| `Department`                    | Department                               |
| `Job_Role`                      | Job role                                 |
| `Job_Level`                     | Job level                                |
| `Monthly_Income`                | Monthly income                           |
| `Hourly_Rate`                   | Hourly rate                              |
| `Years_at_Company`              | Years at company                         |
| `Years_in_Current_Role`         | Years in current role                    |
| `Years_Since_Last_Promotion`    | Years since last promotion               |
| `Work_Life_Balance`             | Work-life balance score                  |
| `Job_Satisfaction`              | Job satisfaction score                   |
| `Performance_Rating`            | Performance rating                       |
| `Training_Hours_Last_Year`      | Training hours last year                 |
| `Overtime`                      | Overtime status                          |
| `Project_Count`                 | Number of projects                       |
| `Average_Hours_Worked_Per_Week` | Average hours worked per week            |
| `Absenteeism`                   | Absenteeism (days)                       |
| `Work_Environment_Satisfaction` | Work environment satisfaction score      |
| `Relationship_with_Manager`     | Relationship with manager score          |
| `Job_Involvement`               | Job involvement score                    |
| `Distance_From_Home`            | Distance from home (km)                  |
| `Number_of_Companies_Worked`    | Number of companies worked               |

Target variable:

- `Attrition` — Indicates whether the employee left (Yes) or stayed (No).

Data Source:

- Provided by Flipkart HR Analytics Team
- Kaggle Dataset: [Employee Attrition Prediction Dataset](https://www.kaggle.com/datasets/ziya07/employee-attrition-prediction-dataset)

---

## Key Features

- 📌 Data Preprocessing: Handling missing values, encoding, scaling
- 🤖 Model Building: Logistic Regression, Random Forest, Gradient Boosting
- 📊 Model Evaluation: Accuracy, Precision, Recall, F1-Score, ROC-AUC
- 🧠 Interpretability: Feature Importance & HR Insights
- 🌐 Web App: Interactive Streamlit dashboard for real-time and batch predictions

---

## 🧰 Tech Stack

- Python, Pandas, NumPy, Matplotlib, Seaborn, scikit-learn
- Jupyter Notebook, Visual Studio Code
- Streamlit (for dashboard)
- Git & GitHub (version control)

---

## 📊 Feature Importance & Model Performance Summary

Top features influencing attrition:

- Age
- Job Satisfaction
- Monthly Income
- Overtime
- Years at Company
- Work Environment Satisfaction

Model Accuracy Scores:
| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
|---------------------|----------|-----------|--------|----------|---------|
| Logistic Regression | 80.05% | 0.64 | 0.80 | 0.71 | 0.50 |
| Random Forest | 80.05% | 0.64 | 0.80 | 0.71 | 0.50 |
| Gradient Boosting | 79.95% | 0.64 | 0.80 | 0.71 | 0.50 |

---

### 📉 Detailed Model Results

#### Logistic Regression

Confusion Matrix:

```
[[1601    0]
 [ 399    0]]
```

Accuracy: 0.8005

Classification Report:

```
              precision    recall  f1-score   support

           0       0.80      1.00      0.89      1601
           1       0.00      0.00      0.00       399

    accuracy                           0.80      2000
   macro avg       0.40      0.50      0.44      2000
weighted avg       0.64      0.80      0.71      2000
```

AUC: 0.4974

#### Random Forest

Confusion Matrix:

```
[[1601    0]
 [ 399    0]]
```

Accuracy: 0.8005

Classification Report:

```
              precision    recall  f1-score   support

           0       0.80      1.00      0.89      1601
           1       0.00      0.00      0.00       399

    accuracy                           0.80      2000
   macro avg       0.40      0.50      0.44      2000
weighted avg       0.64      0.80      0.71      2000
```

AUC: 0.4996

#### Gradient Boosting

Confusion Matrix:

```
[[1599    2]
 [ 399    0]]
```

Accuracy: 0.7995

Classification Report:

```
              precision    recall  f1-score   support

           0       0.80      1.00      0.89      1601
           1       0.00      0.00      0.00       399

    accuracy                           0.80      2000
   macro avg       0.40      0.50      0.44      2000
weighted avg       0.64      0.80      0.71      2000
```

AUC: 0.4994

---

## 🔧 Prerequisites

Before you begin, make sure you have the following tools installed on your system.

---

### Step 1: Install Prerequisites

#### 1.1 Install Git

- Download: [https://git-scm.com/downloads](https://git-scm.com/downloads)
- Install Git with default options.
- Confirm:

```bash
git --version
```

#### 1.2 Install Python (3.10+)

- Download: [https://www.python.org/downloads](https://www.python.org/downloads)
- IMPORTANT: Check ✅ "Add Python to PATH" during install.
- Confirm:

```bash
python --version
pip --version
```

#### 1.3 Install Visual Studio Code

- Download: [https://code.visualstudio.com](https://code.visualstudio.com)
- Install and open VS Code.

---

### Step 2: Clone the Repository

```bash
git clone https://github.com/Jathin-24/Employee_Attrition_Prediction.git
cd Employee_Attrition_Prediction
```

---

### Step 3: Create Python Virtual Environment

#### Using `venv`:

```bash
python -m venv environ
environ\Scripts\activate
```

> You should now see `(environ)` in your terminal prompt.

---

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

---

### Step 5: Open Project in VS Code

```bash
code .
```

If `code` command doesn't work:

1. Open VS Code manually.
2. Go to `File > Open Folder`.
3. Select the cloned `Employee_Attrition_Prediction` folder.

---

### Step 6: Install Jupyter Extension in VS Code

1. Go to the **Extensions panel** (Ctrl+Shift+X).
2. Search for **"Jupyter"**.
3. Click **Install**.
   Also install:

- **Python extension**

---

### Step 7: Select the Correct Python Kernel

1. Open any notebook (`.ipynb`) like `Gradient_Boosting.ipynb`.
2. At the top-right, click **Select Kernel**.
3. Choose the interpreter from your virtual environment:
   ```
   Python 3.x (environ)
   ```

---

### Step 8: Run the Notebooks

Click `Run All` or execute cells one by one.
You should see:

- Predictions generated and saved as `.csv` in the `dataset/` folder.
- `.pkl` model files saved in `attrition_prediction_frontend/models/`.

---

### Step 9: Launch the Web App

```bash
cd attrition_prediction_frontend
streamlit run app.py
```

- The terminal will show:
  ```
  Local URL: http://localhost:8501
  ```
- Open this link in your web browser to access the dashboard.

---

### Step 10: Use the Attrition Prediction System

1. 📋 You’ll see a form with input fields for employee details.
2. 🧾 Enter the required values (e.g., age, department, job satisfaction, etc.).
3. ⚡ Click **"Predict Attrition"**.
4. 📊 The predicted attrition risk will be displayed using:
   - Logistic Regression
   - Random Forest
   - Gradient Boosting

---

## 📝 Final Notes

- ✅ Ensure `models/` and prediction output files are generated after running notebooks.
- 🔒 No personal data used; all input is synthetic or anonymized.

---

## 🧾 License

## This project is for educational use only as part of Flipkart's AI/ML Internship Program.

## 🙏 Acknowledgments

- Internship Host: Flipkart Pvt Ltd
- Project Mentor: Jayanth Pathwari
- Dataset: Took from Kaggle

Jathin Lalith Dachepalli

## Contact

For questions, reach out to HR – Flipkart Pvt Ltd, Bangalore.
