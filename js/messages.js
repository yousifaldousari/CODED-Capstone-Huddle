/* =========================================================================
   Words on the screen — Arabic (Kuwaiti) + English + a line of code.
   Arabic speaks to everyone in the polite plural (gender-neutral).
   Add, remove or reorder freely.
   ========================================================================= */
window.HUDDLE_MESSAGES = {
  hero: [
    { tag: '// capstone_week.init()', ar: 'كفو عليكم!', en: 'You crushed it.', code: 'git commit -m "10 weeks of hard work ✔"' },
    { tag: '// weeks: 10/10', ar: 'عشرة أسابيع… ووصلنا لخط النهاية', en: '10 weeks are coming to an end.', code: 'while (!demoDay) { keepGoing(); }' },
    { tag: '// you.deserve(it)', ar: 'تستاهلون كل خير', en: 'You deserve every bit of this.', code: 'return effort * heart;' },
    { tag: '// motivation.load()', ar: 'شدّوا حيلكم… باقي شوي', en: 'Keep going. The finish line is right there.', code: 'for (const day of capstoneWeek) push(day);' },
    { tag: '// support.send()', ar: 'عساكم عالقوة', en: 'More power to you.', code: 'sudo make it_happen' },
    { tag: '// kuwait.builders++', ar: 'هذا مو مجرد تخرج… هذا الكويت تكسب بناة جدد', en: "This isn't just a graduation. Kuwait is gaining new builders.", code: 'kuwait.builders.push(...you)' },
    { tag: '// capital_of_tech', ar: 'كل واحد فيكم جزء من قصة الكويت كعاصمة للتقنية', en: "Every one of you is part of Kuwait's tech capital story.", code: 'const future = CODED(kuwait);' },
    { tag: '// next_wealth', ar: 'الكويت بنت ثروتها على النفط… والثروة الياية على الكود', en: 'Kuwait built its wealth on oil. The next wealth is built on code.', code: "assert 'oil' < 'code'  # the next chapter" },
    { tag: '// lead.not_follow', ar: 'الكويت ما تحتاج تابعين… تحتاج قادة', en: "Kuwait doesn't need followers. It needs leaders.", code: 'role = "leader"  # not follower' },
    { tag: '// data_science × cybersecurity', ar: 'علوم البيانات × الأمن السيبراني', en: 'Two tracks. One cohort. One finish line.', code: 'model.fit(ideas); firewall.protect(dreams);' },
    { tag: '// thanks.exe', ar: 'يعطيكم العافية على كل سهرة', en: 'Thank you for every late night.', code: 'coffee++; sleep--; skills += Infinity;' },
    { tag: '// growth_curve', ar: 'ما شاء الله عليكم… الفرق واضح', en: 'Your learning curve only goes up.', code: 'plt.plot(weeks, skills)  # ↗ no plateau' },
    { tag: '// p_value < 0.05', ar: 'تعبكم مو صدفة', en: 'Your progress is statistically significant.', code: 'assert p_value < 0.05  # not luck' },
    { tag: '// exception_handling', ar: 'كل غلطة علّمتكم شي', en: 'Every bug you fixed made you stronger.', code: 'except Exception as e: learn(e)' },
    { tag: '// mindset', ar: 'لا تيأسون… الكود بيشتغل', en: "Don't give up. It will compile.", code: 'try { again(); } finally { succeed(); }' },
    { tag: '// cohort.merge()', ar: 'دخلنا غُرب… وطلعنا عائلة', en: 'We walked in as strangers. We leave as family.', code: 'cohort = pd.concat(everyone)  # nobody dropped' },
    { tag: '// access: granted', ar: 'الأبواب مفتوحة لكم', en: 'Access granted: your next chapter starts now.', code: 'chmod +x future.sh && ./future.sh' },
    { tag: '// demo_day: Thu 10 Dec', ar: 'يوم العرض الخميس ١٠ ديسمبر… وروا الكويت شنو سويتوا', en: 'Demo Day is Thursday 10 December. Show Kuwait what you built.', code: 'demo.run({ confidence: 100 })' },
    { tag: '// release', ar: 'هالأسابيع ما تنتسى', en: 'These ten weeks were CODED to last.', code: 'git tag -a v1.0 -m "graduated 🎓"' },
    { tag: '// good_luck', ar: 'الله يوفقكم ويسهّل عليكم', en: 'Good luck. Go build Kuwait’s future.', code: 'nmap -p- --open your_future  # every port open' },
    { tag: '// welcome', ar: 'هلا والله بالدفعة', en: 'Welcome to the new campus.', code: 'cd ~/coded/new-campus && ./capstone.sh' },
  ],
  ticker: [
    'كفو! · You crushed it', 'يعطيكم العافية · Thank you for every effort', 'تستاهلون · You deserve it', 'شدّوا حيلكم · Keep going',
    'عساكم عالقوة · More power to you', 'ما قصّرتوا · You gave it everything', 'باقي شوي · Almost there', 'الكويت تستاهل · Kuwait deserves it', 'الثروة الياية على الكود · The next wealth is code',
    'Data Science × Cybersecurity', 'git push origin dreams', 'model.accuracy → 💯', 'firewall: ON · fear: OFF',
    '١٠ أسابيع من الإنجاز · 10 weeks of progress', 'ركّزوا وخلّصوا · Focus & finish', 'طلّعوه · Ship it 🚀',
    'دفعة وحدة · One cohort', 'الله يوفقكم · Best of luck', 'يوم العرض: الخميس ١٠ ديسمبر · Demo Day: Thursday 10 December 🎤', 'Officially Data Scientists · رسمياً علماء بيانات 📊', 'وين السايبر؟ · Cyber, where you at? 🛡️',
  ],
  // quick chips — they pop up as speech bubbles on the big screen (keep them short)
  shouts: ['كفو! 🔥', 'يلا شباب خلصنا 🎓', 'وين السايبر؟ 🛡️', 'Officially Data Scientists 📊', 'Demo Day · Thu 10 Dec 🎤', 'تستاهلون ❤', 'ما قصّرتوا 🙌', 'شدّوا حيلكم', 'عساكم عالقوة', 'Ship it 🚀', 'It compiles! ✅', 'Model trained 📈', 'Firewall up 🛡️', 'Bug fixed 🐛✔', 'أحد يبي قهوة؟ ☕'],
  // Cybersecurity trainees see these instead (the banter goes both ways)
  shoutsCyber: { 'وين السايبر؟ 🛡️': 'وين الداتا؟ 📊', 'Officially Data Scientists 📊': 'Officially Ethical Hackers 🛡️' },
  // used as "<welcome> يا <name>!" and as a speech bubble — Arabic only, must read well before a name
  welcomes: ['هلا والله', 'يا هلا', 'حيّ الله', 'هلا وغلا', 'منوّرين', 'أهلاً وسهلاً'],

  // Capstone Week themes — index = JS weekday in Asia/Kuwait (0 = Sunday … 4 = Thursday).
  // Fri/Sat: fall back to days[0] or hide the strip.
  days: [
    {
      dow: 0, date: '2026-12-06', tag: '// day_1: scope.lock()',
      ar: 'نثبّت الأساس', en: 'Lock it in',
      challenge: { ar: 'اشرحوا مشروعكم بجملة وحدة لزميل ما يعرفه', en: 'Explain your project in one sentence to someone outside your team.' },
      phone: { type: 'shout', ar: 'مشروعي بجملة وحدة…', en: 'My project in one sentence…' },
    },
    {
      dow: 1, date: '2026-12-07', tag: '// day_2: build() && break()',
      ar: 'نبني… ونختبر', en: 'Build it. Test it.',
      challenge: { ar: 'بدّلوا العرض مع الجيران: كل فريق يطلع ملاحظة وحدة تحسّن مشروع الثاني', en: 'Swap demos with the next team. Each team gives one fix that would make the other project better.' },
      phone: { type: 'journey', ar: 'أول سطر كتبته بكودد… وآخر سطر اليوم', en: 'My first line of code at CODED… and my latest one.' },
    },
    {
      dow: 2, date: '2026-12-08', tag: '// day_3: story.render()',
      ar: 'يوم القصة', en: 'Story day',
      challenge: { ar: 'عرض ٦٠ ثانية: المشكلة ← الحل ← الأثر', en: '60-second pitch: problem → solution → impact.' },
      phone: { type: 'kudos', ar: 'منو ساعدكم هالأسبوع؟ أرسلوا له شكر', en: 'Who helped you this week? Send them kudos.' },
    },
    {
      dow: 3, date: '2026-12-09', tag: '// day_4: rehearsal --final',
      ar: 'البروفة الأخيرة', en: 'Final rehearsal',
      challenge: { ar: 'بروفة كاملة مع التوقيت، وفيديو احتياطي للعرض', en: 'Full timed run-through, and record a backup video of the demo.' },
      phone: { type: 'wish', ar: 'رسالة للدفعة: شنو تبون تقولون لهم؟', en: 'A message to the cohort: what do you want them to hear?' },
    },
    {
      dow: 4, date: '2026-12-10', tag: '// day_5: demo_day.launch() 🎓',
      ar: 'يوم العرض والتخرّج', en: 'Demo Day & graduation',
      challenge: { ar: 'كل الدفعة بصورة وحدة 📸', en: 'The whole cohort in one photo 📸' },
      phone: { type: 'capsule', ar: 'رسالة لنفسكم بعد سنة', en: 'A letter to yourself, one year from now.' },
    },
  ],
  // Kudos reasons (phone → big screen). Keys are sent, so keep them short and stable.
  kudos: [
    { key: 'bug',   ar: 'ساعدني بالـ bug 🐛', en: 'Helped me with a bug 🐛' },
    { key: 'learn', ar: 'علّمني شي جديد 💡',  en: 'Taught me something new 💡' },
    { key: 'mood',  ar: 'رفع معنوياتي ☀️',    en: 'Lifted my spirits ☀️' },
    { key: 'team',  ar: 'أفضل زميل فريق 🤝',  en: 'Best teammate 🤝' },
  ],
  // Starters for the Wall of Wishes card
  wishStarters: ['ما راح أنسى…', 'شكراً لـ…', 'بالتوفيق لـ…'],
  // Words the screen will not show on the Wall of Wishes (lower-case, partial match)
  blocklist: ['fuck', 'shit', 'bitch', 'كلب', 'حمار'],

  // The OG (staff with roam: true) walks desk to desk and checks in
  og: {
    // {name} = the person's first name in Arabic
    any: ['شلون أموركم؟', 'إن شاء الله ما ناقصكم شي؟', 'قاصركم شي؟', 'شلون الأمور؟ عساها طيبة', 'يعطيكم العافية'],
    m: ['هلا بالحبيب، أمورك طيبة؟', 'ها {name}، أمورك طيبة؟', 'هلا {name}، شلونك؟ عساك طيب', 'ها {name}، ناقصك شي؟', 'ها {name}، شلون المشروع؟'],
    f: ['ها {name}، أمورج طيبة؟', 'هلا {name}، شلونج؟ عساج طيبة', 'ها {name}، ناقصج شي؟', 'ها {name}، شلون المشروع؟'],
    replies: ['الحمدلله تمام 👍', 'كل شي طيب!', 'ماشية الأمور 💪', 'باقي شوي ونسلّم!', 'تمام التمام ✅', 'يعطيك العافية 🙏', 'ما قصّرتوا 🙏', 'إي والله قهوة ☕'],
  },

  // Requests between trainees, sent like an API call: POST /<path> → reply with a status code
  invites: [
    { key: 'grad', path: '/ceremony', ar: 'تيي معاي حفل التخرج؟ 🎓', en: 'Coming to the graduation ceremony with me?' },
    { key: 'lunch', path: '/lunch', ar: 'نتغدى سوا بعد العرض؟ 🍽️', en: 'Lunch together after Demo Day?' },
    { key: 'rehearse', path: '/rehearse', ar: 'نتمرن على العرض سوا؟ 🎤', en: 'Rehearse our demo together?' },
    { key: 'karak', path: '/karak', ar: 'كرك؟ ☕', en: 'Karak break?' },
    { key: 'photo', path: '/photo', ar: 'نتصور سوا؟ 📸', en: 'Photo together?' },
    { key: 'connect', path: '/connect', ar: 'نتواصل باللينكدإن؟ 🤝', en: 'Connect on LinkedIn?' },
  ],
  replies: [
    { code: 200, en: 'OK', ar: 'أكيد! ✅', color: '#31CC66', sfx: 'ok' },
    { code: 202, en: 'Accepted', ar: 'إن شاء الله 🤲', color: '#FAAC37', sfx: 'maybe' },
    { code: 429, en: 'Too Busy', ar: 'خلها بعدين 😅', color: '#F72961', sfx: 'busy' },
  ],
};
