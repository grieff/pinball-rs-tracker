# Pokémon Pinball: Ruby & Sapphire · Pokédex tracker

Track which of the 205 Pokémon you've caught in *Pokémon Pinball: Ruby & Sapphire* (GBA), and see exactly how to get the ones you're missing.

**Live:** https://pinball-rs-tracker.vcondea.workers.dev/

![Screenshot](screenshot.png)

## Features

- All 205 Pokémon with sprites, types and which field they're on (Ruby, Sapphire or both)
- How to get each one: Catch 'Em Mode area and arrow requirements, Egg Mode, Evo Mode (with the item), bonus stages and special guests
- For evolutions, the area where the chain starts
- Filters by status, field, method and area, plus search
- "Where to go next": missing Pokémon per area, to plan your next game
- Progress saved in the browser, with a backup code to move it between devices

## How it works

- **Data apart from logic.** `data.js` holds the game data as compact tables (areas, eggs,
  evolutions, special cases). `app.js` combines them into one entry per Pokémon when the page loads,
  so fixing a location means editing one line of data, never the UI code.
- **Evolution chains.** For evolved Pokémon, the app walks back up the chain to the base form
  to show the area where you need to start.
- **Saving progress.** Caught Pokémon are kept as a set of Dex numbers in `localStorage`.
  The backup code is that list encoded in Base64, so you can paste it into another browser
  or device to move your progress. No account or server needed.
- **No build step.** Plain ES modules served as static files, hosted for free on
  Cloudflare Workers.

## Tech

Plain HTML, CSS and JavaScript (ES modules), no frameworks or build step.

```
index.html        page structure and SVG icons
css/styles.css    styles, light and dark mode
js/data.js        game data (areas, eggs, evolutions, specials), kept apart from the logic
js/app.js         builds the Pokédex from the data, renders the UI, saves progress
```

## Run locally

ES modules don't load from `file://`, so use a small local server:

```bash
npx serve .
# or: python3 -m http.server
```

Then open the address it prints.

## Data and credits

Game data compiled by hand from [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Pinball:_Ruby_%26_Sapphire) and [altissimo1's Pinball R&S guide](https://altissimo1.github.io/Side-Series/Pinball/Pinball-GBA/locations.html). Sprites from [PokéAPI](https://github.com/PokeAPI/sprites).

Fan project, not affiliated with Nintendo, The Pokémon Company or Game Freak.


## License

- Code (index.html, css/, js/app.js): [MIT](LICENSE)
- Game data (js/data.js): compiled from Bulbapedia, shared under [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/2.5/), the same license as the source.
- Pokémon names and sprites are trademarks and property of Nintendo, The Pokémon Company and Game Freak, and are not covered by these licenses.
