import React from "react";
import { FaExclamationTriangle, FaTrash, FaTimes } from "react-icons/fa";

const ConfirmDeleteModal = ({ show, onConfirm, onCancel }) => {
  if (!show) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.warningIconCircle}>
          <FaExclamationTriangle size={28} color="#C62828" />
        </div>

        <h3 style={styles.title}>Confirm Home Visit Deletion</h3>
        <p style={styles.subtitle}>
          Are you sure you want to delete this home visit record? This action cannot be undone and will remove the record from the EHR database.
        </p>

        <div style={styles.buttonRow}>
          <button onClick={onCancel} style={styles.cancelBtn}>
            <FaTimes style={{ marginRight: "6px" }} /> Cancel
          </button>
          <button onClick={onConfirm} style={styles.deleteBtn}>
            <FaTrash style={{ marginRight: "6px" }} /> Yes, Delete Record
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
    padding: "20px"
  },
  modal: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "420px",
    padding: "28px",
    textAlign: "center",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)"
  },
  warningIconCircle: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#FFEBEE",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px auto"
  },
  title: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 8px 0"
  },
  subtitle: {
    fontSize: "13.5px",
    color: "#64748B",
    margin: "0 0 24px 0",
    lineHeight: "1.5"
  },
  buttonRow: {
    display: "flex",
    gap: "12px"
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#E2E8F0",
    color: "#475569",
    border: "none",
    padding: "12px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#D32F2F",
    color: "#ffffff",
    border: "none",
    padding: "12px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(211, 47, 47, 0.25)"
  }
};

export default ConfirmDeleteModal;
