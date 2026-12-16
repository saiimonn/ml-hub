# ASL fingerspelling

The camera reads 24 static ASL letters. Enter J and Z with the keyboard. This is a spelling aid and cannot translate continuous signing. The browser loads the MediaPipe runtime from jsDelivr and the hand landmark model from Google. Frames and message text stay local.

## Model

The [ASLNow fingerspelling dataset](https://huggingface.co/datasets/sid220/asl-now-fingerspelling) by sid220 is MIT licensed. To reproduce the class centers, check out dataset revision `9b3c96ae0adb7744a2c9fc72692842e6b3e25e33` and run `python3 scripts/fit-asl.py /path/to/dataset` from client with NumPy installed.

Each input is a wrist-relative, unit-length vector of 21 3D points. The nearest centroid classifier compares both horizontal orientations and rejects weak or ambiguous matches. A seeded sample-level split held out 364 examples. Of those, 287 passed both thresholds and 280 matched their labels. This split does not measure performance on unseen signers. Run `node --test scripts/sign-language.test.mjs` on Node 24 to check the recognizer and message timing.
