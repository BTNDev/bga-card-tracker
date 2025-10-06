import { Player } from '../types';

/**
 * Creates and manages a tooltip that displays player card information
 */
export class CardTooltip {
  private tooltip: HTMLDivElement | null = null;
  private hideTimeout: number | null = null;

  constructor() {
    this.createTooltip();
  }

  /**
   * Creates the tooltip element and adds it to the DOM
   */
  private createTooltip(): void {
    this.tooltip = document.createElement('div');
    this.tooltip.id = 'ttr-card-tooltip';
    this.tooltip.style.cssText = `
      position: fixed;
      z-index: 10000;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 13px;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease-in-out;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
      min-width: 180px;
      max-width: 300px;
    `;
    document.body.appendChild(this.tooltip);
  }

  /**
   * Shows the tooltip with player card information
   */
  show(player: Player, targetElement: HTMLElement): void {
    if (!this.tooltip) return;

    // Clear any pending hide timeout
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }

    // Build tooltip content
    const content = this.buildTooltipContent(player);
    this.tooltip.innerHTML = content;

    // Position tooltip near the target element
    this.positionTooltip(targetElement);

    // Show tooltip with fade-in
    this.tooltip.style.opacity = '1';
  }

  /**
   * Hides the tooltip
   */
  hide(): void {
    if (!this.tooltip) return;

    // Add slight delay before hiding
    this.hideTimeout = window.setTimeout(() => {
      if (this.tooltip) {
        this.tooltip.style.opacity = '0';
      }
    }, 100);
  }

  /**
   * Builds the HTML content for the tooltip
   */
  private buildTooltipContent(player: Player): string {
    const { cards } = player;

    // Separate known and unknown cards
    const knownCards: Array<[string, number]> = [];
    let unknownCount = 0;

    Object.entries(cards).forEach(([color, count]) => {
      if (count > 0) {
        if (color === 'unknown') {
          unknownCount = count;
        } else {
          knownCards.push([color, count]);
        }
      }
    });

    // Sort known cards by count (descending)
    knownCards.sort((a, b) => b[1] - a[1]);

    let html = `
      <div style="font-weight: bold; margin-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 6px;">
        ${player.name}
      </div>
    `;

    if (knownCards.length > 0 || unknownCount > 0) {
      html += '<div style="margin-top: 4px;">';

      knownCards.forEach(([color, count]) => {
        const cardIcon = this.getCardIcon(color);
        const colorName = color.charAt(0).toUpperCase() + color.slice(1);
        html += `<div style="margin: 2px 0; display: flex; align-items: center;">${cardIcon}<strong>${count}</strong></div>`;
      });

      if (unknownCount > 0) {
        html += `<div style="margin: 2px 0; display: flex; align-items: center;"><div class="icon train-car-card-icon" style="display: inline-block; vertical-align: middle; margin-right: 6px;"></div><strong>${unknownCount}</strong></div>`;
      }

      html += '</div>';
    }

    return html;
  }

  /**
   * Gets a card icon element for a card color
   */
  private getCardIcon(color: string): string {
    const colorCodeMap: Record<string, string> = {
      locomotive: '0',
      pink: '1',
      white: '2',
      blue: '3',
      yellow: '4',
      orange: '5',
      black: '6',
      red: '7',
      green: '8',
    };
    const colorCode = colorCodeMap[color] || '0';
    return `<div class="train-car-color icon" data-color="${colorCode}" style="display: inline-block; vertical-align: middle; margin-right: 6px;"></div>`;
  }

  /**
   * Positions the tooltip near the target element
   */
  private positionTooltip(targetElement: HTMLElement): void {
    if (!this.tooltip) return;

    const rect = targetElement.getBoundingClientRect();
    const tooltipRect = this.tooltip.getBoundingClientRect();

    // Position to the right of the target by default
    let left = rect.right + 10;
    let top = rect.top;

    // If tooltip would go off the right edge, position to the left
    if (left + tooltipRect.width > window.innerWidth) {
      left = rect.left - tooltipRect.width - 10;
    }

    // If tooltip would go off the bottom, adjust upward
    if (top + tooltipRect.height > window.innerHeight) {
      top = window.innerHeight - tooltipRect.height - 10;
    }

    // Ensure tooltip doesn't go off the top
    if (top < 10) {
      top = 10;
    }

    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
  }

  /**
   * Removes the tooltip from the DOM
   */
  destroy(): void {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }
    if (this.tooltip) {
      this.tooltip.remove();
      this.tooltip = null;
    }
  }
}
