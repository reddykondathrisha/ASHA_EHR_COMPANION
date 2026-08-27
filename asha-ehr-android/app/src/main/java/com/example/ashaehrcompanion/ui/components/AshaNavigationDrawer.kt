package com.example.ashaehrcompanion.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.ui.theme.*

data class DrawerNavItem(
    val label: String,
    val route: String,
    val icon: ImageVector
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AshaNavigationDrawer(
    currentRoute: String,
    workerName: String,
    workerId: String,
    profilePhotoPath: String? = null,
    profilePhotoUrl: String? = null,
    onNavigate: (String) -> Unit,
    onLogoutClick: () -> Unit,
    content: @Composable () -> Unit
) {
    val navItems = listOf(
        DrawerNavItem("Dashboard", "dashboard", Icons.Default.Home),
        DrawerNavItem("Patients", "patients", Icons.Default.People),
        DrawerNavItem("Maternal Health", "maternal", Icons.Default.Favorite),
        DrawerNavItem("Child Health", "children", Icons.Default.ChildCare),
        DrawerNavItem("Immunization", "vaccination", Icons.Default.Vaccines),
        DrawerNavItem("Home Visits & Follow-up", "home_visits", Icons.Default.HomeWork),
        DrawerNavItem("AI Health Risk", "ai_risk", Icons.Default.Psychology),
        DrawerNavItem("Reports & PDF", "reports", Icons.Default.BarChart),
        DrawerNavItem("Offline Sync", "sync", Icons.Default.Sync),
        DrawerNavItem("Settings", "settings", Icons.Default.Settings)
    )

    ModalDrawerSheet(
        drawerContainerColor = Color.White,
        drawerContentColor = TextPrimary,
        modifier = Modifier.width(300.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp)
        ) {
            // Header: Branding Logo & App Title
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 12.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = RoyalBlue,
                    modifier = Modifier.size(44.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Default.Favorite,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                }

                Column {
                    Text(
                        text = "ASHA EHR",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = NavyHeader
                    )
                    Text(
                        text = "Rural Health Companion",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = TextSecondary
                    )
                }
            }

            // Health Worker Info Pill
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = BlueBg,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp)
            ) {
                Row(
                    modifier = Modifier.padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    com.example.ashaehrcompanion.ui.screens.WorkerProfileAvatar(
                        profilePhotoPath = profilePhotoPath,
                        profilePhotoUrl = profilePhotoUrl,
                        workerName = workerName,
                        size = 36.dp
                    )
                    Column {
                        Text(
                            text = workerName,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = NavyHeader
                        )
                        Text(
                            text = "ID: $workerId",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            HorizontalDivider(color = CardBorder, modifier = Modifier.padding(vertical = 8.dp))

            // Navigation Items List
            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                navItems.forEach { item ->
                    val isSelected = currentRoute == item.route

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (isSelected) BlueBg else Color.Transparent,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onNavigate(item.route) }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Icon(
                                imageVector = item.icon,
                                contentDescription = item.label,
                                tint = if (isSelected) RoyalBlue else TextSecondary,
                                modifier = Modifier.size(22.dp)
                            )
                            Text(
                                text = item.label,
                                fontSize = 14.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                color = if (isSelected) RoyalBlue else Color(0xFF37474F)
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = CardBorder, modifier = Modifier.padding(vertical = 8.dp))

            // Logout Button
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = EmergencyBg,
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onLogoutClick() }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.ExitToApp,
                        contentDescription = "Logout",
                        tint = AlertRed,
                        modifier = Modifier.size(22.dp)
                    )
                    Text(
                        text = "Logout",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = AlertRed
                    )
                }
            }
        }
    }
}
