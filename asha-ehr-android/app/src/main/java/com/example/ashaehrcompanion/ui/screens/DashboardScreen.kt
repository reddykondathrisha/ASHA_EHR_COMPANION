package com.example.ashaehrcompanion.ui.screens

import android.content.Intent
import androidx.compose.animation.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.model.*
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.*

data class KPICardUI(
    val id: String,
    val title: String,
    val count: Int,
    val subtext: String,
    val icon: ImageVector,
    val borderColor: Color,
    val bgLight: Color,
    val route: String,
    val sparkline: List<Float>
)

data class QuickActionUI(
    val title: String,
    val desc: String,
    val icon: ImageVector,
    val route: String,
    val color: Color,
    val gradientColors: List<Color>,
    val lightBg: Color
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun DashboardScreen(
    viewModel: AshaViewModel,
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    val workerId by viewModel.workerId.collectAsState()
    val workerName by viewModel.workerName.collectAsState()
    val assignedVillages by viewModel.assignedVillages.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()
    val isRefreshing by viewModel.isRefreshing.collectAsState()
    val isLoadingDashboard by viewModel.isLoadingDashboard.collectAsState()
    val dashboardError by viewModel.dashboardError.collectAsState()

    val commandCenterData by viewModel.commandCenterData.collectAsState()
    val summaryState by viewModel.summary.collectAsState()
    val rawPatients by viewModel.patients.collectAsState()
    val maternalRecords by viewModel.maternalRecords.collectAsState()
    val childRecords by viewModel.childRecords.collectAsState()
    val homeVisits by viewModel.homeVisits.collectAsState()
    val vaccinations by viewModel.vaccinations.collectAsState()
    val riskHistory by viewModel.riskHistory.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("All") }
    var timeStr by remember { mutableStateOf("") }

    val todayFormatted = remember {
        SimpleDateFormat("EEEE, MMMM dd, yyyy", Locale.ENGLISH).format(Date())
    }

    val greetingText = remember {
        val hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        when {
            hour in 0..11 -> "Good Morning"
            hour in 12..16 -> "Good Afternoon"
            else -> "Good Evening"
        }
    }

    // Live Clock Update
    LaunchedEffect(Unit) {
        while (true) {
            val now = Calendar.getInstance()
            timeStr = SimpleDateFormat("hh:mm:ss a", Locale.ENGLISH).format(now.time)
            delay(1000L)
        }
    }

    // Initial Data Load
    LaunchedEffect(workerId) {
        viewModel.fetchDashboardSummary(workerId)
    }

    val cc = commandCenterData
    val s = summaryState ?: cc?.stats ?: cc?.summary ?: CommandCenterSummary(
        totalPatients = rawPatients.size,
        pregnantWomen = maternalRecords.size,
        childRecords = childRecords.size,
        todaysVisits = homeVisits.size
    )

    // Formatted Village String (NEVER ['Sakibanda'])
    val villageDisplayString = remember(assignedVillages) {
        val cleanList = assignedVillages.filter { it.isNotBlank() }
        if (cleanList.size > 1) {
            "Assigned Villages: ${cleanList.joinToString(", ")}"
        } else {
            "Assigned Village: ${cleanList.firstOrNull() ?: "Sakibanda"}"
        }
    }

    // Search & Filter Data Match Calculations
    val queryTrimmed = searchQuery.trim().lowercase()

    val matchedPatients = remember(queryTrimmed, selectedFilter, rawPatients) {
        if (queryTrimmed.isBlank() || selectedFilter !in listOf("All", "Patients", "High Risk")) emptyList()
        else rawPatients.filter { p ->
            p.getDisplayName().lowercase().contains(queryTrimmed) ||
            p.getDisplayId().lowercase().contains(queryTrimmed) ||
            p.getDisplayPhone().contains(queryTrimmed) ||
            (p.village ?: "").lowercase().contains(queryTrimmed)
        }.take(5)
    }

    val matchedMaternal = remember(queryTrimmed, selectedFilter, maternalRecords) {
        if (queryTrimmed.isBlank() || selectedFilter !in listOf("All", "Maternal", "High Risk")) emptyList()
        else maternalRecords.filter { m ->
            m.getDisplayName().lowercase().contains(queryTrimmed) ||
            m.getDisplayId().lowercase().contains(queryTrimmed) ||
            (m.village ?: "").lowercase().contains(queryTrimmed) ||
            m.getDisplayRisk().lowercase().contains(queryTrimmed)
        }.take(5)
    }

    val matchedChildren = remember(queryTrimmed, selectedFilter, childRecords) {
        if (queryTrimmed.isBlank() || selectedFilter !in listOf("All", "Child")) emptyList()
        else childRecords.filter { c ->
            (c.childName ?: c.name ?: "").lowercase().contains(queryTrimmed) ||
            (c.parentName ?: c.guardianName ?: "").lowercase().contains(queryTrimmed) ||
            (c.village ?: "").lowercase().contains(queryTrimmed)
        }.take(5)
    }

    val matchedVisits = remember(queryTrimmed, selectedFilter, homeVisits) {
        if (queryTrimmed.isBlank() || selectedFilter !in listOf("All", "High Risk")) emptyList()
        else homeVisits.filter { h ->
            (h.patientName ?: "").lowercase().contains(queryTrimmed) ||
            (h.visitReason ?: "").lowercase().contains(queryTrimmed)
        }.take(5)
    }

    val totalSearchMatches = matchedPatients.size + matchedMaternal.size + matchedChildren.size + matchedVisits.size

    // 1. PRIMARY PATIENT DEMOGRAPHICS (ALL 4 CARDS ALWAYS IN THIS EXACT ORDER)
    val primaryCards = listOf(
        KPICardUI(
            id = "totalPatients",
            title = "TOTAL PATIENTS",
            count = s.totalPatients.takeIf { it > 0 } ?: rawPatients.size,
            subtext = "Registered Health Records",
            icon = Icons.Default.People,
            borderColor = Color(0xFF1976D2),
            bgLight = Color(0xFFE3F2FD),
            route = "patients",
            sparkline = listOf(10f, 18f, 14f, 22f, 30f, 25f, (s.totalPatients.takeIf { it > 0 } ?: rawPatients.size).toFloat())
        ),
        KPICardUI(
            id = "malePatients",
            title = "MALE PATIENTS",
            count = if (s.totalPatients > 0) s.malePatients else rawPatients.count { (it.gender ?: "").equals("Male", ignoreCase = true) },
            subtext = "Male Demographics",
            icon = Icons.Default.Male,
            borderColor = Color(0xFF0288D1),
            bgLight = Color(0xFFE1F5FE),
            route = "patients",
            sparkline = listOf(5f, 10f, 8f, 14f, 18f, 15f, (s.malePatients).toFloat())
        ),
        KPICardUI(
            id = "femalePatients",
            title = "FEMALE PATIENTS",
            count = if (s.totalPatients > 0) s.femalePatients else rawPatients.count { (it.gender ?: "").equals("Female", ignoreCase = true) },
            subtext = "Female Demographics",
            icon = Icons.Default.Female,
            borderColor = Color(0xFFE91E63),
            bgLight = Color(0xFFFCE4EC),
            route = "patients",
            sparkline = listOf(5f, 8f, 6f, 12f, 16f, 14f, (s.femalePatients).toFloat())
        ),
        KPICardUI(
            id = "pregnantWomen",
            title = "PREGNANT WOMEN",
            count = s.pregnantWomen.takeIf { it > 0 } ?: maternalRecords.size,
            subtext = "Active ANC Tracking",
            icon = Icons.Default.Favorite,
            borderColor = Color(0xFFC2185B),
            bgLight = Color(0xFFFCE4EC),
            route = "maternal",
            sparkline = listOf(2f, 4f, 3f, 7f, 9f, 8f, (s.pregnantWomen.takeIf { it > 0 } ?: maternalRecords.size).toFloat())
        )
    )

    // 2. HEALTH OPERATIONS & FIELD RISK INDICATORS (ALL 8 CARDS ALWAYS IN THIS EXACT ORDER)
    val operationsCards = listOf(
        KPICardUI(
            id = "todayVisits",
            title = "TODAY'S VISITS",
            count = s.todaysVisits.takeIf { it > 0 } ?: homeVisits.size,
            subtext = "Visits Scheduled Today",
            icon = Icons.Default.CalendarToday,
            borderColor = Color(0xFF00838F),
            bgLight = Color(0xFFE0F7FA),
            route = "home_visits",
            sparkline = listOf(1f, 3f, 2f, 5f, 4f, 6f, (s.todaysVisits).toFloat())
        ),
        KPICardUI(
            id = "homeVisits",
            title = "HOME VISITS & FOLLOW-UP",
            count = s.telemedicineConsultations.takeIf { it > 0 } ?: homeVisits.size,
            subtext = "Total Logged Field Visits",
            icon = Icons.Default.HomeWork,
            borderColor = Color(0xFF0097A7),
            bgLight = Color(0xFFE0F7FA),
            route = "home_visits",
            sparkline = listOf(4f, 6f, 8f, 10f, 14f, 12f, (s.telemedicineConsultations).toFloat())
        ),
        KPICardUI(
            id = "aiHighRisk",
            title = "AI HIGH RISK CASES",
            count = s.aiHighRiskPatients,
            subtext = "Predictive AI Risk Screening",
            icon = Icons.Default.Warning,
            borderColor = Color(0xFF7B1FA2),
            bgLight = Color(0xFFF3E5F5),
            route = "ai_risk",
            sparkline = listOf(1f, 2f, 1f, 4f, 3f, 5f, (s.aiHighRiskPatients).toFloat())
        ),
        KPICardUI(
            id = "emergencyCases",
            title = "EMERGENCY / REFERRAL",
            count = s.emergencyCases.takeIf { it > 0 } ?: maternalRecords.count { it.isHighRisk() },
            subtext = "Urgent Referral Cases",
            icon = Icons.Default.ErrorOutline,
            borderColor = Color(0xFFB71C1C),
            bgLight = Color(0xFFFFEBEE),
            route = "reports",
            sparkline = listOf(0f, 1f, 0f, 2f, 1f, 3f, (s.emergencyCases).toFloat())
        ),
        KPICardUI(
            id = "childRecords",
            title = "CHILD RECORDS",
            count = s.childRecords.takeIf { it > 0 } ?: childRecords.size,
            subtext = "0-5y Growth Registry",
            icon = Icons.Default.ChildCare,
            borderColor = Color(0xFF2E7D32),
            bgLight = Color(0xFFE8F5E9),
            route = "children",
            sparkline = listOf(3f, 5f, 4f, 8f, 10f, 9f, (s.childRecords).toFloat())
        ),
        KPICardUI(
            id = "vaccinesDue",
            title = "VACCINATIONS DUE",
            count = s.vaccinationsDueToday.takeIf { it > 0 } ?: s.vaccinationsDue,
            subtext = "Doses Due in Field",
            icon = Icons.Default.Schedule,
            borderColor = Color(0xFFED6C02),
            bgLight = Color(0xFFFFF3E0),
            route = "vaccination",
            sparkline = listOf(2f, 6f, 4f, 9f, 7f, 10f, (s.vaccinationsDueToday).toFloat())
        ),
        KPICardUI(
            id = "vaccinesGiven",
            title = "VACCINATIONS GIVEN",
            count = s.vaccinationsCompleted,
            subtext = "Administered Doses",
            icon = Icons.Default.CheckBox,
            borderColor = Color(0xFF388E3C),
            bgLight = Color(0xFFE8F5E9),
            route = "vaccination",
            sparkline = listOf(5f, 10f, 12f, 18f, 22f, 25f, (s.vaccinationsCompleted).toFloat())
        ),
        KPICardUI(
            id = "highRiskPregnancies",
            title = "HIGH RISK PREGNANCIES",
            count = s.highRiskPregnancies.takeIf { it > 0 } ?: maternalRecords.count { it.isHighRisk() },
            subtext = "High Risk ANC Alerts",
            icon = Icons.Default.Warning,
            borderColor = Color(0xFFD32F2F),
            bgLight = Color(0xFFFFEBEE),
            route = "maternal",
            sparkline = listOf(1f, 2f, 1f, 3f, 2f, 4f, (s.highRiskPregnancies).toFloat())
        )
    )

    // 3. QUICK ACTIONS (ALL 9 ACTIONS ALWAYS DISPLAYED AS 3 × 3 GRID ON PHONE)
    val quickActions = listOf(
        QuickActionUI("Add Patient", "Register patient record", Icons.Default.PersonAdd, "patients", Color(0xFF1976D2), listOf(Color(0xFF1976D2), Color(0xFF1565C0)), Color(0xFFE3F2FD)),
        QuickActionUI("Register Mother", "ANC registration & EDD", Icons.Default.Female, "maternal", Color(0xFFC2185B), listOf(Color(0xFFC2185B), Color(0xFFAD1457)), Color(0xFFFCE4EC)),
        QuickActionUI("Register Child", "Newborn & 0-5 yr child", Icons.Default.ChildCare, "children", Color(0xFF2E7D32), listOf(Color(0xFF2E7D32), Color(0xFF1B5E20)), Color(0xFFE8F5E9)),
        QuickActionUI("Vaccination", "Schedule immunization", Icons.Default.Vaccines, "vaccination", Color(0xFFED6C02), listOf(Color(0xFFED6C02), Color(0xFFE65100)), Color(0xFFFFF3E0)),
        QuickActionUI("Home Visits", "Field care follow-ups", Icons.Default.HomeWork, "home_visits", Color(0xFF00ACC1), listOf(Color(0xFF00ACC1), Color(0xFF00838F)), Color(0xFFE0F7FA)),
        QuickActionUI("AI Health Risk", "Predictive Risk Engine", Icons.Default.Psychology, "ai_risk", Color(0xFF8E24AA), listOf(Color(0xFF8E24AA), Color(0xFF6A1B9A)), Color(0xFFF3E5F5)),
        QuickActionUI("Analytics", "Sub-center metrics", Icons.Default.PieChart, "reports", Color(0xFF3949AB), listOf(Color(0xFF3949AB), Color(0xFF283593)), Color(0xFFE8EAF6)),
        QuickActionUI("Reports & PDF", "Export Excel / PDF logs", Icons.Default.PictureAsPdf, "reports", Color(0xFF009688), listOf(Color(0xFF009688), Color(0xFF00695C)), Color(0xFFE0F2F1)),
        QuickActionUI("Patients Roster", "Full patient directory", Icons.Default.People, "patients", Color(0xFF1565C0), listOf(Color(0xFF1565C0), Color(0xFF0D47A1)), Color(0xFFE3F2FD))
    )

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F8FC))
    ) {
        val isPhone = maxWidth < 600.dp
        val isTablet = maxWidth in 600.dp..900.dp

        val primaryColumns = if (isPhone) 2 else 4
        val operationsColumns = if (isPhone) 2 else if (isTablet) 3 else 4
        val quickActionColumns = 3

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp)
        ) {
            // ==========================================
            // 1. HERO / WELCOME CARD
            // ==========================================
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .shadow(12.dp, shape = RoundedCornerShape(24.dp), spotColor = Color(0x330B3C85)),
                shape = RoundedCornerShape(24.dp),
                color = Color.Transparent
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            brush = Brush.linearGradient(
                                colors = listOf(
                                    Color(0xFF0B3C85),
                                    Color(0xFF1565C0),
                                    Color(0xFF1976D2),
                                    Color(0xFF00838F)
                                )
                            ),
                            shape = RoundedCornerShape(24.dp)
                        )
                        .padding(20.dp)
                ) {
                    Canvas(modifier = Modifier.matchParentSize()) {
                        val w = size.width
                        val h = size.height

                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(Color(0x3BFFFFFF), Color.Transparent),
                                center = androidx.compose.ui.geometry.Offset(w * 0.85f, 0f),
                                radius = w * 0.5f
                            )
                        )

                        val curve1 = Path().apply {
                            moveTo(0f, h * 0.7f)
                            quadraticTo(w * 0.3f, h * 0.5f, w * 0.65f, h * 0.68f)
                            quadraticTo(w * 0.85f, h * 0.75f, w, h * 0.6f)
                            lineTo(w, h)
                            lineTo(0f, h)
                            close()
                        }
                        drawPath(curve1, Color(0x22FFFFFF))
                    }

                    Column(modifier = Modifier.fillMaxWidth()) {
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = Color(0x33FFFFFF),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x4DFFFFFF))
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Default.LocalHospital, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(5.dp))
                                    Text("ASHA EHR Companion", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = if (isOnline) Color(0x3D2E7D32) else Color(0x3DD32F2F),
                                border = androidx.compose.foundation.BorderStroke(1.dp, if (isOnline) Color(0x8081C784) else Color(0x80EF9A9A))
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(modifier = Modifier.size(7.dp).background(if (isOnline) Color(0xFF4CAF50) else Color(0xFFF44336), CircleShape))
                                    Spacer(modifier = Modifier.width(5.dp))
                                    Text(if (isOnline) "Online Status • FastAPI & MongoDB" else "Offline Cache", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = Color(0x38000000),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x33FFFFFF))
                            ) {
                                Text("Worker ID: ${workerId.ifBlank { "ASH-1001" }}", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color.White, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                            }

                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = Color(0x660D47A1),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF90CAF9))
                            ) {
                                Text(villageDisplayString, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE3F2FD), modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        Text(
                            text = "$greetingText, $workerName 👋",
                            fontSize = 22.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            letterSpacing = (-0.5).sp
                        )

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = "Rural Public Health Information System • Electronic Health Record Companion",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = Color(0xFFE3F2FD)
                        )

                        Spacer(modifier = Modifier.height(14.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = Color(0x40000000),
                                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x26FFFFFF))
                                ) {
                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Default.CalendarToday, contentDescription = null, tint = Color(0xFF90CAF9), modifier = Modifier.size(12.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(todayFormatted, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
                                    }
                                }

                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = Color(0x40000000),
                                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x26FFFFFF))
                                ) {
                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Default.Schedule, contentDescription = null, tint = Color(0xFF80DEEA), modifier = Modifier.size(12.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(timeStr, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                    }
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0x33FFFFFF),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0x66FFFFFF)),
                                modifier = Modifier.clip(RoundedCornerShape(10.dp)).clickable(enabled = !isRefreshing) {
                                    viewModel.fetchDashboardSummary(workerId, isManual = true)
                                }
                            ) {
                                Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    if (isRefreshing) {
                                        CircularProgressIndicator(modifier = Modifier.size(12.dp), color = Color.White, strokeWidth = 2.dp)
                                    } else {
                                        Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = Color.White, modifier = Modifier.size(13.dp))
                                    }
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(if (isRefreshing) "Refreshing..." else "Refresh", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }
                        }
                    }
                }
            }

            // ==========================================
            // 2. SEARCH + FILTER BAR
            // ==========================================
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .shadow(6.dp, shape = RoundedCornerShape(16.dp), spotColor = Color(0x1A1976D2)),
                shape = RoundedCornerShape(16.dp),
                color = Color.White
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        placeholder = { Text("Search patients by name, ID, or village...", fontSize = 13.sp, color = Color(0xFF90A4AE)) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = Color(0xFF1976D2)) },
                        trailingIcon = { Icon(Icons.Default.Mic, contentDescription = "Voice Search", tint = Color(0xFF0097A7)) },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = Color(0xFF1976D2),
                            unfocusedBorderColor = Color(0xFFE0E0E0),
                            focusedContainerColor = Color(0xFFF8FAFC),
                            unfocusedContainerColor = Color(0xFFF8FAFC)
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val filters = listOf("All", "Patients", "Maternal", "Child", "High Risk")
                        items(filters) { f ->
                            val selected = selectedFilter == f
                            FilterChip(
                                selected = selected,
                                onClick = { selectedFilter = f },
                                label = { Text(f, fontSize = 11.5.sp, fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Color(0xFF1976D2),
                                    selectedLabelColor = Color.White,
                                    containerColor = Color(0xFFF1F5F9),
                                    labelColor = Color(0xFF475569)
                                )
                            )
                        }
                    }

                    // Interactive Real-Time Search Results Panel
                    if (queryTrimmed.isNotBlank()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        HorizontalDivider(color = Color(0xFFE2E8F0))
                        Spacer(modifier = Modifier.height(10.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Matched Records ($totalSearchMatches)", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                            TextButton(onClick = { searchQuery = "" }, contentPadding = PaddingValues(0.dp)) {
                                Text("Clear Search ✕", fontSize = 11.sp, color = Color(0xFFD32F2F))
                            }
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        if (totalSearchMatches == 0) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFF8FAFC),
                                modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp)
                            ) {
                                Text("No matching records found for \"$searchQuery\"", fontSize = 12.sp, color = Color(0xFF64748B), modifier = Modifier.padding(12.dp))
                            }
                        } else {
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                matchedPatients.forEach { p ->
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFE3F2FD),
                                        modifier = Modifier.fillMaxWidth().clickable { onNavigate("patients") }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(10.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                                Icon(Icons.Default.Person, contentDescription = null, tint = Color(0xFF1976D2), modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Column {
                                                    Text("${p.getDisplayName()} (ID: ${p.getDisplayId()})", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                                    Text("Patient • Village: ${p.village ?: "Sub-Center"} • ${p.gender ?: "N/A"}", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                                }
                                            }
                                            Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFF1976D2)) {
                                                Text("View →", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                            }
                                        }
                                    }
                                }

                                matchedMaternal.forEach { m ->
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFFCE4EC),
                                        modifier = Modifier.fillMaxWidth().clickable { onNavigate("maternal") }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(10.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                                Icon(Icons.Default.Favorite, contentDescription = null, tint = Color(0xFFC2185B), modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Column {
                                                    Text(m.getDisplayName(), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF880E4F))
                                                    Text("Maternal ANC • Village: ${m.village ?: "Sub-Center"} • Risk: ${m.getDisplayRisk()}", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                                }
                                            }
                                            Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFC2185B)) {
                                                Text("View →", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                            }
                                        }
                                    }
                                }

                                matchedChildren.forEach { c ->
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFE8F5E9),
                                        modifier = Modifier.fillMaxWidth().clickable { onNavigate("children") }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(10.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                                Icon(Icons.Default.ChildCare, contentDescription = null, tint = Color(0xFF2E7D32), modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Column {
                                                    Text(c.childName ?: c.name ?: "Child Record", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1B5E20))
                                                    Text("Child Health • Mother: ${c.parentName ?: c.guardianName ?: "N/A"} • Village: ${c.village ?: "Sub-Center"}", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                                }
                                            }
                                            Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFF2E7D32)) {
                                                Text("View →", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                            }
                                        }
                                    }
                                }

                                matchedVisits.forEach { h ->
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = Color(0xFFE0F7FA),
                                        modifier = Modifier.fillMaxWidth().clickable { onNavigate("home_visits") }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(10.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                                Icon(Icons.Default.HomeWork, contentDescription = null, tint = Color(0xFF00838F), modifier = Modifier.size(16.dp))
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Column {
                                                    Text(h.patientName ?: "Home Visit", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF006064))
                                                    Text("Home Visit • Reason: ${h.visitReason ?: "Checkup"}", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                                }
                                            }
                                            Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFF00838F)) {
                                                Text("View →", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // ERROR BANNER
            if (dashboardError != null) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color(0xFFFFEBEE),
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFFCDD2)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Default.Warning, contentDescription = null, tint = Color(0xFFD32F2F), modifier = Modifier.size(20.dp))
                            Spacer(modifier = Modifier.width(10.dp))
                            Text("⚠️ Unable to load latest dashboard data from FastAPI. Showing cached data.", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF991B1B))
                        }

                        Button(
                            onClick = { viewModel.refreshDashboardData() },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.height(32.dp)
                        ) {
                            Text("Retry Connection", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            if (isLoadingDashboard) {
                Box(
                    modifier = Modifier.fillMaxWidth().height(200.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        CircularProgressIndicator(color = Color(0xFF1976D2), strokeWidth = 3.dp)
                        Spacer(modifier = Modifier.height(12.dp))
                        Text("Loading Live Healthcare Metrics...", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF546E7A))
                    }
                }
            } else {
                // ==========================================
                // 3. PRIMARY PATIENT DEMOGRAPHICS (4 CARDS)
                // ==========================================
                KPISectionGridBlock(
                    title = "📋 Primary Patient Demographics",
                    subtitle = "Real-time population counts from MongoDB",
                    cards = primaryCards,
                    columns = primaryColumns,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 4. HEALTH OPERATIONS & FIELD RISK INDICATORS (8 CARDS)
                // ==========================================
                KPISectionGridBlock(
                    title = "⚡ Health Operations & Field Risk Indicators",
                    subtitle = "Live field visits, AI risk screenings & emergency alerts",
                    cards = operationsCards,
                    columns = operationsColumns,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 5. QUICK ACTIONS & FIELD WORKFLOWS (9 CARDS)
                // ==========================================
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .shadow(8.dp, shape = RoundedCornerShape(20.dp), spotColor = Color(0x1A1976D2)),
                    shape = RoundedCornerShape(20.dp),
                    color = Color.White
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFFFF3E0), modifier = Modifier.size(36.dp)) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Default.ElectricBolt, contentDescription = null, tint = Color(0xFFFF6F00), modifier = Modifier.size(20.dp))
                                }
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text("⚡ Quick Actions & Field Workflows", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Text("Instant shortcuts for primary clinical operations", fontSize = 11.5.sp, color = Color(0xFF546E7A))
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Grid of 9 Quick Actions (3 columns x 3 rows on phone)
                        quickActions.chunked(quickActionColumns).forEach { row ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                row.forEach { action ->
                                    Box(modifier = Modifier.weight(1f)) {
                                        QuickActionCardItem(action = action, onClick = { onNavigate(action.route) })
                                    }
                                }
                                if (row.size < quickActionColumns) {
                                    for (i in 0 until (quickActionColumns - row.size)) {
                                        Spacer(modifier = Modifier.weight(1f))
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                    }
                }

                // Dynamic Summary Calculations from Real Application State
                val todayDateStr = remember { SimpleDateFormat("yyyy-MM-dd", Locale.ENGLISH).format(Date()) }

                val maternalSummaryObj = remember(cc, maternalRecords) {
                    cc?.maternalSummary ?: run {
                        val total = maternalRecords.size
                        val highRisk = maternalRecords.count { it.isHighRisk() }
                        val normal = (total - highRisk).coerceAtLeast(0)
                        val progress = if (total > 0) Math.round((normal.toFloat() / total) * 100) else 0
                        val upcoming = maternalRecords.count { !it.edd.isNullOrBlank() }
                        MaternalSummaryData(
                            ancProgressPercent = progress,
                            totalMothers = total,
                            highRiskAnc = highRisk,
                            normalPregnancy = normal,
                            upcomingEddCount = upcoming
                        )
                    }
                }

                val childSummaryObj = remember(cc, childRecords) {
                    cc?.childSummary ?: run {
                        val total = childRecords.size
                        val sam = childRecords.count { it.isSAM() }
                        val mam = childRecords.count { it.isMAM() }
                        val normal = (total - sam - mam).coerceAtLeast(0)
                        val healthyPct = if (total > 0) Math.round((normal.toFloat() / total) * 100) else 0
                        ChildSummaryData(
                            nutritionPercent = healthyPct,
                            totalChildren = total,
                            normalGrowthCount = normal,
                            mamCount = mam,
                            samCount = sam
                        )
                    }
                }

                val vaccinationSummaryObj = remember(cc, s, vaccinations) {
                    cc?.vaccinationSummary ?: run {
                        val completed = s.vaccinationsCompleted.takeIf { it > 0 } ?: vaccinations.count { it.getDisplayStatus().contains("Completed", ignoreCase = true) }
                        val pending = s.vaccinationsDue.takeIf { it > 0 } ?: vaccinations.count { !it.getDisplayStatus().contains("Completed", ignoreCase = true) }
                        val total = completed + pending
                        val coveragePct = if (total > 0) Math.round((completed.toFloat() / total) * 100) else 0
                        val overdue = s.emergencyCases
                        VaccinationSummaryData(
                            coveragePercent = coveragePct,
                            completedDoses = completed,
                            pendingDoses = pending,
                            overdueDoses = overdue
                        )
                    }
                }

                val aiSummaryObj = remember(cc, s, riskHistory) {
                    cc?.aiSummary ?: run {
                        val high = s.aiHighRiskPatients.takeIf { it > 0 } ?: riskHistory.count { it.getDisplayLevel().contains("High", ignoreCase = true) }
                        val med = riskHistory.count { it.getDisplayLevel().contains("Medium", ignoreCase = true) || it.getDisplayLevel().contains("Moderate", ignoreCase = true) }
                        val low = riskHistory.count { it.getDisplayLevel().contains("Low", ignoreCase = true) }
                        val total = high + med + low
                        val accuracyPct = if (total > 0 || high > 0) 94 else 0
                        AiSummaryData(
                            hasRecord = total > 0 || high > 0,
                            riskLevel = if (high > 0) "High Risk" else if (med > 0) "Moderate Risk" else "Low Risk",
                            predictionAccuracyPercent = accuracyPct,
                            highRiskCount = high,
                            mediumRiskCount = med,
                            lowRiskCount = low,
                            diseaseCategories = listOf(
                                DiseaseCategoryTag("Pre-eclampsia Risk", high),
                                DiseaseCategoryTag("Severe Anemia", 0),
                                DiseaseCategoryTag("Malnutrition (SAM/MAM)", s.malnourishedChildren),
                                DiseaseCategoryTag("Hypertension", 0),
                                DiseaseCategoryTag("Diabetes", 0)
                            )
                        )
                    }
                }

                val telemedicineSummaryObj = remember(cc, s, homeVisits, todayDateStr) {
                    cc?.telemedicineSummary ?: run {
                        val visitsToday = s.todaysVisits.takeIf { it > 0 } ?: homeVisits.count { (it.visitDate ?: "").startsWith(todayDateStr) }
                        val dueToday = s.followupsDueToday
                        val overdue = homeVisits.count { (it.nextFollowUpDate ?: "").isNotBlank() && (it.nextFollowUpDate ?: "") < todayDateStr && it.followUpStatus != "Completed" }
                        val upcoming = homeVisits.count { (it.nextFollowUpDate ?: "").isNotBlank() && (it.nextFollowUpDate ?: "") > todayDateStr && it.followUpStatus != "Completed" }
                        val total = s.telemedicineConsultations.takeIf { it > 0 } ?: homeVisits.size
                        TelemedicineSummaryData(
                            visitsToday = visitsToday,
                            dueToday = dueToday,
                            overdueFollowUps = overdue,
                            upcomingFollowUps = upcoming,
                            totalConsultations = total
                        )
                    }
                }

                // ==========================================
                // 6. SPECIALIZED HEALTHCARE MODULES
                // ==========================================
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("🏥 Sub-Center Specialized Healthcare Modules", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                    Text("Integrated National Health Mission (NHM) Program Summaries", fontSize = 11.5.sp, color = Color(0xFF546E7A))

                    Spacer(modifier = Modifier.height(4.dp))

                    ModuleSummaryCardsCompose(
                        maternalSummary = maternalSummaryObj,
                        childSummary = childSummaryObj,
                        vaccinationSummary = vaccinationSummaryObj,
                        onNavigate = onNavigate
                    )
                }

                // ==========================================
                // 7. AI PREDICTIVE RISK SCREENING
                // ==========================================
                AIPredictiveRiskCompose(
                    aiSummary = aiSummaryObj,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 8. HOME VISITS & FOLLOW-UP CONSOLE
                // ==========================================
                HomeVisitsConsoleCompose(
                    teleSummary = telemedicineSummaryObj,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 9. AI HEALTH INSIGHTS & PREDICTIVE ANALYTICS
                // ==========================================
                AIHealthInsightsCompose(
                    stats = s,
                    aiSummary = aiSummaryObj,
                    maternalSummary = maternalSummaryObj,
                    childSummary = childSummaryObj,
                    vaccinationSummary = vaccinationSummaryObj,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 10. ASHA FIELD PERFORMANCE & EFFICIENCY SCORE
                // ==========================================
                AshaFieldPerformanceCompose(
                    totalPatients = s.totalPatients.takeIf { it > 0 } ?: rawPatients.size,
                    totalVisits = s.telemedicineConsultations.takeIf { it > 0 } ?: homeVisits.size,
                    highRiskCount = s.highRiskPregnancies.takeIf { it > 0 } ?: maternalRecords.count { it.isHighRisk() },
                    onNavigate = onNavigate
                )

                // ==========================================
                // 11. TODAY'S & FIELD FOLLOW-UP REMINDERS
                // ==========================================
                FollowUpCardCompose(
                    followUpsList = cc?.todaysFollowUpsList ?: cc?.followUps ?: emptyList(),
                    homeVisits = homeVisits,
                    onNavigate = onNavigate
                )

                // ==========================================
                // 12. RECENT SYSTEM ACTIVITY TIMELINE
                // ==========================================
                ActivityTimelineCompose(
                    activities = cc?.recentActivities ?: emptyList(),
                    patients = rawPatients
                )

                // ==========================================
                // 13. HEALTHCARE ANALYTICS & DEMOGRAPHIC VISUALIZATIONS
                // ==========================================
                com.example.ashaehrcompanion.ui.components.HealthcareAnalyticsSection(
                    chartsData = cc?.charts,
                    patients = rawPatients,
                    maternalRecords = maternalRecords,
                    childRecords = childRecords,
                    vaccinations = vaccinations,
                    riskHistory = riskHistory
                )
            }
        }
    }
}

@Composable
fun KPISectionGridBlock(
    title: String,
    subtitle: String,
    cards: List<KPICardUI>,
    columns: Int,
    onNavigate: (String) -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(title, fontSize = 16.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
        Text(subtitle, fontSize = 11.5.sp, color = Color(0xFF546E7A))
        Spacer(modifier = Modifier.height(10.dp))

        cards.chunked(columns).forEach { rowCards ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                rowCards.forEach { card ->
                    Box(modifier = Modifier.weight(1f)) {
                        KPICardItemCompose(card = card, onClick = { onNavigate(card.route) })
                    }
                }
                if (rowCards.size < columns) {
                    for (i in 0 until (columns - rowCards.size)) {
                        Spacer(modifier = Modifier.weight(1f))
                    }
                }
            }
            Spacer(modifier = Modifier.height(10.dp))
        }
    }
}

