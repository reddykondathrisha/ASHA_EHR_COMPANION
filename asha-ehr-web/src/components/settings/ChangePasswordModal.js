import React, { useState } from "react";
import { FiX, FiLock, FiCheckCircle, FiAlertCircle } from "react-icons/fi";

const ChangePasswordModal = ({ isOpen, onClose, onSave }) => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  // Password strength logic
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: "", color: "#CFD8DC" };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score, text: "Weak", color: "#D32F2F" };
    if (score <= 4) return { score, text: "Moderate", color: "#ED6C02" };
    return { score, text: "Strong", color: "#2E7D32" };
  };

  const strength = getPasswordStrength(newPassword);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!oldPassword) {
      setErrorMsg("Current password is required");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and Confirm password do not match");
      return;
    }

    setErrorMsg("");
    onSave({ oldPassword, newPassword });
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiLock style={{ fontSize: "22px", color: "#1976D2" }} />
            <div>
              <h3 style={styles.title}>Change Login Password</h3>
              <p style={styles.subtitle}>Update security credentials for your ASHA account</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {errorMsg && (
          <div style={styles.errorBox}>
            <FiAlertCircle style={{ marginRight: 6 }} /> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Current Password *</label>
            <input
              type="password"
              placeholder="Enter current password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>New Password *</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={styles.input}
              required
            />

            {newPassword && (
              <div style={styles.strengthMeter}>
                <span style={{ fontSize: "12px", color: strength.color, fontWeight: "700" }}>
                  Strength: {strength.text}
                </span>
                <div style={styles.barTrack}>
                  <div
                    style={{
                      ...styles.barFill,
                      width: `${(strength.score / 5) * 100}%`,
                      backgroundColor: strength.color,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Confirm New Password *</label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{
                ...styles.input,
                borderColor:
                  confirmPassword && confirmPassword !== newPassword
                    ? "#D32F2F"
                    : "#CFD8DC",
              }}
              required
            />
            {confirmPassword && confirmPassword === newPassword && (
              <span style={styles.matchText}>
                <FiCheckCircle style={{ marginRight: 4 }} /> Passwords match!
              </span>
            )}
          </div>

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.saveBtn}>
              <FiLock style={{ marginRight: 6 }} /> Update Password
            </button>
          </div>
        </form>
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
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
  },
  modal: {
    background: "#FFFFFF",
    borderRadius: "16px",
    width: "90%",
    maxWidth: "460px",
    padding: "24px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  subtitle: {
    fontSize: "12px",
    color: "#78909C",
    margin: "2px 0 0 0",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "22px",
    color: "#90A4AE",
    cursor: "pointer",
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "14px",
    display: "flex",
    alignItems: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F",
    marginBottom: "6px",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
  },
  strengthMeter: {
    marginTop: "6px",
  },
  barTrack: {
    height: "5px",
    backgroundColor: "#ECEFF1",
    borderRadius: "3px",
    marginTop: "4px",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    transition: "width 0.3s ease",
  },
  matchText: {
    fontSize: "12px",
    color: "#2E7D32",
    fontWeight: "600",
    marginTop: "4px",
    display: "flex",
    alignItems: "center",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "8px",
  },
  cancelBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#546E7A",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  saveBtn: {
    padding: "9px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default ChangePasswordModal;
