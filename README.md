# Feedwalker

A tiny pixel character that lives on Instagram. Walk it around with the keyboard and press whatever it's standing next to, or hit one key and it jumps straight to Like, Comment or Messages and presses it for you.

Every key sits under your left hand, so your right hand can stay on the mouse. There are twelve characters. They breathe, blink, fidget, fall asleep when you leave them alone, and ride a hoverboard while the page scrolls.

[![Demo: a pixel cat walks around a feed, jumps to the like button, rides a hoverboard while scrolling, and changes into other characters](demo/feedwalker.gif)](demo/feedwalker.mp4)

*Filmed on a sample feed made for this demo. Click it for the video file.*

Plain JavaScript, no dependencies, no build step. The only permission it asks for is `storage`, to remember your settings.

## Install

1. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `extension` folder.
3. Open instagram.com. Refresh the tab if it was already open.

## Keys

| Key | What it does |
| --- | --- |
| `W` `A` `S` `D` | Walk. Pushing against the top or bottom of the screen scrolls. |
| `Shift` | Run |
| `Space` | Press the button with the ring around it |
| `Esc` | Stop typing, close a dialog, or go back a page, in that order |
| `R` | Taunt |
| `` ` `` | Hide or show the character |

These jump to a button and press it. They act on the post in the middle of the screen, or on the open dialog.

| Key | Button |
| --- | --- |
| `F` | Like (again to unlike) |
| `C` | Comment |
| `G` | Share |
| `V` | Save |
| `Q` `E` | Previous and next photo, or reel |
| `1` `2` `3` | Home, Messages, Reels |

Click the toolbar icon to pick a character or change any key. Choosing a key that's already in use swaps the two.

When you press select on a text box, the keyboard goes back to normal typing. `Esc` hands it back to the character.

## Adding a site

Add an entry to `extension/src/sites.js` and the site's address to `matches` in `extension/manifest.json`. Walking, finding buttons and scrolling don't depend on the site. The quick keys do: list where each button is under `buttons`.

## Adding a character

Add an entry to `extension/src/skins.js`. Characters are drawn as rows of letters, so there are no image files. Idle routines are in `extension/src/poses.js`.

## Tests

The tests load the extension into Chromium and play it on a mock Instagram page.

```
npm install
npx playwright install chromium
npm test
```

To use a Chromium you already have, set `CHROMIUM_PATH` to it.

To film the demo again after a change, run `node demo/record.js`. It needs ffmpeg.
