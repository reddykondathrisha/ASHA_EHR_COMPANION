import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import BottomNav from "../components/BottomNav";
import SettingsHeader from "../components/settings/SettingsHeader";
import ProfileSection from "../components/settings/ProfileSection";
import AccountSection from "../components/settings/AccountSection";
import SecuritySection from "../components/settings/SecuritySection";
import HelpSupportSection from "../components/settings/HelpSupportSection";
import EditProfileModal from "../components/settings/EditProfileModal";
import ChangePasswordModal from "../components/settings/ChangePasswordModal";
import ConfirmModal from "../components/reports/ConfirmModal";
import Toast from "../components/reports/Toast";

import { saveOfflineRecord, getPendingRecords } from "../utils/indexedDBStorage";

function SettingsScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "";

  const [activeTab, setActiveTab] = useState("all");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [changePassModalOpen, setChangePassModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const authConfig = getAuthHeaders();
      const targetWorkerId = localStorage.getItem("workerId") || "";

      let response;
      if (navigator.onLine) {
        try {
          response = await axios.get(`${API_BASE_URL}/api/profile?worker_id=${targetWorkerId}`, authConfig);
        } catch (e1) {
          response = await axios.get(`${API_BASE_URL}/profile/${targetWorkerId}`, authConfig);
        }
      }

      const pendingPhotoRecords = await getPendingRecords("PROFILE_PHOTO");
      const hasPendingPhoto = pendingPhotoRecords && pendingPhotoRecords.length > 0;

      if (response && response.data && (response.data.workerId || response.data.email || response.data.fullName)) {
        const data = response.data;
        const profObj = {
          fullName: data.fullName || data.name || "ASHA Worker",
          workerId: data.workerId || targetWorkerId || "ASH-1001",
          email: data.email || "",
          phone: data.phone || data.mobileNumber || "",
          village: data.village || data.subCenter || "",
          district: data.district || data.block || "",
          phc: data.phc || data.jurisdiction || "Primary Health Center",
          role: data.role || "WORKER",
          profileImage: hasPendingPhoto ? (pendingPhotoRecords[0].payload?.profileImage || localStorage.getItem("profileImage") || "") : (data.profileImage || data.profilePhoto || ""),
          isOfflinePending: hasPendingPhoto
        };
        setProfile(profObj);
        localStorage.setItem("fullName", profObj.fullName);
        localStorage.setItem("workerId", profObj.workerId);
        if (profObj.village) localStorage.setItem("village", profObj.village);
        if (profObj.profileImage) localStorage.setItem("profileImage", profObj.profileImage);
      } else {
        // Fallback for offline load
        const localImg = localStorage.getItem("profileImage") || "";
        const localName = localStorage.getItem("fullName") || "ASHA Worker";
        const localVillage = localStorage.getItem("village") || "";
        setProfile({
          fullName: localName,
          workerId: targetWorkerId || "ASH-1001",
          email: "asha.worker@nhm.gov.in",
          phone: "+91 98765 43210",
          village: localVillage || "Sub-Center",
          district: "District Division",
          phc: "Primary Health Center",
          role: "WORKER",
          profileImage: localImg,
          isOfflinePending: hasPendingPhoto
        });
      }
    } catch (error) {
      console.error("Profile fetch error:", error);
      setErrorMsg("Unable to load profile. Please check network connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();

    const handleProfileUpdateEvent = () => {
      fetchProfile();
    };

    window.addEventListener("profile-updated", handleProfileUpdateEvent);
    window.addEventListener("realtime-sync", handleProfileUpdateEvent);
    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdateEvent);
      window.removeEventListener("realtime-sync", handleProfileUpdateEvent);
    };
  }, [fetchProfile]);

  const handleUpdateProfile = async (updatedData) => {
    try {
      const targetWorkerId = localStorage.getItem("workerId") || profile?.workerId || "ASH-1001";
      const authConfig = getAuthHeaders();
      const isOnline = navigator.onLine;

      if (isOnline) {
        if (updatedData.isDelete) {
          try {
            await axios.delete(`${API_BASE_URL}/worker/profile/photo?worker_id=${targetWorkerId}`, authConfig);
          } catch (delErr) {
            await axios.delete(`${API_BASE_URL}/api/profile/photo?worker_id=${targetWorkerId}`, authConfig);
          }
          updatedData.profileImage = "";
        } else if (updatedData.profileImage && updatedData.profileImage.startsWith("data:image")) {
          try {
            const photoRes = await axios.post(
              `${API_BASE_URL}/worker/profile/photo`,
              { workerId: targetWorkerId, profileImage: updatedData.profileImage },
              authConfig
            );
            if (photoRes.data && photoRes.data.profilePhotoUrl) {
              updatedData.profileImage = photoRes.data.profilePhotoUrl;
            }
          } catch (photoErr) {
            console.warn("Direct photo upload failed, using full update fallback", photoErr);
          }
        }

        const payload = {
          workerId: targetWorkerId,
          ...updatedData,
        };

        let res;
        try {
          res = await axios.put(`${API_BASE_URL}/api/profile`, payload, authConfig);
        } catch (e1) {
          res = await axios.put(`${API_BASE_URL}/update-profile`, payload, authConfig);
        }

        setProfile((prev) => ({ ...prev, ...updatedData, isOfflinePending: false }));
        if (updatedData.fullName) localStorage.setItem("fullName", updatedData.fullName);
        if (updatedData.village) localStorage.setItem("village", updatedData.village);
        localStorage.setItem("profileImage", updatedData.profileImage || "");

        window.dispatchEvent(new CustomEvent("profile-updated", { detail: updatedData }));
        showToast(res?.data?.message || "Profile updated & synchronized successfully!", "success");
        setEditModalOpen(false);
      } else {
        // Offline path
        await saveOfflineRecord({
          category: "PROFILE_PHOTO",
          entity_type: "PROFILE_PHOTO",
          endpoint: `${API_BASE_URL}/sync`,
          operation: updatedData.isDelete ? "DELETE" : "CREATE",
          payload: {
            workerId: targetWorkerId,
            profileImage: updatedData.profileImage,
            imageBase64: updatedData.profileImage,
            isDelete: !!updatedData.isDelete,
          },
          title: "Profile Photo Update",
          patientName: updatedData.fullName || "Worker Profile",
          recordId: targetWorkerId,
        });

        setProfile((prev) => ({
          ...prev,
          ...updatedData,
          isOfflinePending: true,
        }));

        if (updatedData.fullName) localStorage.setItem("fullName", updatedData.fullName);
        if (updatedData.village) localStorage.setItem("village", updatedData.village);
        localStorage.setItem("profileImage", updatedData.profileImage || "");

        window.dispatchEvent(new CustomEvent("profile-updated", { detail: updatedData }));
        showToast("Photo saved on device. Waiting to synchronize.", "info");
        setEditModalOpen(false);
      }
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.detail || "Failed to Update Profile", "error");
    }
  };

  const handleSaveContact = async ({ email, phone }) => {
    try {
      const targetWorkerId = localStorage.getItem("workerId") || profile?.workerId;
      const authConfig = getAuthHeaders();

      const response = await axios.put(`${API_BASE_URL}/api/profile/contact`, {
        workerId: targetWorkerId,
        email,
        phone,
      }, authConfig);

      setProfile((prev) => ({ ...prev, email, phone }));
      window.dispatchEvent(new CustomEvent("profile-updated", { detail: { email, phone } }));
      showToast(response.data?.message || "Account Contact Details Saved Successfully!", "success");
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.detail || "Failed to save contact information.", "error");
    }
  };

  const handleChangePassword = async ({ oldPassword, newPassword }) => {
    try {
      const targetWorkerId = localStorage.getItem("workerId") || profile?.workerId;
      const authConfig = getAuthHeaders();

      const response = await axios.put(`${API_BASE_URL}/api/change-password`, {
        workerId: targetWorkerId,
        oldPassword,
        newPassword,
      }, authConfig);

      showToast(response.data?.message || "Password Changed Successfully!", "success");
      setChangePassModalOpen(false);
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.detail || error.response?.data?.message || "Error changing password. Verify current password.";
      showToast(msg, "error");
    }
  };

  const handleConfirmLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.dispatchEvent(new Event("profile-updated"));
    showToast("Logged out successfully.", "info");
    setTimeout(() => navigate("/login", { replace: true }), 600);
  };

  return (
    <div style={styles.container}>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <div style={styles.mainWrapper}>
        <SettingsHeader
          workerId={profile?.workerId || workerId}
          workerName={profile?.fullName || "ASHA Worker"}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          profileImage={profile?.profileImage}
        />

        {loading && !profile && !errorMsg ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#1976D2", fontWeight: "700" }}>
            <FiRefreshCw className="spin-animation" style={{ fontSize: 28, marginBottom: 8 }} />
            <div>Loading worker profile from MongoDB...</div>
          </div>
        ) : errorMsg ? (
          <div style={styles.errorBox}>
            <FiAlertTriangle style={{ fontSize: 32, color: "#D32F2F", marginBottom: 8 }} />
            <h3 style={{ color: "#D32F2F", margin: "0 0 4px 0" }}>Unable to load profile</h3>
            <p style={{ fontSize: 13, color: "#546E7A", margin: "0 0 16px 0" }}>{errorMsg}</p>
            <button style={styles.retryBtn} onClick={fetchProfile}>
              <FiRefreshCw style={{ marginRight: 6 }} /> Retry
            </button>
          </div>
        ) : (
          <>
            {(activeTab === "all" || activeTab === "profile") && (
              <ProfileSection
                profile={profile || {}}
                onOpenEditModal={() => setEditModalOpen(true)}
              />
            )}

            {(activeTab === "all" || activeTab === "profile") && (
              <AccountSection
                profile={profile || {}}
                onOpenChangePassword={() => setChangePassModalOpen(true)}
                onSaveAccountDetails={handleSaveContact}
              />
            )}

            {(activeTab === "all" || activeTab === "security") && (
              <SecuritySection
                workerId={profile?.workerId || workerId}
                onOpenChangePassword={() => setChangePassModalOpen(true)}
                onOpenLogoutConfirm={() => setLogoutModalOpen(true)}
              />
            )}

            {(activeTab === "all" || activeTab === "help") && <HelpSupportSection />}
          </>
        )}
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={editModalOpen}
        profile={profile || {}}
        onClose={() => setEditModalOpen(false)}
        onSave={handleUpdateProfile}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={changePassModalOpen}
        onClose={() => setChangePassModalOpen(false)}
        onSave={handleChangePassword}
      />

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Confirm Account Logout"
        message="Are you sure you want to log out of your ASHA EHR Companion session?"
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
    maxWidth: "1140px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
    border: "1px solid #FFCDD2",
    borderRadius: "12px",
    padding: "32px",
    textAlign: "center",
    margin: "20px 0",
  },
  retryBtn: {
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "10px 20px",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default SettingsScreen;
