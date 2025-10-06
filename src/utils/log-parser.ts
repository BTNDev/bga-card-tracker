import { CardColor } from "../types";

export interface LogEntry {
  playerName: string;
  action: "draw_hidden" | "draw_visible" | "claim_route" | "unknown";
  cardColor?: CardColor;
  cardCount?: number;
  routeCards?: CardColor[]; // For claim_route: array of card colors used
  rawText: string;
  hash: string;
}

/**
 * Simple hash function for log content
 */
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
}

/**
 * Maps data-color attribute to CardColor
 * Colors are indexed: ["locomotive", "pink", "white", "blue", "yellow", "orange", "black", "red", "green"]
 */
function mapColorToCardColor(colorCode: string): CardColor {
  const colorMap: Record<string, CardColor> = {
    "0": "locomotive",
    "1": "pink",
    "2": "white",
    "3": "blue",
    "4": "yellow",
    "5": "orange",
    "6": "black",
    "7": "red",
    "8": "green",
  };
  return colorMap[colorCode] || "unknown";
}

/**
 * Extracts player name from log element
 */
function extractPlayerName(logElement: Element): string {
  const playerNameEl = logElement.querySelector(".playername");
  return playerNameEl?.textContent?.trim() || "";
}

/**
 * Parses a log entry to extract action information
 */
export function parseLogEntry(logElement: Element): LogEntry | null {
  const playerName = extractPlayerName(logElement);
  if (!playerName) return null;

  const roundedBox = logElement.querySelector(".roundedbox");
  if (!roundedBox) return null;

  const rawText = roundedBox.textContent?.trim() || "";

  // Include log ID in hash to differentiate identical actions
  // Even though IDs can shift, each DOM element is unique at processing time
  const logId = logElement.id || "";
  const hash = hashString(rawText + logId);

  // Check for drawing hidden cards
  const hiddenCardMatch = rawText.match(
    /takes\s+(\d+)\s+hidden train car card/,
  );
  if (hiddenCardMatch) {
    return {
      playerName,
      action: "draw_hidden",
      cardCount: parseInt(hiddenCardMatch[1], 10),
      rawText,
      hash,
    };
  }

  // Check for drawing visible cards
  const colorIcon = roundedBox.querySelector(".train-car-color[data-color]");
  if (colorIcon && rawText.includes("takes")) {
    const colorCode = colorIcon.getAttribute("data-color");
    if (colorCode) {
      return {
        playerName,
        action: "draw_visible",
        cardColor: mapColorToCardColor(colorCode),
        cardCount: 1,
        rawText,
        hash,
      };
    }
  }

  // Check for claiming routes (uses cards)
  if (
    rawText.includes("gains") &&
    rawText.includes("point(s) by claiming route")
  ) {
    const colorIcons = roundedBox.querySelectorAll(
      ".train-car-color[data-color]",
    );
    const routeCards: CardColor[] = [];

    colorIcons.forEach((icon) => {
      const colorCode = icon.getAttribute("data-color");
      if (colorCode) {
        routeCards.push(mapColorToCardColor(colorCode));
      }
    });

    return {
      playerName,
      action: "claim_route",
      cardCount: routeCards.length,
      routeCards,
      rawText,
      hash,
    };
  }

  return {
    playerName,
    action: "unknown",
    rawText,
    hash,
  };
}
