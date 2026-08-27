package com.example.ashaehrcompanion.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Inbox
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.ui.screens.ReportsBlue
import com.example.ashaehrcompanion.ui.screens.ReportsPrimary

// Data models for chart data points
data class ChartDataPoint(val label: String, val value: Float, val color: Color = ReportsPrimary)

// Colors matching Web App palette
val ColorHighRisk = Color(0xFFD32F2F)
val ColorModerateRisk = Color(0xFFED6C02)
val ColorLowRisk = Color(0xFF2E7D32)
val ColorMale = Color(0xFF0288D1)
val ColorFemale = Color(0xFFD81B60)
val ColorCompleted = Color(0xFF388E3C)
val ColorPending = Color(0xFFF57F17)
val ColorOverdue = Color(0xFFD32F2F)
val ColorPurple = Color(0xFF7B1FA2)
val ColorTeal = Color(0xFF00ACC1)

/**
 * Container wrapper for an individual Analytics Chart Card on Android.
 */
@Composable
fun ChartCardContainer(
    title: String,
    subtitle: String,
    hasData: Boolean,
    emptyMessage: String,
    content: @Composable () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 16.dp),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE3F2FD))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = title,
                fontSize = 15.sp,
                fontWeight = FontWeight.ExtraBold,
                color = ReportsBlue
            )
            Text(
                text = subtitle,
                fontSize = 11.sp,
                color = Color(0xFF64748B)
            )
            Spacer(modifier = Modifier.height(14.dp))

            if (!hasData) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp)
                        .background(Color(0xFFF8FAFC), RoundedCornerShape(10.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Default.Inbox,
                            contentDescription = null,
                            tint = Color(0xFF94A3B8),
                            modifier = Modifier.size(36.dp)
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = emptyMessage,
                            fontSize = 12.sp,
                            color = Color(0xFF64748B),
                            fontWeight = FontWeight.Medium,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(horizontal = 16.dp)
                        )
                    }
                }
            } else {
                content()
            }
        }
    }
}

/**
 * 1. LINE / AREA CHART (Patient Growth Trend)
 */
