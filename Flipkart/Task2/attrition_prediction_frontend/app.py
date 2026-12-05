import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import joblib
import numpy as np

# -------------------
# Load Models & Tools
# -------------------
with open("models/lr_model.pkl", "rb") as f:
    lr_model = joblib.load(f)

with open("models/rf_model.pkl", "rb") as f:
    rf_model = joblib.load(f)

with open("models/gb_model.pkl", "rb") as f:
    gb_model = joblib.load(f)

with open("models/encoder.pkl", "rb") as f:
    encoder = joblib.load(f)

with open("models/scaler.pkl", "rb") as f:
    scaler = joblib.load(f)

# -------------------
# Streamlit UI
# -------------------
st.title("🚀 Employee Attrition Prediction Dashboard")
st.markdown("### Fill in Employee Details")

# Inputs
age = st.number_input("Age", min_value=18, max_value=65, value=30)
gender = st.selectbox("Gender", ["Male", "Female"])
marital_status = st.selectbox("Marital Status", ["Single", "Married", "Divorced"])
department = st.selectbox("Department", ["Finance", "HR", "Marketing", "Sales", "IT", "Operations"])
job_role = st.text_input("Job Role", "Manager")
job_level = st.selectbox("Job Level", [1, 2, 3, 4, 5])
monthly_income = st.number_input("Monthly Income", min_value=1000, value=5000)
hourly_rate = st.number_input("Hourly Rate", min_value=1, value=50)
years_at_company = st.number_input("Years at Company", min_value=0, value=5)
years_in_current_role = st.number_input("Years in Current Role", min_value=0, value=2)
years_since_last_promotion = st.number_input("Years Since Last Promotion", min_value=0, value=1)
work_life_balance = st.selectbox("Work Life Balance", [1, 2, 3, 4])
job_satisfaction = st.selectbox("Job Satisfaction", [1, 2, 3, 4, 5])
performance_rating = st.selectbox("Performance Rating", [1, 2, 3, 4, 5])
training_hours = st.number_input("Training Hours Last Year", min_value=0, value=20)
overtime = st.selectbox("Overtime", ["Yes", "No"])
project_count = st.number_input("Project Count", min_value=0, value=5)
avg_hours = st.number_input("Average Hours Worked Per Week", min_value=20, max_value=80, value=40)
absenteeism = st.number_input("Absenteeism (days)", min_value=0, value=5)
work_env_satisfaction = st.selectbox("Work Environment Satisfaction", [1, 2, 3, 4, 5])
relationship_manager = st.selectbox("Relationship with Manager", [1, 2, 3, 4, 5])
job_involvement = st.selectbox("Job Involvement", [1, 2, 3, 4, 5])
distance_from_home = st.number_input("Distance From Home (km)", min_value=0, value=10)
companies_worked = st.number_input("Number of Companies Worked", min_value=0, value=1)

# Create dataframe
input_data = pd.DataFrame([{
    "Age": age,
    "Gender": gender,
    "Marital_Status": marital_status,
    "Department": department,
    "Job_Role": job_role,
    "Job_Level": job_level,
    "Monthly_Income": monthly_income,
    "Hourly_Rate": hourly_rate,
    "Years_at_Company": years_at_company,
    "Years_in_Current_Role": years_in_current_role,
    "Years_Since_Last_Promotion": years_since_last_promotion,
    "Work_Life_Balance": work_life_balance,
    "Job_Satisfaction": job_satisfaction,
    "Performance_Rating": performance_rating,
    "Training_Hours_Last_Year": training_hours,
    "Overtime": overtime,
    "Project_Count": project_count,
    "Average_Hours_Worked_Per_Week": avg_hours,
    "Absenteeism": absenteeism,
    "Work_Environment_Satisfaction": work_env_satisfaction,
    "Relationship_with_Manager": relationship_manager,
    "Job_Involvement": job_involvement,
    "Distance_From_Home": distance_from_home,
    "Number_of_Companies_Worked": companies_worked
}])

# Encode + Scale
X_encoded = encoder.transform(input_data)
X_scaled = scaler.transform(X_encoded)

