package com.matchrank.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val MatchRankDarkColors = darkColorScheme(
    primary = Color(0xFF38BDF8),
    onPrimary = Color(0xFF082F49),
    secondary = Color(0xFF34D399),
    onSecondary = Color(0xFF022C22),
    tertiary = Color(0xFFF59E0B),
    background = Color(0xFF0B0F19),
    surface = Color(0xFF131A2A),
    surfaceVariant = Color(0xFF1E293B),
    onBackground = Color(0xFFF1F5F9),
    onSurface = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF94A3B8)
)

@Composable
fun MatchRankTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = MatchRankDarkColors,
        content = content
    )
}
