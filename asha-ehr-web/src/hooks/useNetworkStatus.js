import { useState, useEffect, useCallback } from "react";
import { getPendingCount, getLastSyncTime } from "../services/indexedDBService";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncTime, setLastSyncTimeState] = useState(null);

  const updateNetworkData = useCallback(async () => {
    try {
      const counts = await getPendingCount();
      setPendingCount(counts.total || 0);
      const lst = await getLastSyncTime();
      setLastSyncTimeState(lst);
    } catch (err) {
      console.error("Error updating network status hook data:", err);
    }
  }, []);

  useEffect(() => {
    updateNetworkData();

    const handleOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      updateNetworkData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      updateNetworkData();
    };

    const handleQueueChange = () => {
      updateNetworkData();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("offline-queue-updated", handleQueueChange);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("offline-queue-updated", handleQueueChange);
    };
  }, [updateNetworkData]);

  return {
    isOnline,
    wasOffline,
    pendingCount,
    lastSyncTime,
    refreshStatus: updateNetworkData,
  };
}

export default useNetworkStatus;
