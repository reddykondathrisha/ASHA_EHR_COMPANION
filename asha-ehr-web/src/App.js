import React from "react";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import SplashScreen from "./screens/SplashScreen";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
import DashboardScreen from "./screens/DashboardScreen";
import CommandCenterScreen from "./screens/CommandCenterScreen";
import AddPatientScreen from "./screens/AddPatientScreen";
import PatientListScreen from "./screens/PatientListScreen";
import PatientDetailsScreen from "./screens/PatientDetailsScreen";
import EditPatientScreen from "./screens/EditPatientScreen";
import ProfileScreen from "./screens/ProfileScreen";
import NotificationsScreen from "./screens/NotificationsScreen";
import SettingsScreen from "./screens/SettingsScreen";
import VaccinationScreen from "./screens/VaccinationScreen";
import ReportsScreen from "./screens/ReportsScreen";
import AnalyticsScreen from "./screens/AnalyticsScreen";
import SyncStatusScreen from "./screens/SyncStatusScreen";




import HealthCampScreen from "./screens/HealthCampScreen";
import FamilyHealthScreen from "./screens/FamilyHealthScreen";
import DiseaseTrackingScreen from "./screens/DiseaseTrackingScreen";
import NutritionScreen from "./screens/NutritionScreen";
import ElderlyCareScreen from "./screens/ElderlyCareScreen";
import TelemedicineScreen from "./screens/TelemedicineScreen";
import AIHealthPredictionScreen from "./screens/AIHealthPredictionScreen";
import VoiceAssistantScreen from "./screens/VoiceAssistantScreen";
import MapScreen from "./screens/MapScreen";
import ChatSupportScreen from "./screens/ChatSupportScreen";
import AppointmentScreen from "./screens/AppointmentScreen";
import InventoryScreen from "./screens/InventoryScreen";
import WorkerPerformanceScreen from "./screens/WorkerPerformanceScreen";
import PrescriptionScreen from "./screens/PrescriptionScreen";
import LabTestScreen from "./screens/LabTestScreen";
import HealthEducationScreen from "./screens/HealthEducationScreen";
import MentalHealthScreen from "./screens/MentalHealthScreen";
import WomenSafetyScreen from "./screens/WomenSafetyScreen";
import GovernmentSchemeScreen from "./screens/GovernmentSchemeScreen";
import ChildGrowthScreen from "./screens/ChildGrowthScreen";
import EditProfileScreen from "./screens/EditProfileScreen";
import ChangePasswordScreen from "./screens/ChangePasswordScreen";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen";
import ProtectedRoute from "./components/ProtectedRoute";
import ChildListScreen from "./screens/ChildListScreen";
import MaternalListScreen from "./screens/MaternalListScreen";
import AddMaternalScreen from "./screens/AddMaternalScreen";
import AddChildScreen from "./screens/AddChildScreen";
import ChildDetailsScreen from "./screens/ChildDetailsScreen";
import EditChildScreen from "./screens/EditChildScreen";
import AdminDashboardScreen from "./screens/AdminDashboardScreen";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
        <Route path="/change-password" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChangePasswordScreen /></ProtectedRoute>} />

        {/* Admin Only Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboardScreen /></ProtectedRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboardScreen /></ProtectedRoute>} />
        <Route path="/admin/workers" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboardScreen /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboardScreen /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboardScreen /></ProtectedRoute>} />

        {/* Worker Only Dashboard Route */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["worker"]}><DashboardScreen /></ProtectedRoute>} />

        {/* Healthcare Application Routes (Worker & Admin Access) */}
        <Route path="/add-patient" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AddPatientScreen /></ProtectedRoute>} />
        <Route path="/patient-list" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><PatientListScreen /></ProtectedRoute>} />
        <Route path="/patients" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><PatientListScreen /></ProtectedRoute>} />
        <Route path="/patient-details" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><PatientDetailsScreen /></ProtectedRoute>} />
        <Route path="/edit-patient" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><EditPatientScreen /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><NotificationsScreen /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><SettingsScreen /></ProtectedRoute>} />
        <Route path="/sync" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><SyncStatusScreen /></ProtectedRoute>} />
        <Route path="/sync-status" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><SyncStatusScreen /></ProtectedRoute>} />
        <Route path="/offline-sync" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><SyncStatusScreen /></ProtectedRoute>} />



        <Route path="/health-camps" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><HealthCampScreen /></ProtectedRoute>} />
        <Route path="/family-health" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><FamilyHealthScreen /></ProtectedRoute>} />
        <Route path="/disease-tracking" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><DiseaseTrackingScreen /></ProtectedRoute>} />
        <Route path="/nutrition" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><NutritionScreen /></ProtectedRoute>} />
        <Route path="/elderly-care" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ElderlyCareScreen /></ProtectedRoute>} />
        <Route path="/telemedicine" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><TelemedicineScreen /></ProtectedRoute>} />
        <Route path="/home-visits" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><TelemedicineScreen /></ProtectedRoute>} />
        <Route path="/voice-assistant" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><VoiceAssistantScreen /></ProtectedRoute>} />
        <Route path="/map" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><MapScreen /></ProtectedRoute>} />
        <Route path="/chat-support" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChatSupportScreen /></ProtectedRoute>} />
        <Route path="/appointments" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AppointmentScreen /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><InventoryScreen /></ProtectedRoute>} />
        <Route path="/worker-performance" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><WorkerPerformanceScreen /></ProtectedRoute>} />
        <Route path="/prescriptions" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><PrescriptionScreen /></ProtectedRoute>} />
        <Route path="/lab-tests" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><LabTestScreen /></ProtectedRoute>} />
        <Route path="/health-education" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><HealthEducationScreen /></ProtectedRoute>} />
        <Route path="/mental-health" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><MentalHealthScreen /></ProtectedRoute>} />
        <Route path="/women-safety" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><WomenSafetyScreen /></ProtectedRoute>} />
        <Route path="/government-schemes" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><GovernmentSchemeScreen /></ProtectedRoute>} />
        <Route path="/child-growth" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChildGrowthScreen /></ProtectedRoute>} />
        <Route path="/edit-profile" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><EditProfileScreen /></ProtectedRoute>} />
        <Route path="/change-password" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChangePasswordScreen /></ProtectedRoute>} />
        <Route path="/maternal" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><MaternalListScreen /></ProtectedRoute>} />
        <Route path="/add-maternal" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AddMaternalScreen /></ProtectedRoute>} />
        <Route path="/add-child" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AddChildScreen /></ProtectedRoute>} />
        <Route path="/child-details" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChildDetailsScreen /></ProtectedRoute>} />
        <Route path="/edit-child" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><EditChildScreen /></ProtectedRoute>} />
        <Route path="/children" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ChildListScreen /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ProfileScreen /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AnalyticsScreen /></ProtectedRoute>} />
        <Route path="/vaccination" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><VaccinationScreen /></ProtectedRoute>} />
        <Route path="/ai-health-prediction" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><AIHealthPredictionScreen /></ProtectedRoute>} />
        <Route path="/command-center" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><CommandCenterScreen /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute allowedRoles={["worker", "admin"]}><ReportsScreen /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
