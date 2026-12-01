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

@Composable
fun TournamentsScreen(store: MatchRankStore) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text("Tournaments & Scheduling", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(store.tournaments) { t ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "${t.game.emoji} ${t.name}",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "${t.format.label} • ${t.mode.label} • ${t.startDate}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "Venue: ${t.venueName}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.primary
                        )

                        HorizontalDivider()

                        t.matches.forEach { m ->
                            val p1 = store.playerById(m.player1Id).name
                            val p2 = store.playerById(m.player2Id).name
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("R${m.round}: $p1 vs $p2", style = MaterialTheme.typography.bodyMedium)
                                Text(
                                    text = "${m.timeSlot} • ${m.courtName ?: "Unassigned"}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.secondary
                                )
                            }
                        }

                        Button(
                            onClick = { store.autoAllocateCourts(t.id) },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Auto-Allocate ${t.game.stationLabel}s")
                        }
                    }
                }
            }
        }
    }
}
