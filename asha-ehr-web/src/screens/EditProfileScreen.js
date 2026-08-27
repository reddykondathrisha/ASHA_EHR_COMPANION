import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import Toast from "../components/reports/Toast";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCamera,
  FiSave,
  FiArrowLeft,
  FiLoader,
} from "react-icons/fi";

function EditProfileScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [fullName, setFullName] = useState(
    localStorage.getItem("fullName") || "ASHA Worker"
  );
  const [email, setEmail] = useState("asha.worker@nhm.gov.in");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [village, setVillage] = useState(
    localStorage.getItem("village") || "Sakibanda Sub-Center"
  );
  const [district, setDistrict] = useState("Rural Division");
  const [profileImage, setProfileImage] = useState(
    localStorage.getItem("profileImage") || ""
  );

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await axios.put(`${API_BASE_URL}/update-profile`, {
        workerId,
        fullName,
        email,
        phone,
        village,
        district,
        profileImage,
      });

      localStorage.setItem("fullName", fullName);
      localStorage.setItem("village", village);
      if (profileImage) localStorage.setItem("profileImage", profileImage);

      showToast("Profile Updated Successfully!", "success");
      setTimeout(() => navigate("/profile"), 1000);
    } catch (error) {
      console.error(error);
      showToast("Update Failed. Please check connection.", "error");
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
        <button style={styles.backBtn} onClick={() => navigate("/profile")}>
          <FiArrowLeft style={{ marginRight: 6 }} /> Back to Profile
        </button>

        <h2 style={styles.title}>Edit ASHA Worker Profile</h2>

        <div style={styles.avatarWrapper}>
          <img
            src={
              profileImage ||
              "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            }
            alt="profile"
            style={styles.image}
          />
          <label style={styles.uploadBadge}>
            <FiCamera style={{ marginRight: 4 }} /> Change Avatar
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <form onSubmit={handleUpdate} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              <FiUser style={styles.icon} /> Full Name
            </label>
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              <FiMail style={styles.icon} /> Email Address
            </label>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              <FiPhone style={styles.icon} /> Mobile Number
            </label>
            <input
              type="text"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              <FiMapPin style={styles.icon} /> Village / Sub-Center
            </label>
            <input
              type="text"
              placeholder="Village Name"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              <FiMapPin style={styles.icon} /> District / Block
            </label>
            <input
              type="text"
              placeholder="District Name"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              style={styles.input}
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? (
              <>
                <FiLoader style={{ animation: "spin 1s linear infinite", marginRight: 8 }} />
                Updating Profile...
              </>
            ) : (
              <>
                <FiSave style={{ marginRight: 8 }} /> Update Profile
              </>
            )}
          </button>
        </form>
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    paddingBottom: "90px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    width: "480px",
    maxWidth: "100%",
    padding: "32px",
    borderRadius: "16px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.06)",
    border: "1px solid #ECEFF1",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    marginBottom: "12px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    color: "#0D47A1",
    fontSize: "22px",
    fontWeight: "700",
    margin: "0 0 20px 0",
    textAlign: "center",
  },
  avatarWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "20px",
  },
  image: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    marginBottom: "10px",
    objectFit: "cover",
    border: "3px solid #1976D2",
  },
  uploadBadge: {
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "4px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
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
    fontSize: "12px",
    fontWeight: "600",
    color: "#37474F",
    marginBottom: "4px",
    display: "flex",
    alignItems: "center",
  },
  icon: {
    marginRight: "4px",
    color: "#1976D2",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#1976D2",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "10px",
  },
};

export default EditProfileScreen;
