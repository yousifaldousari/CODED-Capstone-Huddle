# CODED · Capstone Huddle — أسبوع المشروع النهائي

A live pixel-art welcome screen for the **Capstone Week** classroom at the new CODED campus, for the **Data Science** and **Cybersecurity** bootcamp graduates.

**Premium edition by CODED Professionals:** real CODED logos and the Data Science and Cybersecurity course marks, the CODED glass theme, and the wow moments below. The pixel world and every feature stay the same.

- **Big screen** (`index.html`) has two scenes that take turns: the **street** (a night-time pixel town in Kuwait with the CODED campus, Kuwait Towers, Liberation Tower, the flag, cars and fireworks) for about 45 s, then **inside the classroom** (a top-down pixel room where everyone sits at their real seat) for about 30 s, with a pixel transition between them. Arabic and English messages rotate in the middle, a QR code sits on the left and the live seat map is on the right.
- **Phone** (`join.html`): students scan the QR code, sign in with their CODED Google account, build a pixel avatar and pick a seat. Avatar outfits: **dishdasha with ghutra or shemagh**, **suit**, or **abaya with hijab**.
- Each new student gets a **big welcome** in the middle of the screen, **walks onto the street** and into the CODED building, then **walks through the classroom door to their seat**. Messages they send from the phone appear as speech bubbles over their avatar in both scenes.
- **Wall of Wishes** (رسالة للدفعة): each phone can send up to 3 messages to the cohort. They rise as paper lanterns on the screen and are kept by the screen (in its own browser storage) so they come back after a reload.
- **Kudos** (شكر لزميل): thank a teammate in the room with a reason chip. The screen shows it, the two avatars meet, and the person thanked gets a toast on their phone.
- **Graduation finale** (key **G**): everyone lines up in front of the campus, Data Science on the left and Cybersecurity on the right, under a "Class of 2026 · دفعة ٢٠٢٦" banner. After a 3-2-1 countdown the screen downloads `coded-class-of-2026.png`, then the Wall of Wishes scrolls across the sky.
- **Story card**: on the phone, "Share my card" makes a 1080×1920 PNG with the avatar, name, track and seat, and shares it (or downloads it).
- **Day themes**: each day of Capstone Week (Sun to Thu, Kuwait time) has a theme and a challenge on the screen, and a "Today's prompt" card on the phone. They are in `js/messages.js → days`.
- **Everything is saved on the phone** (avatar, seat, capstone checklist, notes) in the browser's local storage, so a student who comes back the next day finds everything as they left it.

---

## 1 · Put it online (GitHub Pages, about 2 minutes)

1. On GitHub, open the repo, go to **Settings → Pages** and choose **Deploy from a branch → `main` → `/ (root)`** and save.
2. The site will be at `https://yousifaldousari.github.io/CODED-Capstone-Huddle/`.
3. Open that link on the class screen and press **F** to go full screen. The QR code points to the phone page automatically.

Without step 2 below, the site runs in **LOCAL mode** (orange badge). Phones still work and save everything on the phone, but they **can't reach the big screen**. To get the live connection and real Google sign-in, add Firebase.


## The class screen: the Lab, 24/7

`index.html` opens with a short street "lobby" intro (14 s), then shows **the Lab** (the real room from above) and stays there all day, with the QR code on the side for anyone who still needs to join. New trainees walk in through the Lab door to their seat. Everything each trainee does is saved on their own device.
**The Lab starts empty every morning.** A trainee appears only after they scan the QR (or open their boarding pass) that day: they walk in through the door to their seat. The Lab day starts at `dailyReloadAt` (04:00 Kuwait). Seats stay theirs. Add `?all` to the screen address to show everyone who ever joined.
**Latecomers:** the first scan of the day between `screen.lateAfter` (09:30) and `lateUntil` (13:00) gets a friendly «أهلاً بالمتأخر 😄» / «أهلاً بالمتأخرة 😄» from the OG, and the latecomer answers («الدائري الرابع زحمة 😅»).
**Instructors visit their own trainees:** Dr. Ammar walks over with capstone advice (baseline first, no data leakage, explain the metric…), Ghareeb with techniques (linpeas, GTFOBins, Burp Repeater, screenshots for the report…). Lines: `js/messages.js → advice`.
The pace is calm, like a library: slow walking, one karak trip now and then, the OG checks on one desk at a time.
**For the Lab display:** open `index.html?kiosk`. It opens with the top bar hidden, and the first click (or key) puts the browser in full screen.
Settings in `js/config.js → screen`: `mode: 'lab'` (or `'rotate'` for street ↔ Lab), `introSeconds`, and `dailyReloadAt` (the screen refreshes itself once a day; seats, people and wishes are kept). Press **S** to peek at the street; it returns to the Lab by itself.


