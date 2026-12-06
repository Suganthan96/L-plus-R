# L+R pitch film: SPEC

GOAL:    A judge who has never heard of L+R understands in 40 s: liquidations strike in minutes while
         you are busy, and L+R puts two AI guardians in your earbuds that ask you, act within limits
         enforced on Hedera and Tachi, and prove every decision on ENS.

OUTPUT:  HyperFrames, 1920 x 1080, 30 fps.
TIME:    40 s x 30 = 1200 frames. Music ~100 BPM (atmospheric electronic, deep bass, restrained
         percussion: tension → relief), 18 frames per beat.

STORY:   The user's own story, followed as given (story.md: "follow theirs").
         Spine: one man, one loan, one night. The real number carried through: health factor
         (1.07 at risk, real decision #32; rescue "Repay 9 USDC" approved by phrase + tap, real decision #33). Facts only from the README (sources linked there).

## LOOK

- Medium: a lit 3D set, one physical world per scene (desk at night, road at night, meeting room,
  white studio for the idea). Never an empty void: every shot has a floor, a backdrop and a key light.
- Ground per world:
  - Desk: walnut desk top #3a2a1e, wall #15171c, warm practical lamp 2700 K.
  - Road: asphalt #1b1c1f with lane dashes #d9d4c7, sodium street lights #ffb26b, sky #0e1420.
  - Meeting: table #d8d2c8 (light wood), wall #e9e5de, daylight key 5600 K.
  - Idea studio (scenes 5–8): seamless sweep #ece8e1 (warm white), soft top light. The film turns
    from night to light when L+R arrives.
- Ink: #0a0a0a on light worlds, #f4f1ea on dark worlds.
- Accents (rationed): Calliope #b9b4ff (left earbud, her label only), Selene #ffb3d9 (right earbud,
  her label only), alarm red #e5484d only on the liquidation alert (scenes 1–3), ok green #2fbf71
  only on "executed".
- Type: Inter (bundled). Titles 92 px, weight 700, tracking -2.5 %, max 6 words a line, one line at a
  time. Small labels 34 px weight 600. Numbers use tabular figures.
