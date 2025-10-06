import {
  extractPlayers,
  initializePlayersWithStarterCards,
  extractAndInitializePlayers,
  getLoggedInPlayerName,
} from "./players";
import { Player } from "../types";
import * as fs from "fs";
import * as path from "path";

describe("Player extraction", () => {
  let exampleHTML: string;

  beforeAll(() => {
    exampleHTML = fs.readFileSync(
      path.join(__dirname, "../mocks/mockPlayers.html"),
      "utf-8",
    );
  });

  beforeEach(() => {
    document.body.innerHTML = exampleHTML;
  });

  describe("extractPlayers", () => {
    it("should extract all players from the HTML", () => {
      const players = extractPlayers();

      expect(players).toHaveLength(4);
    });

    it("should extract correct player IDs", () => {
      const players = extractPlayers();

      expect(players[0].id).toBe("1001");
      expect(players[1].id).toBe("1002");
      expect(players[2].id).toBe("1003");
      expect(players[3].id).toBe("1004");
    });

    it("should extract correct player names", () => {
      const players = extractPlayers();

      expect(players[0].name).toBe("Player1");
      expect(players[1].name).toBe("Player2");
      expect(players[2].name).toBe("Player3");
      expect(players[3].name).toBe("Player4");
    });

    it("should extract correct player colors", () => {
      const players = extractPlayers();

      expect(players[0].color).toBe("e3001a");
      expect(players[1].color).toBe("41a62a");
      expect(players[2].color).toBe("0056aa");
      expect(players[3].color).toBe("ffed00");
    });

    it("should initialize players with empty card counts", () => {
      const players = extractPlayers();

      players.forEach((player) => {
        expect(player.cards).toEqual({
          unknown: 0,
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
        });
      });
    });
  });

  describe("initializePlayersWithStarterCards", () => {
    it("should set unknown card count to 4 for each player", () => {
      const players: Player[] = [
        {
          id: "1",
          name: "Player1",
          color: "red",
          cards: {
            unknown: 0,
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
          loggedIn: true,
        },
        {
          id: "2",
          name: "Player2",
          color: "blue",
          cards: {
            unknown: 0,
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
          loggedIn: false,
        },
      ];

      const playersWithCards = initializePlayersWithStarterCards(players);

      playersWithCards.forEach((player) => {
        expect(player.cards.unknown).toBe(4);
        expect(player.cards.red).toBe(0);
        expect(player.cards.blue).toBe(0);
      });
    });

    it("should not modify original player objects", () => {
      const players: Player[] = [
        {
          id: "1",
          name: "Player1",
          color: "red",
          cards: {
            unknown: 0,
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
          loggedIn: true,
        },
      ];

      const playersWithCards = initializePlayersWithStarterCards(players);

      expect(players[0].cards.unknown).toBe(0);
      expect(playersWithCards[0].cards.unknown).toBe(4);
    });
  });

  describe("extractAndInitializePlayers", () => {
    it("should extract players and initialize with 4 unknown cards", () => {
      const players = extractAndInitializePlayers();

      expect(players).toHaveLength(4);

      expect(players[0].name).toBe("Player1");
      expect(players[0].cards.unknown).toBe(4);

      expect(players[1].name).toBe("Player2");
      expect(players[1].cards.unknown).toBe(4);

      expect(players[2].name).toBe("Player3");
      expect(players[2].cards.unknown).toBe(4);

      expect(players[3].name).toBe("Player4");
      expect(players[3].cards.unknown).toBe(4);

      players.forEach((player) => {
        expect(player.cards.unknown).toBe(4);
        expect(player.cards.red).toBe(0);
        expect(player.cards.blue).toBe(0);
        expect(player.cards.green).toBe(0);
      });
    });
  });

  describe("getLoggedInPlayerName", () => {
    it("should return the name of the logged-in player (first player board)", () => {
      const players = extractAndInitializePlayers();

      const loggedInPlayerName = getLoggedInPlayerName(players);
      expect(loggedInPlayerName).toBe("Player1");
    });

    it("should return null if no player boards exist", () => {
      document.body.innerHTML = "<div></div>";
      const players = extractAndInitializePlayers();

      const loggedInPlayerName = getLoggedInPlayerName(players);
      expect(loggedInPlayerName).toBeNull();
    });
  });
});
