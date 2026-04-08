Create a complete Pikachu-style tile matching game (Onet connect game) for mobile and web.

Core Gameplay:
- Grid-based board (default size: 8x12 or 10x14).
- Each tile contains a cute, original animal icon (inspired by classic Pikachu style).
- Player selects two identical tiles to match.
- Tiles can only be removed if they can be connected by a path with no more than 3 straight lines (maximum 2 turns).
- The connection path must not be blocked by other tiles.

Game Features:
- Countdown timer for each level.
- Score system with combo bonus for consecutive fast matches.
- Hint button (limited uses).
- Shuffle button (limited uses).
- Game over when time runs out or no more valid moves.

Level Design:
- Multiple levels with increasing difficulty.
- Increase complexity with more tiles and less time.
- Add special mechanics in higher levels (moving tiles, locked tiles, obstacles).

UI/UX:
- Clean, modern, colorful interface.
- Cute 3D-style icons (toy/figure style).
- Smooth animations when matching tiles (line drawing + fade out effect).
- Highlight valid path when player selects two tiles.
- Add sound effects (click, match, combo, game over).

Technical Requirements:
- Responsive design for both mobile and desktop.
- Efficient pathfinding algorithm to validate matches (max 2 turns rule).
- Ensure no deadlock (always maintain at least one valid move or auto shuffle).

Enhancements:
- Particle effects when tiles disappear.
- Background music with toggle on/off.
- Pause/Resume functionality.
- Save player progress locally.
- Add leaderboard or high score system.
- Daily challenge mode.
- First-time tutorial onboarding.

Deliverables:
- Full working game code.
- Clear component structure.
- Easy customization for assets, grid size, and difficulty.