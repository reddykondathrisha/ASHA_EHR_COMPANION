import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation } from "react-router-dom";
import AppLayout from "../components/ui/AppLayout";
import MaternalHeader from "../components/maternal/MaternalHeader";
import MaternalStatCards from "../components/maternal/MaternalStatCards";
import MaternalTable from "../components/maternal/MaternalTable";
import MaternalProfileModal from "../components/maternal/MaternalProfileModal";
import MaternalFormModal from "../components/maternal/MaternalFormModal";
import MaternalSkeleton from "../components/maternal/MaternalSkeleton";
import ConfirmModal from "../components/reports/ConfirmModal";
import Toast from "../components/ui/Toast";
import { useRealtimeSync } from "../hooks/useRealtimeSync";
import { handleFormSave } from "../utils/offlineEngine";

function MaternalListScreen() {
  const location = useLocation();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);

  // Single Source of Truth for Maternal Records
  const [maternalRecords, setMaternalRecords] = useState([]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("all");
  const [selectedVillage, setSelectedVillage] = useState("all");
  const [selectedAncFilter, setSelectedAncFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Modal & Popup States
  const [profileMother, setProfileMother] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState(null);
  const [deletingMother, setDeletingMother] = useState(null);

  // Toast Feedback State
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch maternal health records live from FastAPI MongoDB backend
  const fetchMaternalData = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/maternal/${workerId}`);
      const data = Array.isArray(res.data) ? res.data : [];
      setMaternalRecords(data);
    } catch (err) {
      console.error("Error fetching maternal records:", err);
      showToast("Error connecting to server. Loaded available records.", "error");
    } finally {
      setLoading(false);
    }
  }, [workerId]);

  useEffect(() => {
    fetchMaternalData();
  }, [fetchMaternalData, location.key, location.state]);

  useRealtimeSync(useCallback((module) => {
    if (!module || module === "maternal" || module === "general") {
      fetchMaternalData();
    }
  }, [fetchMaternalData]));

  // Live Calculations for Dashboard Stat Cards
  const stats = useMemo(() => {
    const totalPregnant = maternalRecords.length;
    const highRiskCount = maternalRecords.filter(
      (m) => m.highRisk === true || m.riskLevel === "High"
    ).length;

    const ancVisitsDue = maternalRecords.filter(
      (m) => (Number(m.ancVisits) || 0) < 4
    ).length;

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = String(now.getMonth() + 1).padStart(2, "0");
    const currentYm = `${curYear}-${curMonth}`;

    const deliveriesThisMonth = maternalRecords.filter(
      (m) => m.edd && String(m.edd).startsWith(currentYm)
    ).length;

    const followupsDue = maternalRecords.filter((m) => {
      const isHighRisk = m.highRisk === true || m.riskLevel === "High";
      const isAncPending = (Number(m.ancVisits) || 0) < 4;
      return isHighRisk || isAncPending;
    }).length;

    return {
      totalPregnant,
      highRiskCount,
      ancVisitsDue,
      deliveriesThisMonth,
      followupsDue,
    };
  }, [maternalRecords]);

  // Dynamic Villages List
  const villagesList = useMemo(() => {
    const list = new Set();
    maternalRecords.forEach((m) => {
      if (m.village && typeof m.village === "string" && m.village.trim()) {
        list.add(m.village.trim());
      }
    });
    return Array.from(list).sort();
  }, [maternalRecords]);

  // Multi-field Search and Filter Logic
  const filteredMothers = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    return maternalRecords.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const mId = (m.maternalId || m.motherId || m._id || "").toLowerCase();
      const name = (m.motherName || m.name || "").toLowerCase();
      const village = (m.village || "").toLowerCase();
      const phone = (m.phone || m.mobile || m.mobileNumber || "").toLowerCase();

      // 1. Search matching
      const matchesSearch =
        !q || mId.includes(q) || name.includes(q) || village.includes(q) || phone.includes(q);

      // 2. Risk Level matching
      const isHighRisk = m.highRisk === true || m.riskLevel === "High";
      let matchesRisk = true;
      if (selectedRisk === "high") matchesRisk = isHighRisk;
      else if (selectedRisk === "normal") matchesRisk = !isHighRisk;

      // 3. Village matching
      const matchesVillage =
        selectedVillage === "all" || village === selectedVillage.toLowerCase();

      // 4. ANC Stage matching
      const ancVisitsCount = Number(m.ancVisits) || 0;
      let matchesAnc = true;
      if (selectedAncFilter === "anc1") matchesAnc = ancVisitsCount === 1 || ancVisitsCount === 0;
      else if (selectedAncFilter === "anc2") matchesAnc = ancVisitsCount === 2;
      else if (selectedAncFilter === "anc3") matchesAnc = ancVisitsCount === 3;
      else if (selectedAncFilter === "anc4") matchesAnc = ancVisitsCount >= 4;

      // 5. Registered Date matching
      let matchesDate = true;
      if (dateFilter !== "all") {
        const recDateStr = m.createdAt || m.createdDate || m.registrationDate || "";
        if (recDateStr) {
          const recDate = new Date(recDateStr);
          if (!isNaN(recDate.getTime())) {
            if (dateFilter === "today") {
              matchesDate = recDateStr.startsWith(todayStr);
            } else if (dateFilter === "7days") {
              matchesDate = recDate >= sevenDaysAgo;
            } else if (dateFilter === "30days") {
              matchesDate = recDate >= thirtyDaysAgo;
            }
          }
        }
      }

      return matchesSearch && matchesRisk && matchesVillage && matchesAnc && matchesDate;
    });
  }, [maternalRecords, searchQuery, selectedRisk, selectedVillage, selectedAncFilter, dateFilter]);

  // Delete maternal record
  const handleDeleteMother = async () => {
    if (!deletingMother) return;
    try {
      await axios.delete(`${API_BASE_URL}/delete-maternal/${deletingMother._id}`);
      showToast(`Maternal record for "${deletingMother.motherName || deletingMother.name || "Mother"}" deleted successfully.`, "success");
      setDeletingMother(null);
      fetchMaternalData();
    } catch (err) {
      console.error("Delete maternal error:", err);
      showToast("Failed to delete maternal record.", "error");
    }
  };

  // Save or update maternal record
  const handleSaveMother = async (formData) => {
    try {
      if (recordToEdit) {
        await axios.put(`${API_BASE_URL}/update-maternal/${recordToEdit._id}`, {
          ...formData,
          workerId,
        });
        showToast("Maternal record updated successfully!", "success");
      } else {
        const token = localStorage.getItem("token");
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const payload = {
          ...formData,
          workerId,
          createdAt: new Date().toISOString(),
        };
        const result = await handleFormSave({
          category: "maternal_health",
          onlineEndpoint: `${API_BASE_URL}/add-maternal`,
          payload,
          title: "Maternal Health Registration",
          patientName: formData.motherName || "Mother",
          authHeaders: authConfig,
        });

        if (result.isOffline) {
          showToast("Saved Offline. Record queued in IndexedDB.", "warning");
        } else {
          showToast("Maternal record added successfully.", "success");
        }
      }
      setFormModalOpen(false);
      setRecordToEdit(null);
      await fetchMaternalData();
    } catch (err) {
      console.error("Save maternal error:", err);
      showToast("Error saving maternal record. Check input fields.", "error");
    }
  };

  // Reset all search and filter dropdowns
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedRisk("all");
    setSelectedVillage("all");
    setSelectedAncFilter("all");
    setDateFilter("all");
  };

  return (
    <AppLayout>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <MaternalHeader
        workerId={workerId}
        onOpenAddModal={() => {
          setRecordToEdit(null);
          setFormModalOpen(true);
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedRisk={selectedRisk}
        setSelectedRisk={setSelectedRisk}
        selectedVillage={selectedVillage}
        setSelectedVillage={setSelectedVillage}
        selectedAncFilter={selectedAncFilter}
        setSelectedAncFilter={setSelectedAncFilter}
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
        villagesList={villagesList}
        onResetFilters={resetFilters}
      />

      <MaternalStatCards
        totalPregnant={stats.totalPregnant}
        highRiskCount={stats.highRiskCount}
        ancVisitsDue={stats.ancVisitsDue}
        deliveriesThisMonth={stats.deliveriesThisMonth}
        followupsDue={stats.followupsDue}
      />

      {loading ? (
        <MaternalSkeleton />
      ) : maternalRecords.length === 0 ? (
        <div style={styles.emptyCard}>
          <h3 style={{ color: "#0D47A1", margin: "0 0 8px 0" }}>No Maternal Records Found</h3>
          <p style={{ color: "#78909C", margin: "0 0 16px 0" }}>
            No maternal health registrations recorded in MongoDB for your PHC region.
          </p>
        </div>
      ) : filteredMothers.length === 0 ? (
        <div style={styles.emptyCard}>
          <h3 style={{ color: "#0D47A1", margin: "0 0 8px 0" }}>No matching records found.</h3>
          <p style={{ color: "#78909C", margin: "0 0 16px 0" }}>
            No maternal health registrations match your active search or filter parameters.
          </p>
          <button style={styles.resetBtn} onClick={resetFilters}>
            Reset Filters & View All Mothers
          </button>
        </div>
      ) : (
        <MaternalTable
          maternalRecords={filteredMothers}
          onViewProfile={(m) => setProfileMother(m)}
          onEditMother={(m) => {
            setRecordToEdit(m);
            setFormModalOpen(true);
          }}
          onDeleteMother={(m) => setDeletingMother(m)}
        />
      )}

      {profileMother && (
        <MaternalProfileModal
          mother={profileMother}
          onClose={() => setProfileMother(null)}
          onEdit={() => {
            setRecordToEdit(profileMother);
            setProfileMother(null);
            setFormModalOpen(true);
          }}
        />
      )}

      {formModalOpen && (
        <MaternalFormModal
          isOpen={formModalOpen}
          recordToEdit={recordToEdit}
          onClose={() => {
            setFormModalOpen(false);
            setRecordToEdit(null);
          }}
          onSave={handleSaveMother}
          onSuccess={(msg) => {
            showToast(msg || "Maternal record added successfully.", "success");
            fetchMaternalData();
          }}
          villagesList={villagesList}
        />
      )}

      {deletingMother && (
        <ConfirmModal
          isOpen={!!deletingMother}
          title="Delete Maternal Record"
          message={`Are you sure you want to delete maternal record for "${deletingMother.motherName || deletingMother.name || "Mother"}"? This action cannot be undone.`}
          confirmText="Yes, Delete Record"
          onConfirm={handleDeleteMother}
          onClose={() => setDeletingMother(null)}
        />
      )}
    </AppLayout>
  );
}

const styles = {
  emptyCard: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "48px 24px",
    textAlign: "center",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    margin: "30px 0",
  },
  resetBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.25)",
  },
};

export default MaternalListScreen;