## Premium edition: wow moments (big screen)

| Moment | What the room sees | When |
|---|---|---|
| Arrival card | A glass card with the avatar, name, course mark, seat and arrival number. It then folds into a light trail that flies to the seat in the Lab. | Every scan |
| CODED reveal | The 76 dots of the CODED mark fly into place, the chevron snaps in, and the wordmark appears with a light sweep. | On open, every 20 min, before the finale, key **R** |
| Living emblems | The DS bars rise and the sparkles twinkle; the Cyber shield draws itself and the check ticks. The tile glows when that track grows. | All the time; on each join |
| Constellation | Everyone in the Lab becomes a star. The stars fly from their seats and form the DS and Cyber marks. | Every 10 min (12 s), key **C** |
| Countdown | Glass digits in the top bar: Demo Day, then Graduation (Thu 10 Dec, 6 PM). The last 10 seconds fill the screen. | Always |
| Time of day | The Lab windows and the street sky follow Kuwait time: dawn, day, golden hour, dusk, night. | Live (`?sky=day` to preview) |
| Full house | A glass banner and confetti when the whole roster is in the Lab. | Once a day |
| Finale | Glass banner with the wordmark, course marks on the track labels, a countdown ring, a camera flash and DS/Cyber fireworks. | Key **G** |

Add `?lite` to the screen address to turn off the periodic reveal, the constellation and the full house (for a slow PC).

## Sound and data flow

- **Sound:** soft arcade sounds made in the browser (no audio files): a coin when someone joins, blips for seats, a pop for messages, a sparkle for kudos, quiet fireworks, a small fanfare for the finale, and a quiet chime now and then in the Lab. Browsers only allow sound after one click or key press, so click the **🔈 Click for sound** button in the top bar once after opening the screen. **M** turns sound on/off. Settings: `js/config.js → sound`. Trainees have a 🔊 button at the top of their page.
- **Lab moments (from the course content):** now and then a short exchange plays out at the desks, one line at a time, for example: «الموديل مالي وصل 94% 🎯» → «مبروك! 👏» → «94%؟ أكيد فيه overfitting» → «أدري… اختبرته على الـ train data 😅» → «😂😂». Cyber trainees find a 🚩 flag and send it for the report, get root, or catch the attacker in Splunk. A small picture rises from the desk: a bar chart (DS), a flag, a root shell or a shield (Cyber). DS screens flicker purple, Cyber screens green. These moments only happen between trainees of the **same track and the same gender**. Edit the lines in `js/messages.js → scenes` and `solo`.
- **Data flow in the Lab:** small glowing data pulses travel between the desks now and then. It is decoration only: no names, no text, and trainees do not send anything to each other.
- **Thanks:** trainees can send a thank-you to the instructors (Dr. Ammar, Ghareeb Thiab, the OG); it shows on the screen.

## 2 · Make it live with Firebase (free, about 10 minutes, one time)

1. Go to <https://console.firebase.google.com> → **Add project** (for example `coded-huddle`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**.
   Then **Settings → Authorized domains → Add domain** → the site's domain (for example `yousifaldousari.github.io` or your `*.vercel.app` address).
3. **Build → Realtime Database → Create database** (pick a region close to Kuwait, start in **locked mode**).
   Open the **Rules** tab, paste the contents of [`database.rules.json`](database.rules.json), (the admins are `yousif.d@joincoded.com` and `ahmadmaher@joincoded.com`; `@joincoded.com` and `@coded.edu.kw` accounts can write), and click **Publish**.
