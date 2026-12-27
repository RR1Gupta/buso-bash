# Busó Bash

**A festival-inspired rhythm game built with HTML, CSS, JavaScript and Canvas 2D.**

[**▶ Play Busó Bash — Live Demo**](https://wonderful-starship-1fc22f.netlify.app/)

Busó Bash is a browser game inspired by **Busójárás**, the traditional end-of-winter carnival of Mohács, Hungary. The player helps a frozen town welcome spring by matching drum and bell rhythms, rescuing villagers and defeating the Winter Monster.

No account, installation or build process is required. Open the live demo in a modern browser and play.

---

## 1. The idea and cultural inspiration

Busójárás is a six-day carnival held in Mohács in southern Hungary near the end of winter. It is known for the **busós**: participants wearing distinctive carved wooden masks and large, shaggy woollen cloaks. Music, dancing, processions, noise-making and community celebrations are important parts of the tradition.

The festival represents saying goodbye to winter and welcoming spring. It is also a living cultural tradition connected to community identity and the passing of craft skills, including mask-making, between generations. UNESCO added the Busó festivities at Mohács to its Representative List of the Intangible Cultural Heritage of Humanity in **2009**.

Busó Bash translates some of these ideas into a playful digital experience:
- The masked busó character is the player's festival hero.
- Drum and bell actions turn the festival's lively sound and rhythm into the main game mechanic.
- The Winter Monster represents winter in the game's fictional story.
- The frozen village gradually becomes warmer and more colourful as the player succeeds.
- Villager rescues, celebrations and stage rewards represent community participation and renewal.

**Cultural note:** Busó Bash is an original game inspired by the festival; it is not a simulation or an official representation of the real Busójárás ceremony. The four game stages are fictional game environments, not four real festival locations.

Learn more: [UNESCO — Busó festivities at Mohács](https://ich.unesco.org/en/RL/busojaras-at-mohacs-masked-end-of-winter-carnival-custom-00252).

---

## 2. How to play

1. Select **Start the game**.
2. Choose a difficulty: Easy, Normal or Hard.
3. Select an unlocked stage.
4. Watch the rhythm marks move towards the white timing zone.
5. Press the matching action when a mark reaches the zone:
   - **Drum:** Space or Left Arrow
   - **Bell:** Enter or Right Arrow
6. Avoid missing notes. You begin with six hearts, and a missed or incorrect note costs a heart.
7. Keep at least one heart until the rhythm sequence ends to clear the stage.

You can also use the on-screen Drum and Bell buttons on a touch device.

### Bonuses and progression

- **Combo:** Accurate consecutive hits build a streak. Every eight successful hits add a busó, award bonus points and restore a heart (up to the six-heart limit).
- **Golden marks:** Special notes award 1,000 points and restore a heart.
- **Villager rescue:** When a frozen villager appears, click/tap the villager or press Space/Enter to rescue them. A rescue awards 300 points.
- **Spring Rush:** A successful rescue starts a five-second bonus period in which taps earn extra points.
- **Stage rewards:** Clear stages to earn medals, a trophy and finally a crown. Completing a stage unlocks the next stage.
- **Final showdown:** The last stage ends with a Winter Monster sequence. Match the final rhythm notes to reduce the monster's power.
- **Postcard:** After winning, use **Save postcard** to save an image of the game scene.

### Controls

| Action | Keyboard | Touch / mouse |
|---|---|---|
| Play drum | Space or Left Arrow | Drum button |
| Play bell | Enter or Right Arrow | Bell button |
| Rescue a frozen villager | Space or Enter | Tap/click the villager |
| Pause / resume | — | Pause button |
| Return to menu | — | Home button |
| Toggle sound | — | Sound button |

---

## 3. Stages and difficulty

### Stages

| Stage | Game environment | Reward |
|---|---|---|
| 1 | Mohács Village | Festival medal |
| 2 | Market Town | Festival medal |
| 3 | River City | Trophy |
| 4 | Castle City | Crown |

The stages provide different visual environments and a sense of progression. The final stage includes the boss-style showdown.

### Difficulty

| Mode | Rhythm beat interval | Note speed | Timing window |
|---|---:|---:|---:|
| Easy | 0.65 seconds | 270 | ±0.42 seconds |
| Normal | 0.52 seconds | 320 | ±0.38 seconds |
| Hard | 0.43 seconds | 380 | ±0.28 seconds |

Hard mode also uses tighter rhythm patterns. The timing window is the allowed difference between the scheduled note time and the player's input time.

---

## 4. How the game is built

Busó Bash is a **client-side web game**. It uses browser APIs directly and does not require a server-side application, database, JavaScript framework or package installation.

### Technology used

| Technology | How it is used |
|---|---|
| HTML5 | Defines the page, game canvas, buttons, menus and help dialog. |
| CSS3 | Styles the interface, positions controls and adapts the controls for smaller screens. |
| JavaScript ES modules | Separates the game into modules and implements game rules, input, timing and progression. |
| Canvas 2D API | Draws the game world, characters, rhythm notes, animations and visual effects. |
| Web Audio API | Generates the music and most sound effects in the browser. |
| Local Storage | Saves unlocked stage progress and best scores on the player's browser. |

### Code architecture

The code is separated by responsibility so that the main game logic, rhythm data, artwork and audio can be understood and maintained independently.

**index.html — Page and interface**
- Creates the main canvas used to render the game.
- Defines the Drum, Bell, Home, Pause and Sound buttons.
- Contains the menus for choosing difficulty and stages.
- Provides the instructions dialog.
- Loads js/main.js as a JavaScript module.

**style.css — Presentation and responsive layout**
- Styles buttons, menus, the help dialog and game controls.
- Uses viewport-based sizing and media queries to adapt the controls to mobile screens.
- Keeps the game canvas fitted to the browser window.

**js/main.js — Main game engine**
- Coordinates the game states: splash/title, introduction, running, won and lost.
- Reads keyboard, pointer and button input.
- Runs the animation and rendering loop with requestAnimationFrame().
- Tracks score, combo, hearts, stage progress, rescues, bonuses and win/loss conditions.
- Draws the moving rhythm notes and checks whether player input matches the expected note.
- Handles stage unlocking and browser-based score/progress saving.
- Adjusts the canvas for screen size and device pixel ratio.

**js/level.js — Rhythm and level generation**
- Stores the drum/bell rhythm patterns.
- Generates the sequence of notes for each stage.
- Uses a shared beat interval to schedule notes.
- Changes rhythm timing and pattern spacing for difficulty settings.

**js/art.js — Canvas artwork**
- Draws the busó character, Winter Monster, villagers, houses, trees and scenery using Canvas 2D drawing operations.
- Creates reusable character sprites on off-screen canvases.
- Animates character movement and changes the scenery as the game moves from winter towards spring.

**js/audio.js — Music and sound**
- Creates and manages the browser's AudioContext.
- Uses oscillators, gain nodes, filters and generated noise to create drum, bell, music and game-effect sounds.
- Schedules musical notes against the audio clock.
- Provides pause, resume and mute controls.
- Plays the included assets/laugh.mp3 file for the Winter Monster's laugh.

### How rhythm matching works

1. The level module creates a sequence of notes. Each note has a scheduled time, a type (drum or bell) and a result state.
2. The main module moves each note across the canvas according to its scheduled time and the selected note speed.
3. When the player presses a control, the game reads the audio clock and compensates for the browser's reported audio output latency where available.
4. It searches for the closest unplayed note inside the selected timing window.
5. If the input type matches the note, the note is marked as a hit and the score/combo are updated. A wrong type or missed timing is treated as a miss.
6. A sufficiently close hit is classified as **Perfect** and earns more points than a regular hit.

This separates the rhythm schedule from the visual position of the notes and helps keep the gameplay aligned with the generated music.

### How the visuals work

The game uses a single HTML canvas for its main scene. The requestAnimationFrame() loop repeatedly updates the game and redraws the scene. Scenery scrolls during play, while characters, particles, snow, flowers and other effects are drawn as the game state changes.

Character artwork is drawn into reusable off-screen canvas sprites. This avoids rebuilding every detailed character shape from scratch on every frame. The canvas is scaled to fit the screen, and the game includes a reduced-motion preference check for screen shake and pulse effects.

### How audio works

The game creates its music and most effects at runtime using the Web Audio API rather than loading separate music tracks. Oscillators generate tones, gain nodes shape their volume over time, and filters/noise create percussive textures. The audio clock is also used as the timing reference for rhythm input. The separate monster-laugh audio file is loaded from the assets folder.

### How progress is saved

The game uses browser localStorage:
- busoCleared stores the number of stages cleared.
- busoBest-<mode> stores the best score for a difficulty mode.

This information stays in the player's browser. There is no account system or online leaderboard, and clearing browser site data may erase the saved progress.

---

## 5. Run the project locally

### Requirements
- A computer with a modern browser (Chrome, Edge, Firefox or another browser that supports Canvas 2D, ES modules and Web Audio).
- Python installed, or another simple local HTTP server.

### Option A — Clone with Git

Open a terminal and run:

~~~bash
git clone https://github.com/RR1Gupta/buso-bash.git
cd buso-bash
python -m http.server 8000
~~~

Then open:

~~~text
http://localhost:8000
~~~

### Option B — Download ZIP

1. Open the [GitHub repository](https://github.com/RR1Gupta/buso-bash).
2. Select **Code → Download ZIP**.
3. Extract the ZIP file.
4. Open a terminal inside the extracted buso-bash folder.
5. Run:

~~~bash
python -m http.server 8000
~~~

6. Visit http://localhost:8000 in your browser.

**Important:** Do not open index.html directly using a file:// URL. The project uses JavaScript ES modules, so it should be served over a local HTTP server.

There is no npm install, compilation or bundling step.

---

## 6. Project structure

~~~text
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
~~~

---

## 7. Project significance and learning outcomes

Busó Bash combines a small interactive game with a cultural-learning theme. Its purpose is not only to entertain, but also to introduce players to a lesser-known European cultural celebration through an accessible browser experience.

The project demonstrates practical use of:
- **Game development fundamentals:** game states, animation loops, timing checks, scoring, difficulty and progression.
- **JavaScript programming:** ES module imports/exports, arrays, objects, event listeners, functions and browser APIs.
- **Real-time interaction:** mapping keyboard and touch input to timed events.
- **Audio programming:** generating sound with oscillators, filters and gain nodes, and coordinating sound with gameplay.
- **Computer graphics:** drawing vector-style characters and environments, sprite reuse, animation and particle effects with Canvas 2D.
- **Responsive web development:** adapting controls and canvas rendering to desktop and mobile screen sizes.
- **Browser storage:** preserving local progress and high scores without a backend.
- **Cultural awareness:** translating elements of a real community tradition into a respectful, clearly identified creative interpretation.

---

## 8. Credits and acknowledgements

- **Cultural inspiration:** Busójárás of Mohács, Hungary. Read the [UNESCO cultural heritage entry](https://ich.unesco.org/en/RL/busojaras-at-mohacs-masked-end-of-winter-carnival-custom-00252).
- **Artwork:** The game's characters and scenery are drawn programmatically in the project's Canvas 2D code.
- **Music and sound effects:** Most sounds are generated in the browser using the Web Audio API.
- **Monster laugh:** The audio file is included at assets/laugh.mp3. Please retain and check the original asset attribution/licence information when redistributing it.
- **Development assistance:** AI tools were used as development assistance. The project source code is maintained in this repository.

---

## 9. Author and licence

**Created by: Riya Rajkumar Gupta**

This project is distributed under the MIT License. See [LICENSE](LICENSE) for details.
