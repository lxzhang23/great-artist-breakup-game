# Washing game audio

## Book sprites
book-sprites-v2.png: original generated pixel reinterpretations using inspected real cover references. Reference photographs are not shipped. Chinese book: Wang Bomin, first edition 1982, 1983 printing https://book.kongfz.com/1376/10182142607/ . Modern book: Herbert Read, 1979 Chinese edition https://book.kongfz.com/12916/10058355979/ . These verify edition appearance, not ownership of the exact copies used in Huang's work. Display titles are Traditional Chinese per the game's brief.

Generated with built-in image generation. Prompt: two isolated transparent pixel book sprites, match each vintage reference's binding, cover palette and lettering layout; charcoal-spine khaki Chinese painting history and purple-spine cream outlined-letter modern painting history. Transparent sprite sheet is displayed in preparation, loading and the drum.

## Sound

Current local narration: `narration-news-revised/01.mp3` through `11.mp3`, the user-approved newsreader revision (2026-12-11). Original Yunyang voice with natural full sentences; modest emphasis on the question and ending. The controller groups the exact audition clips by scene, preserves their inter-sentence pauses, and loops only clips 08/09 during washing. The prior voice files remain available but are not loaded. No online deployment was performed for this replacement.

Local narration (not published): `narration/*.mp3`, generated with Microsoft Edge neural voice `zh-CN-YunyangNeural`, rate -7%, pitch -3Hz, through edge-tts 7.4.2. It uses a general professional Mandarin male voice, not a cloned presenter. Source script: `narration/script.json`; generator: `tools/generate-washing-narration.py`. The narration controller stops the previous scene, loops only the two East/West searching lines while washing, and obeys the existing sound button without error popups. Remaining danmaku has no narration. The word 融合 is absent from the spoken script. Masters are also copied to the existing output/washing-narration directory.

washing-machine.ogg: Washing machine by chocoholic, public domain. Source: https://commons.wikimedia.org/wiki/File:Washing_machine.ogg . Original recording of a 1996 household machine.

Door latch, interface beeps, paper sounds, transition arpeggios and completion music: original Web Audio synthesis in washing.js. All controlled by the sound toggle.

Bubble pops and low gurgles are also original Web Audio synthesis: short sine frequency sweeps plus quiet low-pass filtered brown noise with slow amplitude modulation. They run only during washing, share the master mute, and stop at drainage. No external recording is used for these added layers.

Background music is an original 64-step looping pixel-game melody with bass accompaniment. It starts on the first game-entry interaction and continues across intro, materials, washing and results; it ducks slightly during washing and brightens on results. STEP 03 uses a separate cheerful rising fanfare. All layers share the sound toggle, and the interval is created only once.
