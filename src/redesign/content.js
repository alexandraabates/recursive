// Copy and links for the 2027 homepage. Edit text here; the components only lay it out.

export const NOTIFY_URL = "https://airtable.com/appAdn7sm07hA4e5t/pag2Tlzd2cYcEdh37/form";
export const RECOMMEND_URL = "https://airtable.com/appAdn7sm07hA4e5t/pagk24NINmGiDrbXc/form";
// Each speaker's prefilled registration link, locked under their own passcode. Opened at
// /speaker-registration. Written by scripts/lock-speaker-links.mjs; don't edit by hand.
export const SPEAKER_FORM_LOCKED = "b80yCi2x_RcKRTG66efvGw.vDBGMl_1Q42HuZW0CLPu0pRntO0csoBMpgDVAkX7RJ3DRAtpmSOHTgPQ5QZq1v2CRilpFT1_CNPi_T5cRd60vv83Ow57usK5SXsxtyFcrQFqvPlStcTbqVAid-r5M4GK7TBWQBXxbaxIyMBaltVTnNmcVjcg5hmBye2qeQTglVSSz2OMQ-zRsoAFmaP5i4SI8MmkzAoClQdNECL0OYMWcUUoKtGWvlLD8ofes3dfxP1z6EdCvzHB6nukxEVy";
export const CONTACT_EMAIL = "afitab.iyigun@constellation.org";

export const EVENT = {
  dates: "FEB 26–28, 2027",
  city: "SAN FRANCISCO",
  byline: "A Constellation event.",
};

export const MISSION =
  "Recursive brings together staff and leaders from frontier labs, researchers at external safety orgs, " +
  "and policy experts to discuss how to safely navigate the intelligence explosion.";

export const BODY = [
  "In just the last few months, frontier AI systems have made decades of progress in long-standing open problems in " +
    "mathematics and theoretical computer science, and the risks from advanced systems have become far more tangible " +
    "and mainstream. Frontier labs have since made pacing proposals and disclosed more internal metrics than ever before.",
  "Still, there is a lot of progress that needs to be made to meet these existential stakes responsibly. RSI may be " +
    "coming soon, and we need to answer hard questions before we reach a point of no return.",
];

export const AGENDA_LEAD =
  "Our agenda will focus on what matters most for addressing these risks when we gather in February. " +
  "We expect conversations to broadly center around:";

export const TOPICS = [
  "The current state of alignment",
  "Plans to align and control models during the intelligence explosion",
  "Pacing regimes and other governance proposals",
  "Model weight and algorithmic security, and how this intersects with national security",
  "What staff at labs and third parties should be doing now to prepare for RSI",
];

export const FACTS = [
  ["DATES", "Feb 26–28, 2027"],
  ["LOCATION", "San Francisco"],
  ["LENGTH", "2.5 days"],
  ["ATTENDEES", "~300"],
  ["FORMAT", "Invite + application"],
];

// Images are the same files the 2026 site used (public/speakers/). Each photo is framed on the
// person's face: w × h is the image size, (fx, fy) the face centre as a fraction of the width and
// height, and zoom how far to enlarge it inside the square (1 = just fill the square).
// The page shows them in this order: alphabetical by last name.
export const FEATURED_SPEAKERS = [
  { name: "Nick Beckstead", org: "Secure AI Project", image: "nick.jpg", w: 800, h: 800, fx: 0.5, fy: 0.46, zoom: 1.1 },
  { name: "Joseph Bloom", org: "UK AI Security Institute", image: "joseph.jpg", w: 460, h: 460, fx: 0.5, fy: 0.5, zoom: 1.1 },
  { name: "Ajeya Cotra", org: "METR", image: "ajeya.jpg", w: 897, h: 897, fx: 0.52, fy: 0.46, zoom: 1.1 },
  { name: "Mia Glaese", org: "OpenAI", image: "mia.jpeg", w: 400, h: 400, fx: 0.47, fy: 0.5, zoom: 1 },
  { name: "Ryan Greenblatt", org: "Redwood Research", image: "ryan.jpg", w: 512, h: 512, fx: 0.5, fy: 0.43, zoom: 1.15 },
  { name: "Evan Hubinger", org: "Anthropic", image: "evan.jpg", w: 400, h: 400, fx: 0.5, fy: 0.28, zoom: 1.3 },
  { name: "Daniel Kokotajlo", org: "AI Futures Project", image: "speaker-1.jpg", w: 1365, h: 1560, fx: 0.48, fy: 0.33, zoom: 1.25 },
  { name: "Sella Nevo", org: "RAND", image: "sella.jpg", w: 1000, h: 1000, fx: 0.48, fy: 0.4, zoom: 1.15 },
  { name: "Jakub Pachocki", org: "OpenAI", image: "jakub.jpg", w: 800, h: 533, fx: 0.43, fy: 0.45, zoom: 1 },
  { name: "Raluca Ada Popa", org: "Google DeepMind", image: "raluca.jpg", w: 665, h: 800, fx: 0.5, fy: 0.23, zoom: 1.6 },
  { name: "Sara Price", org: "Anthropic", image: "sara.jpg", w: 755, h: 800, fx: 0.5, fy: 0.42, zoom: 1.15 },
  { name: "Buck Shlegeris", org: "Redwood Research", image: "speaker-2.jpg", w: 640, h: 640, fx: 0.63, fy: 0.31, zoom: 1.6 },
];

// An answer is plain text, or { before, link: { text, href }, after } when it carries a link.
export const FAQS = [
  {
    q: "Who is this event for?",
    a: "Staff and leaders from frontier labs, external safety organizations, and the policy world, those whose work " +
      "bears on the course of AI development and the intelligence explosion.",
  },
  {
    q: "When will applications open?",
    a: {
      before: "We expect to publish applications by mid-December. Fill out this ",
      link: { text: "form", href: NOTIFY_URL },
      after:
        " to hear when applications open! Once they come out, we’ll process applications on a rolling basis, " +
        "and will aim to get back to you within 2 weeks!",
    },
  },
  {
    q: "How will information shared at Recursive be handled?",
    a:
      "Some parts of this event will be held under the Chatham House Rule. You’re free to use what you learn, but " +
      "please don’t reveal who said it or which organization they’re from. Sessions held under the rule will be " +
      "marked in the agenda.",
  },
  {
    q: "What data do you collect, and how is it used?",
    a:
      "We collect the information you provide when you apply and register. It’s shared only with the Recursive " +
      "team and used only to contact you about Recursive.",
  },
  {
    q: "How do I recommend colleagues and friends?",
    a: {
      before: "Fill out this ",
      link: { text: "recommendation form", href: RECOMMEND_URL },
      after: "! You can also nudge them to apply themselves when applications open!",
    },
  },
];
