package com.matchrank.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Leaderboard
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.SportsScore
import androidx.compose.material.icons.filled.Whatshot
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.ui.screens.*
import com.matchrank.app.ui.theme.MatchRankTheme

private enum class NavTab(val label: String, val icon: ImageVector) {
    RANK("Rank", Icons.Default.Leaderboard),
    SCORE("Score", Icons.Default.SportsScore),
    EVENTS("Events", Icons.Default.EmojiEvents),
    VENUES("Venues", Icons.Default.LocationOn),
    RIVALS("Rivals", Icons.Default.Whatshot),
    PROFILE("Profile", Icons.Default.Person)
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MatchRankTheme {
                val store = remember { MatchRankStore() }
                var activeTab by remember { mutableStateOf(NavTab.RANK) }

                Scaffold(
                    bottomBar = {
                        NavigationBar {
                            NavTab.entries.forEach { tab ->
                                NavigationBarItem(
                                    selected = activeTab == tab,
                                    onClick = { activeTab = tab },
                                    icon = { Icon(tab.icon, contentDescription = tab.label) },
                                    label = { Text(tab.label) }
                                )
                            }
                        }
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.padding(innerPadding)) {
                        when (activeTab) {
                            NavTab.RANK -> LeaderboardScreen(
                                store = store,
                                onChallengePlayer = { targetId ->
                                    store.sendChallenge(
                                        challengedId = targetId,
                                        game = store.selectedGame,
                                        mode = store.selectedMode,
                                        venueName = store.venues.firstOrNull()?.name ?: "Club Hub",
                                        time = "Tonight 7:00 PM",
                                        msg = "Let's play a ${store.selectedMode.label} ${store.selectedGame.displayName} match!"
                                    )
                                    activeTab = NavTab.RIVALS
                                }
                            )
                            NavTab.SCORE -> LiveScoreScreen(store)
                            NavTab.EVENTS -> TournamentsScreen(store)
                            NavTab.VENUES -> VenuesScreen(store)
                            NavTab.RIVALS -> ChallengesRivalsScreen(store)
                            NavTab.PROFILE -> ProfileScreen(store)
                        }
                    }
                }
            }
        }
    }
}
