import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import ProfileSection from "../components/settings/ProfileSection";
import AccountSection from "../components/settings/AccountSection";
import SecuritySection from "../components/settings/SecuritySection";
import EditProfileModal from "../components/settings/EditProfileModal";
import ChangePasswordModal from "../components/settings/ChangePasswordModal";
import ConfirmModal from "../components/reports/ConfirmModal";
import Toast from "../components/reports/Toast";
import { FiArrowLeft } from "react-icons/fi";

function ProfileScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [profile, setProfile] = useState({
    fullName: localStorage.getItem("fullName") || "ASHA Worker",
    village: localStorage.getItem("village") || "Sakibanda Sub-Center",
    workerId: workerId,
    email: "asha.worker@nhm.gov.in",
    phone: "+91 98765 43210",
    district: "Rural Division",
    profileImage: localStorage.getItem("profileImage") || "",
  });

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [changePassModalOpen, setChangePassModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchProfile = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/profile/${workerId}`);
      if (response.data && response.data.workerId) {
        setProfile((prev) => ({
          ...prev,
          ...response.data,
        }));
      }
    } catch (error) {
      console.log(error);
    }
  }, [workerId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateProfile = async (updatedData) => {
    try {
      const payload = {
        workerId,
        ...updatedData,
      };

      await axios.put(`${API_BASE_URL}/update-profile`, payload);

      setProfile((prev) => ({ ...prev, ...updatedData }));
      localStorage.setItem("fullName", updatedData.fullName);
      localStorage.setItem("village", updatedData.village);
      if (updatedData.profileImage) {
        localStorage.setItem("profileImage", updatedData.profileImage);
      }

      showToast("Profile Updated Successfully!", "success");
      setEditModalOpen(false);
    } catch (error) {
      console.error(error);
      showToast("Failed to Update Profile", "error");
    }
  };

  const handleChangePassword = async ({ oldPassword, newPassword }) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/change-password`, {
        workerId,
        oldPassword,
        newPassword,
      });

      if (response.data.message?.toLowerCase().includes("success")) {
        showToast("Password Changed Successfully!", "success");
        setChangePassModalOpen(false);
      } else {
        showToast(response.data.message || "Password change failed.", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Error changing password. Verify current password.", "error");
    }
  };

  const handleConfirmLogout = () => {
    localStorage.clear();
    showToast("Logged out successfully.", "info");
    setTimeout(() => navigate("/", { replace: true }), 800);
  };

  return (
    <div style={styles.container}>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <div style={styles.mainWrapper}>
        <div style={styles.headerRow}>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Dashboard
          </button>
          <h1 style={styles.title}>👤 ASHA Health Worker Account Profile</h1>
        </div>

        <ProfileSection
          profile={profile}
          onOpenEditModal={() => setEditModalOpen(true)}
        />

        <AccountSection
          profile={profile}
          onOpenChangePassword={() => setChangePassModalOpen(true)}
          onSaveAccountDetails={(details) => handleUpdateProfile(details)}
        />

        <SecuritySection
          workerId={workerId}
          onOpenChangePassword={() => setChangePassModalOpen(true)}
          onOpenLogoutConfirm={() => setLogoutModalOpen(true)}
        />
      </div>

      <EditProfileModal
        isOpen={editModalOpen}
        profile={profile}
        onClose={() => setEditModalOpen(false)}
        onSave={handleUpdateProfile}
      />

      <ChangePasswordModal
        isOpen={changePassModalOpen}
        onClose={() => setChangePassModalOpen(false)}
        onSave={handleChangePassword}
      />

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Confirm Account Logout"
        message="Are you sure you want to log out of your session?"
        confirmText="Yes, Logout Now"
        onConfirm={handleConfirmLogout}
        onClose={() => setLogoutModalOpen(false)}
      />

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    paddingBottom: "90px",
  },
  mainWrapper: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  headerRow: {
    marginBottom: "20px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    marginBottom: "8px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    color: "#0D47A1",
    fontSize: "24px",
    fontWeight: "700",
    margin: 0,
  },
};

export default ProfileScreen;
