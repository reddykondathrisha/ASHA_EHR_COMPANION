const getApiBaseUrl = () => {
  const envUrl = process.env.REACT_APP_API_BASE_URL;
  if (envUrl && !envUrl.includes("10.117.104.34")) {
    return envUrl;
  }
  const hostname = (typeof window !== "undefined" && window.location && window.location.hostname)
    ? window.location.hostname
    : "localhost";
  return `http://${hostname || "localhost"}:8000`;
};

export const API_BASE_URL = getApiBaseUrl();

export default API_BASE_URL;
