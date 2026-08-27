import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation } from "react-router-dom";
import AppLayout from "../components/ui/AppLayout";
import ChildHeader from "../components/child/ChildHeader";
import ChildStatCards from "../components/child/ChildStatCards";
import ChildTable from "../components/child/ChildTable";
import ChildProfileModal from "../components/child/ChildProfileModal";
import ChildFormModal from "../components/child/ChildFormModal";
import ChildSkeleton from "../components/child/ChildSkeleton";
import ConfirmModal from "../components/reports/ConfirmModal";
import Toast from "../components/ui/Toast";
import { useRealtimeSync } from "../hooks/useRealtimeSync";
import { handleFormSave } from "../utils/offlineEngine";

function ChildListScreen() {
  const location = useLocation();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);

  // Single Source of Truth for Child Records
  const [childRecords, setChildRecords] = useState([]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGender, setSelectedGender] = useState("all");
  const [selectedVillage, setSelectedVillage] = useState("all");
  const [selectedNutrition, setSelectedNutrition] = useState("all");
  const [selectedVaccineFilter, setSelectedVaccineFilter] = useState("all");

  // Modal & Popup States
  const [profileChild, setProfileChild] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [childToEdit, setChildToEdit] = useState(null);
  const [deletingChild, setDeletingChild] = useState(null);

  // Toast Feedback State
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch pediatric health records live from FastAPI MongoDB backend
  const fetchChildData = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/children/${workerId}`);
      const data = Array.isArray(res.data) ? res.data : [];
      // Normalize weight fields for robust frontend handling
      const normalizedData = data.map((c) => ({
        ...c,
        currentWeight: c.currentWeight !== undefined ? c.currentWeight : c.weight,
        weight: c.weight !== undefined ? c.weight : c.currentWeight,
      }));
      setChildRecords(normalizedData);
      return normalizedData;
    } catch (err) {
      console.error("Error fetching child records:", err);
      showToast("Error connecting to server. Loaded available records.", "error");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [workerId]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchChildData();
      showToast("Child records refreshed successfully.", "success");
    } catch (error) {
      showToast("Failed to refresh child records.", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchChildData();
  }, [fetchChildData, location.key, location.state]);

  useRealtimeSync(useCallback((module) => {
    if (!module || module === "child" || module === "general") {
      fetchChildData();
    }
  }, [fetchChildData]));

  // Extract unique village options dynamically
  const villagesList = useMemo(() => {
    const list = new Set();
    childRecords.forEach((c) => {
      if (c.village && typeof c.village === "string" && c.village.trim()) {
        list.add(c.village.trim());
      }
    });
    return Array.from(list).sort();
  }, [childRecords]);

  // Multi-field Search and Filter Logic
  const filteredChildren = useMemo(() => {
    return childRecords.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const cId = (c.childId || c._id || "").toLowerCase();
      const name = (c.childName || "").toLowerCase();
      const mother = (c.motherName || c.parentName || "").toLowerCase();
      const village = (c.village || "").toLowerCase();
      const gender = (c.gender || "").toLowerCase();

      // 1. Search matching
      const matchesSearch =
        !q || cId.includes(q) || name.includes(q) || mother.includes(q) || village.includes(q);

      // 2. Gender matching
      const matchesGender = selectedGender === "all" || gender === selectedGender.toLowerCase();

      // 3. Village matching
      const matchesVillage = selectedVillage === "all" || village === selectedVillage.toLowerCase();

      // 4. Nutrition Status matching
      let matchesNutrition = true;
      if (selectedNutrition !== "all") {
        const nut = (c.nutritionStatus || "").toLowerCase();
        if (selectedNutrition === "normal") matchesNutrition = nut === "normal";
        else if (selectedNutrition === "moderate") matchesNutrition = nut === "moderate" || nut === "underweight";
        else if (selectedNutrition === "severe") matchesNutrition = nut === "severe" || nut === "severely underweight";
      }

      // 5. Vaccination Status matching
      let matchesVaccine = true;
      if (selectedVaccineFilter !== "all") {
        const vac = (c.vaccinationStatus || "").toLowerCase();
        if (selectedVaccineFilter === "completed") matchesVaccine = vac === "completed" || vac === "fully vaccinated";
        else if (selectedVaccineFilter === "pending") matchesVaccine = vac === "pending" || vac === "due" || vac === "overdue";
      }

      return matchesSearch && matchesGender && matchesVillage && matchesNutrition && matchesVaccine;
    });
  }, [childRecords, searchQuery, selectedGender, selectedVillage, selectedNutrition, selectedVaccineFilter]);

  // Handlers for View, Edit, Delete
  const handleView = (c) => setProfileChild(c);
  const handleEdit = (c) => {
    setChildToEdit(c);
    setFormModalOpen(true);
  };
  const handleDelete = (c) => setDeletingChild(c);

  // Delete child record from MongoDB
  const handleDeleteChild = async () => {
    if (!deletingChild) return;
    try {
      await axios.delete(`${API_BASE_URL}/delete-child/${deletingChild._id}`);
      showToast("Child record deleted successfully.", "success");
      setDeletingChild(null);
      await fetchChildData();
    } catch (err) {
      console.error("Delete child error:", err);
      showToast("Failed to delete child health record.", "error");
    }
  };

  // Save or update child record
  const handleSaveChild = async (formData) => {
    try {
      if (childToEdit) {
        await axios.put(`${API_BASE_URL}/update-child/${childToEdit._id}`, {
          ...formData,
          workerId,
        });
        showToast("Child health record updated successfully!", "success");
      } else {
        const token = localStorage.getItem("token");
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const payload = {
          ...formData,
          workerId,
          createdAt: new Date().toISOString(),
        };
        const result = await handleFormSave({
          category: "child_health",
          onlineEndpoint: `${API_BASE_URL}/add-child`,
          payload,
          title: "Child Health Registration",
          patientName: formData.childName || "Child",
          authHeaders: authConfig,
        });

        if (result.isOffline) {
          showToast("Saved Offline. Record queued in IndexedDB.", "warning");
        } else {
          showToast("Child record added successfully.", "success");
        }
      }
      setFormModalOpen(false);
      setChildToEdit(null);
      await fetchChildData();
    } catch (err) {
      console.error("Save child error:", err);
      showToast("Error saving child health record. Check input fields.", "error");
    }
  };

  // Reset all search and filter dropdowns
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedGender("all");
    setSelectedVillage("all");
    setSelectedNutrition("all");
    setSelectedVaccineFilter("all");
  };

  return (
    <AppLayout>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <ChildHeader
        workerId={workerId}
        onOpenAddModal={() => {
          setChildToEdit(null);
          setFormModalOpen(true);
        }}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedGender={selectedGender}
        setSelectedGender={setSelectedGender}
        selectedVillage={selectedVillage}
        setSelectedVillage={setSelectedVillage}
        selectedNutrition={selectedNutrition}
        setSelectedNutrition={setSelectedNutrition}
        selectedVaccineFilter={selectedVaccineFilter}
        setSelectedVaccineFilter={setSelectedVaccineFilter}
        villagesList={villagesList}
        onResetFilters={resetFilters}
      />

      <ChildStatCards childrenRecords={childRecords} />

      {loading ? (
        <ChildSkeleton />
      ) : childRecords.length === 0 ? (
        <div style={styles.emptyCard}>
          <h3 style={{ color: "#0D47A1", margin: "0 0 8px 0" }}>No Child Records Found</h3>
          <p style={{ color: "#78909C", margin: "0 0 16px 0" }}>
            No pediatric health registrations recorded in MongoDB for your PHC region.
          </p>
        </div>
      ) : filteredChildren.length === 0 ? (
        <div style={styles.emptyCard}>
          <h3 style={{ color: "#0D47A1", margin: "0 0 8px 0" }}>No matching records found.</h3>
          <p style={{ color: "#78909C", margin: "0 0 16px 0" }}>
            No pediatric health registrations match your active search or filter selection.
          </p>
          <button style={styles.resetBtn} onClick={resetFilters}>
            Clear Filters & View All Children
          </button>
        </div>
      ) : (
        <ChildTable
          childRecords={filteredChildren}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {profileChild && (
        <ChildProfileModal
          child={profileChild}
          onClose={() => setProfileChild(null)}
          onEdit={(c) => {
            setProfileChild(null);
            handleEdit(c || profileChild);
          }}
          onDelete={(c) => {
            setProfileChild(null);
            handleDelete(c || profileChild);
          }}
        />
      )}

      {formModalOpen && (
        <ChildFormModal
          isOpen={formModalOpen}
          childToEdit={childToEdit}
          existingChildren={childRecords}
          onClose={() => {
            setFormModalOpen(false);
            setChildToEdit(null);
          }}
          onSave={handleSaveChild}
          villagesList={villagesList}
        />
      )}

      {deletingChild && (
        <ConfirmModal
          isOpen={!!deletingChild}
          title="Delete Child Health Record"
          message={`Are you sure you want to delete child record for "${deletingChild.childName}"? This action cannot be undone.`}
          confirmText="Yes, Delete Record"
          onConfirm={handleDeleteChild}
          onClose={() => setDeletingChild(null)}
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

export default ChildListScreen;