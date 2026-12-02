package com.matchrank.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.model.GameType
import com.matchrank.app.model.MatchMode
import com.matchrank.app.ui.components.PlayerAvatar

@Composable
fun LeaderboardScreen(
    store: MatchRankStore,
    onChallengePlayer: (String) -> Unit
) {
    val entries = store.leaderboardFor(store.selectedGame, store.selectedMode, store.selectedVariant.code)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "MatchRank Leaderboard",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.height(12.dp))

        // Game Selector
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(GameType.entries) { game ->
                FilterChip(
                    selected = store.selectedGame == game,
                    onClick = {
                        store.selectedGame = game
                        store.selectedVariant = game.defaultVariant
                    },
                    label = { Text("${game.emoji} ${game.displayName}") }
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        // Variant Selector
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(store.selectedGame.variants) { variant ->
                FilterChip(
                    selected = store.selectedVariant.code == variant.code,
                    onClick = { store.selectedVariant = variant },
                    label = { Text(variant.label) }
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        // Casual vs Ranked Toggle
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            MatchMode.entries.forEach { mode ->
                FilterChip(
                    selected = store.selectedMode == mode,
                    onClick = { store.selectedMode = mode },
                    label = { Text(mode.label) }
                )
            }
        }

        Spacer(Modifier.height(12.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            itemsIndexed(entries) { index, (player, rating) ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "#${index + 1}",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Spacer(Modifier.width(10.dp))
                            PlayerAvatar(player = player, size = 38.dp)
                            Spacer(Modifier.width(10.dp))
                            Column {
                                Text(player.name, fontWeight = FontWeight.SemiBold)
                                Text(
                                    text = "${rating.wins}W - ${rating.losses}L (${rating.winRate}%) • Streak: ${rating.currentStreak}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = "${rating.elo}",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.secondary
                                )
                                Text("ELO", style = MaterialTheme.typography.labelSmall)
                            }
                            if (player.id != store.currentUserId) {
                                Spacer(Modifier.width(10.dp))
                                OutlinedButton(
                                    onClick = { onChallengePlayer(player.id) },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                                ) {
                                    Text("Challenge")
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
