package com.example.ashaehrcompanion.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ShowChart
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.local.PendingSyncRecord
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

val SyncBlue = Color(0xFF0D47A1)
val SyncPrimary = Color(0xFF1976D2)
val SyncGreen = Color(0xFF2E7D32)
val SyncRed = Color(0xFFD32F2F)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OfflineSyncScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    val isOnline by viewModel.isOnline.collectAsState()
    val pendingRecords by viewModel.pendingSyncRecords.collectAsState()
    val syncHistory by viewModel.syncHistory.collectAsState()
    val isSyncing by viewModel.isSyncing.collectAsState()
    val workerId by viewModel.workerId.collectAsState()

    var statusMessage by remember { mutableStateOf<String?>(null) }
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    // Breakdown counts
    val patientsPending = pendingRecords.count { it.recordType.contains("Patient", ignoreCase = true) }
    val maternalPending = pendingRecords.count { it.recordType.contains("Maternal", ignoreCase = true) || it.recordType.contains("Mother", ignoreCase = true) }
    val childrenPending = pendingRecords.count { it.recordType.contains("Child", ignoreCase = true) }
    val vaccinationsPending = pendingRecords.count { it.recordType.contains("Immunization", ignoreCase = true) || it.recordType.contains("Vaccine", ignoreCase = true) || it.recordType.contains("Vaccination", ignoreCase = true) }
    val homeVisitsPending = pendingRecords.count { it.recordType.contains("Visit", ignoreCase = true) || it.recordType.contains("Home", ignoreCase = true) }
    val prescriptionsPending = 0
    val labDiagnosticsPending = 0
    val reportsPending = 0

    val totalPending = pendingRecords.size

    Scaffold(
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
        containerColor = HealthcareBg
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp)
        ) {
            // Main Top Header Card matching Web App (SyncStatusScreen.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                border = BorderStroke(1.dp, Color(0xFFE3F2FD))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Navigation Row
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = SyncPrimary),
                            border = BorderStroke(1.dp, SyncPrimary.copy(alpha = 0.6f))
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", tint = SyncPrimary, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SyncPrimary)
                        }

                        // Network Pill Badge
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = if (isOnline) Color(0xFFE8F5E9) else Color(0xFFFFEBEE),
                            border = BorderStroke(1.dp, if (isOnline) Color(0xFFA5D6A7) else Color(0xFFFFCDD2))
                        ) {
                            Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Wifi, contentDescription = null, tint = if (isOnline) SyncGreen else SyncRed, modifier = Modifier.size(12.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = if (isOnline) "Online • All Records Synced" else "Offline • Local Mode",
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isOnline) SyncGreen else SyncRed
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Title Block
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = SyncPrimary
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Sync, contentDescription = null, tint = Color.White, modifier = Modifier.size(24.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "Offline Synchronization Dashboard",
                                fontSize = 19.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = SyncBlue
                            )
                            Text(
                                text = "ANMOL, DHIS2, CommCare & OpenMRS Healthcare Standard",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Action Buttons Row
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = {
                                viewModel.fetchPatients(workerId)
                                scope.launch {
                                    snackbarHostState.showSnackbar("Synchronization status refreshed!")
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                            border = BorderStroke(1.dp, SyncPrimary)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = null, tint = SyncPrimary, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Refresh Status", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SyncPrimary)
                        }

                        Button(
                            onClick = {
                                if (!isOnline) {
                                    Toast.makeText(context, "No Internet Connection. Connect to sync.", Toast.LENGTH_SHORT).show()
                                    return@Button
                                }
                                viewModel.syncNow { succ, fail ->
                                    statusMessage = if (fail == 0) "$succ records synchronized successfully!" else "$succ synced, $fail failed."
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = if (isOnline && totalPending > 0) SyncPrimary else Color(0xFFB0BEC5)),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                            enabled = isOnline && totalPending > 0 && !isSyncing
                        ) {
                            if (isSyncing) {
                                CircularProgressIndicator(modifier = Modifier.size(14.dp), color = Color.White)
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Syncing...", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            } else {
                                Icon(Icons.Default.Sync, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Sync Now ($totalPending)", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }
                    }
                }
            }

            // Network Connection Status Card matching Web App
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(44.dp),
                            shape = CircleShape,
                            color = if (isOnline) Color(0xFFE8F5E9) else Color(0xFFFFEBEE)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    if (isOnline) Icons.Default.Wifi else Icons.Default.WifiOff,
                                    contentDescription = null,
                                    tint = if (isOnline) SyncGreen else SyncRed,
                                    modifier = Modifier.size(24.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.width(12.dp))

                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(8.dp)
                                        .clip(CircleShape)
                                        .background(if (isOnline) SyncGreen else SyncRed)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = if (isOnline) "Network Online" else "Network Offline",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (isOnline) SyncGreen else SyncRed
                                )
                            }

                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = if (isOnline)
                                    if (totalPending > 0) "Internet connection active. $totalPending records waiting to sync." else "All electronic health records are fully synchronized with MongoDB Cloud database."
                                else "Working in Offline Mode. All new form entries are safely saved in local storage.",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                    }

                    Spacer(modifier = Modifier.width(10.dp))

                    // Last Sync Info Box
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color(0xFFF4F8FC)
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), horizontalAlignment = Alignment.End) {
                            Text("LAST SUCCESSFUL SYNC", fontSize = 8.5.sp, fontWeight = FontWeight.ExtraBold, color = TextSecondary)
                            Text(viewModel.syncManager.getLastSyncTime(), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = SyncBlue)
                        }
                    }
                }
            }

            // Pending Synchronization Breakdown Grid matching Web App
            Text("📂 Pending Synchronization Breakdown ($totalPending)", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = SyncBlue)
            Spacer(modifier = Modifier.height(10.dp))

            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 16.dp)
            ) {
                item {
                    WebSyncBreakdownCard(title = "Patients Directory", subtext = "General registration records", pending = patientsPending, borderAccent = SyncPrimary, icon = Icons.Default.People, iconBg = Color(0xFFE3F2FD))
                }
                item {
                    WebSyncBreakdownCard(title = "Maternal Health", subtext = "ANC checkup & pregnancy logs", pending = maternalPending, borderAccent = Color(0xFFC2185B), icon = Icons.Default.Favorite, iconBg = Color(0xFFFCE4EC))
                }
                item {
                    WebSyncBreakdownCard(title = "Children Health", subtext = "Infant nutrition & growth logs", pending = childrenPending, borderAccent = Color(0xFF00ACC1), icon = Icons.Default.ChildCare, iconBg = Color(0xFFE0F7FA))
                }
                item {
                    WebSyncBreakdownCard(title = "Vaccinations", subtext = "Immunization tracking entries", pending = vaccinationsPending, borderAccent = Color(0xFF7B1FA2), icon = Icons.Default.Shield, iconBg = Color(0xFFF3E5F5))
                }
                item {
                    WebSyncBreakdownCard(title = "Prescriptions", subtext = "Dosage & medical refills", pending = prescriptionsPending, borderAccent = SyncGreen, icon = Icons.Default.Description, iconBg = Color(0xFFE8F5E9))
                }
                item {
                    WebSyncBreakdownCard(title = "Lab Diagnostics", subtext = "Hb & blood sugar test results", pending = labDiagnosticsPending, borderAccent = WarmOrange, icon = Icons.AutoMirrored.Filled.ShowChart, iconBg = Color(0xFFFFF3E0))
                }
                item {
                    WebSyncBreakdownCard(title = "Reports", subtext = "Aggregated monthly reports", pending = reportsPending, borderAccent = Color(0xFF455A64), icon = Icons.Default.Folder, iconBg = Color(0xFFECEFF1))
                }
            }

            // Pending Queue Details Card matching Web App
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("📋 IndexedDB Pending Queue Details", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = SyncBlue)
                    Spacer(modifier = Modifier.height(10.dp))

                    if (pendingRecords.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SyncGreen, modifier = Modifier.size(44.dp))
                                Spacer(modifier = Modifier.height(8.dp))
                                Text("All Records Synchronized", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = SyncGreen)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("IndexedDB object store queue is clean.", fontSize = 12.sp, color = TextSecondary)
                            }
                        }
                    } else {
                        // Queue Items
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            pendingRecords.forEach { record ->
                                Surface(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFFAFAFA),
                                    border = BorderStroke(1.dp, Color(0xFFECEFF1))
                                ) {
                                    Row(
                                        modifier = Modifier.padding(12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            val recIdText = record.record_id ?: record.patientId ?: record.localId
                                            Text("$recIdText • ${record.patientName} (${record.entity_type})", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SyncBlue)
                                            Text("Created: ${record.created_at}", fontSize = 11.sp, color = TextSecondary)
                                        }

                                        Surface(shape = RoundedCornerShape(6.dp), color = WarmOrange.copy(alpha = 0.15f)) {
                                            Text(record.status.uppercase(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = WarmOrange, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun WebSyncBreakdownCard(
    title: String,
    subtext: String,
    pending: Int,
    borderAccent: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconBg: Color
) {
    Card(
        modifier = Modifier
            .width(185.dp)
            .height(115.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(12.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    modifier = Modifier.size(28.dp),
                    shape = RoundedCornerShape(6.dp),
                    color = iconBg
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = borderAccent, modifier = Modifier.size(14.dp))
                    }
                }

                Surface(shape = RoundedCornerShape(10.dp), color = borderAccent.copy(alpha = 0.12f)) {
                    Text("$pending Pending", fontSize = 9.5.sp, fontWeight = FontWeight.ExtraBold, color = borderAccent, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                }
            }

            Column {
                Text(text = title, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = SyncBlue, maxLines = 1)
                Text(text = subtext, fontSize = 9.5.sp, color = TextSecondary, maxLines = 1)
            }
        }
    }
}
