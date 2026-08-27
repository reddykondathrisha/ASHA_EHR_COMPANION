import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { FiLock, FiCheckCircle, FiEye, FiEyeOff, FiShield, FiKey } from "react-icons/fi";
import Toast from "../components/ui/Toast";

function ChangePasswordScreen() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "Content-Type": "application/json",
      },
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 6) {
      setToast({
        message: "New password must be at least 6 characters long.",
        type: "error",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setToast({
        message: "New password and Confirm password do not match.",
        type: "error",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/change-password`,
        { oldPassword, newPassword },
        getAuthHeaders()
      );

      setToast({
        message: response.data.message || "Password changed successfully!",
        type: "success",
      });

      localStorage.setItem("firstLogin", "false");

      setTimeout(() => {
        const userRole = localStorage.getItem("role") || "worker";
        if (userRole === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      }, 1200);
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to update password. Please verify current password.";
      setToast({ message: errorMsg, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconCircle}>
            <FiShield size={32} color="#1976D2" />
          </div>
          <h2 style={styles.title}>Change Password</h2>
          <p style={styles.subtitle}>
            Welcome to <strong>ASHA EHR Companion</strong>! For security reasons, please enter your temporary password and create a new permanent password.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Old Password */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Old / Temporary Password *</label>
            <div style={styles.passwordWrapper}>
              <FiKey style={styles.inputIcon} />
              <input
                type={showOldPassword ? "text" : "password"}
                placeholder="Enter current or temporary password..."
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button
                type="button"
                style={styles.eyeBtn}
                onClick={() => setShowOldPassword(!showOldPassword)}
              >
                {showOldPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div style={styles.formGroup}>
            <label style={styles.label}>New Password *</label>
            <div style={styles.passwordWrapper}>
              <FiLock style={styles.inputIcon} />
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter new password (min. 6 characters)..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button
                type="button"
                style={styles.eyeBtn}
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm New Password *</label>
            <div style={styles.passwordWrapper}>
              <FiLock style={styles.inputIcon} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter new password to confirm..."
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button
                type="button"
                style={styles.eyeBtn}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" style={styles.submitBtn} disabled={loading}>
            <FiCheckCircle style={{ marginRight: 8 }} />
            {loading ? "Updating Password..." : "Update Password & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "36px",
    maxWidth: "480px",
    width: "100%",
    boxShadow: "0 8px 32px rgba(13, 71, 161, 0.08)",
    borderTop: "6px solid #1976D2",
  },
  header: {
    textAlign: "center",
    marginBottom: "24px",
  },
  iconCircle: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px auto",
  },
  title: {
    margin: "0 0 8px 0",
    color: "#0D47A1",
    fontSize: "22px",
    fontWeight: "800",
  },
  subtitle: {
    margin: 0,
    color: "#546E7A",
    fontSize: "13px",
    lineHeight: "1.5",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },
  passwordWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    color: "#78909C",
    fontSize: "18px",
  },
  input: {
    width: "100%",
    padding: "12px 42px 12px 42px",
    borderRadius: "10px",
    border: "1.5px solid #CFD8DC",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  eyeBtn: {
    position: "absolute",
    right: "12px",
    background: "none",
    border: "none",
    color: "#78909C",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
  },
  submitBtn: {
    marginTop: "8px",
    padding: "14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
  },
};

export default ChangePasswordScreen;
