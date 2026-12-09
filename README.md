# Browsardry

**[Play the public version](https://chocomintice.ccsp.mydns.jp/AutoStore/Browsardry2_en/)**

Browsardry is a single-player dungeon RPG you can play in your browser. Inspired by Wizardry, it keeps things simple. Explore dungeons from a first-person perspective, fight monsters, and return to town to prepare for your next expedition.

The project also serves as a bare-bones framework for building your own dungeon RPG. It includes exploration, combat, town facilities, equipment upgrades, and save support.

**The difficulty balance is still rough.**

## Screenshots

| Prepare in town | Explore the dungeon | Fight monsters |
| --- | --- | --- |
| ![Town square in Lynd](img/en/ss1.png) | ![Exploring the Ashen Catacombs](img/en/ss2.png) | ![Combat in the Sealed Royal Vault](img/en/ss3.png) |

## What to expect

Gather information at the tavern, stock up at the apothecary, and rest at the inn before heading into the dungeon. Fill in your map as you look for stairs and treasure chests, then bring magic ore back to town to upgrade your weapons and armor before venturing deeper.

- Three towns and three dungeons with 21 floors in total.
- First-person, grid-based movement and menu-driven combat.
- Tavern conversations, healing potions, inn stays, and equipment upgrades.
- The Teleport spell takes you to floors you have already reached, and Recall brings you back to town.
- Autosaves after each action, with keyboard controls on desktop and on-screen buttons on mobile.

Defeat the dungeon lords to restore peace to the towns.

## Dungeon generation

The dungeon maps use a procedural generation algorithm the author developed in C#. These two articles describe how it works and are written in Japanese.

- [Generating a dungeon-like map for an RPG in C#](https://stackprobe.hateblo.jp/entry/2019/10/21/011102)
  The algorithm randomly places walls and passages, then updates each tile based on the number of walls in its surrounding 3×3 area. Different rule sets, called patterns, produce different layouts.
- [Generating an RPG dungeon map in C#](https://stackprobe.hateblo.jp/entry/2019/10/29/230108)
  The algorithm opens walls to connect isolated areas and fills in areas it cannot connect. It then places the entrance and the endpoint far apart along the passages.

The maps alternate between **patterns 24 and 79**, starting with pattern 24 on B1F of each dungeon. The game uses selected and adjusted layouts that stay fixed during play and across reloads.

## How to play

Open `DocRoot/index.html` in your browser to start. For save support, serve the contents of `DocRoot` from a web server and open the game over HTTP or HTTPS. No libraries or build step are required.

On a keyboard, press `W` or `↑` to move forward, `A` or `←` to turn left, `D` or `→` to turn right, and `S` or `↓` to turn around. Press `1` to open **Actions** and use the number keys to select menu items. To use an exit or stairs, open a chest, or collect ore, stand on the tile and select **Examine**. On mobile, use the on-screen buttons.

Your browser stores your progress. To resume, use the same browser and site origin. Clearing the site's stored data removes the save.

## Tips

- Use **Flame** in early fights while your character is still weak.
- Make staying alive your first priority. Dying costs you half your gold.
- Can't afford the fare back to Lynd? Try the local inn.
- Cast **Teleport** to jump to a dungeon floor you've already reached, or **Recall** to return to town.
- Open **Local Map**, then click or tap the minimap to see the full map of your current floor.
- Once you've cleared all three dungeons, revisit the tavern in each town.

## Development and modding

The game uses HTML, JavaScript, and Canvas. Town, map, and enemy data live in `DocRoot/data/`, where you can edit names, placements, stats, and images.

- [Development guidelines and documentation index](AGENTS.md)
- [Implementation, deployment, and verification](DEVELOPMENT.md)
- [Editing town, map, and enemy data](DATA.md)
- [Image asset specifications](ART.md)
- [Dungeon creation guide](AGENTS_HowToCreateDungeonMap.md)
- [Browser playtesting guide](AGENTS_HowToTestPlay.md)
