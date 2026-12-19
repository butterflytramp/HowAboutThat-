# Paper reveal

A crumpled paper that opens and gets written on as the user moves through a form.
It is a pre-rendered frame sequence played on a canvas, not a video, so it can run forwards and backwards on button clicks.

## Files

- `frames/f_000.webp` to `f_150.webp`: 151 transparent frames, 800 x 800 px, about 4.7 MB in total
- `paper-reveal.js`: the player, no dependencies
- `demo.html`: a working five-step example (open it from a local server, or directly in a browser)
- `preview.mp4`: what the animation looks like over the red page background

## How the steps map

The paper is a jagged, hand-cut star from the first frame. It starts crumpled into a ball, and as it opens the spikes unfold while the text is written on it. The sequence has 5 steps of 30 frames each.

| Step | Paper | Text on it |
|------|-------|-----------|
| 0 | Tight crumple | none |
| 1 | Starting to open | How about |
| 2 | More open | we start / with |
| 3 | Mostly open | That! |
| 4 | Almost flat | you haven't |
| 5 | Fully open star | figured out yet? |

Use step N for form screen N. Screen 5 ("Brief complete!") shows the fully open star. If the form has an intro screen before question 1, show step 0 there.

Going back plays the same frames in reverse, so the text un-writes.

## Use it

```html
<canvas id="paper"></canvas>
<script src="/paper-reveal/paper-reveal.js"></script>
<script>
  const paper = new PaperReveal(document.getElementById('paper'), {
    path: '/paper-reveal/frames/f_{n}.webp'
  });
  paper.ready.then(() => paper.goToStep(1));   // call goToStep(n) whenever the form step changes
</script>
```

Methods:

- `goToStep(n)`: animate to step n (0 to 5), forwards or backwards
- `setStep(n)`: jump with no animation, useful when restoring a saved step
- `setProgress(p)`: scrub with a value from 0 to 1
- `ready`: a promise that resolves once the first frames are loaded
- options: `fps` (default 40, playback speed), `steps` (5), `framesPerStep` (30), `size`

React:

```jsx
import { useEffect, useRef } from 'react';

export function PaperReveal({ step }) {
  const canvasRef = useRef(null);
  const player = useRef(null);

  useEffect(() => {
    player.current = new window.PaperReveal(canvasRef.current, { path: '/paper-reveal/frames/f_{n}.webp' });
    return () => player.current.destroy();
  }, []);

  useEffect(() => { player.current?.goToStep(step); }, [step]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: 'auto' }} aria-hidden="true" />;
}
```

Load `paper-reveal.js` once with a script tag, or import it as a CommonJS module.

## Notes

- The background is transparent, so the paper sits on whatever page colour you use. A soft shadow shows only while the paper is crumpled.
- Frames load in order of need: frame 0, then the last frame of each step, then the rest. The first step plays even if the rest is still loading.
- With `prefers-reduced-motion` on, the paper jumps to the right step with no animation.
- The text is part of the frames. To change the wording, the frames have to be re-rendered.
- The source image was 592 px wide, so frames are slightly soft on high-density screens. A larger source image would fix that.

## Prompt for Codex

Paste this into Codex with the folder in your repo:

> Add the `paper-reveal` folder to this project's public assets. In the contact form, add a canvas on the right side of the form card and create a `PaperReveal` instance from `paper-reveal.js` (frames path: `/paper-reveal/frames/f_{n}.webp`). The form has 5 screens. When the user moves to screen N, call `goToStep(N)`. When they press Back, call `goToStep(N)` for the earlier screen, which plays in reverse. On first load, call `goToStep(1)` after `ready` resolves. If the form is restored from saved state, use `setStep(N)` instead. The canvas must scale to its container width and keep a square aspect ratio. Do not change the form validation or submit logic. Wire it up and show me the diff.
