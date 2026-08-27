package com.example.ashaehrcompanion.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColorScheme = lightColorScheme(
    primary = RoyalBlue,
    onPrimary = CardSurface,
    primaryContainer = HealthcareBg,
    secondary = LightCyan,
    tertiary = EmeraldGreen,
    background = HealthcareBg,
    surface = CardSurface,
    onBackground = TextPrimary,
    onSurface = TextPrimary
)

@Composable
fun ASHAEHRTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = LightColorScheme,
        typography = Typography,
        content = content
    )
}
