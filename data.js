/* =====================================================================
   data.js  —  ALL THE WORDS ON YOUR SITE LIVE HERE
   =====================================================================

   You should almost never need to touch script.js or style.css to
   change what your site SAYS. Edit this file, save, refresh the page.

   PLACEHOLDERS
   ------------
   Anything written in [square brackets] is a placeholder. On the page
   it shows up with a yellow dashed outline, and the "TODO" counter in
   the top bar tells you how many are left. Links with an empty url ""
   count too. When none are left, the counter disappears by itself.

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
  name: "Ankit Kumar",
  title: "Computer Engineering",
  tagline: "First-year student at McGill, working toward firmware — the code that runs on hardware.",

  // ---------- Resume button ----------
  // 1. Put your PDF in this folder (same place as index.html).
  // 2. Write its file name here, e.g.  url: "Ankit_Kumar_Resume.pdf"
  // While url is empty, the button shows a friendly "coming soon" message.
  resume: {
    url: "",
    label: "Resume",
  },

  // ---------- Links in the bottom-right corner ----------
  // Leave url as "" to show a placeholder. Emails need "mailto:" in front,
  // e.g.  url: "mailto:me@example.com"
  links: [
    { label: "GitHub",   url: "https://github.com/Keysant" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/ankit-kumar-2404a1406/" },
    { label: "Email",    url: "" },
  ],

  // ---------- The yellow note on the desktop ----------
  note: {
    title: "status.txt",
    lines: [
      "Year 1 · Computer Engineering @ McGill",
      "Formula Electric · Driverless team",
      "Interested in: firmware",
      "Learning next: C/C++ and more about boards",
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
    { id: "hobbies",  label: "hobbies",  glyph: "▶"   },
  ],

  /* ===================================================================
     PROJECTS
     To add a project: copy one whole { ... } block (from the opening {
     to the closing }, including the comma after it), paste it at the
     top of the list, and change the text. Newest first looks best.
     =================================================================== */
  projects: {
    intro: "Things I've built so far. Small is fine — every project here taught me something.",
    items: [
      {
        title: "ESP32 Motion-Activated Security System",
        date: "Jul – Aug 2026",
        status: "done",            // "done", "in progress" or "planned"
        summary: "A motion-triggered security light. My laptop's webcam spots movement with OpenCV and tells an ESP32 over USB serial to switch on the LEDs, but only when the room is dark.",
        details: [
          "The laptop (Python + OpenCV) does the motion detection and sends '1' or '0' over serial at 115200 baud. The ESP32 (C++) drives the LEDs.",
          "Breadboard circuit with an LDR light sensor, a push button and LEDs. The button switches between solid and flashing modes, and the lights turn off after 10 seconds without motion.",
          "I designed the system and built and debugged the hardware myself: button wiring, LED polarity, pull-up inputs, light-sensor thresholds and COM port conflicts on Windows.",
          "AI wrote the C++ and Python code. Learning to write that code myself is why C/C++ is next on my list.",
        ],
        tags: ["ESP32", "C++", "Python", "OpenCV", "USB serial", "LDR sensor"],
        links: [
          { label: "Code", url: "https://github.com/Keysant/esp32-motion-security-system" },
        ],
        image: "",                     // e.g. "images/esp32.jpg" (optional)
      },
      {
        title: "Peterborough Engineering Challenge — 2nd place overall",
        date: "Mar 2026",
        status: "done",
        summary: "Designed and built a mechanical arm extender to retrieve target objects, under strict time and material limits.",
        details: [
          "Tuned its reach, grip and structural stability to retrieve objects accurately during the competition rounds.",
        ],
        tags: ["Mechanical design", "Competition"],
        links: [],
        image: "",
      },
    ],
  },

  /* ===================================================================
     DEGREE
     =================================================================== */
  degree: {
    program: "B.Eng. Computer Engineering",
    school: "McGill University",
    years: "Sept 2026 – May 2030 (expected)",
    currentYear: "Year 1",
    focus: "Firmware and embedded software",
    // code and status are optional — leave them out or "" and that
    // column disappears. status can be "done", "in progress" or "planned".
    courses: [
      { name: "Foundations of Programming" },
      { name: "Calculus" },
      { name: "Linear Algebra" },
      { name: "Physics" },
    ],
    notes: [],
  },

  /* ===================================================================
     ABOUT ME
     =================================================================== */
  about: {
    photo: "",   // e.g. "images/me.jpg" — leave empty to show your initials
    greeting: "Hi, I'm Ankit.",
    paragraphs: [
      "I'm a first-year Computer Engineering student at McGill. I'm most interested in firmware, the code that runs directly on hardware.",
      "I'm on the Driverless team of McGill Formula Electric, on the autonomous systems and electronics side. So far I've done introductory PCB layouts in Altium, practiced soldering and explored ROS 2 and Python. I'm hoping to end up on the firmware/software part of the team.",
      "Next, I want to learn C and C++ properly and understand boards better.",
    ],

    // Experience / teams / jobs
    experience: [
      {
        role: "Autonomous Systems & Electronics Member",
        org: "McGill Formula Electric — Driverless",
        when: "Sept 2026 – present",
        points: [
          "Designed introductory PCB layouts in Altium Designer.",
          "Practiced through-hole and SMD soldering for vehicle electronics.",
          "Explored ROS 2 and Python to understand sensor integration and autonomous navigation.",
          "Onboarding onto embedded firmware for the winter/spring vehicle subsystems.",
        ],
      },
      {
        role: "Production Associate",
        org: "Canadian Life Science, Peterborough",
        when: "Jun – Jul 2026",
        points: [
          "High-volume capping assembly, following lab quality, safety and sanitation standards.",
          "Regularly finished daily production quotas ahead of schedule.",
        ],
      },
      {
        role: "Varsity Basketball Scorekeeper",
        org: "Crestwood Secondary School",
        when: "Nov 2022 – Feb 2024",
        points: [
          "Ran the shot clock, official score sheet and scoreboard at varsity games.",
          "Trained new scorekeepers in all three roles over two seasons.",
        ],
      },
    ],

    // Tools you've used. "level" is in your own words — keep it honest.
    toolbox: [
      { name: "Python",          level: "basics, used with OpenCV" },
      { name: "C / C++",         level: "learning next" },
      { name: "Altium Designer", level: "introductory PCB layouts" },
      { name: "Soldering",       level: "through-hole & SMD practice" },
      { name: "ESP32",           level: "one project" },
      { name: "OpenCV",          level: "one project" },
      { name: "ROS 2",           level: "foundational" },
      { name: "Linux",           level: "set up & using" },
      { name: "Docker",          level: "set up" },
      { name: "Git / GitHub",    level: "using" },
    ],
  },

  /* ===================================================================
     HOBBIES
     =================================================================== */
  hobbies: {
    intro: "What I'm up to outside of school.",
    items: [
      { name: "Gaming",        blurb: "Been playing since I was 8. Most active right now on Rainbow Six Siege and Fortnite." },
      { name: "Trying new food", blurb: "Eating out at new places and trying different cuisines." },
      { name: "Exploring cities", blurb: "Hanging out and exploring new parts of the city." },
    ],
  },
};
