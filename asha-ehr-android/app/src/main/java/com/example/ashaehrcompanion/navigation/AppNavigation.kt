package com.example.ashaehrcompanion.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.ashaehrcompanion.ui.components.AshaNavigationDrawer
import com.example.ashaehrcompanion.ui.components.AshaTopAppBar
import com.example.ashaehrcompanion.ui.screens.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppNavigation(
    navController: NavHostController = rememberNavController(),
    viewModel: AshaViewModel
) {
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: Screen.Login.route

    val workerId by viewModel.workerId.collectAsState()
    val workerName by viewModel.workerName.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    val profilePhotoPath by viewModel.profilePhotoPath.collectAsState()
    val profilePhotoUrl by viewModel.profilePhotoUrl.collectAsState()

    var showLogoutDialog by remember { mutableStateOf(false) }

    val screenTitle = when (currentRoute) {
        Screen.Dashboard.route -> "ASHA EHR Command Center"
        Screen.Patients.route -> "Patients Roster"
        Screen.Maternal.route -> "Maternal Health"
        Screen.Child.route -> "Child Health"
        Screen.Immunization.route -> "Immunization"
        Screen.HomeVisits.route -> "Home Visits & Follow-up"
        Screen.AIRisk.route -> "AI Health Risk"
        Screen.Reports.route -> "Reports & Analytics"
        Screen.SyncStatus.route -> "Offline Sync"
        Screen.Settings.route -> "Settings"
        else -> "ASHA EHR Command Center"
    }

    val initialDestination = if (viewModel.tokenManager.isLoggedIn()) {
        if (viewModel.tokenManager.getWorkerRole().equals("admin", ignoreCase = true)) {
            Screen.AdminDashboard.route
        } else {
            Screen.Dashboard.route
        }
    } else {
        Screen.Landing.route
    }

    val isAuthScreen = currentRoute == Screen.Landing.route || currentRoute == Screen.Login.route || currentRoute == Screen.ForgotPassword.route || currentRoute == Screen.AdminLogin.route || currentRoute == Screen.AdminDashboard.route

    ModalNavigationDrawer(
        drawerState = drawerState,
        gesturesEnabled = !isAuthScreen,
        drawerContent = {
            if (!isAuthScreen) {
                AshaNavigationDrawer(
                    currentRoute = currentRoute,
                    workerName = workerName,
                    workerId = workerId,
                    profilePhotoPath = profilePhotoPath,
                    profilePhotoUrl = profilePhotoUrl,
                    onNavigate = { route ->
                        scope.launch { drawerState.close() }
                        if (route != currentRoute) {
                            navController.navigate(route) {
                                popUpTo(Screen.Dashboard.route) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    },
                    onLogoutClick = {
                        scope.launch { drawerState.close() }
                        showLogoutDialog = true
                    },
                    content = {}
                )
            }
        }
    ) {
        Scaffold(
            topBar = {
                if (!isAuthScreen) {
                    AshaTopAppBar(
                        title = screenTitle,
                        isOnline = isOnline,
                        onMenuClick = {
                            scope.launch {
                                if (drawerState.isClosed) drawerState.open() else drawerState.close()
                            }
                        },
                        onRefreshClick = {
                            viewModel.fetchDashboardSummary(workerId)
                            viewModel.fetchPatients(workerId)
                            viewModel.fetchMaternalRecords(workerId)
                            viewModel.fetchChildRecords(workerId)
                            viewModel.fetchHomeVisits(workerId)
                            viewModel.fetchVaccinations(workerId)
                            viewModel.fetchRiskPredictions(workerId)
                        },
                        onProfileClick = {
                            navController.navigate(Screen.Settings.route)
                        }
                    )
                }
            },
            bottomBar = {
                if (!isAuthScreen) {
                    NavigationBar(
                        containerColor = Color.White,
                        tonalElevation = 8.dp
                    ) {
                        val items = listOf(
                            Triple(Screen.Dashboard.route, "Home", Icons.Default.Home),
                            Triple(Screen.Patients.route, "Patients", Icons.Default.People),
                            Triple(Screen.HomeVisits.route, "Visits", Icons.Default.HomeWork),
                            Triple(Screen.AIRisk.route, "AI Risk", Icons.Default.Psychology),
                            Triple(Screen.Settings.route, "Settings", Icons.Default.Settings)
                        )

                        items.forEach { (route, label, icon) ->
                            val selected = currentRoute == route
                            NavigationBarItem(
                                selected = selected,
                                onClick = {
                                    if (currentRoute != route) {
                                        navController.navigate(route) {
                                            popUpTo(Screen.Dashboard.route) { saveState = true }
                                            launchSingleTop = true
                                            restoreState = true
                                        }
                                    }
                                },
                                icon = { Icon(icon, contentDescription = label) },
                                label = { Text(label) }
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier.padding(
                    if (isAuthScreen) PaddingValues(0.dp) else innerPadding
                )
            ) {
                NavHost(
                    navController = navController,
                    startDestination = initialDestination
                ) {
                    composable(Screen.Landing.route) {
                        LandingScreen(
                            viewModel = viewModel,
                            onSignInClick = {
                                navController.navigate(Screen.Login.route)
                            }
                        )
                    }

                    composable(Screen.Login.route) {
                        LoginScreen(
                            viewModel = viewModel,
                            onLoginSuccess = {
                                val userRole = viewModel.tokenManager.getWorkerRole()
                                val targetRoute = if (userRole.equals("admin", ignoreCase = true)) Screen.AdminDashboard.route else Screen.Dashboard.route
                                navController.navigate(targetRoute) {
                                    popUpTo(0) {
                                        inclusive = true
                                    }
                                }
                            },
                            onForgotPasswordClick = {
                                navController.navigate(Screen.ForgotPassword.route)
                            },
                            onAdminLoginClick = {
                                navController.navigate(Screen.AdminLogin.route)
                            }
                        )
                    }

                    composable(Screen.AdminLogin.route) {
                        AdminLoginScreen(
                            viewModel = viewModel,
                            onAdminLoginSuccess = {
                                navController.navigate(Screen.AdminDashboard.route) {
                                    popUpTo(0) { inclusive = true }
                                }
                            },
                            onBackToWorkerLogin = {
                                navController.popBackStack()
                            }
                        )
                    }

                    composable(Screen.AdminDashboard.route) {
                        AdminDashboardScreen(
                            viewModel = viewModel,
                            onLogout = {
                                viewModel.tokenManager.clearSession()
                                navController.navigate(Screen.Landing.route) {
                                    popUpTo(0) { inclusive = true }
                                }
                            }
                        )
                    }

                    composable(Screen.ForgotPassword.route) {
                        ForgotPasswordScreen(
                            viewModel = viewModel,
                            onBackToLogin = {
                                navController.popBackStack()
                            }
                        )
                    }

                    composable(Screen.Dashboard.route) {
                        DashboardScreen(
                            viewModel = viewModel,
                            onNavigate = { route -> navController.navigate(route) }
                        )
                    }

                    composable(Screen.Patients.route) {
                        PatientsScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.Maternal.route) {
                        MaternalHealthScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.Child.route) {
                        ChildHealthScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.Immunization.route) {
                        ImmunizationScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.HomeVisits.route) {
                        HomeVisitsScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.AIRisk.route) {
                        AIRiskScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.Reports.route) {
                        ReportsScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.SyncStatus.route) {
                        OfflineSyncScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) }
                        )
                    }

                    composable(Screen.Settings.route) {
                        SettingsScreen(
                            viewModel = viewModel,
                            onBack = { navController.popBackStack() },
                            onNavigate = { navController.navigate(it) },
                            onLogout = {
                                showLogoutDialog = true
                            }
                        )
                    }
                }
            }
        }
    }

    if (showLogoutDialog) {
        AlertDialog(
            onDismissRequest = { showLogoutDialog = false },
            title = { Text("Confirm Session Logout", fontWeight = androidx.compose.ui.text.font.FontWeight.Bold) },
            text = { Text("Are you sure you want to log out of your ASHA EHR session?") },
            confirmButton = {
                Button(
                    onClick = {
                        showLogoutDialog = false
                        viewModel.logout()
                        navController.navigate(Screen.Login.route) {
                            popUpTo(0) { inclusive = true }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFD32F2F))
                ) {
                    Text("Yes, Logout")
                }
            },
            dismissButton = {
                TextButton(onClick = { showLogoutDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}
