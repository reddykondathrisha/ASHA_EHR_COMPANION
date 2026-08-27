import React from "react";

import BottomNav from "../components/BottomNav";

function HealthEducationScreen() {
  const education = [
    {
      title: "Dengue Prevention",
      description:
        "Keep surroundings clean and avoid stagnant water to prevent mosquito breeding.",
    },

    {
      title: "Maternal Healthcare",
      description:
        "Pregnant women should attend regular ANC checkups and maintain proper nutrition.",
    },

    {
      title: "Vaccination Awareness",
      description:
        "Ensure all children receive timely vaccinations for disease prevention.",
    },

    {
      title: "Nutrition Education",
      description:
        "Balanced diets with fruits, vegetables, and proteins improve child health.",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Health Education & Awareness 📚</h1>

      {education.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.title}</h3>

          <p>{item.description}</p>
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
    lineHeight: "1.8",
  },
};

export default HealthEducationScreen;
