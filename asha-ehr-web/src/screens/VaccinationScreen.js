import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import AppLayout from "../components/ui/AppLayout";
import Toast from "../components/ui/Toast";
import ConfirmModal from "../components/reports/ConfirmModal";
import Loader from "../components/ui/Loader";
import { handleFormSave } from "../utils/offlineEngine";
import { API_BASE_URL } from "../config";
import { useRealtimeSync } from "../hooks/useRealtimeSync";

// Modular Vaccination Components
import VaccinationHeader from "../components/vaccination/VaccinationHeader";
import VaccinationStatCards from "../components/vaccination/VaccinationStatCards";
import VaccinationTable from "../components/vaccination/VaccinationTable";
import VaccinationFormModal from "../components/vaccination/VaccinationFormModal";
import ChildTimelineModal from "../components/vaccination/ChildTimelineModal";
import VaccinationReminders from "../components/vaccination/VaccinationReminders";
import VaccinationCharts from "../components/vaccination/VaccinationCharts";
import VaccinationViewModal from "../components/vaccination/VaccinationViewModal";

// Export & Helper Utilities
import {
  exportVaccinationsPDF,
  exportVaccinationsExcel,
} from "../utils/vaccinationExport";
import { calculateVaccinationMetrics } from "../utils/vaccinationUtils";

