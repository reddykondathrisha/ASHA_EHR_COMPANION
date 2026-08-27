import React from "react";

import BottomNav from "../components/BottomNav";

function NutritionScreen() {
  const nutritionData = [
    {
      child: "Rahul",
      village: "Sakibanda",
      bmi: "18.5",
      status: "Healthy",
    },

    {
      child: "Anjali",
      village: "Kothapalli",
      bmi: "14.2",
      status: "Malnutrition",
    },

    {
      child: "Kiran",
      village: "Ramapuram",
      bmi: "16.1",
      status: "Underweight",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Nutrition Monitoring 🍎</h1>

      {nutritionData.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.child}</h3>

          <p>Village: {item.village}</p>

          <p>BMI: {item.bmi}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Healthy"
                  ? "#28a745"
                  : item.status === "Malnutrition"
                    ? "#ff4d4f"
                    : "#ff9800",
            }}
          >
            {item.status}
          </div>
        </div>
      ))}

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    padding: "20px",
    paddingBottom: "100px",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    marginBottom: "25px",
  },

  card: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "18px",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
  },

  status: {
    marginTop: "15px",
    color: "white",
    padding: "8px 14px",
    borderRadius: "10px",
    display: "inline-block",
    fontWeight: "bold",
  },
};

export default NutritionScreen;
