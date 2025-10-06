import {
  extractAndInitializePlayers,
  getLoggedInPlayerName,
} from "./utils/players";
import { LogObserver } from "./utils/log-observer";
import { CardTracker } from "./utils/card-tracker";
import { TooltipManager } from "./ui/tooltip-manager";

console.log("🎮 Ticket to Ride Extension: Content script loaded");

function init() {
  // Wait a bit for the page to fully load the game content
  setTimeout(() => {
    // Extract players
    const players = extractAndInitializePlayers();

    if (players.length === 0) {
      console.warn(
        "⚠️ No players found. Make sure you are on a Ticket to Ride game page.",
      );
      return;
    }

    console.log("👥 Players detected:", players.map((p) => p.name).join(", "));

    // Get logged-in player name
    const loggedInPlayerName = getLoggedInPlayerName(players);
    if (loggedInPlayerName) {
      console.log("🎯 Logged-in player:", loggedInPlayerName);
    }

    // Initialize card tracker
    const cardTracker = new CardTracker(players);

    // Start observing logs (skip logged-in player's actions)
    const logObserver = new LogObserver((log) => {
      // Update card tracker
      cardTracker.processLog(log);

      // Log the action
      console.log("📝 Log processed:", {
        player: log.playerName,
        action: log.action,
        cardColor: log.cardColor,
        cardCount: log.cardCount,
        routeCards: log.routeCards,
        text:
          log.rawText.substring(0, 100) +
          (log.rawText.length > 100 ? "..." : ""),
      });

      // Log updated player state
      const player = cardTracker.getPlayer(log.playerName);

      if (player) {
        const nonZeroCards = Object.entries(player.cards)
          .filter(([, count]) => count > 0)
          .reduce((acc, [color, count]) => ({ ...acc, [color]: count }), {});
        console.log(`🃏 ${log.playerName}'s cards:`, nonZeroCards);
      }

      // Log summary
      console.log("📊 Card summary:", cardTracker.getSummary());
    }, loggedInPlayerName);

    logObserver.start();
    console.log("👀 Log observer started - watching for game actions...");
    console.log("📊 Initial card summary:", cardTracker.getSummary());

    // Initialize tooltip manager
    const tooltipManager = new TooltipManager(cardTracker);
    tooltipManager.start();
    console.log("🎯 Tooltip manager started - hover over player card icons!");

    // Cleanup on page unload
    window.addEventListener("beforeunload", () => {
      logObserver.stop();
      tooltipManager.stop();
    });
  }, 1000);
}

// Wait for DOM to be ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
