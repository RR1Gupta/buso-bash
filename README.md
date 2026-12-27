# Busó Bash

**Busó Bash** is a browser-based rhythm game inspired by **Busójárás**, the traditional winter carnival celebrated in Mohács, Hungary. Players help bring spring back to a frozen village by matching drum and bell beats, rescuing villagers, and facing the Winter Monster.

**[▶ Play Busó Bash](https://wonderful-starship-1fc22f.netlify.app/)**

> The game runs in a modern web browser. No installation is required.

## About the Game

Busójárás is known for its distinctive wooden masks, woolly costumes, loud music, and lively celebrations that mark the end of winter. Busó Bash turns that festive spirit into a rhythm-based game.

Follow the beat, keep the monster at bay, and help the village welcome spring.

## How to Play

1. Choose a difficulty and an available level.
2. Watch the incoming rhythm marks and press the matching action when each mark reaches the timing zone.
3. Use the **drum** and **bell** actions in the correct sequence.
4. Avoid missed or incorrect beats: each miss costs one heart.
5. Keep at least one heart until the end of the level to win.

### Controls

| Action | Keyboard | On-screen control |
|---|---|---|
| Play the drum | `Space` or `←` | Drum button |
| Play the bell | `Enter` or `→` | Bell button |
| Rescue a frozen villager | `Space` or `Enter` | Tap/click the villager |
| Pause or resume | — | Pause button |
| Return to the menu | — | Home button |
| Toggle sound | — | Sound button |

The on-screen controls support touch input on mobile devices.

## Game Features

- **Rhythm-based gameplay:** Match drum and bell prompts to the beat.
- **Three difficulty settings:** Easy, Normal, and Hard.
- **Four themed stages:** Mohács Village, Market Town, River City, and Castle City.
- **Progressive challenge:** Rhythm patterns become faster and more demanding as the game progresses.
- **Winter Monster encounter:** Face the monster in the final boss sequence and break its incoming snowballs by keeping the rhythm.
- **Villager rescue:** Free frozen villagers to push the monster back and earn bonus points.
- **Spring Rush:** Trigger a short bonus period after rescuing a villager.
- **Combo rewards:** Build a streak to earn extra points, welcome more busós, and recover a heart.
- **Golden marks:** Special rhythm marks award bonus points and restore a heart.
- **Progress and score records:** Completed stages and best scores are saved locally in the browser.
- **Festival finale:** Earn stage rewards, complete the final level, and save a spring-festival postcard.
- **Responsive play:** Use keyboard controls on a computer or on-screen buttons on a touch device.

## Levels

| Stage | Location | Reward |
|---|---|---|
| 1 | Mohács Village | Festival medal |
| 2 | Market Town | Festival medal |
| 3 | River City | Trophy |
| 4 | Castle City | Crown |

Complete a stage to unlock the next one. The final stage ends with the Winter Monster boss encounter.

## Technology

Busó Bash is built with browser-native web technologies:

- **HTML5** — page structure and interface
- **CSS3** — layout, styling, and responsive controls
- **JavaScript (ES modules)** — game logic, input handling, scoring, and progression
- **Canvas 2D** — game world, characters, animation, and visual effects
- **Web Audio API** — generated music and sound effects
- **Local Storage** — saves unlocked stage progress and best scores on the player's device

The project uses no external JavaScript framework and requires no build step.

## Run Locally

You can run the game using a local web server.

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Start a local server:

   ```bash
   python -m http.server 8000
   ```

4. Open the following address in your browser:

   ```text
   http://localhost:8000
   ```

> Because the game uses JavaScript modules and local assets, run it through a local web server rather than opening `index.html` directly.

## Project Structure

```text
buso-bash/
├── index.html
├── style.css
├── README.md
├── LICENSE
├── assets/
│   └── laugh.mp3
└── js/
    ├── main.js
    ├── level.js
    ├── art.js
    └── audio.js
```

| File | Description |
|---|---|
| `index.html` | Main page, game canvas, controls, and instructions dialog |
| `style.css` | Game interface and responsive control styling |
| `js/main.js` | Main game loop, input, scoring, stages, and progression |
| `js/level.js` | Rhythm patterns and level timing |
| `js/art.js` | Canvas-drawn characters, monster, buildings, and scenery |
| `js/audio.js` | Music generation and sound effects |
| `assets/laugh.mp3` | Winter Monster laugh sound |

## Credits

- Inspired by **Busójárás**, the traditional carnival of Mohács, Hungary.
- The game's visual artwork is drawn programmatically using Canvas 2D.
- Music and most sound effects are generated with the Web Audio API.
- The monster laugh audio asset is included in `assets/laugh.mp3` and is credited in the original project materials to the Freesound community.
- AI tools were used as development assistance.

## License

This project is distributed under the MIT License. See the [`LICENSE`](LICENSE) file for details.
