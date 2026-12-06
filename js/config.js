/* =========================================================================
   CODED Capstone Huddle — settings
   Edit this file only. Everything else reads from here.
   ========================================================================= */
window.HUDDLE_CONFIG = {
  // Shown on the big screen and the phone
  eventTitle: 'Capstone Week',
  eventTitleAr: 'أسبوع الـ Capstone',
  campusName: 'CODED Campus',
  tracks: {
    ds:    { en: 'Data Science',  short: 'Data Science', ar: 'مسار Data Science', color: '#C466EF', ink: '#D9A3F5', icon: '📊' },
    staff: { en: 'Instructor', ar: 'مدرّب', color: '#FAAC37', icon: '🎓' },
    cyber: { en: 'Cybersecurity', short: 'CyS', ar: 'مسار CyS', color: '#2D4BFD', ink: '#8FA0FF', icon: '🛡️' },
  },

  // Room id — change it for a fresh session (or open index.html?room=another-id)
  roomId: 'capstone-2026',

  // Bootcamp progress
  totalWeeks: 10,
  currentWeek: 10,
  // Demo Day (ISO date-time, Kuwait time). Leave '' to hide the countdown.
  demoDay: '2026-12-10T10:00:00+03:00',
  // Graduation (Thu 10 Dec, 6 PM, Explorer): the top-bar countdown switches to it after Demo Day.
  graduationAt: '2026-12-10T18:00:00+03:00',

  // Classroom layout — ONE map drives the big-screen classroom scene, the seat
  // panel on the big screen and the seat picker on the phone.
  // Draw the room as text, one string per row, all rows the same length.
  //   #  wall            .  floor          ,  carpet         ~  rug
  //   D  desk            h  seat (chair)   S  screen (on a wall row)
  //   B  whiteboard      W  window         d  door (where people walk in)
  //   P  plant           C  coffee counter c  coffee machine
  //   L  shelf/lockers   T  instructor table  X  column     K  sofa
  //   Q  curved glass corner (where the back and side glass walls meet in a curve)
  // Seat ids are made automatically: rows of `h` get letters A, B, C… starting
  // from the `front` side (where the screen is: 'top' or 'bottom'), and seats are
  // numbered 1, 2, 3… left to right in each row. A seat looks at the desk next
  // to it, so put each `D` row between the seats and the screen.
  // To force an id, add it to seatIds as "row,col": "A1" (0-based, map row/col).
  // Delete `classroom` (or its map) to fall back to the simple `seats` grid below.
  classroom: {
    // CODED new campus — the Capstone Lab, drawn from the room sketch:
    // curved glass corner (top-left), glass along the back and left walls, 5 pods
    // (2 at the back, 3 in the middle; chairs on both long sides), the long instructor
    // desk at the front, the class screen on the front wall, and a karak table top-right.
    front: 'bottom',
    curve: 7, // size of the curved glass corner, in tiles (Q tiles = where the glass is)
    map: [
      '########WWWWWWWWWWWWWWWW#',
      '#QQQQQQQ................#',
      '#QQQQ...............cCC.#',
      '#QQ.....................#',
      '#QQ...hDDh...hDDh.......#',
      '#Q....hDDh...hDDh.......#',
      '#Q......................#',
      '#.......................#',
      '#......................P#',
      'W.......................#',
      'W..hDDh...hDDh..hDDh....#',
      'W..hDDh...hDDh..hDDh....#',
      'W......................L#',
      'W......................L#',
      'W.......................#',
      'W.TTTTTTTTTTTT..........#',
      'WP.....................P#',
      '#######SSSSSSSSSSS##dd###',
    ],
    seatIds: {},
  },

  // The trainees of this Capstone Week. On the phone, people tap their name after
  // signing in, so their name, track and default outfit are filled in for them.
  // arFirst: Arabic first name (used when the OG greets them) · g: 'm' | 'f' (default outfit) · tag: name-tag text when first names clash · outfit: optional fixed outfit style (e.g. 'equate')
  roster: [
    // Data Science · Data Science
    { name: 'Ahmad Al-Sawagh', arFirst: 'أحمد', tag: 'Ahmad S.', track: 'ds', g: 'm', outfit: 'equate' },
    { name: 'Ali Eidan', arFirst: 'علي', track: 'ds', g: 'm' },
    { name: 'Omar Alhamad', arFirst: 'عمر', track: 'ds', g: 'm' },
    { name: 'Othman Alenezi', arFirst: 'عثمان', track: 'ds', g: 'm' },
    { name: 'Rawan Alallatti', arFirst: 'روان', track: 'ds', g: 'f' },
    { name: 'Taibah Kandari', arFirst: 'طيبة', track: 'ds', g: 'f' },
    // Cybersecurity · CyS
    { name: 'Ahmad Almael', arFirst: 'أحمد', tag: 'Ahmad M.', track: 'cyber', g: 'm' },
    { name: 'Fahad AlAbdulrazzaq', arFirst: 'فهد', track: 'cyber', g: 'm' },
    { name: 'Heba Alenzi', arFirst: 'هبة', track: 'cyber', g: 'f' },
    { name: 'Hussain Saad', arFirst: 'حسين', track: 'cyber', g: 'm' },
    { name: 'Kareem Elhalawani', arFirst: 'كريم', track: 'cyber', g: 'm' },
    { name: 'Mohammad Morshed', arFirst: 'محمد', track: 'cyber', g: 'm' },
    { name: 'Saood Almutairi', arFirst: 'سعود', track: 'cyber', g: 'm' },
    { name: 'Abdulaziz Alenezi', ar: 'عبدالعزيز العنزي', track: 'cyber', g: 'm' },
    { name: 'Fahad Al-Sabah', ar: 'فهد الصباح', track: 'cyber', g: 'm' },
    { name: 'Yousif AlAbdulrazzaq', ar: 'يوسف العبدالرزاق', track: 'cyber', g: 'm' },
  ],

  // Instructors — always on the big screen (gold name tags), at the instructor desk,
  // walking between the pods, and in the front of the graduation photo.
  // roam: true = walks around checking on everyone instead of sitting at the desk
  // look: style dishdasha | suit | abaya · skin 0 (light) … 3 (deep) · beard none|stubble|full · glasses true|false
  staff: [
    { id: 'staff-ammar', name: 'Dr. Ammar Alhaj Ali', tag: 'Dr. Ammar', of: 'ds',
      role: { en: 'Lead Instructor · Data Science', ar: 'المدرب الرئيسي · Data Science' },
      look: { style: 'suit', skin: 1, main: '#2e3138', head: '#1b1512', accent: '#C466EF', beard: 'full', glasses: true } },
    { id: 'staff-ghareeb', name: 'Ghareeb Thiab', ar: 'غريب ذياب', tag: 'Ghareeb', of: 'cyber',
      role: { en: 'CyS Instructor', ar: 'مدرب الـ CyS' },
      look: { style: 'dishdasha', skin: 2, main: '#f4f4ee', head: '#ffffff', accent: '#141414', beard: 'full' } },
    { id: 'staff-yousif', name: 'Yousif Aldousari', tag: 'Yousif · OG', of: null, roam: true,
      role: { en: 'Operations · The OG', ar: 'العمليات · الـ OG' },
      look: { style: 'dishdasha', skin: 1, main: '#f4f4ee', head: '#ffffff', accent: '#141414', beard: 'stubble' } },
  ],

  // Fallback seat grid, used only when classroom.map is missing:
  // rows A..?, seats per row, aisle after this many seats
  seats: { rows: 6, perRow: 8, aisleAfter: 4 },

  // Big screen. mode 'lab': the Lab (inside the room) stays on screen 24/7 and the
  // street lobby only plays as an intro when the screen opens. mode 'rotate': street ↔ Lab.
  screen: { mode: 'lab', introSeconds: 14, dailyReloadAt: '04:00', lateAfter: '09:30', lateUntil: '13:00' }, // first scan of the day between these times → «أهلاً بالمتأخر 😄»
  // Soft arcade sounds (made in the browser, no files). The big screen needs one click or key
  // press after opening before browsers allow sound. ambience = a quiet chime now and then.
  sound: { enabled: true, volume: 0.5, ambience: true },
  // used by mode 'rotate' (and how long the street stays if you press S in 'lab' mode)
  sceneTimes: { street: 45, classroom: 30 },

  // Only these Google email domains can enter: staff (joincoded.com) and trainees (coded.edu.kw).
  // If you change it, change the same domains in database.rules.json.
  allowedDomains: ['joincoded.com', 'coded.edu.kw'],
  // These emails can reset the room from the big screen (press A on the screen)
  adminEmails: ['yousif.d@joincoded.com', 'ahmadmaher@joincoded.com'],

  // Public link of the site. Leave '' to use the address the screen was opened from.
  // Example: 'https://yousifaldousari.github.io/CODED-Capstone-Huddle/'
  publicUrl: 'https://cys-ds-capstone.vercel.app/', // the QR always leads here, wherever the screen is opened
  // Short link shown under the QR code for people who can't scan (e.g. 'coded.link/huddle'). '' hides it.
  shortUrl: '',
  // Banner for the graduation finale (key G on the big screen)
  // The class year: used in labels, the story card and the photo file name. Change classOf with it.
  classYear: 2026,
  classOf: { en: 'CODED Graduates 2026', ar: 'خريجين كودد ٢٠٢٦' },
  // Optional: start the finale by itself at this time (ISO, Kuwait time), e.g. '2026-12-10T13:00:00+03:00'. '' = off.
  finaleAt: '',

  // ---- Firebase (free Spark plan) — makes phones and the big screen talk live,
  // and gives real "Sign in with Google". Paste the web-app config from
  // Firebase console → Project settings → Your apps. Leave apiKey '' for
  // offline "local mode" (everything saved on each device only).
  firebase: {
    apiKey: 'AIzaSyDhrqG66ylEQreIm0ayCm2CFpaKgpEfTiY',
    authDomain: 'coded-capstone-huddle.firebaseapp.com',
    databaseURL: 'https://coded-capstone-huddle-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'coded-capstone-huddle',
    appId: '1:602912006510:web:cea56351cd82d2ad96a17f',
  },
};
