/**
 * Manual Synchronization Coordinator Service for ASHA EHR Companion
 * Standard: ANMOL, DHIS2, CommCare & OpenMRS Batch Upload Manager
 */

import axios from "axios";
import { API_BASE_URL } from "../config";
import {
  getPendingRecords,
  deleteOfflineRecord,
  setLastSyncTime,
} from "./indexedDBService";
import { performManualBatchSync } from "../utils/offlineEngine";

const ENDPOINTS = {
  patients: `${API_BASE_URL}/patients`,
  maternal_health: `${API_BASE_URL}/add-maternal`,
  maternal: `${API_BASE_URL}/add-maternal`,
  child_health: `${API_BASE_URL}/add-child`,
  children: `${API_BASE_URL}/add-child`,
  vaccinations: `${API_BASE_URL}/add-vaccination`,
  telemedicine: `${API_BASE_URL}/add-consultation`,
  prescriptions: `${API_BASE_URL}/add-consultation`,
  lab_tests: `${API_BASE_URL}/lab-tests`,
  reports: `${API_BASE_URL}/reports`,
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

/**
 * Clean record payload before submitting to backend API
 */
const preparePayload = (item) => {
  if (item.payload) return item.payload;
  const copy = { ...item };
  delete copy.localId;
  delete copy.syncStatus;
  delete copy.collection;
  delete copy.category;
  delete copy.createdAt;
  delete copy.lastUpdated;
  delete copy.retryCount;
  delete copy.errorMessage;
  delete copy.endpoint;
  return copy;
};

/**
 * Generic Sync Routine for a Specific Collection
 */
const syncCollection = async (collectionName) => {
  if (!navigator.onLine) {
    throw new Error("No Internet Connection. Sync aborted.");
  }

  const records = await getPendingRecords(collectionName);
  const endpoint = ENDPOINTS[collectionName] || ENDPOINTS.patients;
  const authConfig = getAuthHeaders();

  let synced = 0;
  let failed = 0;

  for (const item of records) {
    try {
      const payload = preparePayload(item);
      const targetUrl = item.endpoint || endpoint;
      await axios.post(targetUrl, payload, authConfig);
      await deleteOfflineRecord(item.operation_id || item.localId);
      synced += 1;
    } catch (err) {
      console.error(`Failed to sync [${collectionName}] item [${item.localId}]:`, err);
      failed += 1;
    }
  }

  const syncTimestamp = new Date().toISOString();
  if (synced > 0) {
    await setLastSyncTime(syncTimestamp);
  }

  return { synced, failed };
};

export const syncPatients = () => syncCollection("patients");
export const syncMaternal = () => syncCollection("maternal_health");
export const syncChildren = () => syncCollection("child_health");
export const syncVaccinations = () => syncCollection("vaccinations");
export const syncPrescriptions = () => syncCollection("telemedicine");
export const syncLabTests = () => syncCollection("lab_tests");
export const syncReports = () => syncCollection("reports");

/**
 * Sync All Pending Records - Unified Engine Export
 */
export const syncAll = performManualBatchSync;

/**
 * Network state change notification listener (Manual Sync Required)
 */
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    console.log("📡 Internet connection restored. Sync button enabled for manual sync.");
    window.dispatchEvent(new Event("offline-queue-updated"));
  });
}

