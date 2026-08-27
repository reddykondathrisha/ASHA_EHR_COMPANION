import { useEffect } from "react";
import { API_BASE_URL } from "../config";

export function useRealtimeSync(onDataChanged) {
  useEffect(() => {
    let ws = null;
    let pingInterval = null;

    try {
      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      let hostname = "localhost";
      let port = "8000";

      try {
        const urlObj = new URL(API_BASE_URL);
        hostname = urlObj.hostname;
        port = urlObj.port || (urlObj.protocol === "https:" ? "443" : "80");
      } catch (e) {
        hostname = window.location.hostname || "localhost";
      }

      const wsUrl = `${wsProtocol}//${hostname}:${port}/ws`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("[Realtime Sync] Connected to WebSocket at", wsUrl);
        pingInterval = setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send("ping");
          }
        }, 15000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "DATA_CHANGED") {
            if (typeof onDataChanged === "function") {
              onDataChanged(data.module);
            }
            window.dispatchEvent(new CustomEvent("realtime-sync", { detail: { module: data.module || "general" } }));
            if (data.module === "profile" || data.module === "general" || !data.module) {
              window.dispatchEvent(new Event("profile-updated"));
            }
          }
        } catch (e) {
          // Ignore keep-alive echos
        }
      };

      ws.onerror = (err) => {
        console.log("[Realtime Sync] WebSocket connection issue:", err);
      };
    } catch (err) {
      console.error("[Realtime Sync] Exception initializing WebSocket:", err);
    }

      const handleCustomEvent = (e) => {
        if (typeof onDataChanged === "function") {
          onDataChanged(e.detail?.module || "general");
        }
      };
      window.addEventListener("realtime-sync", handleCustomEvent);

      return () => {
        if (pingInterval) clearInterval(pingInterval);
        window.removeEventListener("realtime-sync", handleCustomEvent);
        if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
    };
  }, [onDataChanged]);
}

export default useRealtimeSync;
