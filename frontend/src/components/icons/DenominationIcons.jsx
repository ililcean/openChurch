import React from 'react';

export const OrthodoxCross = ({ className = "w-6 h-6", ...props }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Three-bar Orthodox cross with slanted bottom bar - scaled to 24x24 */}
    <g transform="translate(5, 2) scale(0.023)">
      <path d="M112,600v130L504,890V760zM250,0V999h116V0zM112,76v116H506V76zM0,412H616V296H0z"/>
    </g>
  </svg>
);

export const CatholicCross = ({ className = "w-6 h-6", ...props }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Ornate Catholic cross with decorative ends - scaled to 24x24, right-side up */}
    <g transform="translate(3, 1) scale(0.0019)">
      <path d="M4635 19 c-111 25 -182 54 -267 110 -209 137 -342 355 -364 601 l-7 70 -34 0 c-52 0 -181 28 -256 56 -192 73 -378 259 -450 451 -45 120 -51 154 -51 293 0 79 5 154 12 180 45 159 116 283 222 388 124 123 291 202 471 225 l89 11 0 798 0 798 -799 0 -798 0 -7 -70 c-34 -343 -269 -617 -611 -710 -66 -17 -224 -23 -303 -11 -286 45 -534 245 -631 511 -24 65 -51 195 -51 243 l0 34 -70 7 c-132 12 -254 54 -362 125 -368 241 -476 722 -245 1093 74 120 197 232 324 296 61 31 205 71 283 78 l67 7 7 67 c7 78 47 222 78 283 36 72 93 150 154 211 268 269 688 311 1003 102 203 -135 333 -352 357 -596 l7 -70 798 0 799 0 0 2399 0 2398 -72 7 c-432 40 -752 414 -724 846 6 103 14 139 53 243 71 192 258 378 450 451 75 28 204 56 256 56 l34 0 7 70 c17 188 98 361 232 494 312 312 816 312 1128 0 74 -74 146 -183 180 -271 28 -76 56 -204 56 -258 0 -33 2 -35 35 -35 111 0 288 -58 398 -129 310 -204 443 -587 322 -933 -103 -296 -371 -505 -682 -534 l-73 -7 0 -2398 0 -2399 798 0 798 0 11 92 c42 350 295 622 645 692 396 80 799 -167 912 -558 15 -49 29 -119 32 -156 l7 -67 67 -7 c78 -7 222 -47 283 -78 321 -162 500 -524 431 -866 -71 -356 -357 -615 -714 -648 l-70 -7 0 -34 c0 -19 -7 -69 -16 -111 -62 -313 -284 -546 -599 -632 -66 -17 -224 -23 -303 -11 -359 56 -632 339 -675 698 l-11 93 -798 0 -798 0 0 -798 0 -798 89 -11 c340 -43 597 -270 692 -613 18 -62 18 -292 0 -355 -59 -218 -173 -381 -348 -496 -110 -71 -287 -129 -398 -129 -33 0 -35 -2 -35 -35 0 -111 -58 -288 -129 -398 -183 -279 -518 -418 -836 -348z"/>
    </g>
  </svg>
);

export const ProtestantCross = ({ className = "w-6 h-6", ...props }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Simple Latin cross - scaled up to match visual size of other crosses */}
    <g transform="translate(1, 0) scale(0.047)">
      <path d="M290.517,0h-30h-52.581h-30v30v69.021H77.139h-30v30v52.583v30h30h100.797v226.849v30h30h52.581h30v-30V211.604h100.798h30v-30v-52.583v-30h-30H290.517V30V0L290.517,0z"/>
    </g>
  </svg>
);

// Praying Hands - Universal symbol for guests/non-authenticated users
export const PrayingHands = ({ className = "w-6 h-6", ...props }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Symmetrical praying hands in traditional pose */}

    {/* Left hand - outer edge */}
    <path d="M10 4 L9 5 L8.5 7 L8 10 L8 14 L8.5 16 L9 17 L10 18 L10.5 17 L11 14 L11 10 L10.5 7 L10 5 Z" opacity="0.95" />

    {/* Right hand - outer edge (mirrored) */}
    <path d="M14 4 L15 5 L15.5 7 L16 10 L16 14 L15.5 16 L15 17 L14 18 L13.5 17 L13 14 L13 10 L13.5 7 L14 5 Z" opacity="0.95" />

    {/* Left palm - inner detail */}
    <path d="M10.5 5 L10 7 L9.5 10 L9.5 13 L10 15.5 L10.5 16.5" opacity="0.7" strokeWidth="0.5" stroke="currentColor" fill="none" />

    {/* Right palm - inner detail (mirrored) */}
    <path d="M13.5 5 L14 7 L14.5 10 L14.5 13 L14 15.5 L13.5 16.5" opacity="0.7" strokeWidth="0.5" stroke="currentColor" fill="none" />

    {/* Fingers - left hand */}
    <path d="M10 4 L10 6 L9.8 6" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />
    <path d="M10.5 4 L10.5 7 L10.3 7" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />
    <path d="M11 4.5 L11 7.5 L10.8 7.5" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />

    {/* Fingers - right hand (mirrored) */}
    <path d="M14 4 L14 6 L14.2 6" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />
    <path d="M13.5 4 L13.5 7 L13.7 7" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />
    <path d="M13 4.5 L13 7.5 L13.2 7.5" opacity="0.4" strokeWidth="0.8" stroke="currentColor" fill="none" strokeLinecap="round" />

    {/* Wrists/base */}
    <ellipse cx="10" cy="18" rx="1.2" ry="0.8" opacity="0.8" />
    <ellipse cx="14" cy="18" rx="1.2" ry="0.8" opacity="0.8" />

    {/* Central connection - where palms meet */}
    <rect x="11.5" y="6" width="1" height="10" opacity="0.3" />

    {/* Subtle glow/radiance lines emanating upward (optional sacred detail) */}
    <line x1="12" y1="3" x2="12" y2="1" stroke="currentColor" strokeWidth="0.5" opacity="0.3" strokeLinecap="round" />
    <line x1="10.5" y1="3.5" x2="9.5" y2="2" stroke="currentColor" strokeWidth="0.4" opacity="0.25" strokeLinecap="round" />
    <line x1="13.5" y1="3.5" x2="14.5" y2="2" stroke="currentColor" strokeWidth="0.4" opacity="0.25" strokeLinecap="round" />
  </svg>
);
