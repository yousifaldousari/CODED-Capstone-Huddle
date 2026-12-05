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
    { tag: '// data_science × cybersecurity', ar: 'Data Science × CyS', en: 'Two tracks. One cohort. One finish line.', code: 'model.fit(ideas); firewall.protect(dreams);' },
    { tag: '// thanks.exe', ar: 'يعطيكم العافية على تعبكم', en: 'Thank you for all your hard work.', code: 'effort++; skills += Infinity;' },
    { tag: '// growth_curve', ar: 'ما شاء الله عليكم… الفرق واضح', en: 'Your learning curve only goes up.', code: 'plt.plot(weeks, skills)  # ↗ no plateau' },
    { tag: '// p_value < 0.05', ar: 'تعبكم مو صدفة', en: 'Your progress is statistically significant.', code: 'assert p_value < 0.05  # not luck' },
    { tag: '// exception_handling', ar: 'كل غلطة علّمتكم شي', en: 'Every bug you fixed made you stronger.', code: 'except Exception as e: learn(e)' },
    { tag: '// mindset', ar: 'لا تيأسون… الكود بيشتغل', en: "Don't give up. It will compile.", code: 'try { again(); } finally { succeed(); }' },
    { tag: '// cohort.merge()', ar: 'دخلنا غُرب… وطلعنا عائلة', en: 'We walked in as strangers. We leave as family.', code: 'cohort = pd.concat(everyone)  # nobody dropped' },
    { tag: '// access: granted', ar: 'الأبواب مفتوحة لكم', en: 'Access granted: your next chapter starts now.', code: 'chmod +x future.sh && ./future.sh' },
    { tag: '// demo_day: Thu 10 Dec', ar: 'الـ Demo Day الخميس ١٠ ديسمبر… وروا الكويت شنو سويتوا', en: 'Demo Day is Thursday 10 December. Show Kuwait what you built.', code: 'demo.run({ confidence: 100 })' },
    { tag: '// release', ar: 'هالأسابيع ما تنتسى', en: 'These ten weeks were CODED to last.', code: 'git tag -a v1.0 -m "graduated 🎓"' },
    { tag: '// good_luck', ar: 'الله يوفقكم ويسهّل عليكم', en: 'Good luck. Go build Kuwait’s future.', code: 'nmap -p- --open your_future  # every port open' },
    { tag: '// welcome', ar: 'هلا والله بالدفعة', en: 'Welcome to the new campus.', code: 'cd ~/coded/new-campus && ./capstone.sh' },
  ],
  ticker: [
    'كفو! · You crushed it', 'يعطيكم العافية · Thank you for every effort', 'تستاهلون · You deserve it', 'شدّوا حيلكم · Keep going',
    'عساكم عالقوة · More power to you', 'ما قصّرتوا · You gave it everything', 'باقي شوي · Almost there', 'الكويت تستاهل · Kuwait deserves it', 'الثروة الياية على الكود · The next wealth is code',
    'Data Science × Cybersecurity', 'git push origin dreams', 'model.accuracy → 💯', 'firewall: ON · fear: OFF',
    '١٠ أسابيع من الإنجاز · 10 weeks of progress', 'ركّزوا وخلّصوا · Focus & finish', 'طلّعوه · Ship it 🚀',
    'دفعة وحدة · One cohort', 'الله يوفقكم · Best of luck', 'Demo Day: الخميس ١٠ ديسمبر · Thursday 10 December 🎤', 'Officially Data Scientists · رسمياً Data Scientists 📊', 'وين الـ CyS؟ · CyS, where you at? 🛡️',
  ],
  // quick chips — they pop up as speech bubbles on the big screen (keep them short)
  shouts: ['كفو! 🔥', 'يلا شباب خلصنا 🎓', 'وين الـ CyS؟ 🛡️', 'Officially Data Scientists 📊', 'Demo Day · Thu 10 Dec 🎤', 'تستاهلون ❤', 'ما قصّرتوا 🙌', 'شدّوا حيلكم', 'عساكم عالقوة', 'Ship it 🚀', 'It compiles! ✅', 'Model trained 📈', 'Firewall up 🛡️', 'Bug fixed 🐛✔', 'أحد يبي قهوة؟ ☕'],
  // Cybersecurity trainees see these instead (the banter goes both ways)
  shoutsCyber: { 'وين الـ CyS؟ 🛡️': 'وين الـ Data Science؟ 📊', 'Officially Data Scientists 📊': 'Officially Ethical Hackers 🛡️' },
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
      challenge: { ar: 'بدّلوا الـ Demo مع الجيران: كل فريق يطلع ملاحظة وحدة تحسّن مشروع الثاني', en: 'Swap demos with the next team. Each team gives one fix that would make the other project better.' },
      phone: { type: 'journey', ar: 'أول سطر كتبته بكودد… وآخر سطر اليوم', en: 'My first line of code at CODED… and my latest one.' },
    },
    {
      dow: 2, date: '2026-12-08', tag: '// day_3: story.render()',
      ar: 'يوم القصة', en: 'Story day',
      challenge: { ar: 'Pitch ٦٠ ثانية: Problem ← Solution ← Impact', en: '60-second pitch: problem → solution → impact.' },
      phone: { type: 'kudos', ar: 'اشكروا مدربكم على هالأسابيع', en: 'Thank your instructors for these weeks.' },
    },
    {
      dow: 3, date: '2026-12-09', tag: '// day_4: rehearsal --final',
      ar: 'آخر Rehearsal', en: 'Final rehearsal',
      challenge: { ar: 'Rehearsal كامل مع التوقيت، وفيديو احتياطي للـ Demo', en: 'Full timed run-through, and record a backup video of the demo.' },
      phone: { type: 'wish', ar: 'رسالة للدفعة: شنو تبون تقولون لهم؟', en: 'A message to the cohort: what do you want them to hear?' },
    },
    {
      dow: 4, date: '2026-12-10', tag: '// day_5: demo_day.launch() 🎓',
      ar: 'Demo Day والتخرّج', en: 'Demo Day & graduation',
      challenge: { ar: 'كل الدفعة بصورة وحدة 📸', en: 'The whole cohort in one photo 📸' },
      phone: { type: 'capsule', ar: 'رسالة لنفسكم بعد سنة', en: 'A letter to yourself, one year from now.' },
    },
  ],
  // Kudos reasons (phone → big screen). Keys are sent, so keep them short and stable.
  kudos: [
    { key: 'learn', ar: 'علّمتنا شي جديد 💡',  en: 'Taught us something new 💡' },
    { key: 'thanks', ar: 'ما قصّرت 🙏',         en: 'Thank you for everything 🙏' },
    { key: 'clear', ar: 'شرحك واضح 🎯',         en: 'Crystal-clear sessions 🎯' },
    { key: 'mood',  ar: 'يعطيك العافية 💪',     en: 'Kept us going 💪' },
  ],
  // Starters for the Wall of Wishes card
  wishStarters: ['ما راح أنسى…', 'شكراً لـ…', 'بالتوفيق لـ…'],
  // Words the screen will not show on the Wall of Wishes (lower-case, partial match)
  blocklist: ['fuck', 'shit', 'bitch', 'كلب', 'حمار'],

  // The OG (staff with roam: true) walks desk to desk and checks in
  // ---- Lab life: short, calm moments from the real course content (CODED App syllabus).
  // Played on the Lab screen between trainees of the SAME track and the SAME gender only, one line at a time.
  // Roles: 0 = the one who starts; 1, 2 = people next to them. [[1, 2], '…'] = both say it.
  // fx: 'chart' (a little bar chart pops up), 'flag' (a CTF flag pops up), 'report' (a 📝 flies 0 → 2), 'shield', 'root'
  scenes: {
    ds: [
      { fx: 'chart', label: '94%', lines: [[0, 'الـ model مالي وصل 94% 🎯'], [1, 'مبروك! 👏 كفو'], [2, '94%؟ 🤔 أكيد فيه overfitting'], [0, 'أدري… اختبرته على الـ train data 😅'], [[1, 2], '😂😂'], [0, 'خلاص، test set من جديد 🔁']] },
      { fx: 'chart', label: '99%', lines: [[0, 'Accuracy = 99% 😎'], [1, 'Imbalanced data؟ شوف الـ F1 😏'], [0, '…F1 = 0.41 😶'], [1, 'SMOTE وتوكّل 😂'], [0, '😂 صج'] ] },
      { fx: 'chart', label: 'RAG', lines: [[0, 'الـ RAG agent جاوب صح من أول مرة 🤖'], [1, 'إن شاء الله يسويها بالـ Demo Day بعد 🤞'], [0, 'إن شاء الله 😂']] },
      { fx: 'chart', label: 'YOLO', lines: [[0, 'YOLO لقى كل السيارات بالصورة 🚗🚗'], [1, 'حتى اللي بالبوستر؟ 😄'], [0, 'حتى القطو 🐈 😂']] },
      { fx: 'chart', label: 'loss', lines: [[0, 'خلّصت fine-tuning لـ BERT 🧠'], [1, 'شلون الـ loss؟'], [0, 'نازل نازل 📉'], [1, '👌 حلو']] },
      { fx: 'chart', label: 'GPU', lines: [[0, 'الـ training باقي له 3 ساعات ⏳'], [1, 'شغّله على GPU ⚡'], [0, 'هذا وهو على الـ GPU 😅'], [1, '😂😂']] },
      { fx: 'chart', label: 'k=3', lines: [[0, 'الـ clusters طلعت 3 بالضبط 🎯'], [1, 'الـ Elbow method قالها 👍']] },
      { fx: 'chart', label: 'p<.05', lines: [[0, 'p-value = 0.03 ✅'], [1, 'Significant! 📊 نكمل']] },
      { fx: 'chart', label: 'R²', lines: [[0, 'R² = 0.87 للـ regression 📈'], [1, 'Feature engineering سوّت فرق 👌']] },
    ],
    cyber: [
      { fx: 'flag', lines: [[0, '🚩 لقيت الـ flag!'], [1, 'كفو! 👏'], [2, 'أرسله لي نكتبه بالـ report 📝'], [0, 'أرسلته ✅ مع الـ screenshots']], report: [0, 2] },
      { fx: 'flag', lines: [[0, '🚩 FLAG{c0d3d_2026}'], [1, 'أرسله لي نوثقه بالـ report 📝'], [0, 'أرسلته ✅']], report: [0, 1] },
      { fx: 'root', lines: [[0, 'صرت root 😎 #'], [1, 'Linux PrivEsc؟ أي طريقة؟'], [0, 'SUID binary 😉'], [1, '🔥 نوثقها بالـ report']] },
      { fx: 'shield', lines: [[0, 'Splunk طلّع الـ attacker IP 🔎'], [1, 'ممتاز، نسوي block 🛡️'], [0, 'وحطيت detection rule ✅']] },
      { fx: 'shield', lines: [[0, 'هذا الإيميل phishing 🎣'], [1, 'شيّكت الـ headers؟'], [0, 'SPF fail ❌ أكيد phishing'], [1, 'نكتب الـ report 📝']] },
      { fx: 'root', lines: [[0, 'nmap طلّع 3 ports مفتوحة 🔓'], [1, 'وحدة منها 8080 🤔'], [0, 'نبدأ enumeration 🕵️']] },
      { fx: 'flag', lines: [[0, 'الـ hash طلع MD5 😅'], [1, 'انكسر بثانية 😂'], [0, '🚩 flag جاهز']] },
      { fx: 'shield', lines: [[0, 'الـ malware يتصل على C2 📡'], [1, 'نعزل الجهاز فوراً 🛡️'], [0, 'تم ✅ الـ incident report جاهز']] },
      { fx: 'shield', lines: [[0, 'Ghost in the Logs 👻 لقيته'], [1, 'MITRE T1059 ✅ حلو']] },
    ],
  },
  // one person, working quietly (shown now and then, a few seconds)
  solo: {
    ds: ['df.dropna() 🧹', 'Train / Test split ✂️', 'الـ confusion matrix واضحة ✅', 'Hyperparameter tuning ⏳', 'Hugging Face 🤗 model loaded', 'جالس أنظّف الـ data 🧽', 'Cross-validation 5 folds 🔁', 'Time series forecast 📈', 'Prompt + RAG 🧩', 'pip install … ⏳'],
    cyber: ['nmap -sV … ⏳', 'Wireshark مفتوح 🦈', 'جالس أكتب الـ report 📝', 'hashcat شغّال 🔐', 'Burp: intercept ✋', 'MITRE ATT&CK mapping 🗺️', 'Splunk query 🔎', 'Memory forensics 🧠', 'gobuster … ⏳', 'Active Directory enum 🏢'],
  },

  // Arriving after screen.lateAfter: a friendly joke from the OG, and the latecomer answers
  late: { m: 'أهلاً بالمتأخر 😄', f: 'أهلاً بالمتأخرة 😄', replies: ['الدائري الرابع زحمة 😅', 'الزحمة! 🚗🚗', 'سامحونا 😅 جيت ركض', 'الكرك أخّرني ☕😅'] },
  // Instructors walk to their own track's trainees: Dr. Ammar → capstone advice, Ghareeb → hacking techniques
  advice: {
    ds: ['ابدوا بـ baseline بسيط، بعدين عقّدوا 👌', 'الـ test set لا تلمسونه لين النهاية 🔒', 'شيّكوا على data leakage قبل الـ Demo 🔍', 'الـ Demo: Problem ← Data ← Result 🎤', 'اشرحوا ليش اخترتوا هالـ metric 📊', 'Cross-validation يعطيكم رقم تعتمدون عليه 🔁', 'حطوا confusion matrix بالـ Demo ✅', 'رتبوا الـ notebook، markdown لكل خطوة 📝', 'Feature importance تقنع اللجنة 💡', 'جرّبوا الـ model على data جديدة قبل الـ Demo 🧪'],
    cyber: ['جرّبتوا linpeas للـ PrivEsc؟ 🐧', 'nmap -sC -sV أول، بعدين fuzzing 🔎', 'SUID binaries؟ GTFOBins صديقكم 😉', 'screenshot لكل flag للـ report 📸', 'IDOR؟ غيّروا الـ ID بالـ Burp Repeater 🔁', 'حددوا نوع الـ hash قبل hashcat 🔐', 'بالـ Splunk ابدوا من الـ timeline ⏱️', 'Recon زين = نص الشغل 🕵️', 'Kerberoasting بالـ AD، جرّبوه بالـ lab 🏢', 'MITRE ATT&CK رتّبوا فيه الـ findings 🗺️'],
    replies: ['تم 👍', 'إن شاء الله 🙏', 'فكرة حلوة 💡', 'جاري التجربة ⏳', 'يعطيك العافية 🙏', 'صح! ما انتبهنا 👀'],
  },
  og: {
    // {name} = the person's first name in Arabic
    any: ['شلون أموركم؟', 'إن شاء الله ما ناقصكم شي؟', 'قاصركم شي؟', 'شلون الأمور؟ عساها طيبة', 'يعطيكم العافية'],
    m: ['هلا بالحبيب، أمورك طيبة؟', 'ها {name}، أمورك طيبة؟', 'هلا {name}، شلونك؟ عساك طيب', 'ها {name}، ناقصك شي؟', 'ها {name}، شلون الـ Capstone؟'],
    f: ['ها {name}، أمورج طيبة؟', 'هلا {name}، شلونج؟ عساج طيبة', 'ها {name}، ناقصج شي؟', 'ها {name}، شلون الـ Capstone؟'],
    replies: ['الحمدلله تمام 👍', 'كل شي طيب!', 'ماشية الأمور 💪', 'باقي شوي ونسلّم!', 'تمام التمام ✅', 'يعطيك العافية 🙏', 'ما قصّرتوا 🙏', 'إي والله قهوة ☕'],
  },

};
