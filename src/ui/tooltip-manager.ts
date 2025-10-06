import { CardTooltip } from './tooltip';
import { CardTracker } from '../utils/card-tracker';

/**
 * Manages tooltip interactions for player card icons
 */
export class TooltipManager {
  private tooltip: CardTooltip;
  private cardTracker: CardTracker;
  private observedElements: Set<Element> = new Set();
  private observer: MutationObserver | null = null;

  constructor(cardTracker: CardTracker) {
    this.cardTracker = cardTracker;
    this.tooltip = new CardTooltip();
  }

  /**
   * Starts observing player card icons and attaching tooltips
   */
  start(): void {
    // Attach to existing elements
    this.attachToExistingIcons();

    // Watch for new player board elements
    this.observer = new MutationObserver(() => {
      this.attachToExistingIcons();
    });

    const playerBoardsContainer = document.getElementById('player_boards');
    if (playerBoardsContainer) {
      this.observer.observe(playerBoardsContainer, {
        childList: true,
        subtree: true,
      });
    }
  }

  /**
   * Stops observing and cleans up
   */
  stop(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.tooltip.destroy();
    this.observedElements.clear();
  }

  /**
   * Finds and attaches event listeners to all train-car-card icons
   */
  private attachToExistingIcons(): void {
    // Find all player boards
    const playerBoards = document.querySelectorAll('.player-board');

    playerBoards.forEach((board) => {
      // Get player ID from the board
      const playerId = board.id.replace('overall_player_board_', '');
      if (!playerId) return;

      // Find the train car card icon for this player
      const cardIcon = board.querySelector('.train-car-card-icon');
      if (!cardIcon) return;

      // Skip if already attached
      if (this.observedElements.has(cardIcon)) return;

      // Get player name
      const nameElement = board.querySelector('.player-name a');
      const playerName = nameElement?.textContent?.trim();
      if (!playerName) return;

      // Attach event listeners
      this.attachTooltip(cardIcon as HTMLElement, playerName);
      this.observedElements.add(cardIcon);
    });
  }

  /**
   * Attaches tooltip event listeners to an icon
   */
  private attachTooltip(element: HTMLElement, playerName: string): void {
    element.addEventListener('mouseenter', () => {
      const player = this.cardTracker.getPlayer(playerName);
      if (player && !player.loggedIn) {
        this.tooltip.show(player, element);
      }
    });

    element.addEventListener('mouseleave', () => {
      this.tooltip.hide();
    });
  }
}
