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
import com.matchrank.app.model.ChallengeStatus
import com.matchrank.app.ui.components.PlayerAvatar

@Composable
fun ChallengesRivalsScreen(store: MatchRankStore) {
    val rivals = store.rivalStatsFor()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Player Challenges", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        }

        items(store.challenges) { ch ->
            val challenger = store.playerById(ch.challengerId)
            val challenged = store.playerById(ch.challengedId)
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "${ch.game.emoji} ${challenger.name} vs ${challenged.name} (${ch.mode.label})",
                        fontWeight = FontWeight.Bold
                    )
                    Text("${ch.venueName} • ${ch.proposedTime}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                    if (ch.message.isNotBlank()) {
                        Text("\"${ch.message}\"", style = MaterialTheme.typography.bodySmall)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (ch.status == ChallengeStatus.PENDING) {
                            Button(onClick = { store.updateChallengeStatus(ch.id, ChallengeStatus.ACCEPTED) }) { Text("Accept") }
                            OutlinedButton(onClick = { store.updateChallengeStatus(ch.id, ChallengeStatus.DECLINED) }) { Text("Decline") }
                        } else {
                            AssistChip(onClick = {}, label = { Text("Status: ${ch.status.label}") })
                        }
                    }
                }
            }
        }

        item {
            Spacer(Modifier.height(8.dp))
            Text("Rival Head-to-Head Stats", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        }

        items(rivals) { stat ->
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
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        PlayerAvatar(player = stat.rival, size = 38.dp)
                        Column {
                            Text(stat.rival.name, fontWeight = FontWeight.Bold)
                            Text(
                                text = "H2H: ${stat.myWins}W - ${stat.rivalWins}L - ${stat.draws}D (${stat.totalMatches} matches)",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    Text(
                        text = "${if (stat.netEloExchanged >= 0) "+" else ""}${stat.netEloExchanged} ELO",
                        fontWeight = FontWeight.Bold,
                        color = if (stat.netEloExchanged >= 0) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.error
                    )
                }
            }
        }
    }
}