4. **Project settings (⚙) → Your apps → Web (`</>`)** → register the app and copy the `firebaseConfig` values.
5. Paste them into [`js/config.js`](js/config.js) under `firebase:` (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId`), then commit.
   The badge on the screen changes to green **LIVE**.

> New features (wishes, kudos) use the existing `events` path with new event types, so the rules need no change.

> These Firebase web keys are not secret. Google expects them in the browser. Access is controlled by the database rules, which only let `@joincoded.com` and `@coded.edu.kw` accounts write, and only to their own seat and profile.

> **After each change:** bump the `?v=` tag on the script and style links in `index.html` and `join.html` (for example `?v=20261207`). Browsers keep the old files for up to 10 minutes otherwise, and a phone could still run the old version.

## 3 · Settings (`js/config.js`)

| Setting | What it does |
|---|---|
| `allowedDomains` | Email domains that can sign in: `joincoded.com` (staff) and `coded.edu.kw` (trainees). If you change it, change the same domains in `database.rules.json` and publish the rules again. With more than one domain, the Google account picker shows all accounts. |
| `classroom` | The classroom map (see section 3a). It drives the classroom scene, the seat panel and the phone seat picker. |
| `seats` | Old simple grid (rows, seats per row, aisle). Only used if `classroom.map` is removed. |
| `sceneTimes` | Seconds on the street and in the classroom, e.g. `{ street: 45, classroom: 30 }`. |
| `shortUrl` | A short link shown under the QR code for people who cannot scan. `''` hides it. |
| `classOf` | Banner text for the finale and the story card. |
| `finaleAt` | Optional ISO time to start the finale on its own (no phone or keyboard needed). |
| `currentWeek` / `totalWeeks` | The week progress bar. |
| `demoDay` | Countdown in the top bar. Set it to `''` to hide it. |
| `classYear` | The class year (2026). Used in the top bar after Graduation, the story card and the photo file name. Change `classOf` with it. |
| `graduationAt` | Optional. The countdown switches to Graduation after Demo Day. Default `2026-12-10T18:00:00+03:00`. |
| `roomId` | Change it, or open `index.html?room=new-name`, to start a fresh room. |
| `publicUrl` | Set this if the screen is opened from a different address than the one students should use. |

Arabic and English messages, ticker lines, shout chips, day themes, kudos reasons and the wish blocklist are in [`js/messages.js`](js/messages.js). Arabic speaks to everyone in the polite plural, so it reads the same for everyone.

## 3a · Edit the classroom map

The room is drawn as text in `js/config.js → classroom.map`, one string per row. All rows must be the same length.

```
'#WSSSSSSSSSSW#BBBB#WWW#',   ← wall with windows (W), the screen (S), a whiteboard (B)
'#.DDDD..DDDD.P...cCCCC#',   ← desks (D), a plant (P), coffee machine (c) and counter (C)
'#.hhhh..hhhh..........#',   ← seats (h): this is row A
...
'#################dd####',   ← the door (d) where people walk in
```

| Char | Meaning | Char | Meaning |
|---|---|---|---|
| `#` | wall | `.` | floor |
| `,` | carpet | `~` | rug |
| `D` | desk | `h` | seat |
| `S` | screen (on a wall row) | `B` | whiteboard |
| `W` | window | `d` | door |
| `P` | plant | `C` / `c` | coffee counter / machine |
| `L` | shelf or lockers | `T` | instructor table |
| `X` | column | `K` | sofa |

- **Seat ids are automatic.** Rows of `h` get letters A, B, C… starting from the side named in `front` (`'top'` or `'bottom'`, where the screen is). Seats are numbered 1, 2, 3… from left to right in each row. With the default map this gives A1…F8, the same as before.
- To force an id, add it to `seatIds` as `"mapRow,mapCol": "A1"` (both counted from 0).
- Put a `D` row next to each `h` row, on the screen side. Each seat faces its desk.
- People walk on `. , ~ d h`. Keep a path of floor from the door to every row (an aisle or the side walkway), or new arrivals will jump to their seat instead of walking.
- The phone seat picker and the seat panel on the screen are built from the same map: they show the seat rows and columns, with gaps where the map has an aisle, and a door marker.
- Changing the map after people have picked seats can move or remove seat ids. Do it before the event, or reset the room.
- If you delete `classroom` (or its `map`), the old `seats` grid is used and a simple room is drawn from it.

## 4 · Keyboard on the big screen

| Key | Action |
|---|---|
| **S** | Switch scene now (street ⇄ classroom). A manual switch is kept for at least 20 s. |
| **L** | Lock the current scene (stop the rotation). Press again to unlock. `index.html?scene=class` opens locked on the classroom. |
| **G** | Graduation finale and class photo. Press **G** or **Esc** to leave. |
| **P** | In the finale: retake the photo (new countdown). |
| **K** | Karak break: everyone in the classroom walks to the coffee corner. |
| **X** | Hide the last wish from the Wall of Wishes (moderation). |
| **F** | Full screen: the browser goes full screen and the top bar hides, so the Lab fills the whole display. Press again (or Esc) to come back. A ⛶ button also shows in the top-right corner when the mouse moves. |
| **T** | Hide / show the top bar only |
| **D** | Demo mode: the roster arrives one by one (every 7–13 s), sits down, and the Lab moments start. Press again to clear. Also `index.html?demo` (add `&n=40` for more people, `&fast` to seat them at once). |
| **W** | Fireworks |
| **M** | Sound on / off |
| **H** | Hide or show the panels |
| **A** | Admin panel: all of the above as buttons, plus **Reset room** (clears seats, people, wishes and kudos) |
| **R** | CODED reveal |
| **C** | Constellation (needs at least 2 people in the Lab) |

A **join** switches to the street so the walk-in is seen (unless the scene is locked). The scene name and the time left are shown in the top bar. Phone-free finale: the admin panel button, `index.html?finale`, or `finaleAt` in the config.

**Screen states.** With 0 people the QR code is big and the hero asks "Who's first in?". From 1 person the seat map and live updates appear. From 45 people the QR shrinks to a "Late?" tile, the seat map shows faces only, and only the newest 18 people walk on the street (everyone is still in the classroom).

## 5 · Test without Firebase

Add `?local` to any address (for example `join.html?local`) to use this-browser-only mode even when Firebase is set up.

Open `index.html` in one tab and `join.html` in another tab **of the same browser**. In local mode the two tabs talk to each other, so you can see your avatar walk in.

## Brand assets

- **Logos and course marks** are vectors in `assets/brand/` and in `js/brand.js` (used by the pages and the canvas):
  - `coded-wordmark-white.svg`: the boxed CODED wordmark, traced from the CODED site kit.
  - `coded-mark-white.svg`: the CODED mark (dots and chevron), from `coded.kw/brand/coded-mark.svg`.
  - `ds-mark-white.svg`: the Data Science course mark (bars and sparkles), rebuilt from `coded.kw/logos/bootcamp-logo-ai-data.png`.
  - `cyber-mark-white.svg`: the Cybersecurity course mark (open shield and check), traced from `coded.kw/logos/bootcamp-logo-cybersecurity.png`.
  - In code: `Brand.svg('wordmark' | 'mark' | 'ds' | 'cyber')`, `Brand.emblem('ds' | 'cyber')` (animated glass emblem), `Brand.draw(ctx, name, colour, x, y, height)` on a canvas, or `<span data-brand="wordmark"></span>` in HTML.
- **Font:** CODED TYPE (Arabic and Latin) in `assets/fonts/`.
- **Colours and glass** are tokens in `css/theme.css`: navy `#14243F`, midnight `#00112F`, DS `#C466EF`, Cyber `#2D4BFD` (with the lighter `--cyber-ink #8FA0FF` for text on dark backgrounds), and the glass recipe `--gl`, `--gl-base`, `--gl-edge`, `--gl-sh` (the same as the CODED programme sites).

## Files

```
index.html        big screen
join.html         phone flow
css/              theme.css (shared), screen.css, join.css
js/config.js      ← your settings (including the classroom map)
js/brand.js       CODED wordmark, CODED mark and the DS / Cyber course marks (vector)
js/wow.js         wow moments: arrival card, reveal, emblems, constellation, countdown, full house
css/wow.css, css/finale.css   styles for the wow moments and the finale
js/messages.js    ← Arabic / English wording, day themes, kudos reasons
js/layout.js      reads the classroom map: seat ids, seat chart, path finding
js/pixel.js       pixel sprite engine and Kuwaiti outfits
js/town.js        the street scene (+ shared name tags and speech bubbles)
js/classroom.js   the classroom scene
js/finale.js      the graduation finale and class photo
js/director.js    scene rotation, pixel transition, wish lanterns
js/store.js       data: Firebase (live) or localStorage (local)
js/screen.js      big screen logic
js/join.js        phone logic
vendor/qrcode.js  QR generator (MIT, Kazuhiko Arase)
database.rules.json  Firebase security rules
```

Text uses **CODED TYPE** (assets/fonts, Arabic + Latin, 5 weights). The pixel font and the mono code font are kept on purpose for the game / terminal theme.

All the pixel art is drawn in code. The only image files are the CODED brand marks in `assets/brand/`.

Made with ❤ for CODED. Premium edition by CODED Professionals. كفو عليكم، وبالتوفيق 🚀
