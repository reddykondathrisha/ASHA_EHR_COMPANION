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
import com.example.ashaehrcompanion.data.model.MaternalRecord
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

val MagentaPink = Color(0xFFC2185B)
val LightPinkBg = Color(0xFFFCE4EC)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MaternalHealthScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val rawMaternal by viewModel.maternalRecords.collectAsState()
    val patients by viewModel.patients.collectAsState()
    val isLoading by viewModel.isLoadingMaternal.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedRisk by remember { mutableStateOf("all") }
    var selectedVillage by remember { mutableStateOf("all") }
    var selectedAncFilter by remember { mutableStateOf("all") }
    var dateFilter by remember { mutableStateOf("all") }

    var selectedMotherForDetails by remember { mutableStateOf<MaternalRecord?>(null) }
    var motherToEdit by remember { mutableStateOf<MaternalRecord?>(null) }
    var motherToDelete by remember { mutableStateOf<MaternalRecord?>(null) }

    var showRegisterModal by remember { mutableStateOf(false) }
    var viewMode by remember { mutableStateOf("Table") } // "Table" or "Card"

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchMaternalRecords(workerId)
        viewModel.fetchPatients(workerId)
    }

    // Dynamic Villages List
    val villagesList = remember(rawMaternal) {
        rawMaternal.mapNotNull { it.village?.trim() }.filter { it.isNotBlank() }.distinct().sorted()
    }

    // Dynamic Stats Calculations
    val totalPregnant = rawMaternal.size
    val highRiskCount = rawMaternal.count { it.isHighRisk() }
    val ancVisitsDue = rawMaternal.count { (it.ancCheckupsCompleted) < 4 }
    val deliveriesThisMonth = remember(rawMaternal) {
        val curYm = SimpleDateFormat("yyyy-MM", Locale.getDefault()).format(Date())
        rawMaternal.count { m -> m.edd != null && m.edd.startsWith(curYm) }
    }
    val followupsDue = rawMaternal.count { it.isHighRisk() || it.ancCheckupsCompleted < 4 }

    // Multi-field Filter Logic matching Web App
    val filteredMaternal = remember(rawMaternal, searchQuery, selectedRisk, selectedVillage, selectedAncFilter, dateFilter) {
        rawMaternal.filter { m ->
            val q = searchQuery.lowercase().trim()
            val mId = m.getDisplayId().lowercase()
            val name = m.getDisplayName().lowercase()
            val village = (m.village ?: "").lowercase()
            val phone = (m.patientId ?: "").lowercase()

            val matchesSearch = q.isBlank() || mId.contains(q) || name.contains(q) || village.contains(q) || phone.contains(q)

            val isHighRisk = m.isHighRisk()
            val matchesRisk = when (selectedRisk) {
                "high" -> isHighRisk
                "normal" -> !isHighRisk
                else -> true
            }

            val matchesVillage = selectedVillage == "all" || village == selectedVillage.lowercase()

            val ancCount = m.ancCheckupsCompleted
            val matchesAnc = when (selectedAncFilter) {
                "anc1" -> ancCount <= 1
                "anc2" -> ancCount == 2
                "anc3" -> ancCount == 3
                "anc4" -> ancCount >= 4
                else -> true
            }

            matchesSearch && matchesRisk && matchesVillage && matchesAnc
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
                            text = if (isOnline) "● Online" else "● Offline",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935)
                        )
                        Text(
                            text = if (isOnline) "All records synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (MaternalHeader.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = {
                                motherToEdit = null
                                showRegisterModal = true
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MagentaPink),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Add Maternal Record", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(50.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = LightPinkBg
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("🤰", fontSize = 24.sp)
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "Maternal Health Management",
                                fontSize = 22.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFF0D47A1)
                            )
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text("ASHA EHR Companion • Worker ID: ", fontSize = 12.sp, color = TextSecondary)
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = RoyalBlue
                                ) {
                                    Text(
                                        text = workerId.ifBlank { "ASH-1001" },
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color.White,
                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Search & Filter Toolbar Card matching Web App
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
                            Icon(Icons.Default.FilterList, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Search & Filter Pregnancy Records", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                        }

                        if (searchQuery.isNotBlank() || selectedRisk != "all" || selectedVillage != "all" || selectedAncFilter != "all") {
                            TextButton(
                                onClick = {
                                    searchQuery = ""
                                    selectedRisk = "all"
                                    selectedVillage = "all"
                                    selectedAncFilter = "all"
                                    dateFilter = "all"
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
                        placeholder = { Text("Search Mother Name, Village, ID, Mobile, Blood Group...", fontSize = 13.sp) },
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

                    Spacer(modifier = Modifier.height(10.dp))

                    // Filter Options Row
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        item {
                            FilterChip(
                                selected = selectedRisk == "all",
                                onClick = { selectedRisk = "all" },
                                label = { Text("All Risk Levels") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedRisk == "high",
                                onClick = { selectedRisk = if (selectedRisk == "high") "all" else "high" },
                                label = { Text("High Risk Only ⚠️") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedRisk == "normal",
                                onClick = { selectedRisk = if (selectedRisk == "normal") "all" else "normal" },
                                label = { Text("Normal / Low Risk") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedAncFilter == "anc1",
                                onClick = { selectedAncFilter = if (selectedAncFilter == "anc1") "all" else "anc1" },
                                label = { Text("ANC 1") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedAncFilter == "anc4",
                                onClick = { selectedAncFilter = if (selectedAncFilter == "anc4") "all" else "anc4" },
                                label = { Text("ANC 4 (Full)") }
                            )
                        }
                    }
                }
            }

            // 5 Stat Cards Row matching Web App (MaternalStatCards.js)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                item {
                    WebMaternalStatCard(
                        title = "Total Pregnant Women",
                        count = totalPregnant,
                        badge = "Maternal EHRs",
                        subtitle = "Active Pregnancy Registrations",
                        accentColor = MagentaPink,
                        icon = Icons.Default.Favorite
                    )
                }
                item {
                    WebMaternalStatCard(
                        title = "High Risk Pregnancies",
                        count = highRiskCount,
                        badge = "Urgent Watch",
                        subtitle = "${if (totalPregnant > 0) (highRiskCount * 100 / totalPregnant) else 0}% require close watch",
                        accentColor = AlertRed,
                        icon = Icons.Default.Warning
                    )
                }
                item {
                    WebMaternalStatCard(
                        title = "ANC Visits Due",
                        count = ancVisitsDue,
                        badge = "ANC Checkup",
                        subtitle = "Pending ANC 1-4 visits",
                        accentColor = WarmOrange,
                        icon = Icons.Default.CalendarToday
                    )
                }
                item {
                    WebMaternalStatCard(
                        title = "Deliveries This Month",
                        count = deliveriesThisMonth,
                        badge = "EDD This Month",
                        subtitle = "Expected or completed EDD",
                        accentColor = EmeraldGreen,
                        icon = Icons.Default.SentimentSatisfied
                    )
                }
                item {
                    WebMaternalStatCard(
                        title = "Follow-ups Due",
                        count = followupsDue,
                        badge = "ASHA Follow-up",
                        subtitle = "IFA / BP / Hb checkups pending",
                        accentColor = RoyalBlue,
                        icon = Icons.Default.Schedule
                    )
                }
            }

            // View Mode Switcher Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Maternal Health Directory (${filteredMaternal.size})",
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
                                CircularProgressIndicator(color = MagentaPink)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Loading Maternal Records...", fontSize = 13.sp, color = MagentaPink, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (rawMaternal.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No Maternal Records Found", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No maternal health registrations recorded for your region.", fontSize = 13.sp, color = Color(0xFF78909C))
                                Spacer(modifier = Modifier.height(14.dp))
                                Button(
                                    onClick = { showRegisterModal = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = MagentaPink)
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Register First Mother")
                                }
                            }
                        }
                    } else if (filteredMaternal.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No matching records found.", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No maternal health registrations match your search filters.", fontSize = 13.sp, color = Color(0xFF78909C))
                            }
                        }
                    } else if (viewMode == "Table") {
                        // Web Table View Layout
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
                                        Text("MOTHER ID", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("MOTHER NAME", modifier = Modifier.width(160.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("AGE", modifier = Modifier.width(60.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VILLAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("LMP / EDD", modifier = Modifier.width(140.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ANC VISITS", modifier = Modifier.width(90.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("RISK LEVEL", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ACTIONS", modifier = Modifier.width(220.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    filteredMaternal.forEach { mother ->
                                        Row(
                                            modifier = Modifier
                                                .clickable { selectedMotherForDetails = mother }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(mother.getDisplayId(), modifier = Modifier.width(110.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DeepPurple)

                                            Row(modifier = Modifier.width(160.dp), verticalAlignment = Alignment.CenterVertically) {
                                                Surface(modifier = Modifier.size(26.dp), shape = CircleShape, color = MagentaPink) {
                                                    Box(contentAlignment = Alignment.Center) {
                                                        Text(mother.getDisplayName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                                    }
                                                }
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(mother.getDisplayName(), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                            }

                                            Text("${mother.age} yrs", modifier = Modifier.width(60.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(mother.village ?: "Sakibanda", modifier = Modifier.width(110.dp), fontSize = 12.sp, color = Color(0xFF37474F))

                                            Column(modifier = Modifier.width(140.dp)) {
                                                Text("LMP: ${mother.lmp ?: "N/A"}", fontSize = 10.sp, color = TextSecondary)
                                                Text("EDD: ${mother.edd ?: "N/A"}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                            }

                                            Text("${mother.ancCheckupsCompleted} / 4", modifier = Modifier.width(90.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF37474F))

                                            val riskColor = if (mother.isHighRisk()) AlertRed else EmeraldGreen
                                            Box(modifier = Modifier.width(100.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = riskColor.copy(alpha = 0.12f)) {
                                                    Text(
                                                        text = mother.getDisplayRisk(),
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        color = riskColor,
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
                                                        .clickable { selectedMotherForDetails = mother },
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
                                                            motherToEdit = mother
                                                            showRegisterModal = true
                                                        },
                                                    color = Color.White
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                                                        .clickable { motherToDelete = mother },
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
                            filteredMaternal.forEach { mother ->
                                WebStyleMaternalCard(
                                    mother = mother,
                                    onView = { selectedMotherForDetails = mother },
                                    onEdit = {
                                        motherToEdit = mother
                                        showRegisterModal = true
                                    },
                                    onDelete = { motherToDelete = mother }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // View Details Modal Dialog
    selectedMotherForDetails?.let { mother ->
        MaternalDetailsModal(
            mother = mother,
            onDismiss = { selectedMotherForDetails = null },
            onEdit = {
                selectedMotherForDetails = null
                motherToEdit = mother
                showRegisterModal = true
            },
            onNavigate = onNavigate
        )
    }

    // Delete Confirmation Modal
    motherToDelete?.let { mother ->
        AlertDialog(
            onDismissRequest = { motherToDelete = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Delete Maternal Record", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = AlertRed)
                }
            },
            text = {
                Text(
                    "Are you sure you want to delete maternal record for ${mother.getDisplayName()} (${mother.getDisplayId()})?\n\nThis action cannot be undone.",
                    fontSize = 14.sp,
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val mId = mother.motherId ?: mother.maternalId ?: mother.id ?: ""
                        viewModel.deleteMaternalRecord(
                            motherId = mId,
                            onSuccess = {
                                motherToDelete = null
                                scope.launch {
                                    snackbarHostState.showSnackbar("Maternal record deleted successfully.")
                                }
                            },
                            onError = { err ->
                                scope.launch {
                                    snackbarHostState.showSnackbar("Error: $err")
                                }
                            }
                        )
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = AlertRed)
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Delete", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { motherToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Register / Edit Pregnant Woman Modal (Matching exact Web Modal from Screenshots 1 & 2)
    if (showRegisterModal) {
        FullWebMaternalFormModal(
            recordToEdit = motherToEdit,
            viewModel = viewModel,
            patients = patients,
            onDismiss = {
                showRegisterModal = false
                motherToEdit = null
            },
            onSuccess = { msg ->
                showRegisterModal = false
                motherToEdit = null
                scope.launch {
                    snackbarHostState.showSnackbar(msg)
                }
            }
        )
    }
}

@Composable
fun WebMaternalStatCard(
    title: String,
    count: Int,
    badge: String,
    subtitle: String,
    accentColor: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector
) {
    Card(
        modifier = Modifier
            .width(200.dp)
            .height(130.dp),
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
                    modifier = Modifier.size(32.dp),
                    shape = RoundedCornerShape(8.dp),
                    color = accentColor.copy(alpha = 0.12f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = accentColor, modifier = Modifier.size(16.dp))
                    }
                }

                Surface(
                    shape = RoundedCornerShape(6.dp),
                    color = accentColor.copy(alpha = 0.12f)
                ) {
                    Text(
                        text = badge,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        color = accentColor,
                        modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                    )
                }
            }

            Column {
                Text(text = "$count", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = accentColor)
                Text(text = title, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Text(text = subtitle, fontSize = 9.5.sp, color = TextSecondary, maxLines = 1)
            }

            // Bottom accent border line
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .background(accentColor)
            )
        }
    }
}

@Composable
fun WebStyleMaternalCard(
    mother: MaternalRecord,
    onView: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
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
                    color = MagentaPink
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = mother.getDisplayName().take(1).uppercase(),
                            color = Color.White,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 15.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(mother.getDisplayName(), fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Spacer(modifier = Modifier.width(6.dp))
                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF3E5F5)) {
                            Text(mother.getDisplayId(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = DeepPurple, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Age: ${mother.age}y • Village: ${mother.village ?: "N/A"}", fontSize = 11.sp, color = TextSecondary)
                    Text("EDD: ${mother.edd ?: "N/A"} • ANC Visits: ${mother.ancCheckupsCompleted}/4", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                }

                val riskColor = if (mother.isHighRisk()) AlertRed else EmeraldGreen
                Surface(shape = RoundedCornerShape(8.dp), color = riskColor.copy(alpha = 0.12f)) {
                    Text(
                        text = mother.getDisplayRisk(),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = riskColor,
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

// Full Web Register/Edit Pregnant Woman Modal (With Compose Dropdowns for Village, Month, Blood Group, ANC, IFA, Risk)
@Composable
fun FullWebMaternalFormModal(
    recordToEdit: MaternalRecord? = null,
    viewModel: AshaViewModel,
    patients: List<Patient>,
    onDismiss: () -> Unit,
    onSuccess: (String) -> Unit
) {
    val isEditMode = recordToEdit != null

    // Extract authorized worker villages dynamically
    val rawMaternal by viewModel.maternalRecords.collectAsState()
    val authorizedVillagesList = remember(rawMaternal, patients) {
        val list = (rawMaternal.mapNotNull { it.village?.trim() } + patients.mapNotNull { it.village?.trim() })
            .filter { it.isNotBlank() }
            .distinct()
            .sorted()
        if (list.isEmpty()) listOf("Sakibanda") else list
    }

    var motherName by remember { mutableStateOf(recordToEdit?.getDisplayName() ?: "") }
    var ageStr by remember { mutableStateOf(if ((recordToEdit?.age ?: 0) > 0) recordToEdit!!.age.toString() else "24") }
    var village by remember { mutableStateOf(recordToEdit?.village?.trim() ?: authorizedVillagesList.firstOrNull() ?: "Sakibanda") }
    var mobile by remember { mutableStateOf(recordToEdit?.getDisplayPhone()?.takeIf { it != "N/A" } ?: "") }
    
    var pregnancyMonthStr by remember {
        mutableStateOf(
            when (recordToEdit?.pregnancyMonth ?: 5) {
                1 -> "Month 1"
                2 -> "Month 2"
                3 -> "Month 3"
                4 -> "Month 4"
                5 -> "Month 5 (~Week 20)"
                6 -> "Month 6"
                7 -> "Month 7"
                8 -> "Month 8"
                9 -> "Month 9"
                else -> "Month 5 (~Week 20)"
            }
        )
    }
    
    var lmp by remember { mutableStateOf(recordToEdit?.lmp ?: "") }
    var edd by remember { mutableStateOf(recordToEdit?.edd ?: "") }
    var bloodGroup by remember { mutableStateOf(recordToEdit?.bloodGroup?.takeIf { it.isNotBlank() } ?: "O+") }
    var weightStr by remember { mutableStateOf(if ((recordToEdit?.weight ?: 0.0) > 0.0) recordToEdit!!.weight.toString() else "54") }
    var bloodPressure by remember { mutableStateOf(recordToEdit?.getDisplayBp() ?: "120/80") }
    var hemoglobinStr by remember { mutableStateOf(if ((recordToEdit?.hemoglobin ?: 0.0) > 0.0) recordToEdit!!.hemoglobin.toString() else "11.5") }
    
    var ancVisitsStr by remember {
        mutableStateOf(
            when (recordToEdit?.getAncCount() ?: 1) {
                0 -> "0 Visits Completed"
                1 -> "1 Visit Completed"
                2 -> "2 Visits Completed"
                3 -> "3 Visits Completed"
                4 -> "4 Visits Completed"
                else -> "1 Visit Completed"
            }
        )
    }
    
    var ironTablets by remember { mutableStateOf(if (recordToEdit?.ironTablets == true || recordToEdit?.ifaTabletsIssued == true) "Yes" else "No") }
    var highRiskFlag by remember { mutableStateOf(if (recordToEdit?.isHighRisk() == true) "Yes - High Risk Pregnancy" else "No - Normal Pregnancy") }
    var remarks by remember { mutableStateOf(recordToEdit?.getDisplayRemarks()?.takeIf { it != "No clinical remarks" } ?: "") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    val isHighRiskSelected = highRiskFlag.contains("Yes", ignoreCase = true) || highRiskFlag.contains("High", ignoreCase = true)

    // Auto calculate EDD from LMP (LMP + 280 days)
    LaunchedEffect(lmp) {
        if (lmp.isNotBlank() && edd.isBlank()) {
            try {
                val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                val lmpDate = sdf.parse(lmp)
                if (lmpDate != null) {
                    val cal = Calendar.getInstance()
                    cal.time = lmpDate
                    cal.add(Calendar.DAY_OF_YEAR, 280)
                    edd = sdf.format(cal.time)
                }
            } catch (e: Exception) {
                // Ignore parse errors
            }
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = MagentaPink,
                shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Favorite, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = if (isEditMode) "Edit Maternal Record" else "Register Pregnant Woman",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                    }

                    IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White)
                    }
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                // Mother Full Name *
                OutlinedTextField(
                    value = motherName,
                    onValueChange = { motherName = it },
                    label = { Text("Mother Full Name *") },
                    placeholder = { Text("e.g. Sunita Devi") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = ageStr,
                        onValueChange = { ageStr = it },
                        label = { Text("Age (years) *") },
                        placeholder = { Text("e.g. 24") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = mobile,
                        onValueChange = { mobile = it },
                        label = { Text("Mobile Number (10 digits) *") },
                        placeholder = { Text("e.g. 9876543210") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Village Dropdown (Authorized villages only)
                    WebMaternalDropdown(
                        label = "Village / Habitation *",
                        selectedValue = village,
                        options = authorizedVillagesList,
                        onOptionSelected = { village = it },
                        modifier = Modifier.weight(1f)
                    )

                    // Pregnancy Month Dropdown
                    WebMaternalDropdown(
                        label = "Pregnancy Month",
                        selectedValue = pregnancyMonthStr,
                        options = listOf(
                            "Month 1", "Month 2", "Month 3", "Month 4",
                            "Month 5 (~Week 20)", "Month 6", "Month 7", "Month 8", "Month 9"
                        ),
                        onOptionSelected = { pregnancyMonthStr = it },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = lmp,
                        onValueChange = { lmp = it },
                        label = { Text("Last Menstrual Period (LMP)") },
                        placeholder = { Text("YYYY-MM-DD") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = edd,
                        onValueChange = { edd = it },
                        label = { Text("Expected Delivery Date (EDD)") },
                        placeholder = { Text("YYYY-MM-DD") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Blood Group Dropdown
                    WebMaternalDropdown(
                        label = "Blood Group",
                        selectedValue = bloodGroup,
                        options = listOf("O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"),
                        onOptionSelected = { bloodGroup = it },
                        modifier = Modifier.weight(1f)
                    )

                    OutlinedTextField(
                        value = weightStr,
                        onValueChange = { weightStr = it },
                        label = { Text("Weight (kg)") },
                        placeholder = { Text("e.g. 54") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = bloodPressure,
                        onValueChange = { bloodPressure = it },
                        label = { Text("Blood Pressure") },
                        placeholder = { Text("e.g. 120/80") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = hemoglobinStr,
                        onValueChange = { hemoglobinStr = it },
                        label = { Text("Hemoglobin (g/dL)") },
                        placeholder = { Text("e.g. 11.5") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    // ANC Visits Completed Dropdown
                    WebMaternalDropdown(
                        label = "ANC Visits Completed",
                        selectedValue = ancVisitsStr,
                        options = listOf(
                            "0 Visits Completed",
                            "1 Visit Completed",
                            "2 Visits Completed",
                            "3 Visits Completed",
                            "4 Visits Completed"
                        ),
                        onOptionSelected = { ancVisitsStr = it },
                        modifier = Modifier.weight(1f)
                    )

                    // Iron (IFA) Tablets Issued Dropdown
                    WebMaternalDropdown(
                        label = "Iron (IFA) Tablets",
                        selectedValue = ironTablets,
                        options = listOf("Yes", "No"),
                        onOptionSelected = { ironTablets = it },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                // High Risk Pregnancy Flag Dropdown
                WebMaternalDropdown(
                    label = "High Risk Pregnancy Flag",
                    selectedValue = highRiskFlag,
                    options = listOf("No - Normal Pregnancy", "Yes - High Risk Pregnancy"),
                    onOptionSelected = { highRiskFlag = it },
                    modifier = Modifier.fillMaxWidth(),
                    textColor = if (isHighRiskSelected) AlertRed else EmeraldGreen
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = remarks,
                    onValueChange = { remarks = it },
                    label = { Text("Clinical Remarks / ASHA Notes") },
                    placeholder = { Text("e.g. Advised rest, IFA 100 tablets issued, next ANC visit scheduled.") },
                    modifier = Modifier.fillMaxWidth()
                )

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val parsedAge = ageStr.toIntOrNull()
                    if (motherName.isBlank()) {
                        errorMessage = "Mother Full Name is required."
                        return@Button
                    }
                    if (parsedAge == null || parsedAge !in 14..55) {
                        errorMessage = "Valid Age between 14 and 55 is required."
                        return@Button
                    }
                    if (village.isBlank()) {
                        errorMessage = "Village / Habitation is required."
                        return@Button
                    }
                    if (mobile.isBlank() || mobile.length < 10) {
                        errorMessage = "Valid 10-digit Mobile Number is required."
                        return@Button
                    }

                    isSubmitting = true
                    val parsedPregMonth = pregnancyMonthStr.filter { it.isDigit() }.firstOrNull()?.toString()?.toIntOrNull() ?: 5
                    val parsedWeight = weightStr.toDoubleOrNull() ?: 0.0
                    val parsedHb = hemoglobinStr.toDoubleOrNull() ?: 11.5
                    val parsedAnc = ancVisitsStr.filter { it.isDigit() }.firstOrNull()?.toString()?.toIntOrNull() ?: 1
                    val isIron = ironTablets.contains("Yes", ignoreCase = true)
                    val isHigh = highRiskFlag.contains("Yes", ignoreCase = true) || highRiskFlag.contains("High", ignoreCase = true)

                    val payload = mapOf<String, Any?>(
                        "motherName" to motherName.trim(),
                        "patientName" to motherName.trim(),
                        "fullName" to motherName.trim(),
                        "age" to parsedAge,
                        "village" to village.trim(),
                        "mobile" to mobile.trim(),
                        "phone" to mobile.trim(),
                        "mobileNumber" to mobile.trim(),
                        "pregnancyMonth" to parsedPregMonth,
                        "lmp" to lmp.trim(),
                        "edd" to edd.trim(),
                        "bloodGroup" to bloodGroup.trim(),
                        "weight" to parsedWeight,
                        "bloodPressure" to bloodPressure.trim(),
                        "hemoglobin" to parsedHb,
                        "ancVisits" to parsedAnc,
                        "ancCheckupsCompleted" to parsedAnc,
                        "ironTablets" to isIron,
                        "ifaTabletsIssued" to isIron,
                        "highRisk" to isHigh,
                        "riskStatus" to if (isHigh) "High Risk" else "Normal",
                        "remarks" to remarks.trim(),
                        "clinicalRemarks" to remarks.trim()
                    )

                    if (isEditMode) {
                        val targetId = recordToEdit?.motherId ?: recordToEdit?.maternalId ?: recordToEdit?.id ?: ""
                        viewModel.updateMaternalRecord(
                            motherId = targetId,
                            updatedData = payload,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Maternal record updated successfully!")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    } else {
                        val rec = MaternalRecord(
                            motherName = motherName.trim(),
                            patientName = motherName.trim(),
                            fullName = motherName.trim(),
                            age = parsedAge,
                            village = village.trim(),
                            mobile = mobile.trim(),
                            phone = mobile.trim(),
                            mobileNumber = mobile.trim(),
                            pregnancyMonth = parsedPregMonth,
                            lmp = lmp.trim(),
                            edd = edd.trim(),
                            bloodGroup = bloodGroup.trim(),
                            weight = parsedWeight,
                            bloodPressure = bloodPressure.trim(),
                            hemoglobin = parsedHb,
                            ancVisits = parsedAnc,
                            ancCheckupsCompleted = parsedAnc,
                            ironTablets = isIron,
                            ifaTabletsIssued = isIron,
                            highRisk = isHigh,
                            riskStatus = if (isHigh) "High Risk" else "Normal",
                            remarks = remarks.trim(),
                            clinicalRemarks = remarks.trim()
                        )
                        viewModel.addMaternalRecord(
                            record = rec,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Maternal record saved successfully.")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = MagentaPink),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isEditMode) "Update Record" else "Save Record", fontWeight = FontWeight.Bold)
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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WebMaternalDropdown(
    label: String,
    selectedValue: String,
    options: List<String>,
    onOptionSelected: (String) -> Unit,
    modifier: Modifier = Modifier,
    textColor: Color = TextPrimary
) {
    var expanded by remember { mutableStateOf(false) }

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded },
        modifier = modifier
    ) {
        OutlinedTextField(
            value = selectedValue,
            onValueChange = {},
            readOnly = true,
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = textColor,
                unfocusedTextColor = textColor
            ),
            modifier = Modifier
                .menuAnchor()
                .fillMaxWidth(),
            singleLine = true
        )

        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option, fontSize = 13.5.sp) },
                    onClick = {
                        onOptionSelected(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

// Maternal Profile / Details Modal with ANC Tracking Timeline & Gestational Progress
@Composable
fun MaternalDetailsModal(
    mother: MaternalRecord,
    onDismiss: () -> Unit,
    onEdit: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val ancCompleted = mother.getAncCount()
    val isHighRisk = mother.isHighRisk()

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
                        modifier = Modifier.size(40.dp),
                        shape = CircleShape,
                        color = MagentaPink
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = mother.getDisplayName().take(1).uppercase(),
                                color = Color.White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 18.sp
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(mother.getDisplayName(), fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color(0xFF0D47A1))
                        Text("ID: ${mother.getDisplayId()} • Age: ${mother.age}y", fontSize = 12.sp, color = DeepPurple, fontWeight = FontWeight.Bold)
                    }
                }

                IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = TextSecondary)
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

                // Clinical & Personal Profile Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFAFAFA)),
                    border = BorderStroke(1.dp, Color(0xFFE0E0E0))
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Clinical & Personal Profile", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = RoyalBlue)
                        Spacer(modifier = Modifier.height(6.dp))

                        DetailItemRow("Mobile Number", mother.getDisplayPhone())
                        DetailItemRow("Village / Location", mother.village ?: "N/A")
                        DetailItemRow("Pregnancy Month", if (mother.pregnancyMonth > 0) "Month ${mother.pregnancyMonth}" else "5th Month")
                        DetailItemRow("LMP Date", mother.lmp?.takeIf { it.isNotBlank() } ?: "N/A")
                        DetailItemRow("EDD Date", mother.edd?.takeIf { it.isNotBlank() } ?: "N/A")
                        DetailItemRow("Blood Group", mother.bloodGroup ?: "O+")
                        DetailItemRow("Weight", mother.getDisplayWeight())
                        DetailItemRow("Blood Pressure", mother.getDisplayBp())
                        DetailItemRow("Hemoglobin", mother.getDisplayHemoglobin())
                        DetailItemRow("IFA Tablets Issued", if (mother.ironTablets || mother.ifaTabletsIssued) "Yes" else "No")
                        DetailItemRow("High Risk Status", if (isHighRisk) "High Risk Pregnancy" else "Normal Pregnancy")
                        DetailItemRow("Clinical Remarks", mother.getDisplayRemarks())
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // ANC Tracking Timeline matching Web App
                Text("ANTENATAL CARE (ANC) TRACKING TIMELINE", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = MagentaPink)
                Spacer(modifier = Modifier.height(8.dp))

                val ancStages = listOf(
                    Triple("ANC 1", "1st Trimester (Weeks 1-12)", 1),
                    Triple("ANC 2", "2nd Trimester (Weeks 13-27)", 2),
                    Triple("ANC 3", "3rd Trimester (Weeks 28-34)", 3),
                    Triple("ANC 4", "3rd Trimester (Weeks 36-40)", 4)
                )

                ancStages.forEach { (stage, period, number) ->
                    val isDone = ancCompleted >= number
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp),
                        shape = RoundedCornerShape(8.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = if (isDone) Color(0xFFE8F5E9) else Color(0xFFFFF8E1)
                        ),
                        border = BorderStroke(1.dp, if (isDone) EmeraldGreen else Color(0xFFFFB74D))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(stage, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = if (isDone) EmeraldGreen else Color(0xFFE65100))
                                Text(period, fontSize = 10.5.sp, color = TextSecondary)
                            }

                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = if (isDone) EmeraldGreen else Color(0xFFFFB74D)
                            ) {
                                Text(
                                    text = if (isDone) "COMPLETED" else "PENDING VISIT",
                                    fontSize = 9.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                                )
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = onEdit,
                colors = ButtonDefaults.buttonColors(containerColor = MagentaPink)
            ) {
                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Edit Record", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}