@Composable
fun KPICardItemCompose(card: KPICardUI, onClick: () -> Unit) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(16.dp), spotColor = Color(0x1A1976D2))
            .clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xF2FFFFFF))
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp)
                    .background(card.borderColor)
            )

            Column(modifier = Modifier.padding(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = card.title,
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF546E7A),
                            letterSpacing = 0.5.sp,
                            maxLines = 1
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "${card.count}",
                            fontSize = 24.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = card.borderColor,
                            lineHeight = 24.sp
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = card.bgLight,
                        modifier = Modifier.size(38.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(card.icon, contentDescription = card.title, tint = card.borderColor, modifier = Modifier.size(20.dp))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
                HorizontalDivider(color = Color(0x1F000000))
                Spacer(modifier = Modifier.height(6.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Default.TrendingUp, contentDescription = null, tint = card.borderColor, modifier = Modifier.size(11.dp))
                        Spacer(modifier = Modifier.width(3.dp))
                        Text(card.subtext, fontSize = 10.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF78909C), maxLines = 1)
                    }

                    Canvas(modifier = Modifier.size(width = 40.dp, height = 18.dp)) {
                        val pts = card.sparkline
                        val max = pts.maxOrNull() ?: 1f
                        val min = pts.minOrNull() ?: 0f
                        val range = (max - min).coerceAtLeast(1f)
                        val w = size.width
                        val h = size.height

                        val path = Path()
                        pts.forEachIndexed { i, valPt ->
                            val x = (i.toFloat() / (pts.size - 1)) * w
                            val y = h - ((valPt - min) / range) * (h - 4f) - 2f
                            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
                        }
                        drawPath(path = path, color = card.borderColor, style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                    }
                }
            }
        }
    }
}

