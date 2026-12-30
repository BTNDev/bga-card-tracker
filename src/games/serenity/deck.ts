export const FAMILIES = [
  "Star",
  "Diamond",
  "Fire",
  "Flower",
  "Snow",
  "Moon",
  "Leaf",
  "Water",
] as const;

const CARDS_PER_FAMILY = 3;
const DECK_SIZE = FAMILIES.length * CARDS_PER_FAMILY;
const CARDS_PLAYED = 18; // the other 6 are left out at random

// The log's card icons are a horizontal sprite with 9 columns, one per family id
const SPRITE_STEPS = 8;

// The token sprite has 8 columns, not in family id order, and 5 rows: the values
// 1-4 and the back. This is the column of each family id, starting at 1
const TOKEN_COLUMNS = [2, 0, 3, 4, 6, 5, 7, 1];

/**
 * Position of a family's value 1 token in the token sprite
 */
export function tokenPosition(family: number): string {
  return `${(TOKEN_COLUMNS[family - 1]! * 100) / 7}% 0%`;
}

export interface FamilyOdds {
  family: number; // 1-8
  name: string;
  remaining: number; // copies not yet revealed
  next: number; // chance that the next card is this family
  again: number; // chance that it shows up at least once more
}

/**
 * Reads the families of all revealed cards from the game log
 */
export function readRevealedFamilies(root: Document | Element): number[] {
  return Array.from(root.querySelectorAll<HTMLElement>("#logs .sty-log-card"))
    .map((icon) =>
      Math.round(
        (parseFloat(icon.style.backgroundPosition) * SPRITE_STEPS) / 100,
      ),
    )
    .filter((family) => family >= 1 && family <= FAMILIES.length);
}

export function cardsLeft(revealed: number[]): number {
  return Math.max(0, CARDS_PLAYED - revealed.length);
}

export function calculateOdds(revealed: number[]): FamilyOdds[] {
  const unseen = DECK_SIZE - revealed.length;
  const turnsLeft = cardsLeft(revealed);

  return FAMILIES.map((name, index) => {
    const family = index + 1;
    const seen = revealed.filter((f) => f === family).length;
    const remaining = Math.max(0, CARDS_PER_FAMILY - seen);

    // Chance that none of the remaining copies is among the cards still to come
    let none = 1;
    for (let i = 0; i < turnsLeft; i++) {
      none *= Math.max(0, unseen - remaining - i) / (unseen - i);
    }

    return {
      family,
      name,
      remaining,
      next: turnsLeft > 0 ? remaining / unseen : 0,
      again: 1 - none,
    };
  });
}
