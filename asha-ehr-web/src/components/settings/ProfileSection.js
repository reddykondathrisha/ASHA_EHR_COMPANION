import React from "react";
import {
  FiUser,
  FiCreditCard,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEdit3,
  FiAward,
} from "react-icons/fi";

import { API_BASE_URL } from "../../config";

const getAvatarSrc = (img) => {
  if (!img) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) return img;
  const path = img.startsWith("/") ? img : `/${img}`;
  return `${API_BASE_URL}${path}`;
};

const ProfileSection = ({ profile = {}, onOpenEditModal }) => {
  const avatarUrl = getAvatarSrc(profile.profileImage || profile.profilePhotoUrl);

  return (
    <div style={styles.card} className="no-print">
      <div style={styles.cardHeader}>
        <div style={styles.titleGroup}>
          <FiUser style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>1. ASHA Worker Profile</h3>
        </div>

        <button style={styles.editBtn} onClick={onOpenEditModal}>
          <FiEdit3 style={{ marginRight: 6 }} /> Edit Profile
        </button>
      </div>

      <div style={styles.profileBody}>
        <div style={styles.avatarCol}>
          <img
            src={avatarUrl}
            alt="Profile Avatar"
            style={styles.avatarImg}
          />
          <h4 style={styles.workerName}>{profile.fullName || "—"}</h4>
          <span style={styles.roleBadge}>
            <FiAward style={{ marginRight: 4 }} /> {profile.role ? `${profile.role} HEALTH WORKER` : "Accredited Social Health Activist"}
          </span>

          {profile.isOfflinePending ? (
            <span style={{
              marginTop: "8px",
              backgroundColor: "#FFF3E0",
              color: "#E65100",
              padding: "4px 8px",
              borderRadius: "8px",
              fontSize: "10px",
              fontWeight: "700",
              textAlign: "center"
            }}>
              {navigator.onLine ? "Photo waiting for Sync Now." : "Photo saved on device. Waiting to synchronize."}
            </span>
          ) : (
            <span style={{
              marginTop: "8px",
              backgroundColor: "#E8F5E9",
              color: "#2E7D32",
              padding: "4px 8px",
              borderRadius: "8px",
              fontSize: "10px",
              fontWeight: "700",
              textAlign: "center"
            }}>
              Profile photo synchronized
            </span>
          )}
        </div>

        <div style={styles.detailsGrid}>
          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiCreditCard style={styles.icon} /> Employee ID / Worker ID
            </span>
            <span style={styles.value}>{profile.workerId || "—"}</span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiMail style={styles.icon} /> Email Address
            </span>
            <span style={styles.value}>{profile.email || "Not Provided"}</span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiPhone style={styles.icon} /> Mobile Phone Number
            </span>
            <span style={styles.value}>{profile.phone || "Not Provided"}</span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiMapPin style={styles.icon} /> Sub-Center / Village
            </span>
            <span style={styles.value}>{profile.village || "—"}</span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiMapPin style={styles.icon} /> District / Block
            </span>
            <span style={styles.value}>{profile.district || "—"}</span>
          </div>

          <div style={styles.detailItem}>
            <span style={styles.label}>
              <FiAward style={styles.icon} /> Health System Jurisdiction (PHC)
            </span>
            <span style={styles.value}>{profile.phc || "—"}</span>
          </div>
        </div>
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
  editBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.25)",
  },
  profileBody: {
    display: "flex",
    alignItems: "flex-start",
    gap: "32px",
    flexWrap: "wrap",
  },
  avatarCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "180px",
  },
  avatarImg: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "4px solid #E3F2FD",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "12px",
  },
  workerName: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: "0 0 6px 0",
    textAlign: "center",
  },
  roleBadge: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    textAlign: "center",
  },
  detailsGrid: {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    backgroundColor: "#FAFAFA",
    padding: "18px",
    borderRadius: "12px",
    border: "1px solid #ECEFF1",
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    marginBottom: "3px",
  },
  icon: {
    marginRight: "6px",
    color: "#1976D2",
  },
  value: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#263238",
  },
};

export default ProfileSection;
