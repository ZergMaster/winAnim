# Pixi Win Amount

*[Русская версия](README.ru.md)*

A win-amount popup for a slot game, built on PixiJS 8 and GSAP: the number appears at a given
point, counts up to the win, gets a beat of emphasis and floats away — with every timing in the
animation exposed as a value a game designer can change without touching code.

Written in June 2026 as a **test assignment for AnApp**, a studio where I went on to ship two
production HTML5 slot titles on PixiJS and TypeScript.

---

## The problem

A win popup looks like the most trivial thing in a slot. It is also the thing you end up rebuilding
three times, because it sits exactly where two demands collide.

- **It is not one animation, it is four, and they overlap.** The number appears, rolls up to the
  final amount, gets an accent bump the instant the roll lands, and floats away. Get the overlaps
  wrong and the accent fires while the digits are still spinning, or the exit starts before anyone
  has read the number.
- **The roll cannot last a fixed time.** A $0.20 win and a $250.00 win are three orders of magnitude
  apart. Roll them for the same duration and the small one feels sluggish and the big one feels
  cheap. Scale the duration linearly with the amount and a jackpot rolls for half a minute.
- **The timings are a design decision, not an engineering one.** Whether the number lingers for
  0.35s or 0.5s before it leaves is a question about how the game feels, and the person who can
  answer it is not the person who rebuilds the project. If the only way to try a value is to edit
  a `.ts` file, the value never gets tried.
- **It fires constantly.** Every spin, and several times per spin on cascades or per-line wins. A
  component that allocates a fresh `Text` and throws it away is asking for GC hitches in a frame
  that is already busy driving the reels.

## The solution

`WinAmount` is a self-contained `Container` that plays the whole sequence off a single GSAP
timeline, so the four phases stay locked to each other by construction rather than by four
independent tweens hoping to line up.

The roll duration comes from `log10(amount)` — clamped between a floor and a ceiling — so $0.20 and
$250.00 read as different sizes of win without a jackpot ever rolling for half a minute.

Every timing lives in [`src/config.ts`](src/config.ts) as plain data, and the demo page binds
sliders straight to it: you drag a value and the next win plays with it. That is the actual point of
the project — the tuning surface, not the tween.

Instances are pooled. A finished popup leaves the stage and waits for the next win instead of being
destroyed, so a spin-after-spin-after-spin session allocates once and then stops allocating.

---

## What it looks like

![Win amount counting up from zero, landing on $1000.00 with an accent bump, then floating away](docs/win-amount.gif)

Appear → roll → accent → exit, driven by one timeline.

![Demo page: amount field, presets and live sliders bound to the animation config](docs/demo-panel.png)

The demo panel. The sliders are wired directly to `ANIM_CONFIG` — change `roll max`, press **WIN**,
and the next popup uses the new value. The counter at the bottom shows how many instances the pool
has actually had to create.

---

## Getting started

```bash
git clone https://github.com/ZergMaster/winAnim.git && cd winAnim
npm install
npm run dev          # http://localhost:5173
```

Then press **WIN** for a popup in the centre, or click anywhere on the canvas to spawn one at that
point. Drag the sliders and fire again to feel the difference.

To use it in a game, the component needs nothing but a stage:

```ts
import { WinAmountPool } from './WinAmountPool';

const pool = new WinAmountPool(app.stage);   // once, at startup
pool.play(250.00, reels.x, reels.y);         // on every win
```

`WinAmount` can also be driven directly if you want to own the lifecycle yourself:
`new WinAmount()`, then `playAnimation(amount, x, y, onFinished?)`. Text styling lives in
[`src/styles.ts`](src/styles.ts), timings in [`src/config.ts`](src/config.ts).

---

## Who used it, and what changed

This was the test assignment for the AnApp contract — so its audience was the studio's engineers,
reading it as a sample of how I build a component that other people have to tune and ship.

The part worth defending in that reading is the split: the tween logic is closed, the timings are
open. On the two slot titles I built at AnApp afterwards, the same principle is what the UI-kit
architecture was for — artists shipping assets and designers changing feel without an engineer
in the loop, with the contracts validated in CI. This component is that idea at the smallest scale
I can show in one file.

The pooling is the other half. On a live slot the win popup is one of the few things that fires on
literally every spin, and it was the class of allocation I had to hunt down when taking a live title
from 20 to 60 FPS on AdBlock-affected devices — so it is built pooled from the start rather than
retrofitted.

---

## Tech

TypeScript · PixiJS 8 · GSAP 3 · Vite · no runtime dependencies beyond those two
