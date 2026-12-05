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
    ds:    { en: 'Data Science',  ar: 'علوم البيانات',   color: '#C466EF', icon: '📊' },
    cyber: { en: 'Cybersecurity', ar: 'الأمن السيبراني', color: '#2D9BFD', icon: '🛡️' },
  },

  // Room id — change it for a fresh session (or open index.html?room=another-id)
  roomId: 'capstone-2026',

  // Bootcamp progress
  totalWeeks: 10,
  currentWeek: 10,
  // Demo Day (ISO date-time, Kuwait time). Leave '' to hide the countdown.
  demoDay: '2026-12-10T10:00:00+03:00',

  // Classroom seat layout: rows A..?, seats per row, aisle after this many seats
  seats: { rows: 6, perRow: 8, aisleAfter: 4 },

  // Only these Google email domains can enter.
  allowedDomains: ['joincoded.com'],
  // These emails can reset the room from the big screen (press A on the screen)
  adminEmails: [],

  // Public link of the site. Leave '' to use the address the screen was opened from.
  // Example: 'https://yousifaldousari.github.io/CODED-Capstone-Huddle/'
  publicUrl: '',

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
