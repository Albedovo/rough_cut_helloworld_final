# Dry run: December 7

## What people did

The main feedback came from my teacher during the critique. From my notes:

- **"This isn't magic."** When I say "the agent does this", show what the system actually runs underneath: the JSON it writes, how the cut list is assembled, which fields are set, so someone else can understand it.
- **"The feature set is done."** Stop adding features. Fix the performance problems; the animation still feels choppy.
- **Add more classification.** Know more about what is in each shot.
- Test whether a model like CLIP only recognises objects ("a dog") or also actions and states ("a dog sleeping" vs "a dog sitting").
- Look up **salience**: the parts of an image that give the context (the sand and water in a beach photo).
- Compare models on **instruction following**: pick a model that keeps to specific rules without making things up, not one that is only good at creative writing.

## The one change

**The chat AI only operates the board.** Commit `f991d9a` (`fix: the chat AI only operates the board, never designs features`), in PR #12.

Before, the assistant on the left of the board could answer a request by proposing new features, writing code or promising things its tools cannot do. Its rules now say what it does (edit this project with its own tools) and what it does not do (code, settings, files, new features, promises the tools cannot keep). If a request needs something the board cannot do, such as a transition, a filter or AI-made video, it says so in one sentence and offers the closest thing it can do. It is also told whether the main track snaps.

Why this one: two of the teacher's points meet here. The feature set is done, so the assistant inside the tool should not keep inventing features either. And a model that follows rules strictly matters more here than one that writes well. This change is the rule half of that; comparing models on instruction following is still to do.

Checked: the new rules are in the chat prompt (`src/app.js`, the line beginning "You do not build or design features"). Not yet checked: a live conversation that asks for something the board cannot do.

## What I left alone, and why

- **More classification / CLIP.** The board measures shots (motion, brightness, sharpness, loudness) and the AI looks at numbered thumbnails; nothing classifies what happens in a shot. Adding a classifier would be a new feature, and the feature set is done. Testing CLIP on objects vs. actions is the next study, after the final.
- **Choppy animation.** Not fixed before the final. It stays a known issue.
- **Salience and model comparison.** Reading and testing for after the final; they do not change the board this week.

## Other changes after the dry run

All in PR #12 (`fix/first-real-run`), from the first real run of the full pipeline:

- `09ce08f` The board ran an old copy of its own scripts in `~/.claude/skills`, whose `transcribe.py` rejected `--lang auto`; it now runs the scripts that ship with the repo.
- `cf6c7c7` The "what the AI will be told" preview could stay blank; it now always shows something.
- `7f81e36` Magnetic main track, on by default. This is a new feature, added after the teacher said the feature set is done; the PR lists it among the problems found on the first real run.

The final presentation answers "this isn't magic" with an animated system map: plain programs read the footage, the AI writes only the JSON cut list, and ordinary code sets everything else.