- Materials: phone and laptop are the real GLTF models (aluminium roughness 0.45, glass 0.08).
  The man is the Xbot mannequin (matte graphite #2c2f36, roughness 0.6). Earbuds: white gloss
  polymer roughness 0.25 with a coloured tip ring (lavender left, pink right). Contact shadows 0.5.
- Light: warm key upper left, cool rim behind, environment strips. No bloom, no glow, no particles.
- Vignette 6 % on night worlds only.

## OBJECTS (each must read without a label)

- Phone: GLTF iPhone, screen is a live canvas texture (lock screen with a banking-style alert card).
- Laptop: GLTF MacBook, open, screen shows a document (not crypto: he is just working).
- Man: Xbot, seated posture via bone rotations; clips used: idle (breathing), headShake (busy),
  sad_pose (too late), agree (nod to approve).
- Car: GLTF Ferrari at night on a road, wheels turning, lane dashes rushing past.
- Meeting: the man at a table with two other seated figures (Xbot clones, desaturated #8a8f98).
- Earbuds: modelled (stem + bud + speaker mesh), match the L+R logo shape.
- Guard: a steel vault door (cylinder + bolts) that locks with a turn.
- ENS record: a name plate "33.calliope.lpr.eth" (real decision #33).
- Logos: Hedera, ENS, Tachi, L+R from assets/logos (real files), extruded 3D with SVGLoader.

## MOTION

- Camera: power3.inOut for moves, 24–36 frames; one hero move per shot; cuts on the beat.
- Enter (titles): text is wiped in left to right with a clip mask over 10 frames, expo.out. No fade+rise.
- Exit (titles): hard cut with the shot.
- Objects: springs damping 0.55 on scale for the earbuds' arrival only.
- Phone buzz: ±1.5° z-rotation at 18 Hz for 12 frames, 3 times.

## SHOTS

| # | Frames (s) | Hero move | Reads | Sound | Hand-off |
|---|---|---|---|---|---|
| 1 | 0–120 (0–4) | Low dolly in on the phone on the night desk; screen: red alert "Health factor 1.07", price line falling | "$19 billion liquidated in one day" (0.4–3.8 s), small source "Oct 10, 2025 · CoinGlass" | bass impact at 0, notification buzz 0.6 s | match-cut on the phone screen |
| 2 | 120–180 (4–6) | Pull back from the phone to the man working at his laptop, phone buzzing face-up beside him, he doesn't look | "It happens in minutes" | notification x2 | whip pan right |
| 3 | 180–240 (6–8) | Tracking shot along the Ferrari at night, lane dashes rushing; phone lights on the passenger seat | "while you're driving" | whoosh, notification | cut on beat |
| 4 | 240–300 (8–10) | Slow push over the meeting table; phone face-down buzzing next to the man | "or in a meeting" | notification | cut |
| 5 | 300–390 (10–13) | Phone flips face-up to camera: "Position liquidated"; man drops into sad_pose behind it | "Too late to react" | error tone, low hit | camera starts its dive toward his head |
| 6 | 390–510 (13–17) | Continuous dive from the man's face to his ear; an earbud is in his ear; set fades from night to the white studio | "61% of people wear earbuds" + "Futuresource survey" | riser | the earbud fills frame |
| 7 | 510–630 (17–21) | The earbud splits into two; they float apart left and right, tips light lavender and pink; names appear under each | "What if two agents lived in your ears?" then "Calliope · left" / "Selene · right" | whoosh-cinematic, sparkle | the two earbuds become the first two stations |
| 8 | 630–930 (21–31) | One continuous flight along a line of six stations on the studio floor (50 frames each): Watch (phone, HF 1.07) → Calliope proposes ("Repay 9 USDC") → Selene checks (3 price ticks + check) → You approve (man nods, earbud tap ripple, "approve Calliope") → Guard executes (vault door locks, green "executed") → Recorded (plate "33.calliope.lpr.eth") | one label per station, 34–92 px | click on each station, chime on execute | the name plate rotates and becomes the first logo |
| 9 | 930–1080 (31–36) | Three extruded logos land in a row one after another (Hedera, ENS, Tachi), each with its job | "Hedera · enforces the limits", "ENS · proves every decision", "Tachi · protects Bitcoin loans" (one at a time under its logo) | pop x3 | logos slide off; earbuds return |
| 10 | 1080–1200 (36–40) | The two earbuds and a coin assemble into the L+R mark; holds 2.5 s | "L+R" then "Two guardians, one loan" | impact, music resolves | end |

## BANNED

- A dark void with small things floating; every night shot has a desk, road or room.
- Glow, bloom, neon, lens flares, particles; purple/blue gradients; glass cards.
- Fade-and-rise on text; text moving while read; titles drifting after landing.
- Three cards in a row; logos docked in a corner; HUD/corner labels as decoration.
- Invented numbers. Allowed: $19 billion (Oct 10–11 2025), 61 % (Futuresource), HF 1.07 (#32) and
  "Repay 9 USDC" / "33.calliope.lpr.eth" (real decisions #32/#33), $5 / $50 limits.
- Product UI tilted in 3D (the phone screen faces the camera when it must be read).

## QA (frames to check)

- f15: phone alert legible, red only on the alert.
- f150: man at laptop reads as a person working; phone visible.
- f210: car reads as a car moving at night.
- f330: "Position liquidated" legible, sad pose.
- f480: earbud in the ear reads as an earbud.
- f570: two earbuds, left lavender, right pink, names legible.
- f700, f800, f880: stations readable, one label each.
- f1000: one logo with its job line, logo is the real asset.
- f1170: end card holds: L+R mark + line.

## CREDITS (end-of-file, not on screen)

- Man: "Man in Suit" by Quaternius, CC0, via Poly Pizza.
- Ferrari 458 Italia model: via three.js examples (CC BY 4.0, original author credited there).
- iPhone / MacBook GLTF: HyperFrames registry block vfx-iphone-device.
- Logos: Hedera, ENS (theSVG), Tachi (tachibtc.com), L+R (ours).