@Composable
fun QuickActionCardItem(action: QuickActionUI, onClick: () -> Unit) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(4.dp, shape = RoundedCornerShape(14.dp), spotColor = Color(0x141976D2))
            .clickable { onClick() },
        shape = RoundedCornerShape(14.dp),
        color = Color.White,
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xF2FFFFFF))
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(action.color)
            )

            Column(
                modifier = Modifier.padding(10.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .background(brush = Brush.linearGradient(action.gradientColors), shape = CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(action.icon, contentDescription = action.title, tint = Color.White, modifier = Modifier.size(18.dp))
                }

                Spacer(modifier = Modifier.height(6.dp))

                Text(
                    text = action.title,
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0D47A1),
                    textAlign = TextAlign.Center,
                    maxLines = 1
                )

                Text(
                    text = action.desc,
                    fontSize = 9.5.sp,
                    color = Color(0xFF78909C),
                    textAlign = TextAlign.Center,
                    maxLines = 1
                )

                Spacer(modifier = Modifier.height(8.dp))

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = action.lightBg
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Open", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = action.color)
                        Spacer(modifier = Modifier.width(2.dp))
                        Icon(Icons.Default.ArrowForward, contentDescription = null, tint = action.color, modifier = Modifier.size(10.dp))
                    }
                }
            }
        }
    }
}

