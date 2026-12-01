package com.matchrank.app.domain

import com.matchrank.app.model.MatchMode
import kotlin.math.pow
import kotlin.math.roundToInt

object EloEngine {
    const val DEFAULT_ELO = 1200
    private const val K_RANKED = 32.0
    private const val K_CASUAL = 16.0

    fun expectedScore(ratingA: Int, ratingB: Int): Double {
        return 1.0 / (1.0 + 10.0.pow((ratingB - ratingA) / 400.0))
    }

    /**
     * Returns Pair(player1Delta, player2Delta)
     * outcome: 1.0 = P1 win, 0.5 = Draw, 0.0 = P2 win
     */
    fun calculateDelta(
        p1Elo: Int,
        p2Elo: Int,
        p1Outcome: Double,
        mode: MatchMode
    ): Pair<Int, Int> {
        val k = if (mode == MatchMode.RANKED) K_RANKED else K_CASUAL
        val expected1 = expectedScore(p1Elo, p2Elo)
        val expected2 = expectedScore(p2Elo, p1Elo)

        val delta1 = (k * (p1Outcome - expected1)).roundToInt()
        val delta2 = (k * ((1.0 - p1Outcome) - expected2)).roundToInt()
        return delta1 to delta2
    }
}
