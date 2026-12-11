/* =====================================================================
   data.js  —  ALL THE WORDS ON YOUR SITE LIVE HERE
   =====================================================================

   You should almost never need to touch script.js or style.css to
   change what your site SAYS. Edit this file, save, refresh the page.

   PLACEHOLDERS
   ------------
   Anything written in [square brackets] is a placeholder. On the page
   it shows up with a yellow dashed outline, and the "TODO" counter in
   the top bar tells you how many are left. Replace them with real
   text (and remove the brackets). When none are left, the counter
   disappears by itself.

   RULES SO YOU DON'T BREAK IT
   ---------------------------
   - Text goes inside "double quotes".
   - Every item in a list or object ends with a comma , (the last one
     may have one too — that's fine).
   - If the page goes blank, press F12 → Console. It will point at the
     line with the typo (usually a missing comma or quote).
   ===================================================================== */

const PORTFOLIO = {

  // ---------- Who you are (shown on the chip, top bar, boot screen) ----------
  name: "[Your Name]",
  title: "Computer Engineering",
  tagline: "First-year student interested in firmware — the code that runs on hardware.",

  // ---------- Resume button ----------
  // 1. Put your PDF in this folder (same place as index.html).
  // 2. Write its file name here, e.g.  url: "resume.pdf"
  // While url is empty, the button shows a friendly "coming soon" message.
  resume: {
    url: "",
    label: "Resume",
  },

  // ---------- Links in the bottom-right corner ----------
  // Leave url as "" to show a placeholder. Emails need "mailto:" in front,
  // e.g.  url: "mailto:me@example.com"
  links: [
    { label: "GitHub",   url: "" },
    { label: "LinkedIn", url: "" },
    { label: "Email",    url: "" },
  ],

  // ---------- The yellow note on the desktop ----------
  note: {
    title: "status.txt",
    lines: [
      "Year 1 · Computer Engineering",
      "Formula SAE · since Oct 2026",
      "Interested in: firmware",
      "Currently learning: [what are you learning right now?]",
    ],
  },

  // ---------- Boot screen ----------
  // Set to false to turn the boot screen off completely.
  bootScreen: true,

  // ---------- The four folders on the desktop ----------
  // id must match a section below (projects / degree / about / hobbies).
  // glyph is the little symbol printed on the folder.
  folders: [
    { id: "projects", label: "projects", glyph: "</>" },
    { id: "degree",   label: "degree",   glyph: "Σ"   },
    { id: "about",    label: "about me", glyph: "@"   },
    { id: "hobbies",  label: "hobbies",  glyph: "♪"   },
  ],

  /* ===================================================================
     PROJECTS
     To add a project: copy one whole { ... } block (from the opening {
     to the closing }, including the comma after it), paste it at the
     top of the list, and change the text. Newest first looks best.
     =================================================================== */
  projects: {
    intro: "Things I've built or am building. Small is fine — every project here taught me something.",
    items: [
      {
        title: "[ESP32 project name]",
        date: "[Month 2026]",
        status: "done",            // "done", "in progress" or "planned"
        summary: "A small ESP32 project. [One sentence: what does it do?]",
        details: [
          "Got it running on an ESP32 using AI-generated code.",
          "[What did you change, debug or figure out yourself?]",
          "[What would you do differently next time?]",
        ],
        tags: ["ESP32", "[language — e.g. Arduino C++ or MicroPython]"],
        links: [
          { label: "Code", url: "" },  // e.g. "https://github.com/you/esp32-thing"
        ],
        image: "",                     // e.g. "images/esp32.jpg" (optional)
      },
      {
        title: "[Your next project]",
        date: "[When]",
        status: "planned",
        summary: "[What do you want to build next, and why?]",
        details: [],
        tags: [],
        links: [],
        image: "",
      },
    ],
  },

  /* ===================================================================
     DEGREE
     =================================================================== */
  degree: {
    program: "Computer Engineering",
    school: "[University name]",
    years: "[Start year] – [Expected graduation year]",
    currentYear: "Year 1",
    focus: "Interested in firmware.",
    // status can be "done", "in progress" or "planned"
    courses: [
      { code: "[CODE 101]", name: "[Course name]", status: "in progress" },
      { code: "[CODE 102]", name: "[Course name]", status: "in progress" },
      { code: "[CODE 103]", name: "[Course name]", status: "planned" },
    ],
    notes: [
      "[Anything else worth mentioning — e.g. a course you enjoyed, an award, a lab]",
    ],
  },

  /* ===================================================================
     ABOUT ME
     =================================================================== */
  about: {
    photo: "",   // e.g. "images/me.jpg" — leave empty to show your initials
    greeting: "Hi, I'm [Your Name].",
    paragraphs: [
      "I'm a first-year Computer Engineering student interested in firmware.",
      "In October 2026 I joined my university's Formula SAE team. [What does your subteam do, and what's your part in it?]",
      "[One or two sentences about what you want to learn or build next.]",
    ],

    // Experience / teams / jobs
    experience: [
      {
        role: "Team member — [subteam]",
        org: "Formula SAE",
        when: "Oct 2026 – present",
        points: [
          "[What have you worked on or learned on the team?]",
        ],
      },
    ],

    // Tools you've used. "level" is in your own words — keep it honest.
    toolbox: [
      { name: "Altium",  level: "learning" },
      { name: "Python",  level: "basics" },
      { name: "ROS 2",   level: "concepts" },
      { name: "Linux",   level: "set up & using" },
      { name: "Docker",  level: "set up" },
      { name: "ESP32",   level: "one small project" },
    ],
  },

  /* ===================================================================
     HOBBIES
     =================================================================== */
  hobbies: {
    intro: "[A sentence about what you do when you're not studying.]",
    items: [
      { name: "[Hobby 1]", blurb: "[A sentence about it]" },
      { name: "[Hobby 2]", blurb: "[A sentence about it]" },
      { name: "[Hobby 3]", blurb: "[A sentence about it]" },
    ],
  },
};
