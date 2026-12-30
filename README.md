# BGA Card Tracker

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)

A browser extension that tracks cards in games on [Board Game Arena](https://boardgamearena.com). Built with TypeScript.

## Supported games

| Game | What you get |
| --- | --- |
| [Ticket to Ride](#ticket-to-ride) | Opponents' cards, both known and unknown |
| [Serenity](#serenity) | Odds of each family coming out of the deck |

## Ticket to Ride

- 🎮 **Real-time card tracking** - Automatically tracks opponent cards as they draw and play
- 🃏 **Visible vs Hidden cards** - Distinguishes between known (visible) and unknown (hidden) cards
- 🚂 **Route claiming** - Updates card counts when players claim routes
- 📊 **Card tooltips** - Hover over player card icons to see their card breakdown with visual card images
- 💬 **Console logging** - Real-time summaries in browser console for debugging

### Usage

1. **Join a Ticket to Ride game** on Board Game Arena
2. **Open browser console** (F12 → Console tab)
3. **Watch the magic happen**:
   ```
   🎮 Ticket to Ride Extension: Content script loaded
   👥 Players detected: Player1, Player2, Player3
   🎯 Logged-in player: Player1
   👀 Log observer started - watching for game actions...
   📊 Initial card summary: { Player2: {...}, Player3: {...} }
   ```

4. **Track opponent actions**:
   - When opponents draw cards: `📝 Log processed: { action: "draw_visible", cardColor: "red", ... }`
   - When they claim routes: Cards are automatically deducted
   - View summaries: `📊 Card summary: { Player2: { total: 8, known: 3, unknown: 5 } }`

### How it works

1. **Player Detection**: Extracts player information from the DOM
2. **Log Observation**: Watches the game log for player actions using MutationObserver
3. **Card Tracking**: Updates card counts based on:
   - Drawing hidden cards → increases unknown count
   - Drawing visible cards → increases specific color count
   - Claiming routes → deducts cards (known first, then unknown)
4. **Summary**: Provides real-time card count summaries

## Serenity

In Serenity games, a **Deck odds** table below the player panels shows, per family, how many cards remain unseen, the chance that the next card is that family, and the chance that it shows up at least once more. Families are listed by increasing rarity, so those with the fewest cards remaining are at the bottom.

## Installation

### Chrome / Edge / Brave

1. **Clone and setup**:
   ```bash
   git clone <repository-url>
   cd ticket-to-ride-card-tracker
   npm install
   npm run build
   ```

2. **Load extension**:
   - Open `chrome://extensions/` (or `edge://extensions/`, `brave://extensions/`)
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `dist` folder

3. **Verify**:
   - Extension should appear as "BGA Card Tracker"
   - Make sure it's enabled

## Development

### Setup
```bash
npm install
```

### Scripts
```bash
# Development (watch mode)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint & format
npm run lint
npm run format
```

### Project Structure
```
src/
├── background.ts           # Background service worker, shared
└── games/
    ├── ticket-to-ride/
    │   ├── content.ts      # Content script entry point
    │   ├── types.ts        # TypeScript types
    │   ├── mocks/          # Test fixtures
    │   ├── ui/             # Card tooltips
    │   └── utils/          # Log parsing, players, card state
    └── serenity/
        ├── content.ts      # Content script entry point
        ├── deck.ts         # Deck odds
        └── panel.ts        # Odds table
```

### Adding a game

1. Create `src/games/<game>/` with a `content.ts` entry point
2. Add it to `entry` in `webpack.config.js`
3. Add a `content_scripts` block in `manifest.json` that matches the game's URL

## Troubleshooting

### Extension not loading
- Select the `dist` folder, not the root project folder
- Run `npm run build` again
- Refresh the extensions page

### No console output
- Refresh the game page after installing
- Make sure you're in an active game
- Check extension is enabled

### Players not detected
- Wait for page to fully load (1 second delay)
- Must be in active game, not lobby
- This applies to Ticket to Ride only

## Tech Stack

- **TypeScript** - Type-safe JavaScript
- **Webpack** - Module bundler
- **Jest** - Testing framework
- **ESLint & Prettier** - Code quality

## License

MIT

## Contributing

Contributions welcome! Please:
1. Run tests: `npm test`
2. Lint code: `npm run lint`
3. Format code: `npm run format`
