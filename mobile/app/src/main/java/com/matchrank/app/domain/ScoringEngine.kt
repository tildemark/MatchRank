package com.matchrank.app.domain

import com.matchrank.app.model.GameType

data class LiveScoreState(
    val game: GameType,
    val p1Points: Int = 0,
    val p2Points: Int = 0,
    val p1Sets: Int = 0,
    val p2Sets: Int = 0,
    val setHistory: List<String> = emptyList(),
    val dartStartScore: Int = 501,
    val p1DartRemaining: Int = 501,
    val p2DartRemaining: Int = 501,
    val chessResult: String = "In Progress",
    val winnerSlot: Int? = null, // 1, 2, or 0 for Draw
    val isFinished: Boolean = false
) {
    fun formatPoint(player: Int): String {
        val pts = if (player == 1) p1Points else p2Points
        return when (game) {
            GameType.CHESS -> when (winnerSlot) {
                1 -> if (player == 1) "1" else "0"
                2 -> if (player == 2) "1" else "0"
                0 -> "½"
                else -> "—"
            }
            GameType.TENNIS -> when {
                pts == 0 -> "0"
                pts == 1 -> "15"
                pts == 2 -> "30"
                pts == 3 -> "40"
                else -> "AD"
            }
            GameType.DARTS -> (if (player == 1) p1DartRemaining else p2DartRemaining).toString()
            else -> pts.toString()
        }
    }

    fun summary(): String = when (game) {
        GameType.CHESS -> chessResult
        GameType.DARTS -> "${dartStartScore} (${p1Sets}-${p2Sets} legs)"
        else -> {
            val allSets = setHistory + if (!isFinished && (p1Points > 0 || p2Points > 0)) {
                listOf("$p1Points-$p2Points")
            } else emptyList()
            allSets.joinToString(", ").ifEmpty { "$p1Sets-$p2Sets" }
        }
    }
}

object ScoringEngine {

    fun initial(game: GameType, variantCode: String = game.defaultVariant.code): LiveScoreState {
        val dartStart = if (variantCode == "301") 301 else 501
        return LiveScoreState(
            game = game,
            dartStartScore = dartStart,
            p1DartRemaining = dartStart,
            p2DartRemaining = dartStart
        )
    }

    fun addPoint(state: LiveScoreState, player: Int): LiveScoreState {
        if (state.isFinished) return state
        return when (state.game) {
            GameType.BADMINTON -> scoreRallyGame(state, player, target = 21, cap = 30, setsToWin = 2)
            GameType.PICKLEBALL -> scoreRallyGame(state, player, target = 11, cap = 99, setsToWin = 2)
            GameType.TENNIS -> scoreTennisPoint(state, player)
            GameType.DARTS -> scoreDartThrow(state, player, points = 60)
            GameType.CHESS -> setChessOutcome(state, player)
            GameType.BILLIARDS -> scoreBilliardsRack(state, player)
        }
    }

    fun scoreDartThrow(state: LiveScoreState, player: Int, points: Int): LiveScoreState {
        if (state.isFinished || points < 0 || points > 180) return state
        val rem = if (player == 1) state.p1DartRemaining else state.p2DartRemaining
        val next = rem - points
        if (next < 0) return state // Bust

        if (next == 0) {
            val p1Legs = state.p1Sets + if (player == 1) 1 else 0
            val p2Legs = state.p2Sets + if (player == 2) 1 else 0
            val finished = p1Legs >= 2 || p2Legs >= 2
            return state.copy(
                p1Sets = p1Legs,
                p2Sets = p2Legs,
                p1DartRemaining = if (finished) 0 else state.dartStartScore,
                p2DartRemaining = if (finished) 0 else state.dartStartScore,
                isFinished = finished,
                winnerSlot = if (finished) player else null
            )
        }

        return if (player == 1) {
            state.copy(p1DartRemaining = next)
        } else {
            state.copy(p2DartRemaining = next)
        }
    }

    fun setChessOutcome(state: LiveScoreState, outcomeSlot: Int): LiveScoreState {
        val label = when (outcomeSlot) {
            1 -> "1 - 0 (Player 1 Win)"
            2 -> "0 - 1 (Player 2 Win)"
            else -> "½ - ½ (Draw)"
        }
        return state.copy(
            chessResult = label,
            winnerSlot = outcomeSlot,
            isFinished = true
        )
    }

    private fun scoreRallyGame(
        state: LiveScoreState,
        player: Int,
        target: Int,
        cap: Int,
        setsToWin: Int
    ): LiveScoreState {
        val p1 = state.p1Points + if (player == 1) 1 else 0
        val p2 = state.p2Points + if (player == 2) 1 else 0

        val p1WonSet = (p1 >= target && p1 - p2 >= 2) || p1 >= cap
        val p2WonSet = (p2 >= target && p2 - p1 >= 2) || p2 >= cap

        return if (p1WonSet || p2WonSet) {
            val nextP1Sets = state.p1Sets + if (p1WonSet) 1 else 0
            val nextP2Sets = state.p2Sets + if (p2WonSet) 1 else 0
            val finished = nextP1Sets >= setsToWin || nextP2Sets >= setsToWin
            state.copy(
                p1Points = 0,
                p2Points = 0,
                p1Sets = nextP1Sets,
                p2Sets = nextP2Sets,
                setHistory = state.setHistory + "$p1-$p2",
                isFinished = finished,
                winnerSlot = if (finished) (if (nextP1Sets > nextP2Sets) 1 else 2) else null
            )
        } else {
            state.copy(p1Points = p1, p2Points = p2)
        }
    }

    private fun scoreTennisPoint(state: LiveScoreState, player: Int): LiveScoreState {
        var p1 = state.p1Points + if (player == 1) 1 else 0
        var p2 = state.p2Points + if (player == 2) 1 else 0

        // Handle deuce reset
        if (p1 == 4 && p2 == 4) {
            p1 = 3
            p2 = 3
        }

        val p1WonGame = p1 >= 4 && p1 - p2 >= 2
        val p2WonGame = p2 >= 4 && p2 - p1 >= 2

        return if (p1WonGame || p2WonGame) {
            val nextP1Games = state.p1Sets + if (p1WonGame) 1 else 0
            val nextP2Games = state.p2Sets + if (p2WonGame) 1 else 0
            val finished = (nextP1Games >= 6 && nextP1Games - nextP2Games >= 2) ||
                (nextP2Games >= 6 && nextP2Games - nextP1Games >= 2)
            state.copy(
                p1Points = 0,
                p2Points = 0,
                p1Sets = nextP1Games,
                p2Sets = nextP2Games,
                setHistory = if (finished) state.setHistory + "$nextP1Games-$nextP2Games" else state.setHistory,
                isFinished = finished,
                winnerSlot = if (finished) (if (nextP1Games > nextP2Games) 1 else 2) else null
            )
        } else {
            state.copy(p1Points = p1, p2Points = p2)
        }
    }

    private fun scoreBilliardsRack(state: LiveScoreState, player: Int, raceTo: Int = 5): LiveScoreState {
        val p1 = state.p1Points + if (player == 1) 1 else 0
        val p2 = state.p2Points + if (player == 2) 1 else 0
        val finished = p1 >= raceTo || p2 >= raceTo
        return state.copy(
            p1Points = p1,
            p2Points = p2,
            setHistory = if (finished) listOf("$p1-$p2") else state.setHistory,
            isFinished = finished,
            winnerSlot = if (finished) (if (p1 > p2) 1 else 2) else null
        )
    }
}
