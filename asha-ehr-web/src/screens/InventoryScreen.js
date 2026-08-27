import React from "react";

import BottomNav from "../components/BottomNav";

function InventoryScreen() {
  const inventory = [
    {
      item: "Paracetamol",
      quantity: 120,
      status: "Available",
    },

    {
      item: "Polio Vaccine",
      quantity: 15,
      status: "Low Stock",
    },

    {
      item: "Iron Tablets",
      quantity: 200,
      status: "Available",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Healthcare Inventory 💊</h1>

      {inventory.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.item}</h3>

          <p>Quantity: {item.quantity}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Available" ? "#28a745" : "#ff9800",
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

export default InventoryScreen;
