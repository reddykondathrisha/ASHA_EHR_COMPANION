/**
 * Production-Grade HTML5 IndexedDB Storage Engine for ASHA EHR Companion
 * Database Name: ASHA_EHR_OFFLINE_DB (v3)
 * Standards: ANMOL & DHIS2 Offline-First Healthcare Architecture
 */

const DB_NAME = "ASHA_EHR_OFFLINE_DB";
const DB_VERSION = 3;

const QUEUE_STORE = "sync_queue";
const METADATA_STORE = "sync_metadata";
const ENTITY_STORES = [
  "patients",
  "maternal_health",
  "child_health",
  "vaccinations",
  "home_visits"
];

export const normalizeEntityType = (categoryStr = "") => {
  const c = categoryStr.toString().toUpperCase().trim();
  if (c.includes("PATIENT")) return "PATIENT";
  if (c.includes("MATERNAL")) return "MATERNAL_HEALTH";
  if (c.includes("CHILD")) return "CHILD_HEALTH";
  if (c.includes("VACCIN") || c.includes("IMMUN")) return "IMMUNIZATION";
  if (c.includes("VISIT") || c.includes("TELE") || c.includes("FOLLOW") || c.includes("HOME")) return "HOME_VISIT";
  if (c.includes("PRESCRIPTION")) return "PRESCRIPTION";
  if (c.includes("LAB") || c.includes("DIAGNOSTIC")) return "LAB_DIAGNOSTIC";
  if (c.includes("REPORT")) return "REPORT";
  return "PATIENT";
};

export const normalizeStoreName = (entityTypeStr = "") => {
  const norm = normalizeEntityType(entityTypeStr);
  if (norm === "PATIENT") return "patients";
  if (norm === "MATERNAL_HEALTH") return "maternal_health";
  if (norm === "CHILD_HEALTH") return "child_health";
  if (norm === "IMMUNIZATION") return "vaccinations";
  if (norm === "HOME_VISIT") return "home_visits";
  return "patients";
};

/**
 * Initialize IndexedDB Database and Object Stores
 */
export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Central Sync Queue Store
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        const queueStore = db.createObjectStore(QUEUE_STORE, { keyPath: "operation_id" });
        queueStore.createIndex("entity_type", "entity_type", { unique: false });
        queueStore.createIndex("status", "status", { unique: false });
        queueStore.createIndex("created_at", "created_at", { unique: false });
      }

      // Metadata Store
      if (!db.objectStoreNames.contains(METADATA_STORE)) {
        db.createObjectStore(METADATA_STORE, { keyPath: "key" });
      }

      // Entity Stores
      ENTITY_STORES.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, { keyPath: "localId" });
          store.createIndex("syncStatus", "syncStatus", { unique: false });
          store.createIndex("createdAt", "createdAt", { unique: false });
        }
      });
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      console.error("IndexedDB Open Error:", event.target.error);
      reject(event.target.error);
    };
  });
};

const getStore = async (storeName, mode = "readonly") => {
  const db = await initDB();
  const tx = db.transaction(storeName, mode);
  return tx.objectStore(storeName);
};

/**
 * Save Record to Offline Sync Queue (Pending State Only)
 */
