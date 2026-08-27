import React from "react";
import { FiHelpCircle, FiX } from "react-icons/fi";

const ConfirmModal = (props) => {
  const {
    show,
    isOpen,
    title,
    message,
    confirmText = "Confirm",
    onConfirm,
    onClose,
    onCancel,
  } = props;

  const visible = show !== undefined ? Boolean(show) : Boolean(isOpen);
  const handleDismiss = onClose || onCancel || (() => {});

  if (!visible) return null;

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal} className="mobile-full-modal">
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiHelpCircle style={styles.icon} />
            <h3 style={styles.title}>{title}</h3>
          </div>
          <button style={styles.closeBtn} onClick={handleDismiss}>
            <FiX />
          </button>
        </div>

        <div style={styles.body}>
          <p style={styles.message}>{message}</p>
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={handleDismiss}>
            Cancel
          </button>
          <button
            style={styles.confirmBtn}
            onClick={() => {
              if (onConfirm) onConfirm();
              handleDismiss();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    backdropFilter: "blur(3px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
  },
  modal: {
    background: "#FFFFFF",
    borderRadius: "14px",
    width: "90%",
    maxWidth: "440px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    animation: "scaleUp 0.2s ease",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  icon: {
    fontSize: "24px",
    color: "#1976D2",
  },
  title: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "20px",
    color: "#90A4AE",
    cursor: "pointer",
  },
  body: {
    marginBottom: "20px",
  },
  message: {
    fontSize: "14px",
    color: "#455A64",
    lineHeight: "1.5",
    margin: 0,
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },
  cancelBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#546E7A",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  confirmBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
  },
};

export default ConfirmModal;