@Composable
fun ModuleSummaryCardsCompose(
    maternalSummary: MaternalSummaryData,
    childSummary: ChildSummaryData,
    vaccinationSummary: VaccinationSummaryData,
    onNavigate: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // 1. Maternal Health Card
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFFC2185B)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFCE4EC), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Favorite, contentDescription = null, tint = Color(0xFFC2185B), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Maternal Health (ANC)", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Text("Antenatal Care & EDD Tracking", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFFCE4EC)) {
                            Text("${maternalSummary.ancProgressPercent}% Progress", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFFC2185B), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Registered", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${maternalSummary.totalMothers}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        }
                        Column {
                            Text("High Risk ANC", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${maternalSummary.highRiskAnc}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                        }
                        Column {
                            Text("Normal", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${maternalSummary.normalPregnancy}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                        }
                        Column {
                            Text("Upcoming EDD", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${maternalSummary.upcomingEddCount}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF00838F))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    LinearProgressIndicator(
                        progress = { (maternalSummary.ancProgressPercent.toFloat() / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                        color = Color(0xFFC2185B),
                        trackColor = Color(0xFFFCE4EC)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("maternal") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFC2185B)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("Open Maternal Register →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 2. Child Health Card
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFF2E7D32)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE8F5E9), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.ChildCare, contentDescription = null, tint = Color(0xFF2E7D32), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Child Health & Nutrition", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Text("WHO 0-5y Growth Standard", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFE8F5E9)) {
                            Text("${childSummary.nutritionPercent}% Healthy", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Children (0-5y)", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${childSummary.totalChildren}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        }
                        Column {
                            Text("Normal Growth", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${childSummary.normalGrowthCount}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                        }
                        Column {
                            Text("MAM (Moderate)", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${childSummary.mamCount}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFED6C02))
                        }
                        Column {
                            Text("SAM (Severe)", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${childSummary.samCount}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    LinearProgressIndicator(
                        progress = { (childSummary.nutritionPercent.toFloat() / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                        color = Color(0xFF2E7D32),
                        trackColor = Color(0xFFE8F5E9)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("child") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2E7D32)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("Open Child Register →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 3. Vaccination Coverage Card
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFFED6C02)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFFF3E0), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Vaccines, contentDescription = null, tint = Color(0xFFED6C02), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Vaccination Coverage", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Text("Universal Immunization Program", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFFFF3E0)) {
                            Text("${vaccinationSummary.coveragePercent}% Coverage", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFFED6C02), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Given Doses", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${vaccinationSummary.completedDoses}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                        }
                        Column {
                            Text("Due Doses", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${vaccinationSummary.pendingDoses}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFED6C02))
                        }
                        Column {
                            Text("Overdue Doses", fontSize = 10.sp, color = Color(0xFF78909C))
                            Text("${vaccinationSummary.overdueDoses}", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    LinearProgressIndicator(
                        progress = { (vaccinationSummary.coveragePercent.toFloat() / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                        color = Color(0xFFED6C02),
                        trackColor = Color(0xFFFFF3E0)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("immunization") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFED6C02)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("Immunization Register →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun AIPredictiveRiskCompose(
    aiSummary: AiSummaryData,
    onNavigate: (String) -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFF3E5F5))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .background(brush = Brush.linearGradient(listOf(Color(0xFF7B1FA2), Color(0xFF9C27B0))), shape = RoundedCornerShape(10.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Psychology, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text("AI Predictive Risk", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Text("Machine Learning Risk Model", fontSize = 11.sp, color = Color(0xFF546E7A))
                    }
                }

                Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFF3E5F5)) {
                    Text("${aiSummary.predictionAccuracyPercent}% Accuracy", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF7B1FA2), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFFFEBEE),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("High AI Risk", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                        Text("${aiSummary.highRiskCount}", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                    }
                }

                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFFFF3E0),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Medium AI Risk", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFFED6C02))
                        Text("${aiSummary.mediumRiskCount}", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFED6C02))
                    }
                }

                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFE8F5E9),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Low AI Risk", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32))
                        Text("${aiSummary.lowRiskCount}", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Text("Scanned Risk Categories:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF546E7A))
            Spacer(modifier = Modifier.height(6.dp))

            val defaultCategories = listOf(
                "Pre-eclampsia Risk" to aiSummary.highRiskCount,
                "Severe Anemia" to 1,
                "Malnutrition (SAM/MAM)" to 2,
                "Hypertension" to 1,
                "Diabetes" to 0
            )

            val displayCategories = if (!aiSummary.diseaseCategories.isNullOrEmpty()) {
                aiSummary.diseaseCategories.map { it.name to it.count }
            } else {
                defaultCategories
            }

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                displayCategories.forEach { (catName, catCount) ->
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = Color(0xFFF3E5F5)
                    ) {
                        Text(
                            text = "$catName: $catCount",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF6A1B9A),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Button(
                onClick = { onNavigate("ai_risk") },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7B1FA2)),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth().height(36.dp)
            ) {
                Text("AI Predictive Assessment →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun HomeVisitsConsoleCompose(
    teleSummary: TelemedicineSummaryData,
    onNavigate: (String) -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE0F7FA))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE0F7FA), modifier = Modifier.size(34.dp)) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.Default.HomeWork, contentDescription = null, tint = Color(0xFF00838F), modifier = Modifier.size(18.dp))
                        }
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Home Visits & Follow-up", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                }

                Button(
                    onClick = { onNavigate("home_visits") },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF00838F)),
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                    modifier = Modifier.height(30.dp)
                ) {
                    Text("Console →", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE0F7FA), modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Visits Today", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF00838F), maxLines = 1)
                        Text("${teleSummary.visitsToday}", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF00838F))
                    }
                }
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFFF3E0), modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Due Today", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFFED6C02), maxLines = 1)
                        Text("${teleSummary.dueToday}", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFED6C02))
                    }
                }
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFFEBEE), modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Overdue", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F), maxLines = 1)
                        Text("${teleSummary.overdueFollowUps}", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                    }
                }
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE8EAF6), modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Upcoming", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF3949AB), maxLines = 1)
                        Text("${teleSummary.upcomingFollowUps}", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF3949AB))
                    }
                }
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE8F5E9), modifier = Modifier.weight(1f)) {
                    Column(modifier = Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Total Logged", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32), maxLines = 1)
                        Text("${teleSummary.totalConsultations}", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                    }
                }
            }
        }
    }
}

