import React from "react";

import BottomNav from "../components/BottomNav";

function FamilyHealthScreen() {
  const families = [
    {
      family: "Ramesh Family",
      village: "Sakibanda",
      members: 5,
      condition: "Normal",
    },

    {
      family: "Lakshmi Family",
      village: "Kothapalli",
      members: 4,
      condition: "High Risk",
    },

    {
      family: "Ravi Family",
      village: "Ramapuram",
      members: 6,
      condition: "Under Monitoring",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Family Health Records 👨‍👩‍👧</h1>

      {families.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.family}</h3>

          <p>Village: {item.village}</p>

          <p>Family Members: {item.members}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.condition === "Normal"
                  ? "#28a745"
                  : item.condition === "High Risk"
                    ? "#ff4d4f"
                    : "#ff9800",
            }}
          >
            {item.condition}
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

export default FamilyHealthScreen;
