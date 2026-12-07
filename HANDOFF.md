# THE REZERVE client intake: handoff guide

**Owner from Dec 2026:** James (team assistant). Built with Claude for Becky Nguyen's team, Dec 2026.
**Live page:** https://red-bn.github.io/Intake/ (the capital **I** matters; lowercase `/intake/` is a 404)
**Submissions go to:** assistant@sellahouse.com

## 1. What it is
A single-page, mobile-first intake that clients fill out before a first conversation. They pick a path (Buy, Sell, Sell and buy, Invest), and every later step is tailored to it. It ends with a review screen and a thank-you, and submitting emails a formatted "client brief" to the team inbox.

## 2. How it fits together
```
Client's browser ──(form POST)──▶ Google Apps Script web app ──(email)──▶ assistant@sellahouse.com
       ▲
GitHub Pages serves index.html from this repo (RED-BN/Intake, branch main, folder /)
```

| Piece | Where |
|---|---|
| Page source (edit this) | `src/intake.src.html` |
| Photos and logo | `assets/photos/*.webp`, `assets/logo-brown.png`; sources in `assets/photos/SOURCES.md` |
| Build script | `build.py` (writes `index.html`) |
| Live page (generated, don't hand-edit) | `index.html` |
| Email backend code (copy of what's deployed) | `apps-script/Code.gs` |

## 3. Making a change
1. Edit `src/intake.src.html` (questions, wording, styling) or swap a file in `assets/photos/`.
2. Run `python3 build.py` from the repo root. It inlines every image into `index.html` and stops with an error if a photo is missing.
3. Open `index.html` in a browser and click through **all four paths**, on a phone-width window too.
4. Commit both the source change and the new `index.html`, then push to `main`.
5. GitHub Pages redeploys in 1 to 2 minutes. Hard-refresh (Cmd+Shift+R) to see it.

**Easiest way:** open a Claude Code session with this repository attached and say what you want changed. Claude reads `CLAUDE.md` and this guide and follows the steps above.

### Where things live in the source
- **Questions:** the `SCREENS` array. Each field is `{ t: type, id, label, options, when, req }`. `when` shows a field or screen only for certain answers, and `req` makes it required.
- **Map areas:** the `AREAS` array (name, lat, lon, label side). The map is hand-drawn SVG and approximate, not a GPS map.
- **School districts:** the `DISTRICTS` array. **Advisor priorities per path:** the `PRIORITIES` object.
- **Switches near the top of the script:**
  - `ENFORCE_REQUIRED = true`. Set it to `false` to turn off all required checks, for example during a redesign review.
  - `ENDPOINT = "https://script.google.com/macros/s/.../exec"`. Set it to `""` for preview mode, where nothing is sent and a "Preview" note shows.
  - `KEY`: the browser-storage key for saving answers in progress. Change it only if a change to the fields breaks saved answers.

## 4. Required fields (approved by Inga, Dec 7 2026)
**Every path:** first name (welcome screen), path choice, full name, mobile (10 digits), email (valid format), best way to reach you.

| Path | Also required |
|---|---|
| Buy | Ideal move-in, purchase price range, at least one area (map pin, write-in, or "Open to suggestions") |
| Sell | Property address, sale timeline |
| Sell and buy | Property address, move-in timeline, purchase price range, at least one area |
| Invest | Buying or selling, strategy. Buyers add a buy timeline. Sellers add the property address and sale timeline. |

**Intentionally optional:** the investor price range (Inga's decision), plus home details, financing, beds and baths, must-haves, schools, commute, best time, partner info, advisor priorities, pets, birthday, referral, and notes.

## 5. Email backend (Google Apps Script)
- Project **"REZERVE Intake"** at script.google.com, owned by **assistant@sellahouse.com**. Deployed as a Web app with Execute as **Me** and access **Anyone**. "Anyone" only lets the form post to it; it can't read mail or files.
- The web app URL is the `ENDPOINT` in the page source.
- The email subject is `New client brief: <name> (<path>)`. There's a honeypot field named `website` that bots fill and humans never see, and anything with it filled is dropped silently.
- **Updating the script without changing the URL:** edit the code in the Apps Script editor, then go to **Deploy > Manage deployments > pencil icon > Version: New version > Deploy**. Do **not** use "New deployment", which creates a new URL, so you'd then have to update `ENDPOINT` and push.
- Keep `apps-script/Code.gs` in this repo in sync with what's deployed.
- **Optional Sheet log:** create a Google Sheet, paste its ID into `SHEET_ID` in the script, and deploy a new version as above. Every submission then also adds a row.
- **If emails stop arriving:**
  1. Check the Apps Script **Executions** log for errors.
  2. Confirm the deployment still says access "Anyone".
  3. Check the spam folder.
  4. Note that Gmail sending quotas are about 100 a day on free accounts and 1,500 on Workspace. That's plenty here.
- The page posts in `no-cors` mode, so the browser can't confirm delivery. The only real test is to submit and check the inbox. Mark test names clearly, such as "TEST Submission".

## 6. Brand and content rules (non-negotiable)
- **Brand:** THE REZERVE, always written in caps. Colors:
  - REZERVE Brown #1B0C07 (primary)
  - Sanctuary Pearl #FEF7F2
  - White
  - Estate Sand #E1D8CC
  - Heritage Blue #879CA5
- **Fonts:** the brand fonts (Bank Gothic, Agatho, Balgin) aren't web fonts, so the page uses Google Fonts stand-ins: Cormorant Garamond for display, Jost for body, and Allura for script accents. The full guide is "THE REZERVE Brand Guidelines - FINAL" in the team Google Drive.
- The RZRV monogram is a secondary mark, and it may sit on white or pearl only.
- **Becky comes first:** Becky Nguyen is the team leader and is featured more prominently than anyone else.
- **Becky's title, exactly:** "Founder & Real Estate Advisor". She is a licensed associate broker but is **not** the brokerage's broker, so never label her "Broker".
- **Inga** (Inga Charlamova, buyer specialist) appears only in a single line on the buyer thank-you screen.
- **Never show other agents or realtors** anywhere. Crop them out or don't use the photo.
- **Photos:** no blurry images, so use full-resolution originals and never images pulled out of a PDF. **Don't reuse photos from existing team or brokerage collateral**, because clients shouldn't keep seeing the same images. Licensed stock such as Unsplash is fine. Record every new photo in `assets/photos/SOURCES.md`.
- **Tone:** confident, warm, plain-spoken, with no sales clichés.

## 7. Accounts James needs
| Account | Why | Notes |
|---|---|---|
| GitHub **RED-BN** | The repo and hosting | Team account, created with the admin email. Get the login from whoever holds the team password manager. Don't share passwords in chats or commit them. |
| Google **assistant@sellahouse.com** | Owns the Apps Script and receives submissions | Needed to edit or redeploy the email backend |
| Claude (team account) | To make changes with Claude | Connect GitHub (RED-BN) at claude.ai/connect-github and make sure the Claude GitHub app has access to RED-BN/Intake |
| Domain or DNS for **sellahouse.com** | Only for the custom-domain to-do | Whoever manages Becky's website |

## 8. Open to-dos
- **Custom domain on sellahouse.com:** use a subdomain such as `intake.sellahouse.com`. **Never use therezerve.com**, which is the brokerage's site. The steps:
  1. In the sellahouse.com DNS, add a `CNAME` record from `intake` to `red-bn.github.io`.
  2. In the repo, go to **Settings > Pages > Custom domain**, enter `intake.sellahouse.com`, save, and tick **Enforce HTTPS** once it's offered.
  3. Update any links and the QR codes.
- **Optional Google Sheet log** of every submission (see section 5).
- **Nice to have:** the brand fonts as licensed web fonts, if the team ever buys web licenses.

## 9. History
Dec 2026:
- built over several design rounds (dark, then the light editorial look)
- reviewed by Becky and the team
- required fields and email delivery switched on Dec 7, 2026
- a test submission was confirmed in the inbox the same day
