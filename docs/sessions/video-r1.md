# Gameplay video, round 1 (~20 min, two players)

**Why.** The README and the landing page need a 60 to 90 second gameplay clip: a reviewer alone cannot play a
2 to 4 player couch game, so the video is how most of them will see it. You record one or two full matches; the
assistant cuts the clip, makes the GIF and a still for the landing page.

**Where to start.** Chrome, `prototypes/42-integration.html` opened from the repo folder, the window full screen
(F11) on a 1920 x 1080 screen, sound on. Two players: two gamepads, or one shared keyboard (WASD side and arrows
side, see the README's controls table). Close other windows and notifications (Windows Focus on).

| Row | Do | Bring back |
| --- | --- | --- |
| R1 | Press Win+Alt+R (Xbox Game Bar) on the title screen to start recording; a small timer appears. | Did the timer start? (yes / no) |
| R2 | Both players join and pick critters; start a match with default settings. | Which critters, and gamepads or keyboard |
| R3 | Play a full match (first to 2 round wins). Try for these moments: a shove into a car or truck, a parried strike, a grab and throw, someone holding the zone alone while the timer fills. | Which of the four moments happened |
| R4 | Press Win+Alt+R again to stop. The file is in `Videos\Captures`. | The file name and its length |
| R5 | If a shove into traffic or a throw did not happen, record a second match the same way. | Second file name, or "not needed" |
| R6 | Anything odd: stutter, missing sound, a bug on screen. | One line, or "none" |

**Reply in one line,** for example: `R1 yes · R2 cat and rat, gamepads · R3 truck, throw, zone · R4 Frogxel 2026-12-01 20-14-03.mp4, 4:10 · R5 not needed · R6 none`.

**Afterwards (the assistant).** Cuts a 60 to 90 s clip with the bundled ffmpeg (`imageio_ffmpeg`), makes a GIF of
the best 6 to 8 seconds (`docs/media/`, under 10 MB) and a still for the landing page, then gives you the step to
put the clip in the README: in GitHub's web editor, drag the MP4 into `README.md` where the VIDEO comment is (GitHub
hosts it and plays it inline). The raw recordings stay on your PC, never in git.

**Automatic (done).** `npm run check` passed on the commit this checklist was written in.

## Results

none yet
