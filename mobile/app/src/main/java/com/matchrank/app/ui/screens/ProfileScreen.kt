package com.matchrank.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.model.GameType
import com.matchrank.app.model.MatchMode

@Composable
fun ProfileScreen(store: MatchRankStore) {
    val me = store.playerById(store.currentUserId)
    val myRankedRatings = store.ratings.filter { it.playerId == me.id && it.mode == MatchMode.RANKED }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(me.name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Text(me.username, color = MaterialTheme.colorScheme.primary)
                    if (me.bio.isNotBlank()) Text(me.bio, style = MaterialTheme.typography.bodyMedium)
                    HorizontalDivider(modifier = Modifier.padding(vertical = 6.dp))
                    Text("Digital Handshake QR: ${me.qrCode}  •  PIN: ****", style = MaterialTheme.typography.labelMedium)
                }
            }
        }

        item {
            Text("Ranked Ratings by Game", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        }

        items(GameType.entries) { game ->
            val r = myRankedRatings.firstOrNull { it.game == game }
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("${game.emoji} ${game.displayName}", fontWeight = FontWeight.Bold)
                        Text(
                            text = "${r?.wins ?: 0}W - ${r?.losses ?: 0}L • Peak ${r?.peakElo ?: 1200} • Best Streak ${r?.maxStreak ?: 0}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(
                        text = "${r?.elo ?: 1200} ELO",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
        }
    }
}
