import React, { useState, useEffect } from "react";
import { FiX, FiSave, FiUser, FiMail, FiPhone, FiMapPin, FiCamera, FiTrash2 } from "react-icons/fi";
import { API_BASE_URL } from "../../config";

const getAvatarUrl = (img) => {
  if (!img) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) return img;
  const path = img.startsWith("/") ? img : `/${img}`;
  return `${API_BASE_URL}${path}`;
};

const EditProfileModal = ({ isOpen, profile = {}, onClose, onSave }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("");
  const [phc, setPhc] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [isDelete, setIsDelete] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
      setVillage(profile.village || "");
      setDistrict(profile.district || "");
      setPhc(profile.phc || "");
      setProfileImage(profile.profileImage || profile.profilePhotoUrl || "");
      setIsDelete(false);
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
        setIsDelete(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    if (window.confirm("Are you sure you want to delete your profile photo?")) {
      setProfileImage("");
      setIsDelete(true);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      fullName,
      email,
      phone,
      village,
      district,
      phc,
      profileImage,
      isDelete,
    });
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiUser style={{ fontSize: "22px", color: "#1976D2" }} />
            <div>
              <h3 style={styles.title}>Edit ASHA Worker Profile</h3>
              <p style={styles.subtitle}>Update employee demographics and sub-center info</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.avatarSection}>
            <img
              src={getAvatarUrl(profileImage)}
              alt="Avatar Preview"
              style={styles.avatarPreview}
            />
            <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
              <label style={styles.uploadBtn}>
                <FiCamera style={{ marginRight: 6 }} /> Change Avatar
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: "none" }}
                />
              </label>
              {profileImage && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "20px",
                    backgroundColor: "#FFEBEE",
                    color: "#D32F2F",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center"
                  }}
                >
                  <FiTrash2 style={{ marginRight: 4 }} /> Remove
                </button>
              )}
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiUser style={styles.icon} /> ASHA Worker Full Name
              </label>
              <input
                type="text"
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiPhone style={styles.icon} /> Mobile Phone Number
              </label>
              <input
                type="text"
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
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiMapPin style={styles.icon} /> Primary Health Center (PHC)
              </label>
              <input
                type="text"
                value={phc}
                onChange={(e) => setPhc(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.saveBtn}>
              <FiSave style={{ marginRight: 6 }} /> Save Profile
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
    maxWidth: "600px",
    padding: "24px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
  },
  header: {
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
    fontSize: "18px",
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
  form: {
    display: "flex",
    flexDirection: "column",
  },
  avatarSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "20px",
  },
  avatarPreview: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #1976D2",
    marginBottom: "10px",
  },
  uploadBtn: {
    padding: "6px 14px",
    borderRadius: "20px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
    marginBottom: "20px",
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
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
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

export default EditProfileModal;
