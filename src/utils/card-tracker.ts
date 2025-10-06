import { Player, CardColor } from "../types";
import { LogEntry } from "./log-parser";
import { getLoggedInPlayerName } from "./players";

/**
 * Card tracking state manager
 */
export class CardTracker {
  private players: Map<string, Player> = new Map();

  constructor(players: Player[]) {
    players.forEach((player) => {
      this.players.set(player.name, { ...player });
    });
  }

  /**
   * Get current state of all players
   */
  getPlayers(): Player[] {
    return Array.from(this.players.values());
  }

  /**
   * Get a specific player by name
   */
  getPlayer(playerName: string): Player | undefined {
    return this.players.get(playerName);
  }

  /**
   * Process a log entry and update player card counts
   */
  processLog(log: LogEntry): void {
    let player = this.players.get(log.playerName);
    if (log.playerName === "You") {
      player = this.players.get(
        getLoggedInPlayerName([...this.players.values()])!,
      );
    }

    if (!player) {
      console.warn(`Player "${log.playerName}" not found in tracker`);
      return;
    }

    switch (log.action) {
      case "draw_hidden":
        this.addHiddenCards(player, log.cardCount || 1);
        break;
      case "draw_visible":
        if (log.cards && log.cards.length > 0) {
          log.cards.forEach((color) => {
            this.addVisibleCard(player, color);
          });
        }
        break;
      case "claim_route":
        if (log.cards && log.cards.length > 0) {
          this.removeCardsForRoute(player, log.cards);
        }
        break;
    }
  }

  /**
   * Add hidden (unknown) cards to player's hand
   */
  private addHiddenCards(player: Player, count: number): void {
    player.cards.unknown += count;
  }

  /**
   * Add a visible card to player's hand
   */
  private addVisibleCard(player: Player, color: CardColor): void {
    player.cards[color] += 1;
  }

  /**
   * Remove cards from player's hand when claiming a route
   * Routes can be paid with: same color cards + locomotives OR all locomotives
   */
  private removeCardsForRoute(player: Player, routeCards: CardColor[]): void {
    if (routeCards.length === 0) return;

    // Calculate total cards before removal
    const totalCardsBefore = Object.values(player.cards).reduce(
      (sum, count) => sum + count,
      0,
    );

    // Count locomotives and determine the primary color
    let locomotiveCount = 0;
    const colorCounts: Partial<Record<CardColor, number>> = {};

    routeCards.forEach((color) => {
      if (color === "locomotive") {
        locomotiveCount++;
      } else {
        colorCounts[color] = (colorCounts[color] || 0) + 1;
      }
    });

    // Determine the primary color (most common non-locomotive color)
    const primaryColor = Object.entries(colorCounts).reduce(
      (max, [color, count]) =>
        count > (max.count || 0) ? { color: color as CardColor, count } : max,
      { color: undefined as CardColor | undefined, count: 0 },
    ).color;

    const totalCards = routeCards.length;
    const primaryColorCount = primaryColor ? colorCounts[primaryColor] || 0 : 0;

    // Check if player has enough cards total
    if (totalCardsBefore < totalCards) {
      console.error(
        `❌ ERROR: ${player.name} trying to use ${totalCards} cards but only has ${totalCardsBefore}`,
      );
      console.error(`  Route cards: [${routeCards.join(", ")}]`);
      console.error(`  Player's hand:`, player.cards);
    }

    // Try to remove cards from known cards first
    let removedFromKnown = 0;

    // Remove locomotives
    const availableLocomotives = player.cards.locomotive;
    const locomotivesToRemove = Math.min(locomotiveCount, availableLocomotives);
    player.cards.locomotive -= locomotivesToRemove;
    removedFromKnown += locomotivesToRemove;

    // Remove primary color cards
    if (primaryColor) {
      const availablePrimaryColor = player.cards[primaryColor];
      const primaryColorToRemove = Math.min(
        primaryColorCount,
        availablePrimaryColor,
      );
      player.cards[primaryColor] -= primaryColorToRemove;
      removedFromKnown += primaryColorToRemove;
    }

    // Remove remaining from unknowns
    const remainingToRemove = totalCards - removedFromKnown;
    if (remainingToRemove > 0) {
      player.cards.unknown = Math.max(
        0,
        player.cards.unknown - remainingToRemove,
      );
    }

    // Check if we removed more cards than available
    const totalCardsAfter = Object.values(player.cards).reduce(
      (sum, count) => sum + count,
      0,
    );
    const cardsRemoved = totalCardsBefore - totalCardsAfter;
    if (cardsRemoved < totalCards) {
      console.warn(
        `⚠️  WARNING: ${player.name} should have removed ${totalCards} cards but only removed ${cardsRemoved}`,
      );
    }
  }

  /**
   * Get a summary of all player card counts
   */
  getSummary(): Record<
    string,
    { total: number; known: number; unknown: number }
  > {
    const summary: Record<
      string,
      { total: number; known: number; unknown: number }
    > = {};

    this.players.forEach((player, name) => {
      if (player.loggedIn) {
        return;
      }

      const known = Object.entries(player.cards)
        .filter(([color]) => color !== "unknown")
        .reduce((sum, [, count]) => sum + count, 0);

      const unknown = player.cards.unknown;
      const total = known + unknown;

      summary[name] = { total, known, unknown };
    });

    return summary;
  }
}