# -------------------
# HR Insights Function
# -------------------
def generate_hr_insights(row):
    insights = []
    if row["Overtime"] == "Yes" and row["Average_Hours_Worked_Per_Week"] > 50:
        insights.append("⚠️ High overtime → Risk of burnout. Reduce workload or compensate.")
    if row["Job_Satisfaction"] <= 2:
        insights.append("⚠️ Low job satisfaction → Consider engagement programs and growth opportunities.")
    if row["Years_Since_Last_Promotion"] > 3:
        insights.append("⚠️ No recent promotion → Review recognition policies.")
    if row["Monthly_Income"] < 4000:
        insights.append("⚠️ Low salary → Consider compensation adjustment.")
    if row["Work_Environment_Satisfaction"] <= 2:
        insights.append("⚠️ Low work environment satisfaction → Improve culture/facilities.")
    if row["Training_Hours_Last_Year"] < 20:
        insights.append("⚠️ Low training hours → Provide upskilling opportunities.")
    if row["Absenteeism"] > 10:
        insights.append("⚠️ High absenteeism → Conduct employee engagement surveys.")
    if row["Distance_From_Home"] > 30:
        insights.append("⚠️ Long commute → Consider flexible work arrangements.")
    if not insights:
        insights.append("✅ No major red flags. Maintain engagement & growth opportunities.")
    return insights

# -------------------
# Prediction
# -------------------
if st.button("Predict Attrition"):
    st.markdown("## 🔮 Prediction Results")

    rf_prob = rf_model.predict_proba(X_scaled)[0][1]
    gb_prob = gb_model.predict_proba(X_scaled)[0][1]
    lr_prob = lr_model.predict_proba(X_scaled)[0][1]

    st.write(f"🌲 Random Forest: **{rf_prob*100:.2f}% risk**")
    st.write(f"📈 Gradient Boosting: **{gb_prob*100:.2f}% risk**")
    st.write(f"🔥 Logistic Regression: **{lr_prob*100:.2f}% risk**")

    avg_risk = (rf_prob + gb_prob + lr_prob) / 3
    st.markdown(f"### ✅ Final Attrition Risk: **{avg_risk*100:.2f}%**")

    # -------------------
    # Feature Importance (Random Forest)
    # -------------------
    st.markdown("## 📊 Feature Importance (Random Forest)")

    importances = rf_model.feature_importances_

    # Feature names: numeric + encoder
    numeric_features = [
        "Age", "Job_Level", "Monthly_Income", "Hourly_Rate", "Years_at_Company",
        "Years_in_Current_Role", "Years_Since_Last_Promotion", "Work_Life_Balance",
        "Job_Satisfaction", "Performance_Rating", "Training_Hours_Last_Year",
        "Project_Count", "Average_Hours_Worked_Per_Week", "Absenteeism",
        "Work_Environment_Satisfaction", "Relationship_with_Manager", "Job_Involvement",
        "Distance_From_Home", "Number_of_Companies_Worked"
    ]
    cat_features = encoder.get_feature_names_out()
    feature_names = np.concatenate([numeric_features, cat_features])

    top_idx = np.argsort(importances)[-10:]
    plt.figure(figsize=(8, 5))
    plt.barh(range(len(top_idx)), importances[top_idx], align="center")
    plt.yticks(range(len(top_idx)), [feature_names[i] for i in top_idx])
    plt.xlabel("Importance Score")
    plt.title("Top 10 Features Influencing Attrition")
    st.pyplot(plt)

    # -------------------
    # HR Insights
    # -------------------
    st.markdown("## 💡 HR Insights & Recommendations")
    row = input_data.iloc[0]
    insights = generate_hr_insights(row)
    for tip in insights:
        st.write(tip)

# -------------------
# Batch Prediction via CSV Upload
# -------------------
st.markdown("### 📁 Upload CSV for Batch Predictions")
uploaded_file = st.file_uploader("Choose CSV", type="csv")

if uploaded_file is not None:
    df = pd.read_csv(uploaded_file)

    # Drop unused columns
    if "Attrition" in df.columns:
        df = df.drop(columns=["Attrition"])
    if "Employee_ID" in df.columns:
        employee_ids = df["Employee_ID"]
        df = df.drop(columns=["Employee_ID"])
    else:
        employee_ids = pd.Series(range(len(df)))

    # Encode + Scale
    X_encoded = encoder.transform(df)
    X_scaled = scaler.transform(X_encoded)

    df["RF_Prob"] = rf_model.predict_proba(X_scaled)[:, 1]
    df["GB_Prob"] = gb_model.predict_proba(X_scaled)[:, 1]
    df["LR_Prob"] = lr_model.predict_proba(X_scaled)[:, 1]
    df["Avg_Attrition_Risk"] = df[["RF_Prob", "GB_Prob", "LR_Prob"]].mean(axis=1)

    # Add back IDs
    df.insert(0, "Employee_ID", employee_ids)

    st.markdown("#### Attrition Risk Table")
    st.dataframe(df[["Employee_ID", "Avg_Attrition_Risk"]].sort_values(by="Avg_Attrition_Risk", ascending=False))
