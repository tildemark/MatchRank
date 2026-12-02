package com.matchrank.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.domain.ScoringEngine
import com.matchrank.app.model.GameType
import com.matchrank.app.model.MatchMode
import com.matchrank.app.ui.components.PlayerAvatar

@Composable
fun LiveScoreScreen(store: MatchRankStore) {
    var game by remember { mutableStateOf(store.selectedGame) }
    var variant by remember(game) { mutableStateOf(game.defaultVariant) }
    var mode by remember { mutableStateOf(store.selectedMode) }
    var opponentId by remember { mutableStateOf("p2") }
    val p1PartnerId = "p4"
    val p2PartnerId = "p5"
    var isQuickLog by remember { mutableStateOf(false) }
    var quickWinnerSlot by remember { mutableStateOf<Int?>(null) }
    var quickScoreText by remember { mutableStateOf("") }
    var scoreState by remember(game, variant) { mutableStateOf(ScoringEngine.initial(game, variant.code)) }
    var activeDartPlayer by remember(game, variant) { mutableStateOf(1) }
    var savedBanner by remember { mutableStateOf<String?>(null) }

    val p1 = store.playerById(store.currentUserId)
    val p2 = store.playerById(opponentId)
    val p1Label = if (variant.isDoubles) "${p1.name.split(" ").first()} & ${store.playerById(p1PartnerId).name.split(" ").first()}" else p1.name
    val p2Label = if (variant.isDoubles) "${p2.name.split(" ").first()} & ${store.playerById(p2PartnerId).name.split(" ").first()}" else p2.name
    val availableCourts = store.venues.flatMap { it.courts }.filter { it.game == game }
    var selectedCourtName by remember(game) { mutableStateOf(availableCourts.firstOrNull()?.name ?: "${game.stationLabel} 1") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                if (isQuickLog) "Quick Log Result" else "Live Match Scorer",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold
            )
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                FilterChip(
                    selected = !isQuickLog,
                    onClick = { isQuickLog = false; savedBanner = null },
                    label = { Text("Live") }
                )
                FilterChip(
                    selected = isQuickLog,
                    onClick = { isQuickLog = true; savedBanner = null },
                    label = { Text("Quick Log") }
                )
            }
        }

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(GameType.entries) { g ->
                FilterChip(
                    selected = game == g,
                    onClick = {
                        game = g
                        variant = g.defaultVariant
                        scoreState = ScoringEngine.initial(g)
                        savedBanner = null
                    },
                    label = { Text("${g.emoji} ${g.displayName}") }
                )
            }
        }

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(game.variants) { v ->
                FilterChip(
                    selected = variant.code == v.code,
                    onClick = {
                        variant = v
                        scoreState = ScoringEngine.initial(game)
                        savedBanner = null
                    },
                    label = { Text(v.label) }
                )
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            MatchMode.entries.forEach { m ->
                FilterChip(
                    selected = mode == m,
                    onClick = { mode = m },
                    label = { Text(m.label) }
                )
            }
            AssistChip(onClick = {}, label = { Text("Assigned: $selectedCourtName") })
        }

        if (isQuickLog) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("Opponent", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(store.players.filter { it.id != store.currentUserId }) { opp ->
                            FilterChip(
                                selected = opponentId == opp.id,
                                onClick = { opponentId = opp.id },
                                label = { Text(opp.name.substringBefore(" ")) }
                            )
                        }
                    }

                    Text("Who Won?", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = quickWinnerSlot == 1,
                            onClick = { quickWinnerSlot = 1 },
                            label = { Text("I Won") }
                        )
                        FilterChip(
                            selected = quickWinnerSlot == 2,
                            onClick = { quickWinnerSlot = 2 },
                            label = { Text("${p2.name.substringBefore(" ")} Won") }
                        )
                        if (game == GameType.CHESS) {
                            FilterChip(
                                selected = quickWinnerSlot == 0,
                                onClick = { quickWinnerSlot = 0 },
                                label = { Text("Draw") }
                            )
                        }
                    }

                    OutlinedTextField(
                        value = quickScoreText,
                        onValueChange = { quickScoreText = it },
                        label = { Text("Final Score (optional, e.g. 5-3 or 21-18, 21-15)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Button(
                        modifier = Modifier.fillMaxWidth(),
                        enabled = quickWinnerSlot != null,
                        onClick = {
                            val slot = quickWinnerSlot ?: return@Button
                            val summary = quickScoreText.trim().ifEmpty {
                                when (slot) {
                                    1 -> "$p1Label won"
                                    2 -> "$p2Label won"
                                    else -> "Draw"
                                }
                            }
                            store.recordMatch(
                                game = game,
                                mode = mode,
                                player1Id = p1.id,
                                player2Id = p2.id,
                                winnerSlot = slot,
                                scoreSummary = summary,
                                courtName = selectedCourtName,
                                variant = variant.code,
                                player1PartnerId = if (variant.isDoubles) p1PartnerId else null,
                                player2PartnerId = if (variant.isDoubles) p2PartnerId else null
                            )
                            savedBanner = "Quick result saved! Elo updated for ${game.displayName} ${variant.label} (${mode.label})."
                            quickWinnerSlot = null
                            quickScoreText = ""
                        }
                    ) {
                        Text("Save Result & Update Elo")
                    }
                }
            }
        } else {
        // Scoreboard Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "${game.emoji} ${game.displayName} • ${variant.label} • ${mode.label}",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary
                )
                Spacer(Modifier.height(12.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        PlayerAvatar(player = p1, size = 44.dp)
                        Spacer(Modifier.height(4.dp))
                        Text(p1Label, fontWeight = FontWeight.Bold)
                        Text(
                            text = scoreState.formatPoint(1),
                            style = MaterialTheme.typography.displayMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.secondary
                        )
                        if (game != GameType.CHESS) {
                            Text("Sets/Legs: ${scoreState.p1Sets}", style = MaterialTheme.typography.bodySmall)
                        }
                    }

                    Text("VS", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        PlayerAvatar(player = p2, size = 44.dp)
                        Spacer(Modifier.height(4.dp))
                        Text(p2Label, fontWeight = FontWeight.Bold)
                        Text(
                            text = scoreState.formatPoint(2),
                            style = MaterialTheme.typography.displayMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.tertiary
                        )
                        if (game != GameType.CHESS) {
                            Text("Sets/Legs: ${scoreState.p2Sets}", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                if (scoreState.isFinished) {
                    val winnerText = when (scoreState.winnerSlot) {
                        1 -> "🏆 $p1Label Wins!"
                        2 -> "🏆 $p2Label Wins!"
                        else -> "🤝 Draw!"
                    }
                    Text(
                        text = winnerText,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.secondary
                    )
                    Spacer(Modifier.height(8.dp))
                }

                if (game == GameType.CHESS) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { scoreState = ScoringEngine.setChessOutcome(scoreState, 1) }) { Text("P1 Win") }
                        OutlinedButton(onClick = { scoreState = ScoringEngine.setChessOutcome(scoreState, 0) }) { Text("Draw") }
                        Button(onClick = { scoreState = ScoringEngine.setChessOutcome(scoreState, 2) }) { Text("P2 Win") }
                    }
                } else if (game == GameType.DARTS) {
                    Text(
                        text = "Countdown from ${scoreState.dartStartScore} • Throwing: ${if (activeDartPlayer == 1) p1Label else p2Label}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = activeDartPlayer == 1,
                            onClick = { activeDartPlayer = 1 },
                            label = { Text(p1Label.substringBefore(" ")) }
                        )
                        FilterChip(
                            selected = activeDartPlayer == 2,
                            onClick = { activeDartPlayer = 2 },
                            label = { Text(p2Label.substringBefore(" ")) }
                        )
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(20, 40, 60, 100, 140).forEach { pts ->
                            OutlinedButton(
                                enabled = !scoreState.isFinished,
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                onClick = {
                                    scoreState = ScoringEngine.scoreDartThrow(scoreState, activeDartPlayer, pts)
                                    activeDartPlayer = if (activeDartPlayer == 1) 2 else 1
                                }
                            ) { Text("-$pts") }
                        }
                    }
                } else {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Button(
                            enabled = !scoreState.isFinished,
                            onClick = { scoreState = ScoringEngine.addPoint(scoreState, 1) }
                        ) { Text("+1 ${p1Label.substringBefore(" ")}") }
                        Button(
                            enabled = !scoreState.isFinished,
                            onClick = { scoreState = ScoringEngine.addPoint(scoreState, 2) }
                        ) { Text("+1 ${p2Label.substringBefore(" ")}") }
                    }
                }

                Spacer(Modifier.height(12.dp))
                Text("Summary: ${scoreState.summary()}", style = MaterialTheme.typography.bodyMedium)
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(
                modifier = Modifier.weight(1f),
                enabled = scoreState.winnerSlot != null,
                onClick = {
                    val slot = scoreState.winnerSlot ?: return@Button
                    store.recordMatch(
                        game = game,
                        mode = mode,
                        player1Id = p1.id,
                        player2Id = p2.id,
                        winnerSlot = slot,
                        scoreSummary = scoreState.summary(),
                        courtName = selectedCourtName,
                        variant = variant.code,
                        player1PartnerId = if (variant.isDoubles) p1PartnerId else null,
                        player2PartnerId = if (variant.isDoubles) p2PartnerId else null
                    )
                    savedBanner = "Match saved! Elo updated for ${game.displayName} ${variant.label} (${mode.label})."
                    scoreState = ScoringEngine.initial(game)
                }
            ) {
                Text("Submit & Update Elo")
            }
            OutlinedButton(onClick = {
                scoreState = ScoringEngine.initial(game, variant.code)
                savedBanner = null
            }) {
                Text("Reset")
            }
        }
        }

        savedBanner?.let {
            Text(it, color = MaterialTheme.colorScheme.secondary, fontWeight = FontWeight.Medium)
        }
    }
}
