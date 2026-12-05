# CODED · Capstone Huddle — أسبوع المشروع النهائي

A live pixel-art welcome screen for the **Capstone Week** classroom at the new CODED campus, for the **Data Science** and **Cybersecurity** bootcamp graduates.

- **Big screen** (`index.html`): a night-time pixel town in Kuwait, with the CODED campus, Kuwait Towers, Liberation Tower, the Kuwaiti flag, palm trees, cars and fireworks. Arabic and English messages rotate in the middle, a QR code sits on the left and the live seat map is on the right.
- **Phone** (`join.html`): students scan the QR code, sign in with their CODED Google account, build a pixel avatar and pick a seat. Avatar outfits: **dishdasha with ghutra or shemagh**, **suit**, or **abaya with hijab**.
- Each new student **walks onto the screen**, crosses the street into the CODED building, and fireworks go off. Messages they send from the phone appear as speech bubbles over their avatar.
- **Everything is saved on the phone** (avatar, seat, capstone checklist, notes) in the browser's local storage, so a student who comes back the next day finds everything as they left it.

---

## 1 · Put it online (GitHub Pages, about 2 minutes)

1. On GitHub, open the repo, go to **Settings → Pages** and choose **Deploy from a branch → `main` → `/ (root)`** and save.
2. The site will be at `https://yousifaldousari.github.io/CODED-Capstone-Huddle/`.
3. Open that link on the class screen and press **F** to go full screen. The QR code points to the phone page automatically.

Without step 2 below, the site runs in **LOCAL mode** (orange badge). Phones still work and save everything on the phone, but they **can't reach the big screen**. To get the live connection and real Google sign-in, add Firebase.

## 2 · Make it live with Firebase (free, about 10 minutes, one time)

1. Go to <https://console.firebase.google.com> → **Add project** (for example `coded-huddle`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**.
   Then **Settings → Authorized domains → Add domain** → `yousifaldousari.github.io`.
3. **Build → Realtime Database → Create database** (pick a region close to Kuwait, start in **locked mode**).
   Open the **Rules** tab, paste the contents of [`database.rules.json`](database.rules.json), change `ADMIN_EMAIL@joincoded.com` to your email, and click **Publish**.
4. **Project settings (⚙) → Your apps → Web (`</>`)** → register the app and copy the `firebaseConfig` values.
5. Paste them into [`js/config.js`](js/config.js) under `firebase:` (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId`), then commit.
   The badge on the screen changes to green **LIVE**.

> These Firebase web keys are not secret. Google expects them in the browser. Access is controlled by the database rules, which only let `@joincoded.com` accounts write, and only to their own seat and profile.

## 3 · Settings (`js/config.js`)

| Setting | What it does |
|---|---|
| `allowedDomains` | Email domains that can sign in. Default `joincoded.com`. If you change it, also change the domain in `database.rules.json`. |
| `seats` | Rows, seats per row and aisle position, to match the real classroom. |
| `currentWeek` / `totalWeeks` | The week progress bar. |
| `demoDay` | Countdown in the top bar. Set it to `''` to hide it. |
| `roomId` | Change it, or open `index.html?room=new-name`, to start a fresh room. |
| `publicUrl` | Set this if the screen is opened from a different address than the one students should use. |

Arabic and English messages, ticker lines and the quick shout chips are in [`js/messages.js`](js/messages.js).

## 4 · Keyboard on the big screen

| Key | Action |
|---|---|
| **F** | Full screen |
| **D** | Demo mode: 18 pretend students arrive. Good for a rehearsal; press again to clear. You can also open `index.html?demo`. |
| **W** | Fireworks |
| **H** | Hide or show the panels (only the town shows) |
| **A** | Admin panel, including **Reset room** to clear all seats and people (with Firebase, sign in with the admin email from the rules) |

## 5 · Test without Firebase

Open `index.html` in one tab and `join.html` in another tab **of the same browser**. In local mode the two tabs talk to each other, so you can see your avatar walk in.

## Files

```
index.html        big screen
join.html         phone flow
css/              theme.css (shared), screen.css, join.css
js/config.js      ← your settings
js/messages.js    ← Arabic / English wording
js/pixel.js       pixel sprite engine and Kuwaiti outfits
js/town.js        the animated town
js/store.js       data: Firebase (live) or localStorage (local)
js/screen.js      big screen logic
js/join.js        phone logic
vendor/qrcode.js  QR generator (MIT, Kazuhiko Arase)
database.rules.json  Firebase security rules
```

All the pixel art is drawn in code. There are no image files to license.

Made with ❤ for CODED. كفو عليكم، وبالتوفيق يا أبطال 🚀
