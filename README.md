# Sereen’s Bookshelf

Super Kids is an illustrated story by Sereen Khatib. Read its eight scenes in the standard reader or the animated flipbook. Download the complete nine-page A4 portrait PDF from the landing page.

## Author studio

Open Author studio, choose a page, and record or import audio. Preview each take before saving it. Saved narration appears on its page. After all eight pages have recordings, the cover offers continuous playback. Microphone recording requires HTTPS or localhost and browser microphone permission.

The hosted Sites edition stores recordings in its R2 bucket and uses the signed-in author account. On Netlify, set the environment variable `STORYBOOK_AUTHOR_CODE` for the edge function. The studio uses this code to authorize changes. Readers open the story without the code. Each host stores its own recordings.

## Run and build

Use Node.js 22.13 or later and run `npm ci`. Use `npm run dev` for a local preview, `npm run build` for Sites, or `npm run build:netlify` for Netlify. Netlify uses the included build and publish settings.

The reader and flipbook share the corrected text in `app/story.json` and the illustrations in `public/art/`. After editing either, regenerate the print edition with `python scripts/make-print-book.py` using Pillow and ReportLab.

The replayable cover, illustrated scene effects, and eight title doodles use [Anidoodle](https://github.com/alexgreensh/anidoodle/tree/4ae27d2c281fcfd01bce87ab13dc5ad4df81a795) geometry and motion primitives. The cover and story illustrations animate in both reading views. The motion control remembers the reader’s choice and defaults to the device’s reduced-motion setting. The recording studio and print edition use still illustrations.

All eight story pages play silent character animations in the reader, enlarged illustration and flipbook. Each scene plays once, then offers replay. Videos pause when offscreen or when motion is paused. Hover or focus a chapter card on the landing page to preview its scene.
