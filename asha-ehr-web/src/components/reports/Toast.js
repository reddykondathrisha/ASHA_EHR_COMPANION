import React, { useEffect } from "react";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

const Toast = ({ message, type = "success", onClose, duration = 4000 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const typeStyles = {
    success: {
      bgColor: "#E8F5E9",
      borderColor: "#2E7D32",
      color: "#1B5E20",
      icon: <FiCheckCircle style={{ fontSize: "18px", marginRight: "8px", color: "#2E7D32" }} />,
    },
    error: {
      bgColor: "#FFEBEE",
      borderColor: "#D32F2F",
      color: "#C62828",
      icon: <FiAlertCircle style={{ fontSize: "18px", marginRight: "8px", color: "#D32F2F" }} />,
    },
    info: {
      bgColor: "#E3F2FD",
      borderColor: "#1976D2",
      color: "#0D47A1",
      icon: <FiInfo style={{ fontSize: "18px", marginRight: "8px", color: "#1976D2" }} />,
    },
  };

  const styleConfig = typeStyles[type] || typeStyles.info;

  return (
    <div
      style={{
        ...styles.toastContainer,
        backgroundColor: styleConfig.bgColor,
        borderLeft: `5px solid ${styleConfig.borderColor}`,
        color: styleConfig.color,
      }}
      className="no-print"
    >
      <div style={styles.content}>
        {styleConfig.icon}
        <span style={styles.messageText}>{message}</span>
      </div>
      <button style={styles.closeBtn} onClick={onClose}>
        <FiX />
      </button>
    </div>
  );
};

const styles = {
  toastContainer: {
    position: "fixed",
    top: "24px",
    right: "24px",
    zIndex: 9999,
    padding: "12px 18px",
    borderRadius: "8px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minWidth: "280px",
    maxWidth: "420px",
    animation: "fadeIn 0.3s ease",
  },
  content: {
    display: "flex",
    alignItems: "center",
  },
  messageText: {
    fontSize: "14px",
    fontWeight: "600",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "16px",
    color: "inherit",
    cursor: "pointer",
    marginLeft: "12px",
    display: "flex",
    alignItems: "center",
  },
};

export default Toast;
