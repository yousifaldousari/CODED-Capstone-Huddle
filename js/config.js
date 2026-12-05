/* =========================================================================
   CODED Capstone Huddle — settings
   Edit this file only. Everything else reads from here.
   ========================================================================= */
window.HUDDLE_CONFIG = {
  // Shown on the big screen and the phone
  eventTitle: 'Capstone Week',
  eventTitleAr: 'أسبوع المشروع النهائي',
  campusName: 'CODED Campus',
  tracks: {
    ds:    { en: 'Data Science',  short: 'Data Science', ar: 'علوم البيانات',   color: '#C466EF', ink: '#D9A3F5', icon: '📊' },
    cyber: { en: 'Cybersecurity', short: 'Cyber', ar: 'الأمن السيبراني', color: '#2D4BFD', ink: '#8FA0FF', icon: '🛡️' },
  },

  // Room id — change it for a fresh session (or open index.html?room=another-id)
  roomId: 'capstone-2026',

  // Bootcamp progress
  totalWeeks: 10,
  currentWeek: 10,
  // Demo Day (ISO date-time, Kuwait time). Leave '' to hide the countdown.
  demoDay: '2026-12-10T10:00:00+03:00',

  // Classroom layout — ONE map drives the big-screen classroom scene, the seat
  // panel on the big screen and the seat picker on the phone.
  // Draw the room as text, one string per row, all rows the same length.
  //   #  wall            .  floor          ,  carpet         ~  rug
  //   D  desk            h  seat (chair)   S  screen (on a wall row)
  //   B  whiteboard      W  window         d  door (where people walk in)
  //   P  plant           C  coffee counter c  coffee machine
  //   L  shelf/lockers   T  instructor table  X  column     K  sofa
  // Seat ids are made automatically: rows of `h` get letters A, B, C… starting
  // from the `front` side (where the screen is: 'top' or 'bottom'), and seats are
  // numbered 1, 2, 3… left to right in each row. A seat looks at the desk next
  // to it, so put each `D` row between the seats and the screen.
  // To force an id, add it to seatIds as "row,col": "A1" (0-based, map row/col).
  // Delete `classroom` (or its map) to fall back to the simple `seats` grid below.
  classroom: {
    front: 'top',
    map: [
      '#WSSSSSSSSSSW#BBBB#WWW#',
      '#.DDDD..DDDD.P...cCCCC#',
      '#.hhhh..hhhh..........#',
      '#.DDDD..DDDD..........#',
      '#.hhhh..hhhh...~~~~~..#',
      '#.DDDD..DDDD...~KKK~..#',
      '#.hhhh..hhhh...~~~~~.P#',
      '#.DDDD..DDDD..........#',
      '#.hhhh..hhhh.........L#',
      '#.DDDD..DDDD.........L#',
      '#.hhhh..hhhh..........#',
      '#.DDDD..DDDD..P.......#',
      '#Phhhh..hhhh.........P#',
      '#################dd####',
    ],
    seatIds: {},
  },

  // Fallback seat grid, used only when classroom.map is missing:
  // rows A..?, seats per row, aisle after this many seats
  seats: { rows: 6, perRow: 8, aisleAfter: 4 },

  // Big screen scenes: seconds on the street, then inside the classroom
  sceneTimes: { street: 45, classroom: 30 },

  // Only these Google email domains can enter.
  allowedDomains: ['joincoded.com'],
  // These emails can reset the room from the big screen (press A on the screen)
  adminEmails: [],

  // Public link of the site. Leave '' to use the address the screen was opened from.
  // Example: 'https://yousifaldousari.github.io/CODED-Capstone-Huddle/'
  publicUrl: '',
  // Short link shown under the QR code for people who can't scan (e.g. 'coded.link/huddle'). '' hides it.
  shortUrl: '',
  // Banner for the graduation finale (key G on the big screen)
  classOf: { en: 'Class of 2026', ar: 'دفعة ٢٠٢٦' },
  // Optional: start the finale by itself at this time (ISO, Kuwait time), e.g. '2026-12-10T13:00:00+03:00'. '' = off.
  finaleAt: '',

  // ---- Firebase (free Spark plan) — makes phones and the big screen talk live,
  // and gives real "Sign in with Google". Paste the web-app config from
  // Firebase console → Project settings → Your apps. Leave apiKey '' for
  // offline "local mode" (everything saved on each device only).
  firebase: {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: '',
    appId: '',
  },
};
