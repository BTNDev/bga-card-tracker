import { CardTracker } from "./card-tracker";
import { Player } from "../types";
import { LogEntry } from "./log-parser";

describe("CardTracker", () => {
  let tracker: CardTracker;
  let players: Player[];

  beforeEach(() => {
    players = [
      {
        id: "1",
        loggedIn: true,
        name: "Alice",
        color: "red",
        cards: {
          unknown: 4,
          red: 0,
          blue: 0,
          green: 0,
          yellow: 0,
          black: 0,
          white: 0,
          purple: 0,
          orange: 0,
          pink: 0,
          locomotive: 0,
        },
      },
      {
        id: "2",
        loggedIn: false,
        name: "Bob",
        color: "blue",
        cards: {
          unknown: 4,
          red: 0,
          blue: 0,
          green: 0,
          yellow: 0,
          black: 0,
          white: 0,
          purple: 0,
          orange: 0,
          pink: 0,
          locomotive: 0,
        },
      },
    ];

    tracker = new CardTracker(players);
  });

  describe("Drawing cards", () => {
    it("should add hidden cards to unknown count", () => {
      const log: LogEntry = {
        playerName: "Alice",
        action: "draw_hidden",
        cardCount: 2,
        rawText: "takes 2 hidden train car card(s)",
        hash: "test1",
      };

      tracker.processLog(log);

      const alice = tracker.getPlayer("Alice");
      expect(alice?.cards.unknown).toBe(6); // 4 + 2
    });

    it("should add visible card to specific color count", () => {
      const log: LogEntry = {
        playerName: "Bob",
        action: "draw_visible",
        cardCount: 1,
        cards: ["red"],
        rawText: "takes red card",
        hash: "test2",
      };

      tracker.processLog(log);

      const bob = tracker.getPlayer("Bob");
      expect(bob?.cards.red).toBe(1);
      expect(bob?.cards.unknown).toBe(4); // unchanged
    });

    it("should handle multiple visible cards", () => {
      tracker.processLog({
        playerName: "Alice",
        action: "draw_visible",
        cardCount: 1,
        cards: ["blue"],
        rawText: "",
        hash: "a",
      });

      tracker.processLog({
        playerName: "Alice",
        action: "draw_visible",
        cardCount: 1,
        cards: ["blue"],
        rawText: "",
        hash: "b",
      });

      const alice = tracker.getPlayer("Alice");
      expect(alice?.cards.blue).toBe(2);
    });

    it("should handle drawing 2 cards at once", () => {
      tracker.processLog({
        playerName: "Bob",
        action: "draw_visible",
        cardCount: 2,
        cards: ["red", "blue"],
        rawText: "You take 2 cards",
        hash: "c",
      });

      const bob = tracker.getPlayer("Bob");
      expect(bob?.cards.red).toBe(1);
      expect(bob?.cards.blue).toBe(1);
      expect(bob?.cards.unknown).toBe(4); // unchanged
    });
  });

  describe("Claiming routes", () => {
    it("should remove cards from known colors when claiming route", () => {
      // Give Alice some red cards
      const alice = tracker.getPlayer("Alice")!;
      alice.cards.red = 3;

      const log: LogEntry = {
        playerName: "Alice",
        action: "claim_route",
        cardCount: 3,
        cards: ["red", "red", "red"],
        rawText: "claims route with 3 red",
        hash: "test3",
      };

      tracker.processLog(log);

      expect(alice.cards.red).toBe(0);
      expect(alice.cards.unknown).toBe(4); // unchanged
    });

    it("should remove from unknowns when not enough known cards", () => {
      const alice = tracker.getPlayer("Alice")!;
      alice.cards.red = 2;
      alice.cards.unknown = 5;

      const log: LogEntry = {
        playerName: "Alice",
        action: "claim_route",
        cardCount: 4,
        cards: ["red", "red", "red", "red"],
        rawText: "claims route with 4 red",
        hash: "test4",
      };

      tracker.processLog(log);

      expect(alice.cards.red).toBe(0); // removed 2
      expect(alice.cards.unknown).toBe(3); // removed 2 from unknowns (5 - 2)
    });

    it("should handle routes with locomotives", () => {
      const bob = tracker.getPlayer("Bob")!;
      bob.cards.blue = 2;
      bob.cards.locomotive = 1;

      const log: LogEntry = {
        playerName: "Bob",
        action: "claim_route",
        cardCount: 3,
        cards: ["blue", "blue", "locomotive"],
        rawText: "claims route",
        hash: "test5",
      };

      tracker.processLog(log);

      expect(bob.cards.blue).toBe(0);
      expect(bob.cards.locomotive).toBe(0);
      expect(bob.cards.unknown).toBe(4); // unchanged
    });

    it("should remove from unknowns when locomotives not available", () => {
      const bob = tracker.getPlayer("Bob")!;
      bob.cards.blue = 2;
      bob.cards.locomotive = 0;
      bob.cards.unknown = 5;

      const log: LogEntry = {
        playerName: "Bob",
        action: "claim_route",
        cardCount: 3,
        cards: ["blue", "blue", "locomotive"],
        rawText: "claims route",
        hash: "test6",
      };

      tracker.processLog(log);

      expect(bob.cards.blue).toBe(0); // removed 2
      expect(bob.cards.locomotive).toBe(0); // no change
      expect(bob.cards.unknown).toBe(4); // removed 1 (5 - 1)
    });

    it("should handle all locomotive routes", () => {
      const alice = tracker.getPlayer("Alice")!;
      alice.cards.locomotive = 3;

      const log: LogEntry = {
        playerName: "Alice",
        action: "claim_route",
        cardCount: 3,
        cards: ["locomotive", "locomotive", "locomotive"],
        rawText: "claims route",
        hash: "test7",
      };

      tracker.processLog(log);

      expect(alice.cards.locomotive).toBe(0);
    });
  });

  describe("getSummary", () => {
    it("should calculate correct summary", () => {
      const alice = tracker.getPlayer("Alice")!;
      alice.cards.red = 3;
      alice.cards.blue = 2;
      alice.cards.locomotive = 1;
      alice.cards.unknown = 5;

      const summary = tracker.getSummary();

      // Alice is loggedIn, so she should be excluded from summary
      expect(summary.Alice).toBeUndefined();

      expect(summary.Bob).toEqual({
        total: 4,
        known: 0,
        unknown: 4,
      });
    });

    it("should include all non-logged-in players", () => {
      const bob = tracker.getPlayer("Bob")!;
      bob.cards.red = 2;
      bob.cards.unknown = 3;

      const summary = tracker.getSummary();

      expect(summary.Bob).toEqual({
        total: 5,
        known: 2,
        unknown: 3,
      });
    });
  });
});
