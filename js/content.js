/* ==========================================================================
   SEYYAH SOCIETY — SITE CONTENT
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit for day-to-day updates.
   Change text, add a journey, add a crew member — save — refresh the page.

   Rules of thumb:
   • Every entry is an object { ... } inside a list [ ... ], separated by commas.
   • Text goes inside "double quotes". If your text contains a " use \" instead.
   • Dates are always "YYYY-MM-DD" (e.g. "2027-03-14"). The site decides by
     itself whether a journey is past or upcoming — you never have to move it.
   • Run `node scripts/check-content.mjs` to catch typos before you push.

   NOTE: everything below is SAMPLE content. Replace it with the real thing.
   ========================================================================== */

window.SEYYAH = {
  site: {
    name: "Seyyah Society",
    tagline: "A society of curious travelers — we go, we look closely, we come back with stories.",
    // The dictionary-style definition shown at the top of the page.
    definition: {
      word: "sey·yâh",
      kind: "noun",
      meaning: "a traveler; one who journeys not only to arrive, but to see, learn and tell.",
    },
    email: "hello@example.com",
    // A Google Form (or any sign-up page). Leave "" to hide the button.
    joinUrl: "https://forms.gle/your-form-id",
    locale: "en-GB", // controls date formatting, e.g. "tr-TR" for Turkish
    socials: [
      { label: "Instagram", url: "https://instagram.com/" },
      { label: "LinkedIn", url: "https://linkedin.com/" },
    ],
  },

  // Shown in the boarding pass at the "Join" section.
  meetings: {
    when: "Every Thursday · 18:00",
    where: "Student Center, Room 204",
  },

  about: {
    intro:
      "Seyyah Society brings together students who would rather wander than scroll. " +
      "We organise trips, walks and talks — and we take the time to understand the places we visit.",
    // Postcards: the front is a headline, the back is the explanation (click to flip).
    values: [
      { icon: "🧭", title: "Curiosity first", back: "We plan journeys around questions, not checklists. Every trip has something to find out." },
      { icon: "🤝", title: "Travel together", back: "Nobody is a tourist with us. We cook, walk, get lost and find the way back as one crew." },
      { icon: "📜", title: "Tell the story", back: "Every journey ends with a story — a photo essay, a talk, a map — shared with everyone." },
    ],
  },

  // Journeys = trips & events. Order does not matter; they are sorted by date.
  // emoji:  the icon on the map pin
  // link:   optional — photos, a blog post, or a sign-up form
  journeys: [
    {
      date: "2026-03-14",
      title: "Old City Walk",
      place: "Istanbul, Historic Peninsula",
      emoji: "🕌",
      description: "A full-day walk from the Theodosian Walls to the Golden Horn, following an Ottoman traveler's route.",
    },
    {
      date: "2026-05-02",
      title: "Fairy Chimneys at Dawn",
      place: "Cappadocia",
      emoji: "🎈",
      description: "Three days among cave churches and valleys, plus a night talk about volcanic landscapes.",
    },
    {
      date: "2026-09-26",
      title: "Stone Houses & Saffron",
      place: "Safranbolu",
      emoji: "🏘️",
      description: "We studied Ottoman timber architecture and learned why saffron once made this town famous.",
      link: "https://example.com/photos",
    },
    {
      date: "2026-11-08",
      title: "Story Night: Evliya Çelebi",
      place: "Campus, Room 204",
      emoji: "📖",
      description: "An evening reading from the Seyahatname — the travel book that gave us our name.",
    },
    {
      date: "2026-12-12",
      title: "Silk Road Markets",
      place: "Bursa",
      emoji: "🧵",
      description: "Han courtyards, silk cocoons and the oldest covered markets of the Ottoman world.",
      link: "https://forms.gle/your-form-id",
    },
    {
      date: "2027-03-20",
      title: "City of Stone",
      place: "Mardin",
      emoji: "🌄",
      description: "Spring trip to the honey-coloured city above the Mesopotamian plain.",
    },
  ],

  // Ideas for the "Where next?" spinner. Add as many as you like.
  ideas: [
    { emoji: "🏛️", place: "Ephesus", why: "Walk a Roman street that is two thousand years old." },
    { emoji: "🌊", place: "Kaş", why: "Sunken Lycian ruins you can see from a kayak." },
    { emoji: "🍵", place: "Rize", why: "Tea terraces in the rain and the greenest valleys around." },
    { emoji: "🦢", place: "Lake Van", why: "A turquoise inland sea and an island church on Akdamar." },
    { emoji: "🗿", place: "Mount Nemrut", why: "Giant stone heads watching the sunrise." },
    { emoji: "🏰", place: "Amasra", why: "A tiny Black Sea peninsula wrapped in Genoese walls." },
  ],

  // The crew. photo is optional: put the image in /assets and write "assets/name.jpg".
  team: [
    { name: "Member Name", role: "President", from: "Computer Engineering" },
    { name: "Member Name", role: "Vice President", from: "History" },
    { name: "Member Name", role: "Trips Coordinator", from: "Architecture" },
    { name: "Member Name", role: "Storyteller (Media)", from: "Communication" },
    { name: "Member Name", role: "Treasurer", from: "Economics" },
  ],
};
