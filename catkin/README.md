# Catkin

[Play Catkin](https://catkin-daily-paws.well-isle-8075.chatgpt.site) or download `index.html` and open it in a browser. All the HTML, CSS, JavaScript, illustrations and puzzles are in that file. There are no external dependencies or build steps.

## How to play

Place one cat in each row, column and outlined region. Cats cannot touch, even diagonally. Each region has a number so you can solve the board without relying on colour.

- Tap a square to cycle through dot, cat and empty.
- Drag from an empty square to add marks. Drag from a mark or cat to erase along the path. Undo reverses a whole stroke.
- Use the arrow keys to move, X to mark and C to place a cat.
- On supported Android browsers, moves give a short vibration and completion gives a double pulse. Switch off **Haptic feedback** in Display settings to play without vibrations. Device settings may silence them.
- Apply a hint to see a move and its explanation.

**Display settings → Auto-mark** is off by default. Turn it on to mark every empty square sharing a row, column or region with a cat, plus its diagonal neighbours. Removing a cat or switching Auto-mark off leaves your own dots intact. You can still tap an automatic dot to place a cat. Auto-mark costs no hints or stars.

The daily puzzle changes at midnight UTC. Share and Copy result include your time, hint count and a link to the same puzzle without revealing the solution. Daily links include the UTC date so they still open that puzzle after midnight. Tap Daily to return to today’s puzzle. The 525 numbered levels award one star for finishing with hints and two without. Replays keep your best rating. Daily results are separate.

**Master** adds 25 puzzles beyond Expert on 10 × 10 boards. Open Levels → Master or [play Level 501](https://catkin-daily-paws.well-isle-8075.chatgpt.site/#level-501). The usual rules apply. The 50-second challenge is optional and has no effect on stars.

Catkin follows your device’s light or dark setting, even while you play. To override it, open **Display settings → Appearance** and choose **Light** or **Dark**. Choose **Use device setting** to switch automatically again. Your choice is saved in this browser. All three palettes (Pastel, Paper and Greyscale) support both modes. You can turn off shading or region numbers in any palette. Hints still refer to numbered regions when **Region numbers** is off.

The default Pastel palette uses five colours. Regions sharing an edge always have different colours. The game spaces repeated colours apart. Separate regions can reuse a colour, so follow the thick outlines or numbers to identify them. Marking a square leaves its region colour in place beneath the tint.

Turn on **Display settings → Festive theme** for fairy lights, snow, fir trees and a Santa hat for the sleeping cat. It works with every palette in light and dark mode. It starts off and the browser remembers your choice.

## Installation and offline play

Open the hosted game and open **Display settings → Install & backup**. On Android, use the install button when available or the browser menu. On iPhone, save a backup first, then use Safari’s Share menu to add Catkin to the Home Screen. Open the installed app online, choose **Display settings → Offline play & backup** and restore the JSON file. Safari and the installed app can have separate saves. Backups transfer puzzle attempts and the best star ratings. Existing local attempts take priority.

Wait for the offline ready message before disconnecting. New daily puzzles are generated on the device. Launch online to pick up updates. The downloaded HTML works independently, but installing the PWA requires HTTPS or localhost.

## Development

Edit `catkin/index.html` here first. Commit changes here and publish the committed HTML, manifest, service worker and four PNG files together. Keep them in the same directory. Bump the cache version in `sw.js` when changing the asset list. The hosted game is deployed separately. Browser storage is local to the site or file, so moving to another address can make progress appear empty.

The position of a puzzle in `bank` determines its permanent, one-based save ID. The `order` array maps displayed levels to these IDs. Preserve existing IDs when changing the difficulty order. Each bank entry stores row-major region IDs, a colon and the solution column for each row, all zero-based.

The region colouring search forbids identical colours across an edge. It minimises repeated colours at corners first, then across one-cell gaps, then at longer distances. For equally spaced options it maximises the smallest colour difference across shared edges, then the total difference weighted by border length. The Pastel scores use the smallest OKLab distance across light and dark appearances, both mark states on either side and standard vision plus protanopia and deuteranopia simulations. The test recalculates these scores from the CSS colours. Paper and Greyscale use the same search with tone steps.

Run the checks from the repository root with Node.js (tested with Node 24).

```sh
node catkin/test.cjs
```

The checks load the shipped script, independently verify all 525 solutions, follow every numbered hint path and check region shading across the level bank and 365 daily boards. They also simulate controls, saved progress, replays and star scoring. Check touch input, animations, sharing and visual contrast in a browser before releasing UI changes.
