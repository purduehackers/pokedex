// Edit this list to change badge details. Put image files in assets/badges and set
// `image` to a path like "assets/badges/totem.png", or leave it blank for built-in SVG art.
// Set `status` to "locked" or "unlocked" to control its CSS class and profile count.
export const BADGES = [
  {
    id: "7.1",
    name: "HN 7.1",
    hackNight: "7.1",
    date: "2026-09-11",
    designer: "XXX",
    cutter: "XXX",
    status: "locked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "7.2",
    name: "HN 7.2",
    hackNight: "7.2",
    date: "2026-09-18",
    designer: "XXX",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "7.3",
    name: "HN 7.3",
    hackNight: "7.3",
    date: "2026-09-25",
    designer: "XXX",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "7.4",
    name: "HN 7.4",
    hackNight: "7.4",
    date: "2026-10-02",
    designer: "XXX",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "7.5",
    name: "HN 7.5",
    hackNight: "7.5",
    date: "2026-10-09",
    designer: "XXX",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "sardines",
    name: "Sardines",
    hackNight: "7.6",
    date: "2026-10-23",
    designer: "Jadden",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "sardines",
  },
  {
    id: "7.7",
    name: "HN 7.7",
    hackNight: "7.7",
    date: "2026-10-30",
    designer: "XXX",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "shoebill",
    name: "Shoebill",
    hackNight: "7.8",
    date: "2026-11-06",
    designer: "Natalie",
    cutter: "XXX",
    status: "unlocked",
    image: "assets/badges/shoebill.svg",
    art: "shoebill",
  },
  {
    id: "7.9",
    name: "HN 7.9",
    hackNight: "7.9",
    date: "2026-11-13",
    designer: "XXX",
    cutter: "XXX",
    status: "locked",
    image: "assets/badges/glider.svg",
    art: "glider",
  },
  {
    id: "unknown-1",
    name: "???",
    hackNight: "",
    date: "",
    designer: "XXX",
    cutter: "XXX",
    status: "locked",
    image: "assets/badges/glider.svg",
    art: "unknown",
  },
  {
    id: "unknown-2",
    name: "???",
    hackNight: "",
    date: "",
    designer: "XXX",
    cutter: "XXX",
    status: "locked",
    image: "",
    art: "unknown",
  },
  {
    id: "unknown-3",
    name: "???",
    hackNight: "",
    date: "",
    designer: "XXX",
    cutter: "XXX",
    status: "locked",
    image: "",
    art: "unknown",
  },
];

