# Tune In: motion piece (classroom → home)

A 73-second, 1920×1080 motion piece. It adapts the choreography of a reference
"phone → desktop → phone" product film to Inner Explorer: the **family app** (phone, left)
and the **Inner Explorer platform** (desktop, right), joined by hand-drawn connectors.

- `index.html`: the whole scene. Open it in a browser to preview (scrubber at the bottom);
  `?t=20` jumps to 20s. Every frame is a pure function of time: `window.renderAt(seconds)`.
- `render.mjs`: renders the scene to MP4 with Playwright + ffmpeg.
- `assets/`: artwork cropped from the family-app screens and the site's program and
  practice images, plus the compass mark and wordmark from `src/assets/brand/`.
- `fonts/`: the site's Inter and Libre Caslon Condensed (copies from `src/assets/fonts/`).

## Story

| Time   | Beat                                                                                                                                |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 0–6s   | Headline "Calm that starts in class can keep going at home."; the app icon grows into the phone                                     |
| 6–12s  | Phone close-up: the parent types a Tune In code and taps Connect; reply bubble and scribble typing indicator                        |
| 12–15s | Pull back to both devices; a looping connector draws phone → laptop                                                                 |
| 15–24s | Platform, Daily Practice: "A family tuned in" toast; teacher advances to Day 12 _Belly Breathing_ and presses play; breathing rings |
| 24–29s | Connector back; phone: the notification drops in, then lands in the "You're tuned in." lock-screen card                             |
| 29–35s | Phone: Tune In sheet with a live "Playing in Ms. Rivera's class" card (progress in sync with the platform)                          |
| 35–42s | Platform: practice ends, the _How did the room feel after?_ reflection: slider to Calm, a note, Submit                              |
| 42–46s | Phone: _Letting Go · Played in class today_ slides into the list; tap                                                               |
| 46–52s | Phone: player, listening at home                                                                                                    |
| 52–64s | Platform: admin Analytics overview builds; counters, bars, dot grids fill in a wave; Insights 43%                                   |
| 64–69s | Phone: "Little moments of _calm._" welcome screen with the card fan                                                                 |
| 69–73s | Phone shrinks into the icon; compass mark settles; lockup and tagline                                                               |

## What carries the feel (the hard parts)

- **2.5D camera with depth of field.** Each device has its own keyframed position, scale,
  blur and opacity (`phoneT`, `lapT`). Focus on the request, pull back to both endpoints,
  push into the execution; the device out of focus shrinks back and blurs.
- **Connectors express causality.** A hand-drawn prolate-cycloid line with two loops and slight
  wobble, attached live to both devices, draws on from the cause with a leading dot, then
  erases from the tail (`loopPts`, `strokeWin`, `LINES`).
- **Scribble typing indicator.** A small looping handwriting stroke drawn and erased in a bubble.
- **Spring physics** on every arrival (bubbles, toast, list rows, card fan, banner), and an
  eased slow drift during every hold so the frame is never static.
- **Icon ↔ phone morph** in and out, and a damped-rotation compass for the close.

All values come from the site's tokens (greens, charcoal, off-white ground, accent bar).

## Render

```bash
node design/motion/tune-in/render.mjs out.mp4 30 4
```

Arguments: output file, fps, parallel browser workers. It uses the repo's Playwright and
needs ffmpeg on the PATH. If that Playwright version can't find its browser, point it at
one with `CHROMIUM_PATH=/path/to/chromium`. Four workers render the 2,200 frames in about
3 minutes.

## Content to confirm before publishing

Names, numbers and the reflection note are sample data (Ms. Rivera, Lincoln Elementary,
code K7M2QP, analytics figures). The platform screens are rebuilt from the product
screenshots in this repo; the analytics overview is shown as school-wide data, not as
a sum of home listening.
