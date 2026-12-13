# Aakriti ko Kriti

*"Aakriti's creation"*: the personal portfolio of Aakriti Guragain, AI/ML engineer.

The site opens on **Titi**, a model still in training, asleep. Press and hold to wake her, and the camera falls into her eye. Inside, particles form the name, and the name becomes a desk you can play with: drag, throw, and tap the objects to open the rooms.

| Desk object | Opens |
|---|---|
| Laptop | **Work**: project folders on a tiny desktop |
| Scrapbook | **About**: notes, photo, toolbox |
| Airplane window | **Lab**: experiments as destinations |
| Rotary phone | **Contact**: dial a link |
| Sketchpad | **Leave a doodle** and pin it to the desk |

## Run it locally

No build step. It's plain HTML, CSS, and ES modules, with [GSAP](https://gsap.com) from a CDN. The modules need a local server:

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

Dev helpers:

- `?intro=full|short|none` forces an intro mode.
- `?t=2.5` freezes the intro at that second.
- `?visits=6` previews Titi's later visits.

## Edit the content

All the words, projects, experiments, and links are in [`js/site/content.js`](js/site/content.js).
Titi's lines and guesses are at the top of [`js/site/berry.js`](js/site/berry.js).

## Structure

```
index.html            the intro overlay and the site
css/                  tokens, base, intro, home, desk, panels
js/main.js            entry: plays the intro or skips it, then boots the site
js/intro/             face.js (Titi), void.js (particle name), intro.js (the timeline)
js/site/              site.js, content.js, berry.js (Titi on the desk)
js/site/desk/         desk physics and objects
js/site/panels/       work, about, lab, contact, doodle
js/utils/             motion helpers, Titi's visit counter
```
