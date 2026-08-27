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
import com.example.ashaehrcompanion.data.model.ChildRecord
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch

val LightBabyBlue = Color(0xFFE3F2FD)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChildHealthScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val rawChildRecords by viewModel.childRecords.collectAsState()
    val isLoading by viewModel.isLoadingChild.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedGender by remember { mutableStateOf("all") }
    var selectedVillage by remember { mutableStateOf("all") }
    var selectedNutrition by remember { mutableStateOf("all") }

    var selectedChildForDetails by remember { mutableStateOf<ChildRecord?>(null) }
    var childToEdit by remember { mutableStateOf<ChildRecord?>(null) }
    var childToDelete by remember { mutableStateOf<ChildRecord?>(null) }

    var showAddChildModal by remember { mutableStateOf(false) }
    var viewMode by remember { mutableStateOf("Table") } // "Table" or "Card"

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchChildRecords(workerId)
    }

    // Dynamic Stats Calculations
    val totalChildren = rawChildRecords.size
    val newbornsCount = rawChildRecords.count { it.age <= 1 }
    val fullyVaccinatedCount = rawChildRecords.count { (it.growthStatus ?: "").contains("Vaccin", ignoreCase = true) || (it.nutritionStatus ?: "").contains("Completed", ignoreCase = true) }
    val vaccinationsDue = rawChildRecords.count { !((it.growthStatus ?: "").contains("Vaccin", ignoreCase = true)) }
    val underweightCount = rawChildRecords.count { it.isMAM() || it.isSAM() }
    val highRiskCount = rawChildRecords.count { it.isSAM() }

    // Multi-field Filter Logic matching Web App
    val filteredChildren = remember(rawChildRecords, searchQuery, selectedGender, selectedVillage, selectedNutrition) {
        rawChildRecords.filter { c ->
            val q = searchQuery.lowercase().trim()
            val cId = c.getDisplayId().lowercase()
            val name = c.getDisplayName().lowercase()
            val mother = (c.parentName ?: c.guardianName ?: "").lowercase()
            val village = (c.village ?: "").lowercase()
            val gender = (c.gender ?: "").lowercase()

            val matchesSearch = q.isBlank() || cId.contains(q) || name.contains(q) || mother.contains(q) || village.contains(q)

            val matchesGender = selectedGender == "all" || gender == selectedGender.lowercase()
            val matchesVillage = selectedVillage == "all" || village == selectedVillage.lowercase()

            val matchesNutrition = when (selectedNutrition) {
                "normal" -> !c.isMAM() && !c.isSAM()
                "mam" -> c.isMAM()
                "sam" -> c.isSAM()
                else -> true
            }

            matchesSearch && matchesGender && matchesVillage && matchesNutrition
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
                            text = if (isOnline) "All pediatric records synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (ChildHeader.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Top Row: Navigation & Primary Add Button
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = {
                                childToEdit = null
                                showAddChildModal = true
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Add Child Record", fontSize = 12.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Title Block & Secondary Action Buttons
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            modifier = Modifier.weight(1f),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                modifier = Modifier.size(46.dp),
                                shape = RoundedCornerShape(12.dp),
                                color = LightBabyBlue
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text("👶", fontSize = 22.sp)
                                }
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Child Health Management",
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFF0D47A1)
                                )
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text("Worker ID: ", fontSize = 11.sp, color = TextSecondary)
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

                    Spacer(modifier = Modifier.height(12.dp))

                    // Secondary Toolbar Row: Growth Charts & Refresh
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Button(
                            onClick = { onNavigate("reports") },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1565C0)),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.ShowChart, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Growth Charts", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }

                        OutlinedButton(
                            onClick = {
                                viewModel.fetchChildRecords(workerId)
                                scope.launch {
                                    snackbarHostState.showSnackbar("Refreshing pediatric records...")
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = "Refresh", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Refresh", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            // 6 Metric Stat Cards Row matching Web App (ChildStatCards.js)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                item {
                    WebChildStatCard(
                        title = "TOTAL CHILDREN",
                        count = totalChildren,
                        subtitle = "Registered in system",
                        accentColor = RoyalBlue,
                        icon = Icons.Default.People
                    )
                }
                item {
                    WebChildStatCard(
                        title = "NEWBORNS (0-1M)",
                        count = newbornsCount,
                        subtitle = "Special care required",
                        accentColor = Color(0xFF00ACC1),
                        icon = Icons.Default.ShowChart
                    )
                }
                item {
                    WebChildStatCard(
                        title = "FULLY VACCINATED",
                        count = fullyVaccinatedCount,
                        subtitle = "Up-to-date immunizations",
                        accentColor = EmeraldGreen,
                        icon = Icons.Default.CheckCircle
                    )
                }
                item {
                    WebChildStatCard(
                        title = "VACCINATIONS DUE",
                        count = vaccinationsDue,
                        subtitle = "Immunization pending",
                        accentColor = WarmOrange,
                        icon = Icons.Default.Schedule
                    )
                }
                item {
                    WebChildStatCard(
                        title = "UNDERWEIGHT CHILDREN",
                        count = underweightCount,
                        subtitle = "Moderate & Severe cases",
                        accentColor = Color(0xFFFF9800),
                        icon = Icons.Default.Warning
                    )
                }
                item {
                    WebChildStatCard(
                        title = "HIGH RISK CHILDREN",
                        count = highRiskCount,
                        subtitle = "Critical attention needed",
                        accentColor = AlertRed,
                        icon = Icons.Default.Error
                    )
                }
            }

            // Search & Filter Bar
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search Child Name, Mother Name, Village, ID...", fontSize = 13.sp) },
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

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        item {
                            FilterChip(
                                selected = selectedGender == "all" && selectedNutrition == "all",
                                onClick = { selectedGender = "all"; selectedNutrition = "all" },
                                label = { Text("All Children") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedGender == "male",
                                onClick = { selectedGender = if (selectedGender == "male") "all" else "male" },
                                label = { Text("Boys ♂") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedGender == "female",
                                onClick = { selectedGender = if (selectedGender == "female") "all" else "female" },
                                label = { Text("Girls ♀") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedNutrition == "normal",
                                onClick = { selectedNutrition = if (selectedNutrition == "normal") "all" else "normal" },
                                label = { Text("Normal 🟢") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedNutrition == "mam",
                                onClick = { selectedNutrition = if (selectedNutrition == "mam") "all" else "mam" },
                                label = { Text("MAM 🟡") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = selectedNutrition == "sam",
                                onClick = { selectedNutrition = if (selectedNutrition == "sam") "all" else "sam" },
                                label = { Text("SAM 🔴") }
                            )
                        }
                    }
                }
            }

            // View Mode Header & Directory Table
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Pediatric Directory (${filteredChildren.size})",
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
                                CircularProgressIndicator(color = RoyalBlue)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Loading Pediatric Records...", fontSize = 13.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (rawChildRecords.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No Child Records Found", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No pediatric health registrations recorded in MongoDB for your PHC region.", fontSize = 13.sp, color = Color(0xFF78909C))
                                Spacer(modifier = Modifier.height(14.dp))
                                Button(
                                    onClick = { showAddChildModal = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Register First Child")
                                }
                            }
                        }
                    } else if (filteredChildren.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No matching records found.", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No pediatric health registrations match your active search filter.", fontSize = 13.sp, color = Color(0xFF78909C))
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
                                        Text("CHILD ID", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("CHILD NAME", modifier = Modifier.width(160.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("MOTHER NAME", modifier = Modifier.width(150.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("AGE", modifier = Modifier.width(70.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("GENDER", modifier = Modifier.width(80.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VILLAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("WEIGHT", modifier = Modifier.width(80.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("NUTRITION", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ACTIONS", modifier = Modifier.width(220.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    filteredChildren.forEach { child ->
                                        Row(
                                            modifier = Modifier
                                                .clickable { selectedChildForDetails = child }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(child.getDisplayId(), modifier = Modifier.width(110.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DeepPurple)

                                            Row(modifier = Modifier.width(160.dp), verticalAlignment = Alignment.CenterVertically) {
                                                Surface(modifier = Modifier.size(26.dp), shape = CircleShape, color = RoyalBlue) {
                                                    Box(contentAlignment = Alignment.Center) {
                                                        Text(child.getDisplayName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                                    }
                                                }
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(child.getDisplayName(), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                            }

                                            Text(child.parentName ?: child.guardianName ?: "Sunita Devi", modifier = Modifier.width(150.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text("${child.age} m", modifier = Modifier.width(70.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(child.gender ?: "Male", modifier = Modifier.width(80.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(child.village ?: "Sakibanda", modifier = Modifier.width(110.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text("${child.getDisplayWeight()} kg", modifier = Modifier.width(80.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)

                                            val (nutBg, nutColor) = when {
                                                child.isSAM() -> Color(0xFFFFEBEE) to AlertRed
                                                child.isMAM() -> Color(0xFFFFF3E0) to WarmOrange
                                                else -> Color(0xFFE8F5E9) to EmeraldGreen
                                            }

                                            Box(modifier = Modifier.width(110.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = nutBg) {
                                                    Text(
                                                        text = child.getDisplayGrowth(),
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        color = nutColor,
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
                                                        .clickable { selectedChildForDetails = child },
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
                                                            childToEdit = child
                                                            showAddChildModal = true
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
                                                        .clickable { childToDelete = child },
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
                            filteredChildren.forEach { child ->
                                WebStyleChildCard(
                                    child = child,
                                    onView = { selectedChildForDetails = child },
                                    onEdit = {
                                        childToEdit = child
                                        showAddChildModal = true
                                    },
                                    onDelete = { childToDelete = child }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // View Details Modal Dialog
    selectedChildForDetails?.let { child ->
        ChildDetailsModal(
            child = child,
            onDismiss = { selectedChildForDetails = null },
            onEdit = {
                selectedChildForDetails = null
                childToEdit = child
                showAddChildModal = true
            }
        )
    }

    // Delete Confirmation Modal
    childToDelete?.let { child ->
        AlertDialog(
            onDismissRequest = { childToDelete = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Delete Child Record", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = AlertRed)
                }
            },
            text = {
                Text(
                    "Are you sure you want to delete child record for ${child.getDisplayName()} (${child.getDisplayId()})?\n\nThis action cannot be undone.",
                    fontSize = 14.sp,
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val cId = child.childId ?: child.patientId ?: child.id ?: ""
                        viewModel.deleteChildRecord(
                            childId = cId,
                            onSuccess = {
                                childToDelete = null
                                scope.launch {
                                    snackbarHostState.showSnackbar("Child health record deleted successfully.")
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
                TextButton(onClick = { childToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Add / Edit Child Record Modal (Matching exact Web Modal Screenshots 2 & 3)
    if (showAddChildModal) {
        FullWebChildFormModal(
            childToEdit = childToEdit,
            viewModel = viewModel,
            onDismiss = {
                showAddChildModal = false
                childToEdit = null
            },
            onSuccess = { msg ->
                showAddChildModal = false
                childToEdit = null
                scope.launch {
                    snackbarHostState.showSnackbar(msg)
                }
            }
        )
    }
}

@Composable
fun WebChildStatCard(
    title: String,
    count: Int,
    subtitle: String,
    accentColor: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector
) {
    Card(
        modifier = Modifier
            .width(170.dp)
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
                Text(text = title, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = TextSecondary)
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
fun WebStyleChildCard(
    child: ChildRecord,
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
                    color = RoyalBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = child.getDisplayName().take(1).uppercase(),
                            color = Color.White,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 15.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(child.getDisplayName(), fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Spacer(modifier = Modifier.width(6.dp))
                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF3E5F5)) {
                            Text(child.getDisplayId(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = DeepPurple, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Mother: ${child.parentName ?: child.guardianName ?: "Sunita Devi"} • Age: ${child.age}m", fontSize = 11.sp, color = TextSecondary)
                    Text("Weight: ${child.getDisplayWeight()} kg • Village: ${child.village ?: "Sakibanda"}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                }

                val (nutBg, nutColor) = when {
                    child.isSAM() -> Color(0xFFFFEBEE) to AlertRed
                    child.isMAM() -> Color(0xFFFFF3E0) to WarmOrange
                    else -> Color(0xFFE8F5E9) to EmeraldGreen
                }

                Surface(shape = RoundedCornerShape(8.dp), color = nutBg) {
                    Text(
                        text = child.getDisplayGrowth(),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = nutColor,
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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WebChildDropdown(
    label: String,
    options: List<String>,
    selectedOption: String,
    onOptionSelected: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var expanded by remember { mutableStateOf(false) }

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded },
        modifier = modifier
    ) {
        OutlinedTextField(
            value = selectedOption,
            onValueChange = {},
            readOnly = true,
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
            colors = ExposedDropdownMenuDefaults.outlinedTextFieldColors(),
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
                    text = { Text(option) },
                    onClick = {
                        onOptionSelected(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

// Full Web Add/Edit Child Form Modal (Matching exact Web Screenshots 2 & 3)
@Composable
fun FullWebChildFormModal(
    childToEdit: ChildRecord? = null,
    viewModel: AshaViewModel,
    onDismiss: () -> Unit,
    onSuccess: (String) -> Unit
) {
    val isEditMode = childToEdit != null
    val assignedVillages by viewModel.assignedVillages.collectAsState()

    val authorizedVillages = remember(assignedVillages) {
        if (assignedVillages.isNotEmpty()) assignedVillages else listOf("Sakibanda")
    }

    var childName by remember { mutableStateOf(childToEdit?.getDisplayName() ?: "") }
    var motherName by remember { mutableStateOf(childToEdit?.parentName ?: childToEdit?.guardianName ?: childToEdit?.motherName ?: "") }
    var gender by remember { mutableStateOf(childToEdit?.gender ?: "Male") }
    var village by remember { mutableStateOf(childToEdit?.village ?: authorizedVillages.firstOrNull() ?: "Sakibanda") }
    var ageMonthsStr by remember { mutableStateOf(if ((childToEdit?.age ?: 0) > 0) childToEdit!!.age.toString() else "12") }
    var dob by remember { mutableStateOf(childToEdit?.dob ?: "") }
    var bloodGroup by remember { mutableStateOf(childToEdit?.bloodGroup ?: "A+") }

    var birthWeightStr by remember { mutableStateOf(if ((childToEdit?.birthWeight ?: 0.0) > 0) childToEdit!!.birthWeight.toString() else "3.0") }
    var currentWeightStr by remember { mutableStateOf(if ((childToEdit?.getDisplayWeight() ?: 0.0) > 0) childToEdit!!.getDisplayWeight().toString() else "9.5") }
    var heightStr by remember { mutableStateOf(if ((childToEdit?.height ?: 0.0) > 0) childToEdit!!.height.toString() else "78") }
    var nutritionStatus by remember { mutableStateOf(childToEdit?.getDisplayGrowth() ?: "Normal / Healthy") }
    var vaccinationStatus by remember { mutableStateOf(childToEdit?.vaccinationStatus ?: "Pending / In Progress") }
    var vaccinationStage by remember { mutableStateOf(childToEdit?.vaccinationStage ?: "Birth (0-1 Month)") }
    var vaccineName by remember { mutableStateOf(childToEdit?.vaccineName ?: childToEdit?.nextVaccine ?: "BCG") }
    var nextVaccineDueDate by remember { mutableStateOf(childToEdit?.nextVaccineDueDate ?: childToEdit?.nextVaccineDate ?: "02-09-2026") }

    var allergies by remember { mutableStateOf(childToEdit?.allergies ?: "") }
    var doctorNotes by remember { mutableStateOf(childToEdit?.doctorNotes ?: childToEdit?.clinicalNotes ?: "") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            // Light Blue Header matching Web Modal
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = Color(0xFFE3F2FD),
                shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(36.dp),
                            shape = CircleShape,
                            color = RoyalBlue.copy(alpha = 0.15f)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("👶", fontSize = 20.sp)
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text(
                                text = if (isEditMode) "Edit Child Health Record" else "Add New Child Record",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFF0D47A1)
                            )
                            Text(
                                text = "ASHA Pediatric Immunization & Nutrition Entry Form",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                    }

                    IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.Gray)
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
                // SECTION 1: 👤 1. BASIC CHILD & PARENT INFORMATION
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Person, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "1. BASIC CHILD & PARENT INFORMATION",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF0D47A1)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = childName,
                        onValueChange = { childName = it },
                        label = { Text("Child Full Name *") },
                        placeholder = { Text("e.g. Aarav Kumar") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = motherName,
                        onValueChange = { motherName = it },
                        label = { Text("Mother / Parent Name *") },
                        placeholder = { Text("e.g. Sunita Devi") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    WebChildDropdown(
                        label = "Gender *",
                        options = listOf("Male", "Female", "Other"),
                        selectedOption = gender,
                        onOptionSelected = { gender = it },
                        modifier = Modifier.weight(1f)
                    )
                    WebChildDropdown(
                        label = "Village / Sub-center *",
                        options = authorizedVillages,
                        selectedOption = village,
                        onOptionSelected = { village = it },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = ageMonthsStr,
                        onValueChange = { ageMonthsStr = it },
                        label = { Text("Age (in Months) *") },
                        placeholder = { Text("e.g. 12") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = dob,
                        onValueChange = { dob = it },
                        label = { Text("Date of Birth (DOB)") },
                        placeholder = { Text("dd - mm - yyyy") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                WebChildDropdown(
                    label = "Blood Group",
                    options = listOf("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),
                    selectedOption = bloodGroup,
                    onOptionSelected = { bloodGroup = it },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(16.dp))

                // SECTION 2: 📈 2. GROWTH MEASUREMENTS & NUTRITION
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.ShowChart, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "2. GROWTH MEASUREMENTS & NUTRITION",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF0D47A1)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = birthWeightStr,
                        onValueChange = { birthWeightStr = it },
                        label = { Text("Birth Weight (kg)") },
                        placeholder = { Text("3.0") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = currentWeightStr,
                        onValueChange = { currentWeightStr = it },
                        label = { Text("Current Weight (kg) *") },
                        placeholder = { Text("e.g. 9.5") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = heightStr,
                        onValueChange = { heightStr = it },
                        label = { Text("Height (cm)") },
                        placeholder = { Text("e.g. 78") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    WebChildDropdown(
                        label = "Nutrition Classification",
                        options = listOf("Normal / Healthy", "Moderate Malnutrition", "Severe Malnutrition"),
                        selectedOption = nutritionStatus,
                        onOptionSelected = { nutritionStatus = it },
                        modifier = Modifier.weight(1f)
                    )
                    WebChildDropdown(
                        label = "Vaccination Status",
                        options = listOf("Fully Vaccinated", "Pending / In Progress", "Overdue"),
                        selectedOption = vaccinationStatus,
                        onOptionSelected = { vaccinationStatus = it },
                        modifier = Modifier.weight(1f)
                    )
                    WebChildDropdown(
                        label = "Vaccination Stage",
                        options = listOf("Birth (0-1 Month)", "6 Weeks", "10 Weeks", "14 Weeks", "6 Months", "9 Months", "12 Months", "18 Months", "5 Years"),
                        selectedOption = vaccinationStage,
                        onOptionSelected = { vaccinationStage = it },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    WebChildDropdown(
                        label = "Vaccine Name",
                        options = listOf("BCG", "OPV-0", "Hepatitis B Birth Dose", "Pentavalent-1", "OPV-1", "Rotavirus-1", "fIPV-1", "PCV-1", "MR-1", "MR-2", "DPT Booster"),
                        selectedOption = vaccineName,
                        onOptionSelected = { vaccineName = it },
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = nextVaccineDueDate,
                        onValueChange = { nextVaccineDueDate = it },
                        label = { Text("Next Vaccine Due Date") },
                        placeholder = { Text("02 - 09 - 2026") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = allergies,
                        onValueChange = { allergies = it },
                        label = { Text("Allergies / Special Notes") },
                        placeholder = { Text("e.g. Peanut allergy, lactose intolerant") },
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = doctorNotes,
                        onValueChange = { doctorNotes = it },
                        label = { Text("Doctor / ASHA Notes") },
                        placeholder = { Text("e.g. Mother advised on feeding practices") },
                        modifier = Modifier.weight(1f)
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
                    val parsedAgeMonths = ageMonthsStr.toIntOrNull()
                    val parsedCurrentWeight = currentWeightStr.toDoubleOrNull() ?: 0.0
                    val parsedBirthWeight = birthWeightStr.toDoubleOrNull() ?: 3.0
                    val parsedHeight = heightStr.toDoubleOrNull() ?: 0.0

                    if (childName.isBlank()) {
                        errorMessage = "Child Full Name is required."
                        return@Button
                    }
                    if (motherName.isBlank()) {
                        errorMessage = "Mother / Parent Name is required."
                        return@Button
                    }

                    isSubmitting = true
                    val rec = ChildRecord(
                        childName = childName,
                        name = childName,
                        fullName = childName,
                        motherName = motherName,
                        parentName = motherName,
                        guardianName = motherName,
                        gender = gender,
                        village = village,
                        age = parsedAgeMonths ?: 12,
                        ageMonths = parsedAgeMonths ?: 12,
                        dob = dob,
                        bloodGroup = bloodGroup,
                        birthWeight = parsedBirthWeight,
                        weight = parsedCurrentWeight,
                        currentWeight = parsedCurrentWeight,
                        height = parsedHeight,
                        growthStatus = nutritionStatus,
                        nutritionStatus = nutritionStatus,
                        healthStatus = nutritionStatus,
                        vaccinationStatus = vaccinationStatus,
                        vaccinationStage = vaccinationStage,
                        vaccineName = vaccineName,
                        nextVaccine = vaccineName,
                        nextVaccineDate = nextVaccineDueDate,
                        nextVaccineDueDate = nextVaccineDueDate,
                        allergies = allergies,
                        doctorNotes = doctorNotes,
                        clinicalNotes = doctorNotes
                    )

                    val payloadMap = mapOf(
                        "childName" to childName,
                        "name" to childName,
                        "fullName" to childName,
                        "motherName" to motherName,
                        "parentName" to motherName,
                        "guardianName" to motherName,
                        "gender" to gender,
                        "village" to village,
                        "age" to (parsedAgeMonths ?: 12),
                        "ageMonths" to (parsedAgeMonths ?: 12),
                        "dob" to dob,
                        "bloodGroup" to bloodGroup,
                        "birthWeight" to parsedBirthWeight,
                        "weight" to parsedCurrentWeight,
                        "currentWeight" to parsedCurrentWeight,
                        "height" to parsedHeight,
                        "growthStatus" to nutritionStatus,
                        "nutritionStatus" to nutritionStatus,
                        "healthStatus" to nutritionStatus,
                        "vaccinationStatus" to vaccinationStatus,
                        "vaccinationStage" to vaccinationStage,
                        "vaccineName" to vaccineName,
                        "nextVaccine" to vaccineName,
                        "nextVaccineDate" to nextVaccineDueDate,
                        "nextVaccineDueDate" to nextVaccineDueDate,
                        "allergies" to allergies,
                        "doctorNotes" to doctorNotes,
                        "clinicalNotes" to doctorNotes
                    )

                    if (isEditMode) {
                        val targetId = childToEdit.childId ?: childToEdit.patientId ?: childToEdit.id ?: ""
                        viewModel.updateChildRecord(
                            childId = targetId,
                            updatedData = payloadMap,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Child health record updated successfully!")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    } else {
                        viewModel.addChildRecord(
                            record = rec,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Child record added successfully.")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Icon(Icons.Default.Save, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isEditMode) "Update Child Record" else "Save Child Record", fontWeight = FontWeight.Bold)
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
fun ChildDetailsModal(
    child: ChildRecord,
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
                    color = RoyalBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = child.getDisplayName().take(1).uppercase(),
                            color = Color.White,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(child.getDisplayName(), fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color(0xFF0D47A1))
                    Text("Child ID: ${child.getDisplayId()}", fontSize = 12.sp, color = DeepPurple, fontWeight = FontWeight.Bold)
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

                DetailItemRow("Mother / Parent Name", child.getDisplayMother())
                DetailItemRow("Age & Gender", "${if (child.age > 0) child.age else child.ageMonths} months • ${child.gender ?: "Male"}")
                if (!child.dob.isNullOrBlank()) DetailItemRow("Date of Birth (DOB)", child.dob)
                DetailItemRow("Village / Sub-center", child.village ?: "N/A")
                if (!child.bloodGroup.isNullOrBlank()) DetailItemRow("Blood Group", child.bloodGroup)
                if (child.birthWeight > 0.0) DetailItemRow("Birth Weight", "${child.birthWeight} kg")
                DetailItemRow("Current Weight & Height", "${child.getDisplayWeight()} kg • Height: ${if (child.height > 0) "${child.height} cm" else "N/A"}")
                DetailItemRow("Nutrition Classification", child.getDisplayGrowth())
                if (!child.vaccinationStatus.isNullOrBlank()) DetailItemRow("Vaccination Status", child.vaccinationStatus)
                if (!child.vaccinationStage.isNullOrBlank()) DetailItemRow("Vaccination Stage", child.vaccinationStage)
                if (!child.vaccineName.isNullOrBlank() || !child.nextVaccine.isNullOrBlank()) DetailItemRow("Vaccine Name", child.vaccineName ?: child.nextVaccine ?: "N/A")
                if (!child.nextVaccineDueDate.isNullOrBlank() || !child.nextVaccineDate.isNullOrBlank()) DetailItemRow("Next Vaccine Due Date", child.nextVaccineDueDate ?: child.nextVaccineDate ?: "N/A")
                if (!child.allergies.isNullOrBlank()) DetailItemRow("Allergies / Special Notes", child.allergies)
                if (!child.doctorNotes.isNullOrBlank() || !child.clinicalNotes.isNullOrBlank()) DetailItemRow("Doctor / Clinical Notes", child.doctorNotes ?: child.clinicalNotes ?: "N/A")

                Spacer(modifier = Modifier.height(10.dp))
            }
        },
        confirmButton = {
            Button(
                onClick = onEdit,
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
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
