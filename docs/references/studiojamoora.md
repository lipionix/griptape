# studiojamoora.com

URL: https://studiojamoora.com (vanilla JS + GSAP + Lottie, light theme).

## Owner
- Likes: the cursor personality only.
- Dislikes: the round, light style of the rest of the site (and a round cursor for us).

## How it works (plain terms)
- A 38 px disc follows the pointer with lerp 0.2 per frame.
- Velocity squash-stretch: stretch = min(0.14, speed x 0.03); scale X by 1+s and Y by 1-0.8s; rotate to the movement angle, snapped to 0/90/180/-90 when one axis dominates by 1.35x; eased over 0.1 s; resets after 48 ms idle.
- Context modes: hidden over links (native pointer shows), small near the navbar, a drag icon over sliders, a "View Project" label over cards, a "Scroll" cue, hold-to-grow to 96 px over 4 s.
- Auto contrast: finds the nearest non-transparent background and switches blend mode (multiply on light, difference on dark). Off on touch and below 1024 px.

## Parameters
| Name | Value |
|---|---|
| Follow lerp | 0.2 / frame |
| Max stretch | 0.14 (speed x 0.03) |
| Axis snap ratio | 1.35 |
| Idle reset | 48 ms |

## Our adaptation (status)
- Planned F-02: a square reticle (2x2 cells) snapped to the field grid: spring-smoothed position quantised to cells ("steppy-smooth"), squash <= 12% with axis snap, brackets around link targets, mono labels like `[OPEN]`. Native cursor stays until the reticle mounts; off on coarse pointers, reduced motion and FX OFF.
- Not taken: round disc, blend-mode switching (our page is always dark), hold-to-grow.
