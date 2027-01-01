# Beijing skyline

[View all 16 scenes](https://github.com/YufeiWang-cn/YufeiWang-cn/tree/codex/beijing) · [Back to my profile](https://github.com/YufeiWang-cn)

The same satellite flies over Beijing through four seasons. The sky, the lights in the towers, the reflections on the lake and the plants along its banks all change.

## Draw the scenes

Use Node.js 24. From the repository root, run these two commands.

```sh
node --test skyline/skyline.test.cjs
node skyline/build.cjs skyline-output
```

Open `skyline-output/current.svg` for the current view, `current-still.svg` for the motion-free version or `seasons.svg` for four postcards. The output also includes every season and time combination.

## How the clock works

`clock.cjs` reads the time in Asia/Shanghai (UTC+8) when the job runs. Dawn starts at 05:00, day at 08:00, dusk at 17:00 and night at 19:00. The seasons start on March 1, June 1, September 1 and December 1 at local midnight. These are fixed calendar boundaries.

`render.cjs` layers the atmosphere, satellite, buildings, water and foreground. The pixel art uses fixed seeds so the same scene produces identical SVG content. Animations respect reduced motion.

[GitHub Actions](../.github/workflows/skyline.yml) checks every 20 minutes and when the profile README, the artwork code or the workflow changes. `publish.sh` writes only to the generated branch `codex/beijing`, skipping unchanged output. Queuing and image caches can delay a switch. Refresh an open profile to see the latest image.

The daily satellite contribution scan has a separate workflow and writes only its own files on `main`.
