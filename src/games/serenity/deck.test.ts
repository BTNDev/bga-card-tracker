import {
  calculateOdds,
  cardsLeft,
  readRevealedFamilies,
  tokenPosition,
} from "./deck";

// A full game, turns 1-18
const GAME = [2, 6, 1, 6, 2, 3, 2, 3, 7, 8, 5, 4, 5, 7, 5, 1, 6, 8];

const logEntry = (position: string) =>
  `<div class="log"><span class="sty-log-card" style="background-position:${position}"></span></div>`;

describe("serenity deck", () => {
  it("reads families from the log's card icons only", () => {
    document.body.innerHTML = `
      <div id="logs">${logEntry("100% 0%")}${logEntry("12.5% 0%")}${logEntry("75% 0%")}</div>
      <div>${logEntry("25% 0%")}</div>`;

    expect(readRevealedFamilies(document)).toEqual([8, 1, 6]);
  });

  it("finds each family's token in the sprite", () => {
    expect(tokenPosition(2)).toBe("0% 0%");
    expect(tokenPosition(7)).toBe("100% 0%");
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(tokenPosition)).size).toBe(8);
  });

  it("gives every family the same odds before the first card", () => {
    const odds = calculateOdds([]);

    expect(cardsLeft([])).toBe(18);
    odds.forEach((o) => expect(o.next).toBeCloseTo(3 / 24));
  });

  it("updates odds as cards are seen", () => {
    const odds = calculateOdds([2, 2, 2]);

    expect(odds[1]).toMatchObject({ remaining: 0, next: 0, again: 0 });
    expect(odds[0]!.next).toBeCloseTo(3 / 21);
  });

  it("accounts for the cards left out on the last turn", () => {
    // 17 seen, 7 unseen, one of them still to come. Flower has 2 unseen copies
    const flower = calculateOdds(GAME.slice(0, 17))[3]!;

    expect(flower.next).toBeCloseTo(2 / 7);
    expect(flower.again).toBeCloseTo(2 / 7);
  });

  it("has nothing left after 18 cards", () => {
    expect(cardsLeft(GAME)).toBe(0);
    calculateOdds(GAME).forEach((o) => {
      expect(o.next).toBe(0);
      expect(o.again).toBe(0);
    });
  });
});