export const saveOfflineRecord = async ({
  category = "patients",
  endpoint = "/api/save",
  payload = {},
  title = "Healthcare Record",
  patientName = "Patient",
  recordId = null,
}) => {
  try {
    const entityType = normalizeEntityType(category);
    const opId = `SYNC-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const recId = recordId || payload.patientId || payload.maternalId || payload.childId || payload.vaccinationId || payload.visitId || `REC-${Date.now()}`;
    const timestamp = new Date().toISOString();

    const normalizedPayload = {
      ...payload,
      syncStatus: "Pending",
      createdOffline: true,
      createdAt: payload.createdAt || timestamp,
      updatedAt: timestamp
    };

    const queueItem = {
      operation_id: opId,
      localId: opId,
      entity_type: entityType,
      category: entityType,
      operation: "CREATE",
      record_id: recId,
      patientName: patientName || payload.patientName || payload.fullName || payload.motherName || payload.childName || "Patient",
      title: title,
      endpoint: endpoint,
      payload: normalizedPayload,
      created_at: timestamp,
      createdAt: timestamp,
      status: "pending",
      syncStatus: "Pending",
      createdOffline: true,
      retry_count: 0,
      last_error: null
    };

    // Save strictly into sync_queue ONLY
    const queueStore = await getStore(QUEUE_STORE, "readwrite");
    await new Promise((resolve, reject) => {
      const req = queueStore.put(queueItem);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    // Dispatch update events
    window.dispatchEvent(new Event("offline-queue-updated"));
    return queueItem;
  } catch (err) {
    console.error("Error saving record to IndexedDB:", err);
    throw err;
  }
};

/**
 * Get All Pending Records from IndexedDB Queue
 */
export const getPendingRecords = async () => {
  try {
    const queueStore = await getStore(QUEUE_STORE, "readonly");
    return new Promise((resolve, reject) => {
      const req = queueStore.getAll();
      req.onsuccess = () => {
        const records = req.result || [];
        resolve(records.filter((r) => r.status !== "synced" && r.syncStatus !== "Synced"));
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Error fetching pending records from IndexedDB:", err);
    return [];
  }
};

/**
 * Get Pending Records for a specific entity store
 */
export const getOfflineEntityRecords = async (categoryStr) => {
  try {
    const storeName = normalizeStoreName(categoryStr);
    const entityStore = await getStore(storeName, "readonly");
    return new Promise((resolve, reject) => {
      const req = entityStore.getAll();
      req.onsuccess = () => {
        const records = req.result || [];
        resolve(records.filter((r) => r.syncStatus === "Pending"));
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error(`Error fetching offline entity records for ${categoryStr}:`, err);
    return [];
  }
};

/**
 * Get Counts of Pending Records grouped by Category
 */
export const getPendingCountsByCategory = async () => {
  const records = await getPendingRecords();
  const counts = {
    patients: 0,
    maternal: 0,
    child: 0,
    vaccination: 0,
    home_visits: 0,
    prescription: 0,
    lab_tests: 0,
    total: records.length,
  };

  records.forEach((r) => {
    const et = normalizeEntityType(r.entity_type || r.category || "");
    if (et === "PATIENT") counts.patients += 1;
    else if (et === "MATERNAL_HEALTH") counts.maternal += 1;
    else if (et === "CHILD_HEALTH") counts.child += 1;
    else if (et === "IMMUNIZATION") counts.vaccination += 1;
    else if (et === "HOME_VISIT") counts.home_visits += 1;
    else counts.patients += 1;
  });

  return counts;
};

/**
 * Delete Record from Sync Queue
 */
export const deleteOfflineRecord = async (param1, param2) => {
  if (!param1 && !param2) return false;
  // Support both deleteOfflineRecord(opId) and deleteOfflineRecord(category, opId)
  const targets = [param2, param1].filter(Boolean);
  let success = false;

  for (const operationId of targets) {
    if (typeof operationId !== "string" || !operationId.trim()) continue;
    try {
      const db = await initDB();
      const tx = db.transaction(QUEUE_STORE, "readwrite");
      const store = tx.objectStore(QUEUE_STORE);

      // 1. Direct delete by primary key
      store.delete(operationId);

      // 2. Cursor sweep to delete any items matching operation_id, localId, or record_id
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          const val = cursor.value;
          if (
            val.operation_id === operationId ||
            val.localId === operationId ||
            val.record_id === operationId ||
            val.id === operationId
          ) {
            try {
              cursor.delete();
            } catch (delErr) {
              console.warn("Cursor delete warning:", delErr);
            }
          }
          cursor.continue();
        }
      };

      await new Promise((resolve) => {
        tx.oncomplete = () => resolve(true);
        tx.onerror = (e) => {
          console.warn("IndexedDB delete transaction warning:", e);
          resolve(false);
        };
      });

      // 3. Fallback direct key deletion on fresh transaction
      try {
        const db2 = await initDB();
        const tx2 = db2.transaction(QUEUE_STORE, "readwrite");
        tx2.objectStore(QUEUE_STORE).delete(operationId);
        await new Promise((res) => {
          tx2.oncomplete = () => res(true);
          tx2.onerror = () => res(false);
        });
      } catch (fallbackErr) {
        console.warn("Fallback delete transaction warning:", fallbackErr);
      }

      // 4. Synchronize localStorage cache
      try {
        const raw = localStorage.getItem("asha_offline_queue_v1");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const filtered = parsed.filter(
              (item) =>
                item.operation_id !== operationId &&
                item.localId !== operationId &&
                item.record_id !== operationId &&
                item.id !== operationId
            );
            localStorage.setItem("asha_offline_queue_v1", JSON.stringify(filtered));
          }
        }
      } catch (e) {
        console.warn("localStorage queue cleanup warning:", e);
      }

      success = true;
    } catch (err) {
      console.error(`Error deleting record [${operationId}] from IndexedDB:`, err);
    }
  }

  window.dispatchEvent(new Event("offline-queue-updated"));
  return success;
};

/**
 * Clear Synced Records from Sync Queue
 */
export const clearSyncedOfflineRecords = async () => {
  try {
    const db = await initDB();
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    const store = tx.objectStore(QUEUE_STORE);
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = (e) => {
      const cursor = e.target.result;
      if (cursor) {
        const val = cursor.value;
        if (val.status === "synced" || val.syncStatus === "Synced" || val.status === "Synced") {
          cursor.delete();
        }
        cursor.continue();
      }
    };
    await new Promise((resolve) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    console.warn("Error clearing synced records:", e);
  }
};

/**
 * Update Record Status in Queue
 */
export const updateOfflineRecordStatus = async (operationId, status, errorMsg = null) => {
  try {
    const queueStore = await getStore(QUEUE_STORE, "readwrite");
    const item = await new Promise((resolve, reject) => {
      const req = queueStore.get(operationId);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    if (item) {
      item.status = status;
      item.syncStatus = status;
      item.last_error = errorMsg;
      item.retry_count = (item.retry_count || 0) + 1;
      await new Promise((resolve, reject) => {
        const req = queueStore.put(item);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    window.dispatchEvent(new Event("offline-queue-updated"));
  } catch (err) {
    console.error("Error updating offline record status:", err);
  }
};

/**
 * Get Last Successful Sync Timestamp
 */
export const getLastSyncTime = async () => {
  try {
    const metaStore = await getStore(METADATA_STORE, "readonly");
    return new Promise((resolve) => {
      const req = metaStore.get("lastSyncTime");
      req.onsuccess = () => {
        if (req.result && req.result.value) {
          resolve(req.result.value);
        } else {
          resolve(localStorage.getItem("asha_last_sync_timestamp") || null);
        }
      };
      req.onerror = () => resolve(localStorage.getItem("asha_last_sync_timestamp") || null);
    });
  } catch (err) {
    return localStorage.getItem("asha_last_sync_timestamp") || null;
  }
};

/**
 * Save Last Successful Sync Timestamp
 */
export const setLastSyncTime = async (timestampStr) => {
  try {
    const metaStore = await getStore(METADATA_STORE, "readwrite");
    const ts = timestampStr || new Date().toISOString();
    await new Promise((resolve, reject) => {
      const req = metaStore.put({ key: "lastSyncTime", value: ts });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    localStorage.setItem("asha_last_sync_timestamp", ts);
    window.dispatchEvent(new Event("offline-queue-updated"));
  } catch (err) {
    console.error("Error saving last sync timestamp:", err);
  }
};
