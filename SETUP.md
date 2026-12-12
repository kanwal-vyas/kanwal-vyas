# Setting up this profile

## Publish
1. Create a **public** repository named exactly like your GitHub username.
2. Upload everything here, keeping the folders (`assets/`, `profile/`, `.github/`).
   The `.github` folder is hidden in most file managers, so pushing with git is the safest way.
3. Fill in the placeholders. Everything to replace is in `[SQUARE BRACKETS]`, including inside link addresses.
   Search `README.md` for `[`.

## Switch on the statistics
- **Statistics and languages:** open the repository's *Actions* tab, choose *Refresh profile cards*, then *Run workflow*.
  It then runs daily. No username or token needs typing. It counts public activity only.
  If the commit step is refused, set *Settings → Actions → General → Workflow permissions* to *Read and write*.
- **Streak and contribution graph:** in `README.md`, find `ACTIVATE STREAK AND GRAPH` and follow the note there.
  These come from free public services that are sometimes slow or down.
  If you use them, delete the placeholder paragraph above the block.

## Editing
| To | Do this |
|:--|:--|
| Remove an area, job or qualification | Delete its block, starting at the `DUPLICATE OR DELETE` comment |
| Remove a project | Delete from `PROJECT n START` to `PROJECT n END`, and its gallery cell |
| Add a seventh project | Copy a block, change the number, reuse any `project-n` preview, add a gallery cell |
| Use a screenshot | Put it in `assets/` and replace that project's `<picture>` (and the gallery one) with `<img src="assets/name.png">` |
| Remove a whole section | Delete from its `<a name="...">` line to the next one |

## Before you publish
- Delete any section you cannot fill yet. A short, finished profile reads better than a long one full of brackets.
- A profile README is public. Leave out enrollment numbers, phone numbers and home addresses.

## The artwork
The lotus is original vector art built from 31 modelled petals. Its annotations (refractive index, petal counts,
magnification) describe the drawing itself and are not claims about you.
Lettering is converted to outlines from Cormorant Garamond and IBM Plex Mono (both SIL Open Font License),
so it looks the same on every machine.