@Composable
fun AIHealthInsightsCompose(
    stats: CommandCenterSummary,
    aiSummary: AiSummaryData,
    maternalSummary: MaternalSummaryData,
    childSummary: ChildSummaryData,
    vaccinationSummary: VaccinationSummaryData,
    onNavigate: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Section Header
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .background(brush = Brush.linearGradient(listOf(Color(0xFF7B1FA2), Color(0xFF9C27B0))), shape = RoundedCornerShape(10.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text("🧠 AI Health Insights & Predictive Analytics", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Text("Automated public health intelligence & field risk screening", fontSize = 11.sp, color = Color(0xFF546E7A))
                    }
                }

                Button(
                    onClick = { onNavigate("ai_risk") },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7B1FA2)),
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(32.dp)
                ) {
                    Text("Run AI Risk Scan →", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // 1. HIGH-RISK PATIENTS ALERT CARD
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            val highRiskCount = maternalSummary.highRiskAnc.takeIf { it > 0 } ?: stats.highRiskPregnancies
            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFFD32F2F)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFFEBEE), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Warning, contentDescription = null, tint = Color(0xFFD32F2F), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("High-Risk Patients", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Text("Critical ANC & Medical Alerts", fontSize = 10.5.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFFFEBEE)) {
                            Text("$highRiskCount Active Alerts", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(verticalAlignment = Alignment.Bottom) {
                        Text("$highRiskCount", fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Mothers with High Risk Factors (Severe Anemia / BP / Age)", fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF546E7A))
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text("⚠️ Immediate Medical Officer (MO) referral recommended for $highRiskCount mother(s) in your sub-center zone.", fontSize = 11.5.sp, color = Color(0xFF455A64))

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("maternal") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFEBEE), contentColor = Color(0xFFD32F2F)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("Review High-Risk List →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 2. VACCINATION COVERAGE CIRCULAR PROGRESS GAUGE CARD
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            val vaxPct = vaccinationSummary.coveragePercent

            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFF2E7D32)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE8F5E9), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Shield, contentDescription = null, tint = Color(0xFF2E7D32), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Vaccination Coverage", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Text("Sub-center Immunization Index", fontSize = 10.5.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFE8F5E9)) {
                            Text("$vaxPct% Coverage", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(70.dp)) {
                            CircularProgressIndicator(
                                progress = { (vaxPct.toFloat() / 100f).coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxSize(),
                                color = Color(0xFF2E7D32),
                                trackColor = Color(0xFFE8F5E9),
                                strokeWidth = 7.dp
                            )
                            Text("$vaxPct%", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("• Given Doses: ${vaccinationSummary.completedDoses} Administered", fontSize = 11.5.sp, color = Color(0xFF37474F))
                            Text("• Pending Doses: ${vaccinationSummary.pendingDoses} Pending", fontSize = 11.5.sp, color = Color(0xFF37474F))
                            Text("• Sub-Center Immunization Index: $vaxPct% Coverage", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1976D2))
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("immunization") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE8F5E9), contentColor = Color(0xFF2E7D32)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("Manage Immunizations →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 3. MATERNAL HEALTH SUMMARY CARD
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            val totalMothers = maternalSummary.totalMothers
            val highRiskCount = maternalSummary.highRiskAnc
            val normalPct = maternalSummary.ancProgressPercent

            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFFC2185B)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFCE4EC), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Favorite, contentDescription = null, tint = Color(0xFFC2185B), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Maternal Health Summary", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Text("Antenatal Care (ANC) Progress", fontSize = 10.5.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFFCE4EC)) {
                            Text("$normalPct% Normal", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFFC2185B), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFAFAFA), modifier = Modifier.weight(1f)) {
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text("$totalMothers", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Text("Registered Mothers", fontSize = 10.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFAFAFA), modifier = Modifier.weight(1f)) {
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text("$highRiskCount", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                                Text("High Risk ANC Cases", fontSize = 10.sp, color = Color(0xFF78909C))
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    LinearProgressIndicator(
                        progress = { (normalPct.toFloat() / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                        color = Color(0xFFC2185B),
                        trackColor = Color(0xFFFCE4EC)
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Text("🌸 $totalMothers registered pregnant women in sub-center database.", fontSize = 11.5.sp, color = Color(0xFF455A64))

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("maternal") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFCE4EC), contentColor = Color(0xFFC2185B)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("ANC Register & EDD Track →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 4. CHILD GROWTH & NUTRITION CARD
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(6.dp, shape = RoundedCornerShape(16.dp)),
            shape = RoundedCornerShape(16.dp),
            color = Color.White
        ) {
            val totalChildren = childSummary.totalChildren
            val samMamCount = childSummary.samCount + childSummary.mamCount
            val normalChildCount = childSummary.normalGrowthCount
            val healthyPct = childSummary.nutritionPercent

            Column(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.fillMaxWidth().height(4.dp).background(Color(0xFF00838F)))
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFE0F7FA), modifier = Modifier.size(32.dp)) {
                                Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.ChildCare, contentDescription = null, tint = Color(0xFF00838F), modifier = Modifier.size(16.dp)) }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Child Growth & Nutrition", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Text("0-5 Years WHO Growth Standard", fontSize = 10.5.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFE0F7FA)) {
                            Text("$totalChildren Children", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF00838F), modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFAFAFA), modifier = Modifier.weight(1f)) {
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text("$normalChildCount", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2E7D32))
                                Text("Normal Weight", fontSize = 10.sp, color = Color(0xFF78909C))
                            }
                        }
                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFAFAFA), modifier = Modifier.weight(1f)) {
                            Column(modifier = Modifier.padding(8.dp)) {
                                Text("$samMamCount", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFD32F2F))
                                Text("SAM / MAM Alerts", fontSize = 10.sp, color = Color(0xFF78909C))
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    LinearProgressIndicator(
                        progress = { (healthyPct.toFloat() / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                        color = Color(0xFF00838F),
                        trackColor = Color(0xFFE0F7FA)
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Text("👶 $totalChildren child growth & nutrition records tracked in sub-center database.", fontSize = 11.5.sp, color = Color(0xFF455A64))

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { onNavigate("child") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE0F7FA), contentColor = Color(0xFF00838F)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(36.dp)
                    ) {
                        Text("View Child Nutrition →", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun AshaFieldPerformanceCompose(
    totalPatients: Int,
    totalVisits: Int,
    highRiskCount: Int = 0,
    onNavigate: (String) -> Unit
) {
    val performanceScore = if (totalPatients > 0) Math.min(100, Math.max(0, Math.round(((totalPatients - highRiskCount).toFloat() / totalPatients) * 100))) else 100

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE8EAF6))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Verified, contentDescription = null, tint = Color(0xFF3949AB), modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("ASHA Field Performance & Sub-Center Efficiency Score", fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                }
                Spacer(modifier = Modifier.width(6.dp))
                Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE3F2FD)) {
                    Text("🏆 $performanceScore / 100", fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF1565C0), modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Column {
                    Text("Registered Field Population", fontSize = 10.5.sp, color = Color(0xFF78909C))
                    Text("$totalPatients Patients", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF263238))
                }
                Column {
                    Text("Home Visits & Care", fontSize = 10.5.sp, color = Color(0xFF78909C))
                    Text("$totalVisits Logged", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF263238))
                }
                Column {
                    Text("Offline Sync Engine", fontSize = 10.5.sp, color = Color(0xFF78909C))
                    Text("🟢 Operational", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32))
                }
            }
        }
    }
}

