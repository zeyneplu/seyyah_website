/* ==========================================================================
   SEYYAH SOCIETY — SITE CONTENT
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit for day-to-day updates.
   Save → refresh the page → done.

   Rules of thumb:
   • Every entry is an object { ... } inside a list [ ... ], separated by commas.
   • Text goes inside "double quotes". If your text contains " write \" instead.
   • Dates are "YYYY-MM-DD" (e.g. "2027-02-14"). Times are "HH:MM-HH:MM" in
     24-hour format (e.g. "18:00-21:00"). Past/upcoming is worked out automatically.
   • Run `node scripts/check-content.mjs` to catch typos before you push.

   Lines marked TODO need real information from the board.
   ========================================================================== */

window.SEYYAH = {
  site: {
    name: "Seyyah Society",
    greeting: { arabic: "السَّلَامُ عَلَيْكُمْ", meaning: "Peace be upon you" },
    // Instagram bio, word for word.
    bio: "An exclusive club for Muslim women, offering a supporting space for meaningful dialogue and fun activities.",
    location: "MCE Youth · Dallas",
    definition: "seyyah (n.) — traveler", // explains the boat in our logo
    instagram: "https://www.instagram.com/seyyah.society/",
    // The public address of this website (GitHub Pages). Emails use it for links and the logo.
    url: "https://zeyneplu.github.io/seyyah_website/",
    // TODO: paste the FULL Google Form link from the Instagram bio here.
    joinUrl: "https://www.instagram.com/seyyah.society/",
    email: "", // optional — leave "" to hide
    locale: "en-US",
  },

  // The banner under the hero — words from our own post.
  motto: ["Good food", "kind people", "brighter days"],

  // "A space for sisters" — the three parts of our bio.
  pillars: [
    {
      icon: "🤍",
      title: "Sisterhood & support",
      text: "A safe, warm space where every sister is welcomed, heard and cared for.",
      examples: ["Welcome brunch", "Iftars at a sister's house", "Summer camp"],
    },
    {
      icon: "🌙",
      title: "Meaningful dialogue",
      text: "Faith-centred conversations that bring insight, goodness and a call to action.",
      examples: ["Nights of Wisdom", "Halaqas", "Reading circles"],
    },
    {
      icon: "🎨",
      title: "Fun activities",
      text: "Because joy is part of faith — we paint, picnic, celebrate and laugh together.",
      examples: ["Painting nights", "Eid parties", "Galentine's tea"],
    },
  ],

  // Instagram-style highlights. Each slide is one "story" screen.
  // TODO (Q7 in context/REQUIREMENTS.md): review the wording with the board.
  highlights: [
    {
      title: "Nights of Wisdom",
      cover: "🌙",
      slides: [
        { heading: "Nights of Wisdom", text: "Our biweekly meeting — an evening of reflection and meaningful dialogue among sisters." },
        { heading: "Why we gather", text: "To learn together, ask honest questions, and leave a little wiser and a lot closer." },
      ],
    },
    {
      title: "Ramadan Special",
      cover: "🏮",
      slides: [
        { heading: "Iftar & halaqa", text: "We break our fast together at a sister's house, followed by our halaqa." },
        { heading: "Ramadan Streets", text: "Iftar and activities afterwards — bring your family and friends." },
        { heading: "Itikaf night", text: "On Laylat al-Qadr we spend the whole night with halaqa, Qur'an, taraweeh, duas and prayers." },
      ],
    },
    {
      title: "Celebrations",
      cover: "🌸",
      slides: [
        { heading: "Eid", text: "Eid parties and picnics with games, desserts and a small gift exchange (max $10)." },
        { heading: "Mawlid al-Nabi", text: "Celebrating the birth of the Prophet ﷺ together." },
        { heading: "Just because", text: "Welcome brunches, Galentine's tea parties, fall specials — any reason to gather." },
      ],
    },
    {
      title: "Summer",
      cover: "☀️",
      slides: [
        { heading: "Weekly suhbah", text: "Saturday mornings at 10:30 — suhbah gatherings with breakfast." },
        { heading: "Summer camp", text: "A weekend away together at a rented house." },
      ],
    },
    {
      title: "Create",
      cover: "🎨",
      slides: [
        { heading: "Painting nights", text: "Crescent moons, seascapes and a lot of blue paint." },
        { heading: "Calligraphy & journaling", text: "Writing beautiful words, slowly, together." },
      ],
    },
  ],

  // HALAQA NIGHTS (FR-10) — our regular circle. It is not in "events" below because it
  // comes back on the same evening every time, instead of happening once.
  // day = the weekday it is on now (spelled out, e.g. "Sunday"): it lights up in the week strip.
  // previousDay + note = only while people still need to hear that the day changed; delete both later.
  // Delete this whole block (or put // in front of it) to hide the section.
  // TODO (Q12): add the time to "when" (e.g. "Sunday evenings · 7:00 PM") and review the wording.
  halaqa: {
    title: "Halaqa Nights",
    day: "Sunday",
    previousDay: "Monday",
    when: "Sunday evenings",
    place: "Shared in our WhatsApp", // never a private address (NFR-4.3)
    text: "Our halaqa circle: an evening of Qur'an, reflection and meaningful dialogue among sisters. Every sister is welcome, whether it is your first halaqa or your fiftieth.",
    note: "We used to meet on Mondays. Halaqa nights are now on Sunday evenings.",
  },

  // Gatherings. Order does not matter — they are sorted automatically.
  // theme = which flyer design to use:
  //   sea · botanical · night · sky · toile · gingham · candy · dawn · lantern · blush · frost
  // A gathering that lasts several days (a retreat, a camp): add  endDate: "YYYY-MM-DD"  (its last day).
  // Optional extras used by the Friday Letter:
  //   rsvp:  "https://forms.gle/…"   a sign-up link just for this gathering
  //   recap: "Thank you to everyone who came…"   one line shown the Friday after it happened
  // Never publish a private address — write "Shared in our WhatsApp" instead.
  events: [
    {
      date: "2026-12-18",
      endDate: "2026-12-21",
      title: "Winter Retreat for College Girls",
      place: "Location shared on RSVP",
      theme: "frost",
      description: "Three cozy winter days of good books, warm drinks, deep talks and new friendships. In partnership with Raindrop Education.",
      rsvp: "https://docs.google.com/forms/d/13SatNCfnWp5wms6PGwJZok2C8127hu6gIU-jIa21gyw/viewform",
      link: "https://docs.google.com/forms/d/13SatNCfnWp5wms6PGwJZok2C8127hu6gIU-jIa21gyw/viewform",
    },
    {
      date: "2026-11-24",
      title: "Annual Reading Competition",
      place: "Southwest Civic Platform Education",
      theme: "night",
      description: "\"Call to Good — a call to action.\" Read the book and take the exam — prizes for the top ten readers. Every page brings you closer to goodness, beauty and truth.",
    },
    {
      date: "2026-10-25",
      time: "12:00-14:00",
      title: "Fall Special",
      place: "1416 E Collins Blvd, Richardson, TX",
      theme: "botanical",
      description: "Our autumn gathering — a Sunday afternoon together.",
    },
    {
      date: "2026-09-13",
      time: "11:00-13:00",
      title: "Welcome Brunch",
      place: "1100 Geomap Ln, Plano — cafeteria area",
      theme: "sea",
      description: "A beautiful brunch of sisterhood, joy and faith as we welcomed a new year of Seyyah. Theme: wear something blue!",
    },
    {
      date: "2026-08-24",
      time: "19:00-21:00",
      title: "Mawlid al-Nabi Celebration",
      place: "Raindrop Youth Center, 1100 Geomap Ln, Plano, TX", // TODO (Q3): flyer said 11100
      theme: "sky",
      description: "Celebrating the birth of the Prophet ﷺ together.",
    },
    {
      date: "2026-06-20",
      time: "10:30-12:00",
      title: "Weekly Suhbah & Breakfast",
      place: "Youth Center, 1100 Geomap Ln, Plano",
      theme: "dawn",
      description: "Our summer agenda begins: suhbah gatherings with breakfast, every Saturday at 10:30.",
    },
    {
      date: "2026-05-31",
      time: "18:00-21:00",
      title: "Eid Potluck Picnic",
      place: "Location shared on RSVP",
      theme: "gingham",
      description: "Let's get together and celebrate Eid al-Adha as sisters, with surprise games & gifts. Bring a small gift to exchange if you can — max $10 value!",
    },
    {
      date: "2026-03-23",
      time: "19:00-21:00",
      title: "Seyyah Eid Party",
      place: "1100 Geomap Ln, Plano",
      theme: "toile",
      description: "Snacks, games, reading and gifts! Bring your favourite Eid dessert and a small gift (max $10) to exchange with a sister.",
    },
    {
      date: "2026-03-16",
      title: "Itikaf Night",
      place: "Shared in our WhatsApp",
      theme: "night",
      description: "On the night of Laylat al-Qadr we gathered at iftar time and spent the whole night with halaqa, Qur'an, taraweeh, duas & prayers. Optional sleepover.",
    },
    {
      date: "2026-02-23",
      title: "Ramadan Iftar & Halaqa",
      place: "A sister's house",
      theme: "lantern",
      description: "Iftar together at a sister's house, followed by our halaqa. Repeated on March 9.",
    },
    {
      date: "2026-02-16",
      time: "14:00-16:00",
      title: "Galentine's Tea Party",
      place: "1416 E Collins Blvd, Richardson, TX",
      theme: "candy",
      description: "Tea, treats and sisterhood. Dress code: pink and red.",
    },
  ],

  // "Tonight's moon" section — greetings shown automatically on special days.
  occasions: {
    note: "Hijri dates follow the Umm al-Qura calendar and may differ by a day depending on moon sighting.",
    ramadan: "Ramadan Mubarak",
    eid: { text: "Eid Mubarak!", arabic: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ", meaning: "May Allah accept from us and from you" },
    muharram: "Muharram Mubarak — a blessed new Hijri year",
    mawlid: "Mawlid an-Nabi ﷺ — celebrating the Prophet's birth",
  },

  // The invitation card in the "Join" section.
  join: [
    { label: "Who", text: "Muslim women" },
    { label: "Where", text: "MCE Youth · Plano & Richardson (Dallas)" },
    { label: "How", text: "Fill in our form — event details are shared in our WhatsApp group" },
  ],

  // THE FRIDAY LETTER — the weekly newsletter (FR-9). It is written automatically
  // from the events above; you only touch this block to change the wording.
  newsletter: {
    paused: false, // true = skip sending (e.g. summer break)
    // Your Buttondown username (the end of buttondown.com/seyyah). Set it to "" to hide the sign-up form.
    buttondownUsername: "seyyah",
    // Where the RSVP button goes when an event has no "rsvp" link of its own (Instagram DM).
    defaultRsvp: "https://ig.me/m/seyyah.society",
    greeting: { arabic: "جُمُعَة مُبَارَكَة", text: "Jumu'ah Mubarak, dear sisters" },
    recapDays: 7, // "This week at Seyyah" = gatherings from the last 7 days
    lookAheadDays: 45, // "Coming up" = gatherings in the next 45 days (max 4)
    // One reminder per Friday, in rotation. TODO (Q11): board to review the wording.
    reminders: [
      { title: "Surah al-Kahf", text: "Read Surah al-Kahf today — the Prophet ﷺ taught that it is a light for you between the two Fridays." },
      { title: "Salawat", text: "Send abundant salawat upon the Prophet ﷺ today.", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ" },
      { title: "The hour of acceptance", text: "There is an hour on Friday in which du'a is answered — many scholars say it is the last hour before Maghrib. Remember a sister in your du'a." },
      { title: "The best of days", text: "\"The best day on which the sun rises is Friday.\" Make room today for one small, beautiful deed." },
      { title: "Our weekly Eid", text: "Friday is the weekly Eid of the believers — ghusl, clean clothes, an early start and a grateful heart." },
    ],
    // A personal note from the board, shown only in the letter of that exact Friday.
    // Example: { date: "2026-11-27", text: "Thank you for a beautiful fall — exam week du'as to all of you!" }
    notes: [
      { date: "2026-12-11", text: "It's that time of the year! Our Winter Retreat for college girls is open for RSVP: three cozy days of good books, warm drinks and deep talks. We would love to see you there." },
    ],
  },

  // TODO (Q4): leave empty to hide the team section. Example entry:
  // { name: "Name Surname", role: "President", photo: "assets/name.jpg" }
  team: [],

  partners: [{ name: "Raindrop Education" }],
};