const ART = {
  totem: () => `
    <svg viewBox="0 0 120 140" aria-hidden="true">
      <path fill="#9a3a32" d="M60 8l16 10v8H44v-8L60 8z"/>
      <path fill="#b4483c" d="M38 28h44l6 14v62l-12 18H46L34 104V42l4-14z"/>
      <path fill="#7d2e28" d="M48 48h8v10h-8zm16 0h8v10h-8zM54 70h12v8H54z"/>
      <path fill="#c45a48" d="M46 108h28l-4 14H50l-4-14z"/>
      <path fill="#9a3a32" d="M28 78h10v16H28zm54 0h10v16H82z"/>
    </svg>`,
  bird: () => `
    <svg viewBox="0 0 150 120" fill="none" aria-hidden="true">
      <path stroke="#3caf55" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" d="M18 62c16-28 46-36 70-22 8-16 28-22 40-10-6 6-8 16-4 24 14 2 24 12 22 24-10 2-20-2-28-8-6 16-28 26-48 22-10 10-28 12-40 4 6-8 16-12 24-14-16-2-30-8-36-20z"/>
      <path stroke="#3caf55" stroke-width="3" d="M78 52h22v16H78z"/>
      <path stroke="#3caf55" stroke-width="2.4" d="M84 58h4M96 58h4M84 64h4M90 64h4"/>
      <circle cx="112" cy="46" r="2.4" fill="#3caf55"/>
      <path stroke="#3caf55" stroke-width="3" stroke-linecap="round" d="M128 48l14 4"/>
    </svg>`,
  hex: () => `
    <svg viewBox="0 0 140 120" aria-hidden="true">
      <g fill="#FCD202" stroke="#141414" stroke-width="3" stroke-linejoin="round">
        <polygon points="70,8 96,23 96,53 70,68 44,53 44,23"/>
        <polygon points="34,52 60,67 60,97 34,112 8,97 8,67"/>
        <polygon points="106,52 132,67 132,97 106,112 80,97 80,67"/>
      </g>
    </svg>`,
  dog: () => `
    <svg viewBox="0 0 150 120" aria-hidden="true">
      <path fill="#e24b3c" d="M18 58c0-16 14-24 30-20l8-16c8-4 16 2 16 10l2 12h36c18 0 28 12 26 26-2 16-16 24-32 22l-6 14H62l-4-14c-16 2-28-4-34-16l-12 6c-6 2-12-4-10-10l6-14z"/>
      <circle cx="112" cy="52" r="3" fill="#1a1a1a"/>
      <path fill="none" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round" d="M118 62c6 6 14 4 18-2"/>
      <path fill="#c4382c" d="M46 78c8 10 22 12 34 6 4 8-2 16-12 16-8 0-16-4-22-10-6 6-16 8-24 2 2-6 8-12 16-14 2 0 6 0 8 0z"/>
    </svg>`,
  mascot: () => `
    <svg viewBox="0 0 130 130" aria-hidden="true">
      <path fill="#d6453a" d="M65 14c22 0 36 16 34 36 8 6 12 16 8 26-6 14-22 18-36 14 2 16-8 28-24 28-14 0-24-10-22-24-16 2-30-8-32-22-2-12 8-24 20-28C18 28 36 14 65 14z"/>
      <circle cx="52" cy="58" r="4" fill="#1a1a1a"/>
      <circle cx="80" cy="56" r="4" fill="#1a1a1a"/>
      <path fill="none" stroke="#1a1a1a" stroke-width="2.6" stroke-linecap="round" d="M54 76c8 8 20 8 30 0"/>
      <path fill="#b8362c" d="M22 70c-10 4-14 16-8 22 6-6 14-6 20-2-2-8-6-16-12-20zM104 66c12 2 16 14 10 22-8-4-14-2-18 2 0-10 2-18 8-24z"/>
    </svg>`,
  sardines: () => `
    <svg viewBox="0 0 120 150" aria-hidden="true">
      <rect x="28" y="22" width="64" height="108" rx="8" fill="#d5e4ff" stroke="#2c3f73" stroke-width="3"/>
      <path fill="#edf3ff" stroke="#2c3f73" stroke-width="3" d="M30 36c6-16 54-16 60 0v8H30V36z"/>
      <g fill="none" stroke="#2c3f73" stroke-width="2.2" stroke-linecap="round">
        <path d="M42 58c8-6 16-6 22 0-8 2-14 2-22 0z"/>
        <path d="M40 74c10-7 20-7 28 0-10 3-18 3-28 0z"/>
        <path d="M44 90c8-6 16-6 22 0-8 2-14 2-22 0z"/>
      </g>
      <circle cx="58" cy="56" r="1.3" fill="#2c3f73"/>
      <circle cx="60" cy="72" r="1.3" fill="#2c3f73"/>
      <circle cx="60" cy="88" r="1.3" fill="#2c3f73"/>
      <rect x="36" y="100" width="48" height="22" rx="2" fill="#f7f4ea" stroke="#2c3f73" stroke-width="2"/>
      <text x="60" y="110" text-anchor="middle" font-family="PixelHackers, Silkscreen, monospace" font-size="6.5" fill="#1a1a1a">Hack Night 7.6</text>
      <text x="60" y="118" text-anchor="middle" font-family="PixelHackers, Silkscreen, monospace" font-size="6" fill="#1a1a1a">10.23.26</text>
    </svg>`,
  glass: () => `
    <svg viewBox="0 0 110 140" aria-hidden="true">
      <rect x="18" y="8" width="74" height="124" rx="8" fill="#FF9300" stroke="#141414" stroke-width="3"/>
      <text x="55" y="28" text-anchor="middle" font-family="Outfit, sans-serif" font-size="9" font-weight="700" fill="#141414">BREAK GLASS</text>
      <path fill="#141414" d="M40 46h8l4 16h-6l8 22h-8l-6-16h-8l8-22z"/>
      <path fill="none" stroke="#141414" stroke-width="3" stroke-linecap="round" d="M62 70c10 4 16 14 14 24"/>
      <path fill="#141414" d="M74 92l10 4-8 8-6-4 4-8z"/>
      <text x="55" y="118" text-anchor="middle" font-family="Outfit, sans-serif" font-size="9" font-weight="700" fill="#141414">HACK NIGHT</text>
    </svg>`,
  portrait: () => `
    <svg viewBox="0 0 120 140" aria-hidden="true">
      <path fill="#3a4fd4" d="M28 118c4-28 16-40 32-44 16 4 28 16 32 44H28z"/>
      <path fill="#5c74ff" d="M60 18c-22 2-34 20-32 40 2 8-6 14-4 24 8 6 16 8 24 6 2 8 8 14 16 14s14-6 16-14c10 2 18 0 24-8 2-10-4-16-2-24-2-22-16-40-42-38z"/>
      <path fill="#8ea2ff" d="M46 58c2 20 8 32 16 36 10-2 16-14 18-34-8 6-16 8-34-2z"/>
      <path fill="#2a389e" d="M34 46c8-16 18-24 30-24 4 10 2 20-4 28-10-2-18-2-26-4z"/>
      <path fill="none" stroke="#24327a" stroke-width="2" d="M70 78c6 4 10 4 14 1"/>
    </svg>`,
  relic: () => `
    <svg viewBox="0 0 140 110" aria-hidden="true">
      <path fill="#8e342c" d="M16 70c6-24 22-36 40-32l6-16c6-4 14 2 12 10l-2 14h28c14 0 24 10 22 22-2 14-14 20-28 18l-4 12H58l-2-12c-14 2-26-2-32-14l-10 8c-6 4-14-2-10-10z"/>
      <circle cx="96" cy="48" r="3" fill="#1a1a1a"/>
      <path fill="none" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round" d="M102 58c5 5 12 4 16-1"/>
    </svg>`,
};

export function badgeMarkup(badge) {
  const imagePath = badge.image || "";
  if (
    typeof imagePath === "string"
      && /^assets\/badges\/[\w./-]+\.(?:png|jpe?g|gif|webp|svg)$/i.test(imagePath)
    && !imagePath.split("/").includes("..")
  ) {
    return `<img class="badge-image" src="${imagePath}" alt="">`;
  }
  if (badge.art === "unknown" || !ART[badge.art]) {
    return `<div class="mystery" aria-hidden="true">?</div>`;
  }
  return ART[badge.art]();
}

export function unlockedBadges() {
  return BADGES.filter((badge) => badge.status === "unlocked");
}

export function profileStats() {
  const owned = unlockedBadges().slice().sort((a, b) => a.date.localeCompare(b.date));
  if (!owned.length) {
    return { first: "—", total: 0 };
  }
  const first = owned[0];
  const date = first.date ? first.date.replaceAll("-", "/") : "—";
  return {
    first: `${first.hackNight}, ${date}`,
    total: owned.length,
  };
}

export function panelDate(badge) {
  return badge.date || "—";
}

export function panelNight(badge) {
  return badge.hackNight ? `Hack Night ${badge.hackNight}` : "Hack Night —";
}
