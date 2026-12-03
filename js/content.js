/* =========================================================
   SITE CONTENT — edit this file to update the portfolio.
   No build step: save, refresh, done.
   Anything left as null shows a marked placeholder.
   ========================================================= */

window.SITE = {
  email: "bimithecreator@gmail.com",
  tiktok: "https://www.tiktok.com/@bimithecreator",

  // Paste a Formspree (or similar) URL to receive form messages.
  // Without it, the form opens the visitor's email app addressed to `email`.
  formEndpoint: null,

  aboutPortrait: "assets/img/miebi-about.jpg"
};

/* ---------------------------------------------------------
   PROJECTS
   video: paste ANY link — it plays inside the website.
     • TikTok   (full link or short vt.tiktok.com link)
     • Instagram reel / post
     • YouTube  (normal or Shorts)
     • Vimeo
     • a video file, e.g. "assets/work/clip.mp4"
   shape: "vertical" (9:16, default) | "wide" (16:9) | "square"
   type:  "brand" | "creative"
   featured: true → also plays in the hero
   --------------------------------------------------------- */
window.PROJECTS = [
  {
    id: "darling-hair",
    type: "brand",
    featured: true,
    title: "Darling Hair",
    category: "Promotional content",
    platform: "TikTok",
    video: "https://www.tiktok.com/@bimithecreator/video/7617939870597631250",
    summary: "Product-focused promo for Darling Hair extensions.",
    deliverables: ["Content creation", "Product storytelling", "Short-form video"]
  },
  {
    id: "megagrowth",
    type: "brand",
    title: "MegaGrowth Nigeria",
    category: "Promotional video",
    platform: "TikTok",
    video: "https://vt.tiktok.com/ZSsbNGtEQ/",
    summary: "Promotional video and product demo, made for short-form.",
    deliverables: ["Promotional video", "Product demonstration", "Short-form content"]
  },
  {
    id: "app-storytelling",
    type: "creative",
    title: "App Storytelling",
    category: "Brand storytelling",
    platform: "TikTok",
    video: "https://vt.tiktok.com/ZSsbNa26k/",
    summary: "Storytelling content introducing an app.",
    deliverables: ["Storytelling content", "Short-form video"]
  },
  {
    id: "lifestyle",
    type: "creative",
    title: "Lifestyle",
    category: "Lifestyle content",
    platform: "TikTok",
    video: "https://vt.tiktok.com/ZSsbj8d6x/",
    summary: "Everyday moments shaped into short stories.",
    deliverables: ["Lifestyle content", "Storytelling"]
  },
  {
    id: "educational",
    type: "creative",
    title: "Educational Content",
    category: "Education",
    platform: "TikTok",
    video: "https://vt.tiktok.com/ZSsb2cDS8/",
    summary: "Useful information, made easy to understand.",
    deliverables: ["Educational content", "Informational content"]
  }
];

/* ---------------------------------------------------------
   SERVICES — line shows by default, items show on click
   --------------------------------------------------------- */
window.SERVICES = [
  { name: "Social Media Management", line: "A consistent, active presence your audience can rely on.",
    items: ["Page management", "Publishing & scheduling", "Community management", "Audience engagement", "Platform optimisation"] },
  { name: "Content Creation", line: "Platform-native content that captures attention.",
    items: ["Reels & TikToks", "Promotional", "Educational", "Lifestyle", "Brand storytelling"] },
  { name: "Content Strategy & Planning", line: "Know what to post, why, and for whom.",
    items: ["Ideation", "Content pillars", "Content calendars", "Platform strategy", "Audience planning"] },
  { name: "Video Editing", line: "Raw footage shaped into stories people finish.",
    items: ["Short-form editing", "Captions & typography", "Transitions", "Sound design", "Visual storytelling"] },
  { name: "Brand Communication & Storytelling", line: "Make your brand easy to understand and remember.",
    items: ["Creative messaging", "Brand storytelling", "Promo concepts", "Captions & copy", "Audience-focused comms"] }
];

/* ---------------------------------------------------------
   SAMPLE STRATEGY — health-tech brand (concept, not a campaign)
   --------------------------------------------------------- */
window.PILLARS = [
  { name: "Health Education", desc: "Tips, explainers and myth-busting." },
  { name: "Product Awareness", desc: "Features, services and benefits." },
  { name: "Brand Storytelling", desc: "Mission, values and people." },
  { name: "Audience Engagement", desc: "Polls, quizzes, relatable scenarios." },
  { name: "Trust & Credibility", desc: "Testimonials, expert insight, FAQs." }
];

window.PHILOSOPHY = ["Educate", "Engage", "Connect", "Convert"];
