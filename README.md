# Busó Bash

A browser rhythm and strategy game inspired by **Busójárás**, the carnival in Mohács, Hungary, where people in wooden masks make noise to chase winter away.

**Play:** https://busobash.netlify.app

## Objective
Run through a frozen town, survive the Winter Monster and reach the spring festival.

## Gameplay
- Press `Space` (drum) or `Enter` (bell), or the buttons, as each mark reaches the circle.
- A correct beat thaws that street: houses light up and people celebrate.
- Two good beats push the monster off screen; eight in a row brings a new busó.
- Misses bring the monster closer. Six hearts, 48 beats, three speeds, live synthesised music.
- Win to see the finale, earn a mask medal and save a festival postcard.

- Now and then a villager is frozen: beats pause, and one click (or `Space`) frees them and drives the monster far away.
- `Space` plays the drum and `Enter` plays the bell (arrow keys also work). Anywhere in the glowing zone counts.

- Freeing a villager starts **Spring Rush**: five seconds of automatic beats and bonus points.

## Technology
HTML, CSS, JavaScript (ES modules), Canvas 2D and Web Audio API. No libraries or build step.

## Structure
| File | Role |
|---|---|
| `js/main.js` | Game loop, input, scoring |
| `js/level.js` | Beat sequence |
| `js/art.js` | Characters and houses |
| `js/audio.js` | Music and effects |

## Run locally
    python -m http.server 8000
Open http://localhost:8000.

## Screenshots
Add images of the start, parade and spring screens here.

## Credits
Graphics, music and effects are generated in code; the monster's laugh is `assets/laugh.mp3` (freesound_community). Built with help from AI tools.