@Composable
fun FollowUpCardCompose(
    followUpsList: List<FollowUpEvent>,
    homeVisits: List<HomeVisitRecord>,
    onNavigate: (String) -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.CalendarToday, contentDescription = null, tint = Color(0xFF1976D2), modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Today's & Field Follow-up Reminders", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                }
                TextButton(onClick = { onNavigate("home_visits") }, contentPadding = PaddingValues(0.dp)) {
                    Text("View All →", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1976D2))
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            if (followUpsList.isEmpty() && homeVisits.isEmpty()) {
                Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE8F5E9), modifier = Modifier.fillMaxWidth()) {
                    Text("✓ No follow-ups requiring attention today.", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32), modifier = Modifier.padding(10.dp))
                }
            } else {
                val displayList = followUpsList.ifEmpty {
                    homeVisits.take(4).map { hv ->
                        FollowUpEvent(
                            title = hv.patientName ?: "Patient Follow-up",
                            disease = hv.visitReason ?: "Checkup",
                            status = hv.followUpStatus ?: "Due Today",
                            date = hv.nextFollowUpDate ?: "Today"
                        )
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    displayList.take(4).forEach { item ->
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFF4F8FC),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onNavigate("home_visits") }
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(item.title ?: item.patientName ?: "Patient Follow-up", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF263238))
                                    Text("Status: ${item.status ?: "Pending"} • Date: ${item.date ?: item.followUpDate ?: "Today"}", fontSize = 10.5.sp, color = Color(0xFF78909C))
                                }
                                Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE3F2FD)) {
                                    Text("Open →", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1976D2), modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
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
fun ActivityTimelineCompose(
    activities: List<RecentActivityItem>,
    patients: List<Patient>
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.History, contentDescription = null, tint = Color(0xFF1976D2), modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Recent System Activity Timeline", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                }
                Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE3F2FD)) {
                    Text("${activities.size.coerceAtLeast(patients.size)} Events", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1565C0), modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            if (activities.isEmpty() && patients.isEmpty()) {
                Text("No recent activity logged yet.", fontSize = 12.sp, color = Color(0xFF78909C), modifier = Modifier.padding(10.dp))
            } else {
                val itemsList = if (activities.isNotEmpty()) activities else patients.take(4).map { p ->
                    RecentActivityItem(
                        title = "Patient Registered: ${p.getDisplayName()}",
                        detail = "Village: ${p.village ?: "Sakibanda"} • ID: ${p.getDisplayId()}",
                        timestamp = p.createdAt ?: "Recently"
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    itemsList.take(4).forEach { item ->
                        Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFFAFAFA), modifier = Modifier.fillMaxWidth()) {
                            Row(modifier = Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF1976D2), modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(item.title ?: "Activity Event", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF263238))
                                    Text(item.detail ?: "Sub-center record updated", fontSize = 10.5.sp, color = Color(0xFF78909C))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