@Composable
fun LineAreaChart(
    data: List<ChartDataPoint>,
    modifier: Modifier = Modifier.fillMaxWidth().height(200.dp)
) {
    if (data.isEmpty()) return
    val maxValue = (data.maxOfOrNull { it.value } ?: 1f).coerceAtLeast(1f)

    Column(modifier = Modifier.fillMaxWidth()) {
        Canvas(modifier = modifier) {
            val width = size.width
            val height = size.height
            val paddingLeft = 40f
            val paddingBottom = 40f
            val graphWidth = width - paddingLeft - 20f
            val graphHeight = height - paddingBottom - 20f

            // Draw Y-axis gridlines & labels
            val steps = 4
            for (i in 0..steps) {
                val yPos = height - paddingBottom - (graphHeight / steps * i)
                drawLine(
                    color = Color(0xFFE2E8F0),
                    start = Offset(paddingLeft, yPos),
                    end = Offset(width - 20f, yPos),
                    strokeWidth = 1f
                )
            }

            // Points
            val points = data.mapIndexed { index, point ->
                val x = paddingLeft + (graphWidth / (data.size - 1).coerceAtLeast(1)) * index
                val y = height - paddingBottom - (point.value / maxValue) * graphHeight
                Offset(x, y)
            }

            // Draw Filled Area
            val path = Path()
            if (points.isNotEmpty()) {
                path.moveTo(points.first().x, height - paddingBottom)
                points.forEach { path.lineTo(it.x, it.y) }
                path.lineTo(points.last().x, height - paddingBottom)
                path.close()

                drawPath(
                    path = path,
                    color = ReportsPrimary.copy(alpha = 0.15f)
                )
            }

            // Draw Line
            val linePath = Path()
            if (points.isNotEmpty()) {
                linePath.moveTo(points.first().x, points.first().y)
                for (i in 1 until points.size) {
                    linePath.lineTo(points[i].x, points[i].y)
                }
                drawPath(
                    path = linePath,
                    color = ReportsPrimary,
                    style = Stroke(width = 3.dp.toPx())
                )
            }

            // Draw Dots
            points.forEach { pt ->
                drawCircle(
                    color = ReportsPrimary,
                    radius = 4.dp.toPx(),
                    center = pt
                )
                drawCircle(
                    color = Color.White,
                    radius = 2.dp.toPx(),
                    center = pt
                )
            }
        }

        // Horizontal Legend / Labels
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            data.forEach { pt ->
                Text(
                    text = pt.label,
                    fontSize = 9.sp,
                    color = Color(0xFF64748B),
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

/**
 * 2. BAR CHART (Monthly Registrations, Child Nutrition, Village Distribution, Immunization, Telemedicine)
 */
@Composable
fun BarChart(
    data: List<ChartDataPoint>,
    modifier: Modifier = Modifier.fillMaxWidth().height(200.dp)
) {
    if (data.isEmpty()) return
    val maxValue = (data.maxOfOrNull { it.value } ?: 1f).coerceAtLeast(1f)

    Column(modifier = Modifier.fillMaxWidth()) {
        Canvas(modifier = modifier) {
            val width = size.width
            val height = size.height
            val paddingLeft = 30f
            val paddingBottom = 40f
            val graphWidth = width - paddingLeft - 20f
            val graphHeight = height - paddingBottom - 20f

            // Draw Y Grid lines
            val steps = 3
            for (i in 0..steps) {
                val yPos = height - paddingBottom - (graphHeight / steps * i)
                drawLine(
                    color = Color(0xFFE2E8F0),
                    start = Offset(paddingLeft, yPos),
                    end = Offset(width - 20f, yPos),
                    strokeWidth = 1f
                )
            }

            // Bar spacing
            val barCount = data.size
            val slotWidth = graphWidth / barCount
            val barWidth = (slotWidth * 0.55f).coerceAtMost(36.dp.toPx())

            data.forEachIndexed { index, item ->
                val barHeight = (item.value / maxValue) * graphHeight
                val x = paddingLeft + (slotWidth * index) + (slotWidth - barWidth) / 2f
                val y = height - paddingBottom - barHeight

                drawRoundRect(
                    color = item.color,
                    topLeft = Offset(x, y),
                    size = Size(barWidth, barHeight),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(6.dp.toPx(), 6.dp.toPx())
                )
            }
        }

        // Bar Labels & Legend
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 4.dp),
            horizontalArrangement = Arrangement.SpaceAround
        ) {
            data.forEach { item ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "${item.value.toInt()}",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = item.color
                    )
                    Text(
                        text = item.label,
                        fontSize = 10.sp,
                        color = Color(0xFF64748B),
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }
    }
}

/**
 * 3. PIE / DONUT CHART (Maternal Health Risk, Gender Distribution, AI Risk Assessment)
 */
@Composable
fun PieDonutChart(
    data: List<ChartDataPoint>,
    isDonut: Boolean = true,
    modifier: Modifier = Modifier.fillMaxWidth().height(200.dp)
) {
    if (data.isEmpty()) return
    val total = data.sumOf { it.value.toDouble() }.toFloat().coerceAtLeast(1f)

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Canvas(modifier = modifier) {
            val canvasSize = size.minDimension
            val radius = (canvasSize / 2f) * 0.75f
            val center = Offset(size.width / 2f, size.height / 2f)

            var startAngle = -90f

            data.forEach { item ->
                val sweepAngle = (item.value / total) * 360f

                if (sweepAngle > 0f) {
                    if (isDonut) {
                        drawArc(
                            color = item.color,
                            startAngle = startAngle,
                            sweepAngle = sweepAngle - 2f,
                            useCenter = false,
                            topLeft = Offset(center.x - radius, center.y - radius),
                            size = Size(radius * 2, radius * 2),
                            style = Stroke(width = 28.dp.toPx())
                        )
                    } else {
                        drawArc(
                            color = item.color,
                            startAngle = startAngle,
                            sweepAngle = sweepAngle - 1f,
                            useCenter = true,
                            topLeft = Offset(center.x - radius, center.y - radius),
                            size = Size(radius * 2, radius * 2)
                        )
                    }
                }
                startAngle += sweepAngle
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Legend Items Grid
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            data.forEach { item ->
                val percent = if (total > 0) ((item.value / total) * 100).toInt() else 0
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(horizontal = 4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(item.color)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "${item.label}: ${item.value.toInt()} ($percent%)",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF334155)
                    )
                }
            }
        }
    }
}
