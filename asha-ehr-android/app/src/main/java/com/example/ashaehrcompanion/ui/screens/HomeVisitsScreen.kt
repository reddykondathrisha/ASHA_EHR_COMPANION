package com.example.ashaehrcompanion.ui.screens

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
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.model.ClinicalMeasurements
import com.example.ashaehrcompanion.data.model.HomeVisitRecord
import com.example.ashaehrcompanion.data.model.HomeVisitRequest
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

val HeaderDarkBlue = Color(0xFF0288D1)
val BrightGreen = Color(0xFF00C853)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeVisitsScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val rawVisits by viewModel.homeVisits.collectAsState()
    val patients by viewModel.patients.collectAsState()
    val isLoading by viewModel.isLoadingHomeVisits.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedReasonFilter by remember { mutableStateOf("All") }
    var selectedStatusFilter by remember { mutableStateOf("All") }
    var selectedTrackerTab by remember { mutableStateOf("All") }

    var selectedVisitDetails by remember { mutableStateOf<HomeVisitRecord?>(null) }
    var visitToEdit by remember { mutableStateOf<HomeVisitRecord?>(null) }
    var visitToDelete by remember { mutableStateOf<HomeVisitRecord?>(null) }

    var showRecordModal by remember { mutableStateOf(false) }
    var viewMode by remember { mutableStateOf("Table") } // "Table" or "Card"

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchHomeVisits(workerId)
        viewModel.fetchPatients(workerId)
    }

    // Dynamic Metrics Calculations
    val curDateStr = remember { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) }
    val visitsTodayCount = rawVisits.count { it.getDisplayVisitDate().startsWith(curDateStr) }
    val upcomingCount = rawVisits.count { it.getComputedFollowUpStatus() == "Upcoming" }
    val dueTodayCount = rawVisits.count { it.getComputedFollowUpStatus() == "Due Today" }
    val overdueCount = rawVisits.count { it.getComputedFollowUpStatus() == "Overdue" }

    // Multi-field Filter Logic matching Web App
    val filteredVisits = remember(rawVisits, searchQuery, selectedReasonFilter, selectedStatusFilter, selectedTrackerTab) {
        rawVisits.filter { v ->
            val q = searchQuery.lowercase().trim()
            val pName = v.getDisplayPatientName().lowercase()
            val pId = v.getDisplayPatientId().lowercase()
            val reason = v.getDisplayReason().lowercase()
            val obs = v.getDisplayGeneralObservations().lowercase()

            val matchesSearch = q.isBlank() || pName.contains(q) || pId.contains(q) || reason.contains(q) || obs.contains(q)

            val matchesReason = selectedReasonFilter == "All" || reason.contains(selectedReasonFilter.lowercase())

            val st = v.getComputedFollowUpStatus()
            val matchesStatus = when (selectedStatusFilter) {
                "Due Today" -> st == "Due Today"
                "Upcoming" -> st == "Upcoming"
                "Overdue" -> st == "Overdue"
                "Completed" -> st == "Completed"
                else -> true
            }

            val matchesTab = when (selectedTrackerTab) {
                "Due Today" -> st == "Due Today"
                "Overdue" -> st == "Overdue"
                "Upcoming" -> st == "Upcoming"
                "Completed" -> st == "Completed"
                else -> true
            }

            matchesSearch && matchesReason && matchesStatus && matchesTab
        }
    }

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
            // Online Status Banner Card
            Card(
                modifier = Modifier
                    .wrapContentWidth()
                    .padding(bottom = 12.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFE0E0E0))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935))
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text(
                            text = if (isOnline) "● Online + Sub-Center" else "● Offline",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935)
                        )
                        Text(
                            text = if (isOnline) "Home visit records synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (HomeVisitsHeader.jsx)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = HeaderDarkBlue),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Top Row: Navigation & Record Home Visit Button
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.6f))
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", tint = Color.White, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        }

                        Button(
                            onClick = {
                                visitToEdit = null
                                showRecordModal = true
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = BrightGreen),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Record Home Visit", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White, maxLines = 1)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Title Block
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = Color.White.copy(alpha = 0.2f)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.DateRange, contentDescription = null, tint = Color.White, modifier = Modifier.size(24.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Surface(shape = RoundedCornerShape(6.dp), color = Color.White.copy(alpha = 0.2f)) {
                                Text("ASHA CLINICAL FIELD CARE", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = Color.White, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Home Visits & Follow-up",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White
                            )
                            Text(
                                text = "Record patient home visits, clinical observations, follow-up care and referral progress.",
                                fontSize = 11.sp,
                                color = Color.White.copy(alpha = 0.85f),
                                maxLines = 1
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Refresh Button
                    OutlinedButton(
                        onClick = {
                            viewModel.fetchHomeVisits(workerId)
                            scope.launch {
                                snackbarHostState.showSnackbar("Refreshing home visit records...")
                            }
                        },
                        shape = RoundedCornerShape(8.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 5.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.6f))
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Refresh", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
            }

            // 4 Stat Cards Row matching Web App (HomeVisitsSummaryCards.jsx)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                item {
                    WebHomeVisitStatCard(
                        title = "Visits Today",
                        count = visitsTodayCount,
                        subtitle = "Visits completed today",
                        accentColor = Color(0xFF2E7D32),
                        icon = Icons.Default.CheckCircle,
                        onClick = { selectedTrackerTab = "All" }
                    )
                }
                item {
                    WebHomeVisitStatCard(
                        title = "Upcoming Follow-ups",
                        count = upcomingCount,
                        subtitle = "Scheduled in coming days",
                        accentColor = HeaderDarkBlue,
                        icon = Icons.Default.CalendarToday,
                        onClick = { selectedTrackerTab = "Upcoming" }
                    )
                }
                item {
                    WebHomeVisitStatCard(
                        title = "Due Today",
                        count = dueTodayCount,
                        subtitle = "Follow-ups due today",
                        accentColor = WarmOrange,
                        icon = Icons.Default.Schedule,
                        onClick = { selectedTrackerTab = "Due Today" }
                    )
                }
                item {
                    WebHomeVisitStatCard(
                        title = "Overdue Follow-ups",
                        count = overdueCount,
                        subtitle = "Action required immediately",
                        accentColor = AlertRed,
                        icon = Icons.Default.Warning,
                        onClick = { selectedTrackerTab = "Overdue" }
                    )
                }
            }

            // Follow-Up Care Tracker Card matching Web App (FollowUpDueSection.jsx)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Schedule, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Follow-Up Care Tracker", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    // Tracker Tabs
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        item {
                            FilterChip(
                                selected = selectedTrackerTab == "All",
                                onClick = { selectedTrackerTab = "All" },
                                label = { Text("📋 All (${rawVisits.size})") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedTrackerTab == "Due Today",
                                onClick = { selectedTrackerTab = "Due Today" },
                                label = { Text("🕒 Due Today ($dueTodayCount)") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedTrackerTab == "Overdue",
                                onClick = { selectedTrackerTab = "Overdue" },
                                label = { Text("⚠️ Overdue ($overdueCount)") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedTrackerTab == "Upcoming",
                                onClick = { selectedTrackerTab = "Upcoming" },
                                label = { Text("📅 Upcoming ($upcomingCount)") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedTrackerTab == "Completed",
                                onClick = { selectedTrackerTab = "Completed" },
                                label = { Text("✓ Completed (${rawVisits.count { it.getComputedFollowUpStatus() == "Completed" }})") }
                            )
                        }
                    }
                }
            }

            // Home Visit History Card Header & Search
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Home Visit History", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                            Text("Showing ${filteredVisits.size} home visit records", fontSize = 11.sp, color = TextSecondary)
                        }

                        if (searchQuery.isNotBlank() || selectedReasonFilter != "All" || selectedStatusFilter != "All") {
                            TextButton(
                                onClick = {
                                    searchQuery = ""
                                    selectedReasonFilter = "All"
                                    selectedStatusFilter = "All"
                                    selectedTrackerTab = "Due Today"
                                }
                            ) {
                                Text("Reset Filters", fontSize = 12.sp, color = AlertRed, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search patient name or patient ID...", fontSize = 13.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = RoyalBlue) },
                        trailingIcon = {
                            if (searchQuery.isNotEmpty()) {
                                IconButton(onClick = { searchQuery = "" }) {
                                    Icon(Icons.Default.Clear, contentDescription = "Clear", tint = Color.Gray)
                                }
                            }
                        },
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFFFAFAFA),
                            unfocusedContainerColor = Color(0xFFFAFAFA),
                            focusedBorderColor = RoyalBlue
                        ),
                        singleLine = true
                    )
                }
            }

            // View Mode Header & History Data Table
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Visit Records (${filteredVisits.size})",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0D47A1)
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(
                        selected = viewMode == "Table",
                        onClick = { viewMode = "Table" },
                        label = { Text("Table") },
                        leadingIcon = { Icon(Icons.Default.TableChart, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    FilterChip(
                        selected = viewMode == "Card",
                        onClick = { viewMode = "Card" },
                        label = { Text("Card") },
                        leadingIcon = { Icon(Icons.Default.ViewAgenda, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                }
            }

            // Main Records Container Card
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    if (isLoading) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(200.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                CircularProgressIndicator(color = HeaderDarkBlue)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Loading Home Visit Records...", fontSize = 13.sp, color = HeaderDarkBlue, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (rawVisits.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("🏡", fontSize = 40.sp)
                                Spacer(modifier = Modifier.height(8.dp))
                                Text("No home visits recorded yet.", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("Click '+ Record Home Visit' above to add your first patient home visit.", fontSize = 13.sp, color = Color(0xFF78909C))
                                Spacer(modifier = Modifier.height(14.dp))
                                Button(
                                    onClick = { showRecordModal = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = BrightGreen)
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Record First Home Visit")
                                }
                            }
                        }
                    } else if (filteredVisits.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No matching home visit records found.", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No home visits match your active search filter.", fontSize = 13.sp, color = Color(0xFF78909C))
                            }
                        }
                    } else if (viewMode == "Table") {
                        // Web Table Layout
                        val horizontalScrollState = rememberScrollState()
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(horizontalScrollState)
                            ) {
                                Column {
                                    // Table Header Row
                                    Row(
                                        modifier = Modifier
                                            .background(Color(0xFFF4F8FC))
                                            .padding(vertical = 12.dp, horizontal = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("PATIENT ID", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("PATIENT NAME", modifier = Modifier.width(150.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VISIT DATE", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("REASON FOR VISIT", modifier = Modifier.width(150.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("SYMPTOMS", modifier = Modifier.width(140.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ADHERENCE", modifier = Modifier.width(120.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("REFERRAL", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("STATUS", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ACTIONS", modifier = Modifier.width(220.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    filteredVisits.forEach { visit ->
                                        Row(
                                            modifier = Modifier
                                                .clickable { selectedVisitDetails = visit }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(visit.getDisplayPatientId(), modifier = Modifier.width(110.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DeepPurple)

                                            Row(modifier = Modifier.width(150.dp), verticalAlignment = Alignment.CenterVertically) {
                                                Surface(modifier = Modifier.size(26.dp), shape = CircleShape, color = HeaderDarkBlue) {
                                                    Box(contentAlignment = Alignment.Center) {
                                                        Text(visit.getDisplayPatientName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                                    }
                                                }
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(visit.getDisplayPatientName(), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                            }

                                            Text(visit.getDisplayVisitDate().ifBlank { "N/A" }, modifier = Modifier.width(100.dp), fontSize = 11.sp, color = TextSecondary)
                                            Text(visit.getDisplayReason(), modifier = Modifier.width(150.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                            Text(visit.getDisplaySymptoms(), modifier = Modifier.width(140.dp), fontSize = 11.sp, color = Color(0xFF37474F), maxLines = 1)
                                            Text(visit.getDisplayMedicationAdherence(), modifier = Modifier.width(120.dp), fontSize = 11.sp, color = Color(0xFF37474F))
                                            Text(visit.getDisplayReferralStatus(), modifier = Modifier.width(110.dp), fontSize = 11.sp, color = Color(0xFF37474F))

                                            val computedSt = visit.getComputedFollowUpStatus()
                                            val statusColor = when (computedSt.lowercase()) {
                                                "completed" -> Color(0xFF2E7D32)
                                                "overdue" -> AlertRed
                                                "due today" -> WarmOrange
                                                else -> HeaderDarkBlue
                                            }

                                            Box(modifier = Modifier.width(110.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = statusColor.copy(alpha = 0.12f)) {
                                                    Text(
                                                        text = computedSt,
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        color = statusColor,
                                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp)
                                                    )
                                                }
                                            }

                                            // Action Buttons
                                            Row(
                                                modifier = Modifier.width(220.dp),
                                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .clickable { selectedVisitDetails = visit },
                                                    color = Color(0xFFE3F2FD)
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                                                        .clickable {
                                                            visitToEdit = visit
                                                            showRecordModal = true
                                                        },
                                                    color = Color.White
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Spacer(modifier = Modifier.width(4.dp))

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                                                        .clickable {
                                                            visitToDelete = visit
                                                        },
                                                    color = Color(0xFFFFEBEE)
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFD32F2F), modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Delete", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                                                    }
                                                }
                                            }
                                        }
                                        HorizontalDivider(color = Color(0xFFECEFF1))
                                    }
                                }
                            }
                        }
                    } else {
                        // Card View Layout
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            filteredVisits.forEach { visit ->
                                WebStyleHomeVisitCard(
                                    visit = visit,
                                    onView = { selectedVisitDetails = visit },
                                    onEdit = {
                                        visitToEdit = visit
                                        showRecordModal = true
                                    },
                                    onDelete = {
                                        visitToDelete = visit
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // View Details Modal Dialog
    selectedVisitDetails?.let { visit ->
        HomeVisitDetailsModal(
            visit = visit,
            onDismiss = { selectedVisitDetails = null },
            onEdit = {
                selectedVisitDetails = null
                visitToEdit = visit
                showRecordModal = true
            }
        )
    }

    // Delete Confirmation Dialog
    visitToDelete?.let { visit ->
        AlertDialog(
            onDismissRequest = { visitToDelete = null },
            title = { Text("Delete Home Visit Record", fontWeight = FontWeight.Bold) },
            text = { Text("Are you sure you want to delete the home visit record for ${visit.patientName ?: "Patient"} (${visit.visitDate ?: ""})?") },
            confirmButton = {
                Button(
                    onClick = {
                        val vId = visit.visitId ?: visit.id ?: ""
                        visitToDelete = null
                        viewModel.deleteHomeVisit(
                            vId,
                            onSuccess = {
                                scope.launch { snackbarHostState.showSnackbar("Home visit record deleted successfully.") }
                            },
                            onError = { err ->
                                scope.launch { snackbarHostState.showSnackbar(err) }
                            }
                        )
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFD32F2F))
                ) {
                    Text("Delete")
                }
            },
            dismissButton = {
                TextButton(onClick = { visitToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Record Home Visit Modal (Matching exact Web Screenshots 3, 4 & 5)
    if (showRecordModal) {
        FullWebHomeVisitFormModal(
            visitToEdit = visitToEdit,
            viewModel = viewModel,
            patients = patients,
            onDismiss = {
                showRecordModal = false
                visitToEdit = null
            },
            onSuccess = { msg ->
                showRecordModal = false
                visitToEdit = null
                scope.launch {
                    snackbarHostState.showSnackbar(msg)
                }
            }
        )
    }
}

@Composable
fun WebHomeVisitStatCard(
    title: String,
    count: Int,
    subtitle: String,
    accentColor: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onClick: () -> Unit = {}
) {
    Card(
        modifier = Modifier
            .width(185.dp)
            .height(115.dp)
            .clickable { onClick() },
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
                Text(text = title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Surface(
                    modifier = Modifier.size(28.dp),
                    shape = RoundedCornerShape(6.dp),
                    color = accentColor.copy(alpha = 0.12f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = accentColor, modifier = Modifier.size(14.dp))
                    }
                }
            }

            Column {
                Text(text = "$count", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = accentColor)
                Text(text = subtitle, fontSize = 9.5.sp, color = TextSecondary, maxLines = 1)
            }
        }
    }
}

@Composable
fun WebStyleHomeVisitCard(
    visit: HomeVisitRecord,
    onView: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit = {}
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onView() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFFAFAFA)),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    modifier = Modifier.size(36.dp),
                    shape = CircleShape,
                    color = HeaderDarkBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.HomeWork, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(visit.getDisplayPatientName(), fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Spacer(modifier = Modifier.width(6.dp))
                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF3E5F5)) {
                            Text(visit.getDisplayPatientId(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = DeepPurple, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Village: ${visit.getDisplayVillage()} • Reason: ${visit.getDisplayReason()}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    Text("Visit Date: ${visit.getDisplayVisitDate().ifBlank { "Today" }} • Adherence: ${visit.getDisplayMedicationAdherence()}", fontSize = 11.sp, color = TextSecondary)
                }

                val computedSt = visit.getComputedFollowUpStatus()
                val statusColor = when (computedSt.lowercase()) {
                    "completed" -> Color(0xFF2E7D32)
                    "overdue" -> AlertRed
                    "due today" -> WarmOrange
                    else -> HeaderDarkBlue
                }

                Surface(shape = RoundedCornerShape(8.dp), color = statusColor.copy(alpha = 0.12f)) {
                    Text(
                        text = computedSt,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = statusColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
            HorizontalDivider(color = Color(0xFFF0F0F0))
            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .clickable { onView() },
                    color = Color(0xFFE3F2FD)
                ) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(6.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                        .clickable { onEdit() },
                    color = Color.White
                ) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(6.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                        .clickable { onDelete() },
                    color = Color(0xFFFFEBEE)
                ) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFD32F2F), modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Delete", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                    }
                }
            }
        }
    }
}

// Full Web Record Home Visit Form Modal (Matching exact Web Screenshots 3, 4 & 5)
@Composable
fun FullWebHomeVisitFormModal(
    visitToEdit: HomeVisitRecord? = null,
    viewModel: AshaViewModel,
    patients: List<Patient>,
    onDismiss: () -> Unit,
    onSuccess: (String) -> Unit
) {
    val isEditMode = visitToEdit != null
    val curDateStr = remember { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) }

    var selectedPatient by remember {
        mutableStateOf<Patient?>(
            patients.find { (it.id ?: it.patientId) == visitToEdit?.getDisplayPatientId() || it.patientId == visitToEdit?.getDisplayPatientId() } ?: patients.firstOrNull()
        )
    }
    var visitDate by remember { mutableStateOf(visitToEdit?.getDisplayVisitDate()?.ifBlank { curDateStr } ?: curDateStr) }
    var reasonForVisit by remember { mutableStateOf(visitToEdit?.getDisplayReason()?.ifBlank { "Routine Follow-up" } ?: "Routine Follow-up") }
    var customReason by remember { mutableStateOf(visitToEdit?.customReason ?: "") }
    var symptomsObserved by remember { mutableStateOf(visitToEdit?.getDisplaySymptoms() ?: "") }

    var temp by remember { mutableStateOf(visitToEdit?.fetchTemperature() ?: "") }
    var systolicBP by remember { mutableStateOf(visitToEdit?.fetchSystolic() ?: "") }
    var diastolicBP by remember { mutableStateOf(visitToEdit?.fetchDiastolic() ?: "") }
    var pulse by remember { mutableStateOf(visitToEdit?.fetchPulse() ?: "") }
    var spO2 by remember { mutableStateOf(visitToEdit?.fetchSpo2() ?: "") }
    var weight by remember { mutableStateOf(visitToEdit?.fetchWeight() ?: "") }
    var sugar by remember { mutableStateOf(visitToEdit?.fetchBloodSugar() ?: "") }
    var hb by remember { mutableStateOf(visitToEdit?.fetchHb() ?: "") }

    var medAdherence by remember { mutableStateOf(visitToEdit?.getDisplayMedicationAdherence()?.ifBlank { "Taking regularly" } ?: "Taking regularly") }
    var medAdherenceNotes by remember { mutableStateOf(visitToEdit?.medicationAdherenceNotes ?: visitToEdit?.medicationNotes ?: "") }
    var observations by remember { mutableStateOf(visitToEdit?.getDisplayGeneralObservations() ?: "") }
    var referralStatus by remember { mutableStateOf(visitToEdit?.getDisplayReferralStatus()?.ifBlank { "No Referral" } ?: "No Referral") }
    var referralNotes by remember { mutableStateOf(visitToEdit?.referralNotes ?: "") }
    var nextFollowUpDate by remember { mutableStateOf(visitToEdit?.getDisplayNextFollowUpDate() ?: "") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    val reasonOptions = listOf(
        "Routine Follow-up", "ANC Follow-up", "PNC Follow-up", "Child Health Checkup",
        "Immunization Follow-up", "Chronic Disease Monitoring", "High Risk Care",
        "Post-Hospitalization Check", "Other"
    )
    val adherenceOptions = listOf(
        "Taking regularly", "Partial adherence", "Not taking medication",
        "Prescription completed", "Side effects reported"
    )
    val referralOptions = listOf(
        "No Referral", "Referred to PHC", "Referred to CHC",
        "Referred to District Hospital", "Referred to Specialist", "Emergency Referral"
    )

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        modifier = Modifier.size(36.dp),
                        shape = RoundedCornerShape(8.dp),
                        color = RoyalBlue
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.Default.DateRange, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                        }
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = if (isEditMode) "Edit Home Visit" else "Record Home Visit",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color(0xFF0D47A1)
                        )
                        Text(
                            text = "Record field visit observations, measurements, and follow-up plan",
                            fontSize = 11.sp,
                            color = TextSecondary
                        )
                    }
                }

                IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.Gray)
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                // SECTION 1: 👤 Patient Information
                Text("1. Patient Information", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                Spacer(modifier = Modifier.height(6.dp))

                if (patients.isNotEmpty()) {
                    SimpleDropdownPicker(
                        label = "Select Registered Patient *",
                        selectedValue = selectedPatient?.let { "${it.getDisplayName()} (${it.getDisplayId()}) — ${it.village ?: "Sakibanda"}" } ?: "",
                        options = patients.map { "${it.getDisplayName()} (${it.getDisplayId()}) — ${it.village ?: "Sakibanda"}" },
                        onSelect = { selectedStr ->
                            selectedPatient = patients.find { "${it.getDisplayName()} (${it.getDisplayId()}) — ${it.village ?: "Sakibanda"}" == selectedStr }
                        }
                    )
                } else {
                    Text("No registered patients found for this village.", fontSize = 12.sp, color = AlertRed)
                }

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = visitDate,
                    onValueChange = { visitDate = it },
                    label = { Text("Visit Date *") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(14.dp))

                // SECTION 2: 🩺 Reason & Symptoms
                Text("2. Reason & Symptoms", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                Spacer(modifier = Modifier.height(6.dp))

                SimpleDropdownPicker(
                    label = "Reason for Visit *",
                    selectedValue = reasonForVisit,
                    options = reasonOptions,
                    onSelect = { reasonForVisit = it }
                )

                if (reasonForVisit == "Other") {
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customReason,
                        onValueChange = { customReason = it },
                        label = { Text("Specify Custom Reason *") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = symptomsObserved,
                    onValueChange = { symptomsObserved = it },
                    label = { Text("Symptoms Observed") },
                    placeholder = { Text("Enter or quick-select observed symptoms...") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(6.dp))

                // Quick Select Symptom Pills
                Text("Quick Select:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                Spacer(modifier = Modifier.height(4.dp))

                val quickSymptoms = listOf("Fever", "Cough", "Headache", "Dizziness", "Abdominal Pain", "Vomiting", "Diarrhea", "Weakness", "No Symptoms")
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(quickSymptoms) { sym ->
                        FilterChip(
                            selected = symptomsObserved.contains(sym),
                            onClick = {
                                if (sym == "No Symptoms") {
                                    symptomsObserved = "No Symptoms"
                                } else {
                                    if (symptomsObserved.isBlank() || symptomsObserved == "No Symptoms") {
                                        symptomsObserved = sym
                                    } else if (!symptomsObserved.contains(sym)) {
                                        symptomsObserved = "$symptomsObserved, $sym"
                                    }
                                }
                            },
                            label = { Text("+ $sym", fontSize = 11.sp) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // SECTION 3: ❤️ Clinical Measurements
                Text("3. Clinical Measurements", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                Text("Enter actual recorded vitals during home visit. Leave blank if not measured.", fontSize = 10.sp, color = TextSecondary)
                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = temp,
                        onValueChange = { temp = it },
                        label = { Text("Temp (°F)") },
                        placeholder = { Text("98.6") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = systolicBP,
                        onValueChange = { systolicBP = it },
                        label = { Text("Systolic BP") },
                        placeholder = { Text("120") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = diastolicBP,
                        onValueChange = { diastolicBP = it },
                        label = { Text("Diastolic BP") },
                        placeholder = { Text("80") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = pulse,
                        onValueChange = { pulse = it },
                        label = { Text("Pulse (bpm)") },
                        placeholder = { Text("72") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = spO2,
                        onValueChange = { spO2 = it },
                        label = { Text("SpO₂ (%)") },
                        placeholder = { Text("98") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = weight,
                        onValueChange = { weight = it },
                        label = { Text("Weight (kg)") },
                        placeholder = { Text("60") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = sugar,
                        onValueChange = { sugar = it },
                        label = { Text("Blood Sugar (mg/dL)") },
                        placeholder = { Text("95") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = hb,
                        onValueChange = { hb = it },
                        label = { Text("Hemoglobin (g/dL)") },
                        placeholder = { Text("12.0") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // SECTION 4: 📋 Clinical Observations & Adherence
                Text("4. Clinical Observations & Adherence", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(modifier = Modifier.weight(1f)) {
                        SimpleDropdownPicker(
                            label = "Medication Adherence",
                            selectedValue = medAdherence,
                            options = adherenceOptions,
                            onSelect = { medAdherence = it }
                        )
                    }
                    Box(modifier = Modifier.weight(1f)) {
                        SimpleDropdownPicker(
                            label = "Referral Status",
                            selectedValue = referralStatus,
                            options = referralOptions,
                            onSelect = { referralStatus = it }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = medAdherenceNotes,
                    onValueChange = { medAdherenceNotes = it },
                    label = { Text("Medication Adherence Notes") },
                    placeholder = { Text("Record reason for missed doses...") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = observations,
                    onValueChange = { observations = it },
                    label = { Text("General Observations") },
                    placeholder = { Text("Enter observations from home visit...") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = referralNotes,
                    onValueChange = { referralNotes = it },
                    label = { Text("Referral Notes") },
                    placeholder = { Text("Enter referral progress or clinical notes...") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(14.dp))

                // SECTION 5: 📅 Next Follow-Up Schedule
                Text("5. Next Follow-Up Schedule", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                Spacer(modifier = Modifier.height(6.dp))

                OutlinedTextField(
                    value = nextFollowUpDate,
                    onValueChange = { nextFollowUpDate = it },
                    label = { Text("Next Follow-up Date") },
                    placeholder = { Text("yyyy-MM-dd") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(6.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("Quick Calculate:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    FilterChip(
                        selected = false,
                        onClick = {
                            val c = Calendar.getInstance()
                            c.add(Calendar.DAY_OF_YEAR, 7)
                            nextFollowUpDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(c.time)
                        },
                        label = { Text("+7 Days", fontSize = 11.sp) }
                    )
                    FilterChip(
                        selected = false,
                        onClick = {
                            val c = Calendar.getInstance()
                            c.add(Calendar.DAY_OF_YEAR, 14)
                            nextFollowUpDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(c.time)
                        },
                        label = { Text("+14 Days", fontSize = 11.sp) }
                    )
                    FilterChip(
                        selected = false,
                        onClick = {
                            val c = Calendar.getInstance()
                            c.add(Calendar.DAY_OF_YEAR, 30)
                            nextFollowUpDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(c.time)
                        },
                        label = { Text("+30 Days", fontSize = 11.sp) }
                    )
                }

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val pName = selectedPatient?.getDisplayName() ?: visitToEdit?.getDisplayPatientName()
                    val pId = selectedPatient?.getDisplayId() ?: visitToEdit?.getDisplayPatientId()
                    val village = selectedPatient?.village ?: visitToEdit?.getDisplayVillage() ?: "Sakibanda"

                    if (pName.isNullOrBlank()) {
                        errorMessage = "Please select a registered patient."
                        return@Button
                    }

                    isSubmitting = true
                    val bpCombined = if (systolicBP.isNotBlank() && diastolicBP.isNotBlank()) "$systolicBP/$diastolicBP" else null

                    val measurementsMap = mapOf(
                        "temperature" to temp.ifBlank { null },
                        "systolic" to systolicBP.ifBlank { null },
                        "diastolic" to diastolicBP.ifBlank { null },
                        "pulse" to pulse.ifBlank { null },
                        "spo2" to spO2.ifBlank { null },
                        "weight" to weight.ifBlank { null },
                        "bloodSugar" to sugar.ifBlank { null },
                        "hb" to hb.ifBlank { null }
                    )

                    if (isEditMode && visitToEdit != null) {
                        val targetVisitId = visitToEdit.visitId ?: visitToEdit.id ?: ""
                        val updatePayload = mapOf<String, Any?>(
                            "patientId" to pId,
                            "patientName" to pName,
                            "village" to village,
                            "visitDate" to visitDate,
                            "reasonForVisit" to reasonForVisit,
                            "customReason" to if (reasonForVisit == "Other") customReason else "",
                            "symptomsObserved" to symptomsObserved,
                            "clinicalMeasurements" to measurementsMap,
                            "bodyTemperature" to temp.ifBlank { null },
                            "bloodPressure" to bpCombined,
                            "pulseRate" to pulse.ifBlank { null },
                            "oxygenLevel" to spO2.ifBlank { null },
                            "bodyWeight" to weight.ifBlank { null },
                            "bloodSugar" to sugar.ifBlank { null },
                            "medicationAdherence" to medAdherence,
                            "medicationAdherenceNotes" to medAdherenceNotes,
                            "generalObservations" to observations,
                            "referralStatus" to referralStatus,
                            "referralNotes" to referralNotes,
                            "nextFollowUpDate" to nextFollowUpDate.ifBlank { null },
                            "followUpStatus" to (visitToEdit.followUpStatus ?: "Completed")
                        )

                        viewModel.updateHomeVisit(
                            visitId = targetVisitId,
                            updatedData = updatePayload,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Home visit record updated successfully.")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    } else {
                        val req = HomeVisitRequest(
                            patientName = pName,
                            patientId = pId,
                            village = village,
                            visitDate = visitDate,
                            reasonForVisit = reasonForVisit,
                            customReason = if (reasonForVisit == "Other") customReason else "",
                            symptomsObserved = symptomsObserved,
                            clinicalMeasurements = ClinicalMeasurements(
                                temperature = temp.ifBlank { null },
                                systolic = systolicBP.ifBlank { null },
                                diastolic = diastolicBP.ifBlank { null },
                                pulse = pulse.ifBlank { null },
                                spo2 = spO2.ifBlank { null },
                                weight = weight.ifBlank { null },
                                bloodSugar = sugar.ifBlank { null },
                                hb = hb.ifBlank { null }
                            ),
                            bodyTemperature = temp.ifBlank { null },
                            bloodPressure = bpCombined,
                            pulseRate = pulse.ifBlank { null },
                            oxygenLevel = spO2.ifBlank { null },
                            bodyWeight = weight.ifBlank { null },
                            bloodSugar = sugar.ifBlank { null },
                            medicationAdherence = medAdherence,
                            medicationAdherenceNotes = medAdherenceNotes,
                            generalObservations = observations,
                            referralStatus = referralStatus,
                            referralNotes = referralNotes,
                            nextFollowUpDate = nextFollowUpDate.ifBlank { null },
                            followUpStatus = "Completed"
                        )

                        viewModel.createHomeVisit(
                            request = req,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Home visit recorded successfully.")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = BrightGreen),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Icon(Icons.Default.Save, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isEditMode) "Update Home Visit" else "Save Home Visit", fontWeight = FontWeight.Bold)
                }
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

@Composable
fun SimpleDropdownPicker(
    label: String,
    selectedValue: String,
    options: List<String>,
    onSelect: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Box(modifier = Modifier.fillMaxWidth()) {
        OutlinedTextField(
            value = selectedValue,
            onValueChange = {},
            readOnly = true,
            label = { Text(label) },
            trailingIcon = {
                IconButton(onClick = { expanded = !expanded }) {
                    Icon(Icons.Default.ArrowDropDown, contentDescription = null)
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = true },
            singleLine = true
        )
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            options.forEach { opt ->
                DropdownMenuItem(
                    text = { Text(opt, fontSize = 13.sp) },
                    onClick = {
                        onSelect(opt)
                        expanded = false
                    }
                )
            }
        }
    }
}

@Composable
fun HomeVisitDetailsModal(
    visit: HomeVisitRecord,
    onDismiss: () -> Unit,
    onEdit: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    modifier = Modifier.size(36.dp),
                    shape = CircleShape,
                    color = HeaderDarkBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.HomeWork, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(visit.getDisplayPatientName(), fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color(0xFF0D47A1))
                    Text("Patient ID: ${visit.getDisplayPatientId()} • Village: ${visit.getDisplayVillage()}", fontSize = 12.sp, color = DeepPurple, fontWeight = FontWeight.Bold)
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                HorizontalDivider(color = Color(0xFFECEFF1))
                Spacer(modifier = Modifier.height(10.dp))

                DetailItemRow("Visit Date", visit.getDisplayVisitDate().ifBlank { "N/A" })
                DetailItemRow("Reason for Visit", visit.getDisplayReason())
                DetailItemRow("Symptoms Observed", visit.getDisplaySymptoms())
                DetailItemRow("Vitals Recorded", "BP: ${visit.getBpDisplay().ifBlank { "N/A" }} • Temp: ${visit.fetchTemperature().ifBlank { "N/A" }}°F • Pulse: ${visit.fetchPulse().ifBlank { "N/A" }} bpm • SpO₂: ${visit.fetchSpo2().ifBlank { "N/A" }}% • Weight: ${visit.fetchWeight().ifBlank { "N/A" }} kg")
                DetailItemRow("Medication Adherence", visit.getDisplayMedicationAdherence())
                DetailItemRow("Referral Status", visit.getDisplayReferralStatus())
                DetailItemRow("Next Follow-up Date", visit.getDisplayNextFollowUpDate().ifBlank { "N/A" })
                DetailItemRow("Follow-up Status", visit.getComputedFollowUpStatus())
                if (visit.getDisplayGeneralObservations().isNotBlank()) {
                    DetailItemRow("Observations", visit.getDisplayGeneralObservations())
                }

                Spacer(modifier = Modifier.height(10.dp))
            }
        },
        confirmButton = {
            Button(
                onClick = onEdit,
                colors = ButtonDefaults.buttonColors(containerColor = BrightGreen)
            ) {
                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Edit Record")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}
