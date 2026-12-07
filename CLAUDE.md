# Working on this repo (instructions for Claude)

Read `HANDOFF.md` first. It is the source of truth for how this page works and the brand rules.

- Edit `src/intake.src.html` and `assets/`, never `index.html` by hand. Always run `python3 build.py` and commit the rebuilt `index.html` along with the source.
- Before pushing, test all four paths (buy, sell, both, invest) at phone width (390px) and desktop width. Check that required fields block and the review screen lists the answers. Playwright: load `index.html`, fill `#firstName`, click `#next`, and choose `[data-id=path][data-v=<path>]`.
- Don't change `ENDPOINT` or `ENFORCE_REQUIRED` unless asked. Never send test submissions without telling the person, and label them clearly ("TEST Submission").
- Follow the brand and content rules in HANDOFF.md section 6 exactly. The usual mistakes are:
  - calling Becky "Broker"
  - using collateral photos or photos showing other agents
  - pointing the domain at therezerve.com
- Record every new photo in `assets/photos/SOURCES.md`. Commit no secrets or passwords.
- After pushing, the live site updates in 1 to 2 minutes at https://red-bn.github.io/Intake/ (capital I).
