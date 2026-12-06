# Review: L+R pitch film (40 s)

Render: `renders/pitch-video_2026-12-06_16-42-22.mp4` (1920×1080, 30 fps, 11.5 MB, AAC sound effects, no music by choice).

## Beat frames, as a stranger would describe them

- 0–4 s: a phone on a night desk shows a red loan alert and a falling price line; "$19 billion liquidated in one day".
- 4–6 s: a man works at his laptop under a desk lamp; a "Loan alert" banner drops in; "It happens in minutes".
- 6–8 s: a silver sports car at night with a driver; banner; "while you're driving".
- 8–10 s: the same man at a meeting table, phone on the table; banner; "or in a meeting".
- 10–13 s: the phone stands up showing "Position liquidated"; "Too late to react".
- 13–15.6 s: the camera dives to an earbud in his ear; "61% of people wear earbuds".
- 15.6–21 s: the light comes on: one white earbud on a studio sweep splits into two, lavender (Calliope, left) and pink (Selene, right).
- 21–31 s: one flow: an L+R coin rides a track through six steps, inking it behind; each step activates on arrival: watch (Health 1.07) → "Repay 9 USDC" → "Prices agree ✓" → the man nods, "approve Calliope" → vault locks, "Executed" → ENS mark, "33.calliope.lpr.eth".
- 31–36 s: Hedera, ENS and Tachi logos land together, each with its job.
- 36–40 s: two earbuds and a coin assemble the L+R mark; "Two guardians, one loan."

## Fixed in review

- P0 8.8 s: meeting title over the dark chair → camera moved to the other side of the table.
- P0 19.9 s: "Calliope" label collided with the title → names moved up under their earbuds.
- P0 earlier: phone text upside down, seated legs (Mixamo mirrored axes, now rotated in world space), camera inside the man, missing driver, missing meeting chairs, oversized tap ripple, white flash covering the start, invented health-factor numbers on two banners.
- P1 30.2 s: backdrop edge visible → sweep lengthened.

## Second pass (user notes)

- "Make it a flow": the step-by-step camera jumps became one continuous track with a travelling token; logos now land together.
- "He shakes at 11 s": the looping pose was replaced by a still, slow slump.
- "Human, not robot": the mannequin was replaced by a CC0 human model in a suit with real Sitting and Idle clips.

## Accepted

- `canvas_content_at_edge` at 6.7 s: the car runs off frame on purpose.
- `composition_file_too_large` / `timeline_track_too_dense`: one 3D world keeps the camera continuous.
- The man is a low-poly human (Quaternius style), not photoreal.

## Credits

- Man: "Man in Suit" by Quaternius, CC0, via Poly Pizza (poly.pizza/m/mQnGoME1ez). Ferrari 458 model: via three.js examples (CC BY 4.0).
- iPhone / MacBook GLTF: HyperFrames registry `vfx-iphone-device`.
- Logos: Hedera, ENS (theSVG), Tachi (tachibtc.com), L+R. Sound effects: HyperFrames bundled set.
