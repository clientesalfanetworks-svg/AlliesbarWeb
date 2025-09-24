export async function getAlliesBarLogos(): Promise<{ copa: string | null; badge: string | null }> {
  try {
    const copaSvg = `
      <svg viewBox="0 0 510 532" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <g transform="translate(0,532) scale(0.1,-0.1)" fill="#1a1a2e" stroke="none">
          <path d="M1272 5313 c703 -2 1853 -2 2555 0 703 1 128 2 -1277 2 -1405 0 -1980 -1 -1278 -2z"/>
          <path d="M1312 4028 c-34 -9 -52 -34 -52 -69 0 -30 174 -265 1083 -1462 59 -78 112 -158 117 -177 6 -20 10 -203 10 -438 0 -357 -2 -408 -17 -439 -31 -67 -63 -76 -382 -117 -209 -27 -225 -35 -223 -103 3 -77 -40 -73 719 -73 676 0 704 1 725 34 11 16 10 64 -2 86 -16 30 -40 38 -141 50 -230 27 -374 51 -403 68 -17 10 -41 36 -54 58 -22 39 -22 39 -20 454 3 386 4 417 22 450 10 19 82 118 160 219 78 100 227 296 331 435 105 138 248 328 319 421 72 94 170 224 219 290 49 66 105 140 123 164 39 51 46 107 16 134 -17 16 -121 17 -1271 20 -688 1 -1264 -1 -1279 -5z m2286 -187 c-7 -45 -940 -1148 -984 -1165 -34 -13 -54 -4 -99 46 -70 78 -315 406 -315 422 0 29 51 76 81 76 32 0 61 -22 195 -152 50 -48 99 -88 107 -88 26 0 76 50 229 227 79 92 167 193 196 225 28 32 52 65 52 73 0 24 -35 18 -87 -15 -55 -35 -80 -37 -151 -10 -49 19 -77 20 -525 20 -357 0 -478 3 -497 13 -13 7 -40 33 -60 58 -146 191 -192 253 -196 264 -4 8 4 15 18 18 13 2 477 5 1031 5 978 1 1008 1 1005 -17z"/>
        </g>
      </svg>
    `;

    const badgeSvg = `
      <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#16213e;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#grad1)" stroke="#ffffff" stroke-width="2"/>
        <path d="M30 35 Q50 15 70 35 Q65 45 50 50 Q35 45 30 35" fill="#ffffff"/>
        <rect x="45" y="50" width="10" height="25" fill="#ffffff" rx="2"/>
        <circle cx="50" cy="80" r="5" fill="#ffffff"/>
      </svg>
    `;

    const toDataUrl = (svg: string) => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;

    return {
      copa: toDataUrl(copaSvg),
      badge: toDataUrl(badgeSvg),
    };
  } catch (error) {
    console.error('Error creating AlliesBar logos:', error);
    return { copa: null, badge: null };
  }
}
