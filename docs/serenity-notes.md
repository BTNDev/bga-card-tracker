# Serenity (Board Game Arena): notes

From watching two 2-player games on 2026-12-29 (one abandoned on turn 2, one played to the end) and reading the game's client code.
"Seen" means observed in live play or read in code; "inferred" is a conclusion that still needs checking.

## Rules as observed

- The board is 8 columns x 4 rows, holding 32 tokens: 8 families x values 1-4.
- Each turn one family card is revealed, then all players swap two tokens at the same time.
- A column scores when all 4 of its tokens are one family:
  - 1 grey cube for completing it.
  - A 2nd grey cube if the values run 1-4 from top to bottom.
  - A gold cube for being first to complete that family. Players completing it on the same turn both get gold.
- 1 point per cube, so at most 3 per column and 24 in total.
- A column with a grey cube is locked for normal swaps.
- Tiebreak: number of gold cubes (`player_score_aux`).
- The game ended after turn 18, the last card of the deck (`endgame_reason: normal_end`). Completing all 8 columns did not end it.

### Swap modes

| Mode | When | What you can do |
| --- | --- | --- |
| `normal` | Revealed family not completed yet | Pick a token of that family outside locked columns |
| `forced` | Family completed but out of order | Reorder inside that column (`scoredColumn`) |
| `joker` | Family completed and in order | Swap any token in a column with fewer than 2 grey cubes |

A "joker" is not a card: it is what a repeat of a finished family gives you.

## Deck

- 18 cards are played per game.
- Inferred: the full deck is 24 cards, 3 per family (card ids run 1-24), and 6 are left out.
- Families revealed in the finished game, turns 1-18:
  Diamond, Moon, Star, Moon, Diamond, Fire, Diamond, Fire, Leaf, Water, Snow, Flower, Snow, Leaf, Snow, Star, Moon, Water.
- Totals: Diamond 3, Moon 3, Snow 3, Star 2, Fire 2, Leaf 2, Water 2, Flower 1.

## Page structure

- Table page: `boardgamearena.com/tableview?table=<id>`. The game is in a same-origin iframe: `boardgamearena.com/<server>/serenity?table=<id>` (16 in these games).
- A content script has to match the iframe URL and set `all_frames: true`.
- `window.gameui` lives in the page world inside the iframe.
- After the game the page moves on and the iframe is removed.
- Game code: `games/serenity/<version>/modules/js/Game.js` (minified ES module).

## Data

`gameui.gamedatas`:

| Key | Content | Updates during play? |
| --- | --- | --- |
| `playersUiData[id].info` | id, no (seat), name, color | n/a |
| `playersUiData[id].game.board` | tokens: `id, type_arg, family, value, column, row` | **No** |
| `playersUiData[id].game.cubes` | `column, kind` (1 = grey, 2 = gold) | Yes |
| `objectives` | 8 cards; `flip` when claimed | Yes |
| `deckCount` | family cards left | **No** |
| `discard` | revealed family cards | Not checked |
| `players[id].score` | score | **No** |
| `gamestate.name` | current state | Yes |

- Slot number = `4 * column + row`. `type_arg` = `family * 10 + value`.
- Families: 1 Star, 2 Diamond, 3 Fire, 4 Flower, 5 Snow, 6 Moon, 7 Leaf, 8 Water.
- For a live board, apply `swapTokens` to the starting board, or read token positions from `#sty-board-grid_<playerId> .sty-token` (the layout collapses at game end).
- Table option "Starting boards": identical for all players (the default, used here) or different.

## Notifications

| Type | Args |
| --- | --- |
| `revealCard` | `turn`, `family`, `cardObj {id, type_arg, family}` |
| `newPrivateState` | `args {family, mode, scoredColumn}` |
| `swapTokens` | `player_id`, `tokenAObj`, `tokenBObj` (new positions), `tokenA`, `tokenB` (`type_arg`) |
| `placeCube` | `player_id`, `column`, `family`, `grey`, `gold`, `points` |
| `accomplishObjective` | `family`, `objectiveObj` |
| `setPlayerCounter` | `playerId`, `name` (`player_score`, `player_score_aux`), `value` |

- Actions: `actSwap {slotA, slotB}`, `actChangeMind {}`, `actIgnore {}`.
- States: `RevealCard` > `PlayerSwap` > `Reveal`, ending in `gameEnd`.
- Timeouts: `skipTurnOfPlayerWarning`, `skipTurnOfPlayer`, `gameResultNeutralized`.

## Hooking in

- Wrap `gameui.notifqueue.dispatchNotification` for structured data in any language. This worked in both games.
- DOM log entries also get classes `notif_<type>` and `log_mine`.
- A page reload loses anything collected from notifications, so a tracker needs to rebuild from `gamedatas` and the log on load.

## Extension ideas

- **Deck odds (built, `src/games/serenity/`):** assumes the 6 unused cards are random. Next card = (3 - seen) / (24 - seen).
- Highlight the columns still out of order, where a repeat card can earn the 2nd grey cube.
- Show which gold cubes are still unclaimed.
- Suggest swaps for the revealed family.

## Finished game

- Result: 20-20, won on the tiebreak (8 gold cubes against 7). Both players completed all 8 columns.
- Length: 18 turns, about 8 minutes.
- First score: turn 6 for me (Diamond, in order, 3 points).
- All 8 of my columns were complete on turn 16; 4 were in order.

## Not checked yet

- `actChangeMind` and `actIgnore` in live play.
- Games with 1, 3 or 4 players, including the solo challenge.
- What `gamedatas` contains after a reload mid-game.
