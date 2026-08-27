package com.example.ashaehrcompanion.navigation

sealed class Screen(val route: String, val title: String) {
    object Landing : Screen("landing", "Welcome")
    object Login : Screen("login", "Sign In")
    object Dashboard : Screen("dashboard", "Dashboard")
    object Patients : Screen("patients", "Patients")
    object Maternal : Screen("maternal", "Maternal Health")
    object Child : Screen("children", "Child Health")
    object Immunization : Screen("vaccination", "Immunization")
    object HomeVisits : Screen("home_visits", "Home Visits")
    object AIRisk : Screen("ai_risk", "AI Health Risk")
    object Reports : Screen("reports", "Reports & PDF")
    object SyncStatus : Screen("sync", "Offline Sync")
    object Settings : Screen("settings", "Settings")
    object ForgotPassword : Screen("forgot_password", "Forgot Password")
    object AdminLogin : Screen("admin_login", "Admin Sign In")
    object AdminDashboard : Screen("admin_dashboard", "Admin Portal")
}