const VaccinationScreen = () => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Raw Backend Data & Filtered Data
  const [vaccinations, setVaccinations] = useState([]);
  const [filteredVaccinations, setFilteredVaccinations] = useState([]);
  const [childrenList, setChildrenList] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");

  // Toast Notification State
  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Modals Control
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState(null);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedViewRecord, setSelectedViewRecord] = useState(null);

  const [timelineModalOpen, setTimelineModalOpen] = useState(false);
  const [selectedChildRecord, setSelectedChildRecord] = useState(null);

  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, record: null });

  const activeExportRecords = filteredVaccinations.length > 0 ? filteredVaccinations : vaccinations;

  // 1. Fetch Backend Data
  const fetchData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const token = localStorage.getItem("token");
      const authHeaders = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const [vaxRes, childRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/vaccinations/${workerId}`, authHeaders),
        axios.get(`${API_BASE_URL}/children/${workerId}`, authHeaders),
      ]);

      if (vaxRes.status === "fulfilled" && Array.isArray(vaxRes.value.data)) {
        setVaccinations(vaxRes.value.data);
      } else {
        setVaccinations([]);
      }

      if (childRes.status === "fulfilled" && Array.isArray(childRes.value.data)) {
        setChildrenList(childRes.value.data);
      } else {
        setChildrenList([]);
      }
    } catch (error) {
      console.error("Error fetching vaccination data:", error);
      showToast("Error connecting to server backend.", "error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRealtimeSync(useCallback((module) => {
    if (!module || module === "vaccinations" || module === "child" || module === "general") {
      fetchData();
    }
  }, [fetchData]));

  // Unique Villages List
  const villagesList = useMemo(() => {
    const set = new Set();
    vaccinations.forEach((item) => {
      if (item.village) set.add(item.village);
    });
    childrenList.forEach((item) => {
      if (item.village) set.add(item.village);
    });
    return Array.from(set);
  }, [vaccinations, childrenList]);

  // Calculate Summary Metrics (Fully Dynamic from Live MongoDB Data)
  const metrics = useMemo(() => {
    return calculateVaccinationMetrics(vaccinations, childrenList);
  }, [vaccinations, childrenList]);

  // CRUD Handler: Add / Update Vaccination
  const handleSaveVaccination = async (formData) => {
    try {
      const payloadWithVillage = {
        ...formData,
        workerId: workerId,
        village: formData.village || "Sakibanda"
      };

      if (recordToEdit) {
        // Update
        const recordId = recordToEdit.vaccinationId || recordToEdit._id || recordToEdit.id;
        const res = await axios.put(
          `${API_BASE_URL}/update-vaccination/${recordId}`,
          payloadWithVillage
        );
        showToast(res.data.message || "Vaccination Record Updated Successfully", "success");
      } else {
        // Create
        const token = localStorage.getItem("token");
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const result = await handleFormSave({
          category: "vaccinations",
          onlineEndpoint: `${API_BASE_URL}/add-vaccination`,
          payload: payloadWithVillage,
          title: "Vaccination Entry",
          patientName: formData.childName || formData.beneficiaryName || "Vaccination Record",
          authHeaders: authConfig,
        });

        if (result.isOffline) {
          showToast("Saved locally. It will synchronize when connection is restored.", "warning");
        } else {
          showToast("Immunization recorded successfully", "success");
        }
      }
      await fetchData();
    } catch (error) {
      console.error("Save error:", error);
      showToast("Failed to save vaccination record.", "error");
      throw error;
    }
  };

  // CRUD Handler: Delete Vaccination
  const confirmDeleteRecord = async () => {
    if (!deleteConfirm.record) return;
    const record = deleteConfirm.record;
    const recordId = record.vaccinationId || record.vaccination_id || record._id || record.id;

    if (!recordId) {
      showToast("Cannot delete record: Unique Vaccination ID missing.", "error");
      return;
    }

    console.log("[IMMUNIZATION DELETE] deleting:", recordId);

    try {
      const token = localStorage.getItem("token");
      const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      let res;
      try {
        res = await axios.delete(`${API_BASE_URL}/immunizations/${recordId}`, authConfig);
      } catch (err) {
        res = await axios.delete(`${API_BASE_URL}/delete-vaccination/${recordId}`, authConfig);
      }

      if (res.status === 200 || res.status === 204) {
        showToast(res.data?.message || "Immunization record deleted successfully.", "success");
        setVaccinations((prev) =>
          prev.filter(
            (v) =>
              (v.vaccinationId || v.vaccination_id || v._id || v.id) !== recordId
          )
        );
        setDeleteConfirm({ show: false, record: null });
        fetchData();
      } else {
        showToast("Failed to delete immunization record.", "error");
      }
    } catch (error) {
      console.error("[IMMUNIZATION DELETE] error:", error);
      const errMsg = error.response?.data?.detail || "Failed to delete immunization record.";
      showToast(errMsg, "error");
      fetchData();
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Loader text="Loading Immunization Registry & UIP Schedules..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <ConfirmModal
        show={deleteConfirm.show}
        isOpen={deleteConfirm.show}
        title="Delete Immunization Record"
        message="Are you sure you want to delete this immunization record?"
        confirmText="Delete"
        onConfirm={confirmDeleteRecord}
        onCancel={() => setDeleteConfirm({ show: false, record: null })}
        onClose={() => setDeleteConfirm({ show: false, record: null })}
      />

      {/* Header */}
      <VaccinationHeader
        workerId={workerId}
        onOpenAddModal={() => {
          setRecordToEdit(null);
          setFormModalOpen(true);
        }}
        onExportPDF={() => exportVaccinationsPDF(activeExportRecords, metrics, workerId)}
        onExportExcel={() => exportVaccinationsExcel(activeExportRecords, workerId)}
        onRefresh={fetchData}
        isRefreshing={isRefreshing}
      />

      {/* Stat Cards */}
      <VaccinationStatCards
        metrics={metrics}
        statusFilter={statusFilter}
        onStatusSelect={setStatusFilter}
      />

      {/* Urgent Reminders Panel */}
      <VaccinationReminders
        vaccinations={vaccinations}
        onOpenEditModal={(rec) => {
          setRecordToEdit(rec);
          setFormModalOpen(true);
        }}
      />

      {/* Analytics Charts */}
      <VaccinationCharts vaccinations={vaccinations} villagesList={villagesList} />

      {/* Vaccination Registry Table */}
      <VaccinationTable
        vaccinations={vaccinations}
        villagesList={villagesList}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onFilteredDataChange={setFilteredVaccinations}
        onOpenViewModal={(rec) => {
          setSelectedViewRecord(rec);
          setViewModalOpen(true);
        }}
        onOpenEditModal={(rec) => {
          setRecordToEdit(rec);
          setFormModalOpen(true);
        }}
        onOpenDeleteModal={(rec) => {
          setDeleteConfirm({ show: true, record: rec });
        }}
        onOpenTimelineModal={(rec) => {
          setSelectedChildRecord(rec);
          setTimelineModalOpen(true);
        }}
      />

      {/* View Vaccination Profile Modal */}
      <VaccinationViewModal
        show={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        record={selectedViewRecord}
        onOpenEdit={(rec) => {
          setRecordToEdit(rec);
          setFormModalOpen(true);
        }}
      />

      {/* Add / Edit Vaccination Form Modal */}
      <VaccinationFormModal
        show={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleSaveVaccination}
        recordToEdit={recordToEdit}
        childrenList={childrenList}
      />

      {/* UIP Timeline Modal */}
      <ChildTimelineModal
        show={timelineModalOpen}
        onClose={() => setTimelineModalOpen(false)}
        childRecord={selectedChildRecord}
        allVaccinations={vaccinations}
      />
    </AppLayout>
  );
};

export default VaccinationScreen;
