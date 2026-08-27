import React from "react";

import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";

import BottomNav from "../components/BottomNav";

function MapScreen() {
  const center = {
    lat: 17.385,
    lng: 78.4867,
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Village Healthcare Mapping 📍</h1>

      <div style={styles.mapContainer}>
        <LoadScript googleMapsApiKey="YOUR_API_KEY">
          <GoogleMap
            mapContainerStyle={{
              width: "100%",
              height: "500px",
            }}
            center={center}
            zoom={10}
          >
            <Marker position={center} />
          </GoogleMap>
        </LoadScript>
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    padding: "20px",
    paddingBottom: "100px",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    marginBottom: "20px",
  },

  mapContainer: {
    backgroundColor: "white",
    padding: "15px",
    borderRadius: "15px",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
  },
};

export default MapScreen;
