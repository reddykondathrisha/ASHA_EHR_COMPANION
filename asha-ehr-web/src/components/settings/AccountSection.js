import React, { useState, useEffect } from "react";
import { FiLock, FiMail, FiPhone, FiSave, FiCheckCircle } from "react-icons/fi";

const AccountSection = ({
  profile = {},
  onOpenChangePassword,
  onSaveAccountDetails,
}) => {
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setEmail(profile.email || "");
    setPhone(profile.phone || "");
  }, [profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg("Please enter a valid email address");
      return;
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (phone && digitsOnly.length !== 10) {
      setErrorMsg("Mobile number must contain exactly 10 digits");
      return;
    }

    onSaveAccountDetails({ email: email.trim(), phone: digitsOnly || phone.trim() });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div style={styles.card} className="no-print">
      <div style={styles.cardHeader}>
        <div style={styles.titleGroup}>
          <FiLock style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>2. Account Security & Contact Settings</h3>
        </div>
      </div>

      <div style={styles.body}>
        {/* Quick Password Change Action */}
        <div style={styles.passwordBanner}>
          <div>
            <h4 style={styles.bannerTitle}>Account Access Password</h4>
            <p style={styles.bannerSub}>
              Ensure your ASHA login credentials are secure. Change password regularly.
            </p>
          </div>
          <button style={styles.passBtn} onClick={onOpenChangePassword}>
            <FiLock style={{ marginRight: 6 }} /> Change Password
          </button>
        </div>

        {/* Contact Information Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <h4 style={styles.sectionSub}>Update Account Contact Information</h4>

          {errorMsg && (
            <div style={{ color: "#D32F2F", fontSize: 13, fontWeight: "600", marginBottom: 12 }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <div style={styles.grid2}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiMail style={{ marginRight: 6, color: "#1976D2" }} /> Account Email Address
              </label>
              <input
                type="email"
                placeholder="Enter account email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiPhone style={{ marginRight: 6, color: "#1976D2" }} /> Registered Mobile Number
              </label>
              <input
                type="text"
                placeholder="Enter 10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.footerRow}>
            {isSaved && (
              <span style={styles.successMsg}>
                <FiCheckCircle style={{ marginRight: 4 }} /> Account contact saved!
              </span>
            )}
            <button type="submit" style={styles.saveBtn}>
              <FiSave style={{ marginRight: 6 }} /> Save Account Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    marginBottom: "24px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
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
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  passwordBanner: {
    backgroundColor: "#E3F2FD",
    padding: "16px 20px",
    borderRadius: "10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    borderLeft: "4px solid #1976D2",
  },
  bannerTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  bannerSub: {
    fontSize: "13px",
    color: "#546E7A",
    margin: 0,
  },
  passBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  form: {
    backgroundColor: "#FAFAFA",
    padding: "18px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  sectionSub: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: "0 0 14px 0",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "16px",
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
    display: "flex",
    alignItems: "center",
  },
  input: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FFFFFF",
    outline: "none",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "12px",
  },
  successMsg: {
    color: "#2E7D32",
    fontSize: "13px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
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

export default AccountSection;
