import { Player, CardCounts } from '../types';

/**
 * Creates an empty card counts object with all colors set to 0
 */
function createEmptyCardCounts(): CardCounts {
  return {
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
  };
}

/**
 * Extracts player information from the player boards HTML
 */
export function extractPlayers(): Player[] {
  const players: Player[] = [];
  const playerBoards = document.querySelectorAll('.player-board');

  playerBoards.forEach((board) => {
    const playerId = board.id.replace('overall_player_board_', '');
    const playerColor = board.getAttribute('data-player-color') || '';

    const nameElement = board.querySelector('.player-name a');
    const playerName = nameElement?.textContent?.trim() || '';

    if (playerId && playerName) {
      players.push({
        id: playerId,
        name: playerName,
        color: playerColor,
        cards: createEmptyCardCounts(),
        loggedIn: false,
      });
    }
  });

  return players;
}

/**
 * Initializes players with their starting cards (4 unknown cards)
 */
export function initializePlayersWithStarterCards(players: Player[]): Player[] {
  return players.map((player) => ({
    ...player,
    cards: {
      ...createEmptyCardCounts(),
      unknown: 4,
    },
  }));
}

/**
 * Extracts players and initializes them with starter cards
 */
export function extractAndInitializePlayers(): Player[] {
  const players = extractPlayers();
  if (players[0]) {
    players[0].loggedIn = true; // Mark the first player as the logged-in player
  }
  return initializePlayersWithStarterCards(players);
}

/**
 * Gets the name of the logged-in player (the one running the extension)
 * The logged-in player is always the first player board in the DOM
 */
export function getLoggedInPlayerName(players: Player[]): string | null {
  return players.find((p) => p.loggedIn)?.name || null;
}
