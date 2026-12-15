import React, { useId } from 'react';
import { SpeakerPortraitKind } from '../game/gameState';

export type PipMood = 'curious' | 'happy' | 'surprised' | 'determined' | 'celebrating';

export type ClayMimeKind =
  | 'bramble-quest'
  | 'boulder-puzzle'
  | 'gate-locked'
  | 'gate-ready'
  | 'creek-bounce'
  | 'meadow-intro'
  | 'side-quest';

/**
 * Borderless 3D-sculpted Aardman studio clay logo plaque with warm tungsten lighting,
 * peeking Wallace-style knitted-cap Pip puppet, and embossed terracotta letterforms.
 */
export function ClayboundLogo({ className = 'w-full max-w-[430px] h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 476 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="CLAYBOUND"
    >
      <defs>
        <filter id="logoClayShadow" x="-10%" y="-10%" width="122%" height="136%">
          <feDropShadow dx="2" dy="9" stdDeviation="6.5" floodColor="#1c1008" floodOpacity="0.46" />
        </filter>
        <filter id="logoSoftLift" x="-16%" y="-16%" width="134%" height="140%">
          <feDropShadow dx="1.5" dy="3.5" stdDeviation="2.2" floodColor="#26140a" floodOpacity="0.38" />
        </filter>
        <filter id="logoLetterDepth" x="-6%" y="-12%" width="114%" height="134%">
          <feDropShadow dx="2" dy="4.5" stdDeviation="1.6" floodColor="#5c1e10" floodOpacity="0.58" />
        </filter>
        <radialGradient id="plaquePutty" cx="22%" cy="16%" r="92%">
          <stop offset="0%" stopColor="#fffbf1" />
          <stop offset="52%" stopColor="#ecdfc7" />
          <stop offset="100%" stopColor="#c4ae8a" />
        </radialGradient>
        <radialGradient id="logoLeaf" cx="28%" cy="22%" r="82%">
          <stop offset="0%" stopColor="#72ad68" />
          <stop offset="54%" stopColor="#386f3a" />
          <stop offset="100%" stopColor="#1b3e1f" />
        </radialGradient>
        <radialGradient id="logoStar" cx="30%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#fff8c6" />
          <stop offset="52%" stopColor="#f0bf46" />
          <stop offset="100%" stopColor="#a87318" />
        </radialGradient>
        <radialGradient id="logoLetter" cx="26%" cy="18%" r="88%">
          <stop offset="0%" stopColor="#f38d6b" />
          <stop offset="52%" stopColor="#c94f32" />
          <stop offset="100%" stopColor="#842815" />
        </radialGradient>
        <radialGradient id="logoSkin" cx="30%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#fff8eb" />
          <stop offset="54%" stopColor="#f0ddc0" />
          <stop offset="100%" stopColor="#bfa37d" />
        </radialGradient>
        <radialGradient id="logoEyeSphere" cx="32%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f4ecdc" />
          <stop offset="100%" stopColor="#bfb097" />
        </radialGradient>
        <radialGradient id="logoNose" cx="30%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#ffd2bc" />
          <stop offset="55%" stopColor="#e69e82" />
          <stop offset="100%" stopColor="#ae664a" />
        </radialGradient>
        <radialGradient id="logoTeacup" cx="28%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#84cef0" />
          <stop offset="56%" stopColor="#4b98c4" />
          <stop offset="100%" stopColor="#265f82" />
        </radialGradient>
      </defs>

      {/* Borderless hand-molded matte putty clay plaque */}
      <g filter="url(#logoClayShadow)">
        <path
          d="M44 40 C124 25, 354 22, 434 38 C455 42, 463 60, 460 86 C457 112, 445 132, 421 135 C338 147, 134 147, 53 135 C29 131, 21 111, 23 84 C25 60, 29 42, 44 40 Z"
          fill="url(#plaquePutty)"
        />
        {/* Warm top-left tungsten sculpted clay highlight bevel */}
        <path
          d="M52 46 C130 34, 346 31, 426 44"
          stroke="#fffef9"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.88"
        />
        {/* Soft pressed inner clay contour groove */}
        <path
          d="M54 51 C132 39, 344 37, 423 49 C440 52, 446 65, 444 85 C442 106, 434 120, 415 123 C338 133, 136 133, 60 122 C41 119, 36 105, 37 84 C39 65, 43 53, 54 51 Z"
          stroke="#b39772"
          strokeWidth="2"
          opacity="0.34"
        />
      </g>

      {/* Sculpted borderless forest-green clay leaves & rosy blossom on top-left */}
      <g filter="url(#logoSoftLift)">
        <g transform="translate(60, 14) rotate(-14)" className="clay-wiggle">
          <ellipse cx="14" cy="12" rx="18" ry="9.5" fill="url(#logoLeaf)" />
          <path d="M6 12 Q14 9 23 13" stroke="#cbeaa6" strokeWidth="1.8" strokeLinecap="round" opacity="0.58" />
        </g>
        <g transform="translate(88, 12) rotate(16)">
          <ellipse cx="11" cy="9" rx="13.5" ry="7.8" fill="url(#logoLeaf)" />
        </g>
        <g transform="translate(80, 22)">
          <circle cx="-4" cy="0" r="4.4" fill="#f2a799" />
          <circle cx="4" cy="0" r="4.4" fill="#f2a799" />
          <circle cx="0" cy="-4" r="4.4" fill="#f2a799" />
          <circle cx="0" cy="4" r="4.4" fill="#f2a799" />
          <circle cx="0" cy="0" r="3.6" fill="url(#logoStar)" />
        </g>
      </g>

      {/* Peeking borderless 3D Wallace-style sculpted Pip clay puppet on left rim */}
      <g transform="translate(10, 10)" className="clay-puppet-nod" filter="url(#logoSoftLift)">
        <circle cx="8" cy="24" r="6.5" fill="url(#plaquePutty)" />
        <path
          d="M11 25 C12 10, 38 7, 45 21 C47 26, 42 29, 34 29 C24 29, 13 30, 11 25 Z"
          fill="url(#logoLeaf)"
        />
        <ellipse cx="29" cy="26" rx="16.5" ry="4.6" fill="#4f894c" />
        <ellipse cx="29" cy="39.5" rx="15.5" ry="14" fill="url(#logoSkin)" />
        {/* Soft blush cheeks */}
        <ellipse cx="18.2" cy="43.5" rx="3.8" ry="2.4" fill="#e58070" opacity="0.45" />
        <ellipse cx="39.8" cy="43.5" rx="3.8" ry="2.4" fill="#e58070" opacity="0.45" />
        {/* Recessed eye socket AO */}
        <ellipse cx="29.2" cy="36.8" rx="9.4" ry="5.6" fill="#9a7954" opacity="0.24" />
        {/* Borderless 3D clay eyeball spheres */}
        <ellipse cx="25.2" cy="36.2" rx="4.4" ry="5.3" fill="url(#logoEyeSphere)" />
        <ellipse cx="33.2" cy="36.2" rx="4.4" ry="5.3" fill="url(#logoEyeSphere)" />
        <g className="clay-pupil-look">
          <circle cx="26.2" cy="36.2" r="2.0" fill="#1c110a" />
          <circle cx="34.2" cy="36.2" r="2.0" fill="#1c110a" />
          <circle cx="25.3" cy="35.1" r="0.9" fill="#ffffff" />
          <circle cx="33.3" cy="35.1" r="0.9" fill="#ffffff" />
        </g>
        {/* Sculpted putty upper clay half-eyelids */}
        <path d="M20.6 34.4 A4.6 3.5 0 0 1 29.8 34.4 Z" fill="#dfc5a0" />
        <path d="M28.6 34.4 A4.6 3.5 0 0 1 37.8 34.4 Z" fill="#dfc5a0" />
        <g className="clay-eye-blink">
          <ellipse cx="25.2" cy="36.2" rx="4.7" ry="5.6" fill="#e8cfa9" />
          <ellipse cx="33.2" cy="36.2" rx="4.7" ry="5.6" fill="#e8cfa9" />
          <path d="M22 36.8 Q25.2 38.8 28.4 36.6 M30 36.8 Q33.2 38.8 36.4 36.6" stroke="#5a3b28" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        {/* Prominent Wallace-style pinched 3D nose */}
        <ellipse cx="29.2" cy="41.4" rx="4.0" ry="2.9" fill="url(#logoNose)" />
        {/* Sculpted joyful ivory grin */}
        <path d="M23.2 45.2 Q29.2 48.2 35.4 44.8 Q29.5 51.6 23.2 45.2 Z" fill="#5e3221" />
        <path d="M24.4 45.5 Q29.2 47.6 34.2 45.2 Q29.4 49.6 24.4 45.5 Z" fill="#fbf5e6" />
      </g>

      {/* Borderless 3D smiling clay star pressed into top-right corner */}
      <g transform="translate(426, 35) rotate(11)" className="clay-wiggle" filter="url(#logoSoftLift)">
        <path
          d="M0 -21 L6.2 -7.2 L20.6 -5.4 L10 4.6 L12.6 18.8 L0 12 L-12.6 18.8 L-10 4.6 L-20.6 -5.4 L-6.2 -7.2 Z"
          fill="url(#logoStar)"
          strokeLinejoin="round"
        />
        <ellipse cx="-4.2" cy="-5.2" rx="3.8" ry="2.3" fill="#fffbe0" opacity="0.82" />
        <circle cx="-3.8" cy="1.2" r="1.4" fill="#4f2d14" />
        <circle cx="3.8" cy="1.2" r="1.4" fill="#4f2d14" />
        <path d="M-2.2 4.2 Q0 6.3 2.2 4.2" stroke="#4f2d14" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Borderless 3D-sculpted baked terracotta CLAYBOUND letterforms with studio cast shadow */}
      <g filter="url(#logoLetterDepth)">
        <text
          x="246"
          y="103"
          textAnchor="middle"
          fontFamily="Fredoka, system-ui, sans-serif"
          fontWeight="700"
          fontSize="62"
          letterSpacing="2"
          fill="url(#logoLetter)"
        >
          CLAYBOUND
        </text>
        <text
          x="244.5"
          y="100.5"
          textAnchor="middle"
          fontFamily="Fredoka, system-ui, sans-serif"
          fontWeight="700"
          fontSize="62"
          letterSpacing="2"
          fill="#ffcdb6"
          opacity="0.34"
        >
          CLAYBOUND
        </text>
      </g>

      {/* Sculpted Aardman clay rivet buttons anchoring bottom rim (knitted green, gold, red heart, Gromit teacup blue!) */}
      <g filter="url(#logoSoftLift)">
        <circle cx="152" cy="128" r="4.6" fill="url(#logoLeaf)" />
        <circle cx="204" cy="130" r="4.6" fill="url(#logoStar)" />
        <path
          d="M246 135 C246 135, 238 129.5, 238 125.2 C238 122.4, 240.3 120.8, 242.5 120.8 C244.1 120.8, 245.4 121.8, 246 123 C246.6 121.8, 247.9 120.8, 249.5 120.8 C251.7 120.8, 254 122.4, 254 125.2 C254 129.5, 246 135, 246 135 Z"
          fill="url(#logoLetter)"
        />
        <circle cx="288" cy="130" r="4.6" fill="url(#logoTeacup)" />
        <circle cx="288" cy="130" r="1.4" fill="#f4ec9e" />
        <circle cx="340" cy="128" r="4.6" fill="url(#logoLeaf)" />
      </g>
    </svg>
  );
}

/**
 * Borderless 3D-lit sculpted clay leaf sprout & rosy blossom trim perched on card corners.
 */
export function ClaySproutTrim({ className = '' }: { className?: string }) {
  return (
    <svg
      width="46"
      height="30"
      viewBox="0 0 46 30"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <filter id="sproutShadow" x="-16%" y="-16%" width="136%" height="145%">
          <feDropShadow dx="1" dy="2.5" stdDeviation="1.6" floodColor="#1e1108" floodOpacity="0.34" />
        </filter>
        <radialGradient id="sproutGreen" cx="28%" cy="22%" r="82%">
          <stop offset="0%" stopColor="#77b46b" />
          <stop offset="56%" stopColor="#3c733d" />
          <stop offset="100%" stopColor="#1e4221" />
        </radialGradient>
      </defs>
      <g filter="url(#sproutShadow)">
        <g className="clay-wiggle">
          <ellipse
            cx="15"
            cy="16"
            rx="11.5"
            ry="6.8"
            transform="rotate(-24 15 16)"
            fill="url(#sproutGreen)"
          />
          <path d="M9 19 Q15 15 21 14" stroke="#d4f2ae" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
          <ellipse
            cx="30"
            cy="17"
            rx="10"
            ry="6"
            transform="rotate(18 30 17)"
            fill="url(#sproutGreen)"
          />
        </g>
        <g transform="translate(23, 18)">
          <circle cx="-3.6" cy="0" r="3.8" fill="#f0a292" />
          <circle cx="3.6" cy="0" r="3.8" fill="#f0a292" />
          <circle cx="0" cy="-3.6" r="3.8" fill="#f0a292" />
          <circle cx="0" cy="3.6" r="3.8" fill="#f0a292" />
          <circle cx="0" cy="0" r="3.0" fill="#f4ca54" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Borderless 3D-sculpted miniature clay theme charms for each of the 3 playable chapters.
 */
export function LevelThemeCharm({
  kind,
  size = 42,
}: {
  kind: 'cottage' | 'mushroom' | 'moon';
  size?: number;
}) {
  if (kind === 'cottage') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="charmDisc1" cx="28%" cy="22%" r="82%">
            <stop offset="0%" stopColor="#eef6da" />
            <stop offset="62%" stopColor="#cde0ad" />
            <stop offset="100%" stopColor="#8eab6e" />
          </radialGradient>
          <radialGradient id="charmRoof1" cx="28%" cy="20%" r="82%">
            <stop offset="0%" stopColor="#ef8966" />
            <stop offset="56%" stopColor="#c54f32" />
            <stop offset="100%" stopColor="#812a17" />
          </radialGradient>
          <filter id="charmLift1" x="-12%" y="-12%" width="128%" height="132%">
            <feDropShadow dx="0.8" dy="2" stdDeviation="1.4" floodColor="#24150a" floodOpacity="0.32" />
          </filter>
        </defs>
        <circle cx="24" cy="24" r="22" fill="url(#charmDisc1)" />
        <g filter="url(#charmLift1)">
          <circle cx="34.5" cy="11.5" r="3.3" fill="#fffdf8" />
          <circle cx="37.5" cy="7.5" r="2.3" fill="#fffdf8" />
          <rect x="30" y="14" width="5.5" height="9" rx="2.2" fill="#b55539" />
          <rect x="13" y="23" width="22" height="14.5" rx="4.5" fill="#f7ebd2" />
          <path
            d="M9.5 25.5 C15 15, 33 15, 38.5 25.5 C39.5 27.5, 37.8 28.5, 35.5 28.2 H12.5 C10.2 28.5, 8.5 27.5, 9.5 25.5 Z"
            fill="url(#charmRoof1)"
          />
          <path d="M18 37.5 V30.5 C18 28.2, 23 28.2, 23 30.5 V37.5 Z" fill="#6d472d" />
          <circle cx="29" cy="31.5" r="3.4" fill="#f9d86c" />
        </g>
      </svg>
    );
  }

  if (kind === 'mushroom') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="charmDisc2" cx="28%" cy="22%" r="82%">
            <stop offset="0%" stopColor="#fff0e0" />
            <stop offset="62%" stopColor="#f3cdb0" />
            <stop offset="100%" stopColor="#c7926f" />
          </radialGradient>
          <radialGradient id="charmCap2" cx="28%" cy="20%" r="82%">
            <stop offset="0%" stopColor="#f08764" />
            <stop offset="56%" stopColor="#c94d32" />
            <stop offset="100%" stopColor="#842715" />
          </radialGradient>
          <filter id="charmLift2" x="-12%" y="-12%" width="128%" height="132%">
            <feDropShadow dx="0.8" dy="2" stdDeviation="1.4" floodColor="#24150a" floodOpacity="0.32" />
          </filter>
        </defs>
        <circle cx="24" cy="24" r="22" fill="url(#charmDisc2)" />
        <g filter="url(#charmLift2)">
          <path
            d="M17.5 24.5 H30.5 C31.8 31, 31 37.5, 24 37.5 C17 37.5, 16.2 31, 17.5 24.5 Z"
            fill="#f7ebd2"
          />
          <circle cx="21.2" cy="30.5" r="1.4" fill="#462b1c" />
          <circle cx="26.8" cy="30.5" r="1.4" fill="#462b1c" />
          <path d="M22.3 33 Q24 34.7 25.7 33" stroke="#462b1c" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="19" cy="32.2" rx="1.6" ry="1" fill="#ec8b7a" opacity="0.58" />
          <ellipse cx="29" cy="32.2" rx="1.6" ry="1" fill="#ec8b7a" opacity="0.58" />
          <path
            d="M9.5 24.5 C9.5 13.2, 38.5 13.2, 38.5 24.5 C38.5 27.5, 33 28.4, 24 28.4 C15 28.4, 9.5 27.5, 9.5 24.5 Z"
            fill="url(#charmCap2)"
          />
          <circle cx="17" cy="20" r="3.1" fill="#fff7e6" />
          <circle cx="26.5" cy="18.2" r="3.6" fill="#fff7e6" />
          <circle cx="33" cy="22.8" r="2.3" fill="#fff7e6" />
        </g>
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="charmDisc3" cx="28%" cy="22%" r="82%">
          <stop offset="0%" stopColor="#dcd2f2" />
          <stop offset="60%" stopColor="#9d8ac4" />
          <stop offset="100%" stopColor="#58477d" />
        </radialGradient>
        <radialGradient id="charmMoon3" cx="28%" cy="24%" r="80%">
          <stop offset="0%" stopColor="#fff8d0" />
          <stop offset="56%" stopColor="#f4cc62" />
          <stop offset="100%" stopColor="#b88424" />
        </radialGradient>
        <filter id="charmLift3" x="-12%" y="-12%" width="128%" height="132%">
          <feDropShadow dx="0.8" dy="2" stdDeviation="1.5" floodColor="#1c1230" floodOpacity="0.38" />
        </filter>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#charmDisc3)" />
      <g filter="url(#charmLift3)">
        <path
          d="M27.5 11.5 C18.5 11.5, 12.2 18.4, 13.2 26.8 C14.2 34.5, 21.8 38.5, 29.8 35.8 C23.4 34.6, 20 29.5, 20.5 23.4 C21 17.5, 24.2 13.6, 27.5 11.5 Z"
          fill="url(#charmMoon3)"
        />
        <path d="M16.2 25.5 Q18.2 27.2 20 25.5" stroke="#634014" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="18.5" cy="29" rx="1.8" ry="1.1" fill="#ec8d7d" opacity="0.56" />
        <path
          d="M33 17 L34.8 20.8 L39 21.4 L36 24.2 L36.7 28.4 L33 26.4 L29.3 28.4 L30 24.2 L27 21.4 L31.2 20.8 Z"
          fill="url(#charmMoon3)"
        />
      </g>
    </svg>
  );
}

export function ClaySparkleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="sparkleGold" cx="30%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#fff8c6" />
          <stop offset="56%" stopColor="#f0bf46" />
          <stop offset="100%" stopColor="#a87318" />
        </radialGradient>
      </defs>
      <path
        d="M12 2.5 C13.2 8.2, 15.8 10.8, 21.5 12 C15.8 13.2, 13.2 15.8, 12 21.5 C10.8 15.8, 8.2 13.2, 2.5 12 C8.2 10.8, 10.8 8.2, 12 2.5 Z"
        fill="url(#sparkleGold)"
      />
    </svg>
  );
}

/**
 * Borderless 3D-lit Wallace & Gromit sculpted clay puppet medallion of Pip!
 */
export function PipMoodMedallion({
  mood = 'curious',
  size = 56,
}: {
  mood?: PipMood;
  size?: number;
}) {
  const isCelebrating = mood === 'celebrating';
  const isSurprised = mood === 'surprised';
  const isHappy = mood === 'happy';
  const isDetermined = mood === 'determined';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 68 68"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <filter id="pipMedShadow" x="-12%" y="-12%" width="128%" height="132%">
          <feDropShadow dx="1" dy="2.5" stdDeviation="1.8" floodColor="#26150a" floodOpacity="0.36" />
        </filter>
        <radialGradient id="pipMedBack" cx="26%" cy="20%" r="86%">
          <stop offset="0%" stopColor="#82cdee" />
          <stop offset="58%" stopColor="#4c9ac6" />
          <stop offset="100%" stopColor="#265f82" />
        </radialGradient>
        <radialGradient id="pipSkin3d" cx="30%" cy="24%" r="80%">
          <stop offset="0%" stopColor="#fff8ea" />
          <stop offset="54%" stopColor="#f1dfc2" />
          <stop offset="100%" stopColor="#bfa37d" />
        </radialGradient>
        <radialGradient id="pipVest3d" cx="28%" cy="20%" r="82%">
          <stop offset="0%" stopColor="#589452" />
          <stop offset="56%" stopColor="#2f6132" />
          <stop offset="100%" stopColor="#18381b" />
        </radialGradient>
        <radialGradient id="pipScarf3d" cx="30%" cy="22%" r="80%">
          <stop offset="0%" stopColor="#ef7f60" />
          <stop offset="56%" stopColor="#c74b30" />
          <stop offset="100%" stopColor="#822614" />
        </radialGradient>
        <radialGradient id="pipEye3d" cx="32%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f4ecdc" />
          <stop offset="100%" stopColor="#bfb097" />
        </radialGradient>
        <radialGradient id="pipNose3d" cx="30%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#ffd2bc" />
          <stop offset="56%" stopColor="#e69e82" />
          <stop offset="100%" stopColor="#ae664a" />
        </radialGradient>
      </defs>

      {/* Gromit sky-blue polka-dot glazed ceramic medallion saucer */}
      <circle cx="34" cy="34" r="32" fill="url(#pipMedBack)" />
      <circle cx="15" cy="18" r="3.4" fill="#f4ec9e" opacity="0.7" />
      <circle cx="54" cy="20" r="3.2" fill="#f4ec9e" opacity="0.68" />
      <circle cx="14" cy="46" r="3.1" fill="#f4ec9e" opacity="0.65" />
      <circle cx="55" cy="46" r="3.2" fill="#f4ec9e" opacity="0.65" />

      <g className="clay-puppet-nod" filter="url(#pipMedShadow)">
        {/* Wallace-style knitted green vest shoulders & crimson clay neckerchief */}
        <ellipse cx="34" cy="59" rx="18.5" ry="10.5" fill="url(#pipVest3d)" />
        <ellipse cx="34" cy="51.5" rx="13.2" ry="4.6" fill="url(#pipScarf3d)" />

        {/* Sculpted putty side ears */}
        <ellipse cx="17.5" cy="36.5" rx="3.8" ry="4.6" fill="url(#pipSkin3d)" />
        <ellipse cx="50.5" cy="36.5" rx="3.8" ry="4.6" fill="url(#pipSkin3d)" />

        {/* Borderless 3D matte putty clay head */}
        <ellipse cx="34" cy="35.5" rx="16.8" ry="15.2" fill="url(#pipSkin3d)" />
        <ellipse cx="22.2" cy="40.4" rx="4" ry="2.5" fill="#e58070" opacity="0.46" />
        <ellipse cx="45.8" cy="40.4" rx="4" ry="2.5" fill="#e58070" opacity="0.46" />

        {/* Knitted forest-green clay cap + fluffy matte cream pom-pom */}
        <circle cx="13" cy="21" r="5.8" fill="#f7efe0" />
        <path
          d="M15 23 C17 9, 48 8, 52 22 C53 26, 47 27, 34 27 C22 27, 15 26, 15 23 Z"
          fill="url(#pipVest3d)"
        />
        <ellipse cx="34" cy="24.5" rx="17.5" ry="4.4" fill="#498249" />
        <circle cx="43.5" cy="22.5" r="2.8" fill="#f2c44d" />

        {/* Borderless 3D glossy close-set Wallace & Gromit eyeballs */}
        {isCelebrating ? (
          <g stroke="#543624" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M25.5 35.5 Q29.2 30.2 32.8 35.5" />
            <path d="M35.2 35.5 Q38.8 30.2 42.5 35.5" />
          </g>
        ) : (
          <g>
            <ellipse cx="34" cy="34.8" rx="10.2" ry="5.8" fill="#9a7852" opacity="0.24" />
            <ellipse cx="29.4" cy="34.2" rx="4.7" ry={isSurprised ? 5.9 : 5.2} fill="url(#pipEye3d)" />
            <ellipse cx="38.6" cy="34.2" rx="4.7" ry={isSurprised ? 5.9 : 5.2} fill="url(#pipEye3d)" />
            <g className={isSurprised ? '' : 'clay-pupil-look'}>
              <circle cx="30.1" cy={isSurprised ? 33.4 : 34.4} r={isSurprised ? 1.7 : 2.15} fill="#1b100a" />
              <circle cx="39.3" cy={isSurprised ? 33.4 : 34.4} r={isSurprised ? 1.7 : 2.15} fill="#1b100a" />
              <circle cx="29.2" cy={isSurprised ? 32.4 : 33.3} r="0.9" fill="#ffffff" />
              <circle cx="38.4" cy={isSurprised ? 32.4 : 33.3} r="0.9" fill="#ffffff" />
            </g>

            {isDetermined && (
              <g>
                <path d="M24.2 31.4 L34.2 33.4 L34.2 28.4 L24.2 28.4 Z" fill="#dfc5a0" />
                <path d="M43.8 31.4 L33.8 33.4 L33.8 28.4 L43.8 28.4 Z" fill="#dfc5a0" />
              </g>
            )}
            {mood === 'curious' && (
              <g>
                <path d="M24.6 32.4 A4.9 3.6 0 0 1 34.2 32.4 Z" fill="#dfc5a0" />
                <path d="M33.8 32.4 A4.9 3.6 0 0 1 43.4 32.4 Z" fill="#dfc5a0" />
              </g>
            )}

            {!isSurprised && (
              <g className="clay-eye-blink">
                <ellipse cx="29.4" cy="34.2" rx="5" ry="5.6" fill="#e8cfa9" />
                <ellipse cx="38.6" cy="34.2" rx="5" ry="5.6" fill="#e8cfa9" />
                <path d="M25.8 34.8 Q29.4 36.8 33 34.8 M35 34.8 Q38.6 36.8 42.2 34.8" stroke="#583a26" strokeWidth="1.7" strokeLinecap="round" />
              </g>
            )}
          </g>
        )}

        {/* Prominent 3D pinched clay nose */}
        <ellipse cx="34" cy="39.8" rx="4.2" ry="3.0" fill="url(#pipNose3d)" />

        {isSurprised ? (
          <ellipse cx="34" cy="45.2" rx="3.1" ry="3.8" fill="#52261a" />
        ) : isHappy || isCelebrating ? (
          <g>
            <path d="M27.0 43.4 Q34 45.8 41.0 43.2 Q34.2 51.2 27.0 43.4 Z" fill="#5e3221" />
            <path d="M28.4 43.8 Q34 45.5 39.6 43.6 Q34.1 48.9 28.4 43.8 Z" fill="#fbf5e6" />
          </g>
        ) : isDetermined ? (
          <path d="M29.5 45.4 Q34 44.2 38.8 45.2" stroke="#5e3b27" strokeWidth="2.1" strokeLinecap="round" />
        ) : (
          <path d="M28.8 44.2 Q34 47.6 39.8 43.8" stroke="#5e3b27" strokeWidth="2.1" strokeLinecap="round" />
        )}
      </g>

      {(isCelebrating || isHappy) && (
        <path
          d="M54 10 L55.8 13.8 L59.8 14.4 L56.8 17.2 L57.5 21 L54 19.1 L50.5 21 L51.2 17.2 L48.2 14.4 L52.2 13.8 Z"
          fill="#f5ca56"
        />
      )}
    </svg>
  );
}

/**
 * Borderless 3D-sculpted chubby smiling clay star!
 */
export function ClayStarIcon({
  filled,
  size = 24,
}: {
  filled: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="star3dFilled" cx="30%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#fff8c4" />
          <stop offset="52%" stopColor="#f0bf44" />
          <stop offset="100%" stopColor="#a87216" />
        </radialGradient>
        <radialGradient id="star3dEmpty" cx="30%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#dfd0b4" />
          <stop offset="100%" stopColor="#b59f7e" />
        </radialGradient>
      </defs>
      <path
        d="M14 2.5 L17.6 9.3 L25 10.4 L19.6 15.6 L20.9 23 L14 19.4 L7.1 23 L8.4 15.6 L3 10.4 L10.4 9.3 Z"
        fill={filled ? 'url(#star3dFilled)' : 'url(#star3dEmpty)'}
        strokeLinejoin="round"
      />
      {filled ? (
        <>
          <ellipse cx="11.2" cy="10" rx="2.6" ry="1.5" transform="rotate(-24 11.2 10)" fill="#fffbe0" opacity="0.86" />
          <circle cx="11.8" cy="13.4" r="1.15" fill="#4f2d12" />
          <circle cx="16.2" cy="13.4" r="1.15" fill="#4f2d12" />
          <path d="M12.7 15.4 Q14 16.8 15.3 15.4" stroke="#4f2d12" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <circle cx="14" cy="14" r="2.2" fill="#9c8566" opacity="0.55" />
      )}
    </svg>
  );
}

/**
 * Borderless 3D-sculpted plump golden clay key.
 */
export function ClayKeyIcon({
  found,
  size = 24,
}: {
  found: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="key3dGold" cx="30%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#fff8c6" />
          <stop offset="54%" stopColor="#edb83d" />
          <stop offset="100%" stopColor="#a36e15" />
        </radialGradient>
      </defs>
      <path
        d="M13.5 13 H22.6 M18.5 13 V17.5 M22 13 V16.4"
        stroke={found ? '#b8821d' : '#ab9678'}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M13.5 12.6 H22.3 M18.5 12.6 V17 M22 12.6 V16"
        stroke={found ? '#fae084' : '#d5c4a6'}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle
        cx="8.6"
        cy="13"
        r="6.2"
        fill={found ? 'url(#key3dGold)' : '#c7b495'}
      />
      <circle cx="8.6" cy="13" r="2.2" fill={found ? '#6a4218' : '#9c8668'} />
      {found && <ellipse cx="6.8" cy="10.2" rx="1.8" ry="1" fill="#fffbe0" opacity="0.88" />}
    </svg>
  );
}

/**
 * Borderless 3D-sculpted miniature clay treasure chest icon (keepsakes).
 */
export function ClayChestIcon({
  found,
  size = 22,
}: {
  found: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="chest3dWood" cx="30%" cy="24%" r="80%">
          <stop offset="0%" stopColor="#d49567" />
          <stop offset="56%" stopColor="#995d38" />
          <stop offset="100%" stopColor="#5a321b" />
        </radialGradient>
        <radialGradient id="chest3dLid" cx="30%" cy="20%" r="82%">
          <stop offset="0%" stopColor="#ef8966" />
          <stop offset="56%" stopColor="#c54f32" />
          <stop offset="100%" stopColor="#7f2815" />
        </radialGradient>
      </defs>
      <rect
        x="3.5"
        y="11"
        width="19"
        height="11.5"
        rx="3.8"
        fill={found ? 'url(#chest3dWood)' : '#c7b495'}
      />
      <path
        d={
          found
            ? 'M4 11 C5 5.2, 21 5.2, 22 11 Z'
            : 'M3.5 12.2 C4.2 6.8, 21.8 6.8, 22.5 12.2 Z'
        }
        fill={found ? 'url(#chest3dLid)' : '#b7a283'}
      />
      {found ? (
        <>
          <circle cx="13" cy="11" r="3.4" fill="#63b0d9" />
          <circle cx="11.9" cy="10.2" r="0.9" fill="#f7ee9e" />
          <circle cx="14.3" cy="11.4" r="0.8" fill="#f7ee9e" />
          <rect x="11" y="13" width="4" height="4.2" rx="1.6" fill="#f5ca5c" />
        </>
      ) : (
        <rect x="11" y="12" width="4" height="4.2" rx="1.6" fill="#9c8668" />
      )}
    </svg>
  );
}

/**
 * Borderless 3D-sculpted iridescent lavender-rose hidden bonus star.
 */
export function ClayBonusStarIcon({
  found,
  size = 22,
}: {
  found: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="bonusStar3d" cx="30%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#fff7ff" />
          <stop offset="48%" stopColor="#d996e8" />
          <stop offset="100%" stopColor="#7a4ba6" />
        </radialGradient>
      </defs>
      <path
        d="M14 2.5 L17.6 9.3 L25 10.4 L19.6 15.6 L20.9 23 L14 19.4 L7.1 23 L8.4 15.6 L3 10.4 L10.4 9.3 Z"
        fill={found ? 'url(#bonusStar3d)' : '#cfc0a8'}
        strokeLinejoin="round"
      />
      {found ? (
        <>
          <ellipse cx="11.2" cy="10" rx="2.6" ry="1.5" transform="rotate(-24 11.2 10)" fill="#ffffff" opacity="0.88" />
          <circle cx="11.8" cy="13.5" r="1.15" fill="#3a204d" />
          <circle cx="16.2" cy="13.5" r="1.15" fill="#3a204d" />
          <path d="M12.7 15.6 Q14 17 15.3 15.6" stroke="#3a204d" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <circle cx="14" cy="14" r="2.2" fill="#9d896d" opacity="0.52" />
      )}
    </svg>
  );
}

export function ClaySoundIcon({
  muted,
  size = 22,
  tone = 'light',
}: {
  muted: boolean;
  size?: number;
  tone?: 'light' | 'clay';
}) {
  const bodyFill =
    tone === 'clay' ? (muted ? '#9d866b' : '#c74e32') : muted ? '#d7e5ee' : '#fffaf0';
  const crossStroke = tone === 'clay' ? '#8f3a25' : '#ffd4c4';
  const waveInner = tone === 'clay' ? '#366a38' : '#fffaf0';
  const waveOuter = tone === 'clay' ? '#c74e32' : '#f4ec9e';

  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path
        d="M4.5 10.2 H8.6 L14.6 5.6 C15.6 4.9 16.8 5.6 16.8 6.8 V19.2 C16.8 20.4 15.6 21.1 14.6 20.4 L8.6 15.8 H4.5 C3.5 15.8 2.8 15 2.8 14 V12 C2.8 11 3.5 10.2 4.5 10.2 Z"
        fill={bodyFill}
      />
      {muted ? (
        <path
          d="M19.2 10.2 L23.4 15.8 M23.4 10.2 L19.2 15.8"
          stroke={crossStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path d="M19.5 10.2 Q21.6 13 19.5 15.8" stroke={waveInner} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22.2 7.8 Q25.2 13 22.2 18.2" stroke={waveOuter} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function ClayRestartIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path
        d="M6.4 12.2 A7.2 7.2 0 1 1 8.4 18.2"
        stroke="#fffaf0"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M3.4 9.8 L6.2 14.6 L10.8 11.4 Z"
        fill="#f4ec9e"
      />
    </svg>
  );
}

export function ClayPauseIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="6" y="5.5" width="5.4" height="15" rx="2.7" fill="#fffaf0" />
      <rect x="14.6" y="5.5" width="5.4" height="15" rx="2.7" fill="#fffaf0" />
    </svg>
  );
}

export function ClayCloseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M5.5 5.5 L16.5 16.5 M16.5 5.5 L5.5 16.5" stroke="#fffaf0" strokeWidth="3.8" strokeLinecap="round" />
    </svg>
  );
}

export function ClayArrowIcon({ direction, size = 24 }: { direction: 'left' | 'right' | 'up'; size?: number }) {
  const rot = direction === 'left' ? 180 : direction === 'up' ? -90 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <g transform={`rotate(${rot} 13 13)`}>
        <path
          d="M5.5 13 H19.5 M14.2 7.5 L20.2 13 L14.2 18.5"
          stroke="currentColor"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function ClayHandIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path
        d="M9 14 V7.5 C9 6.5 10.6 6.5 10.6 7.5 V12 M10.6 12 V6 C10.6 5 12.4 5 12.4 6 V12 M12.4 12 V6.5 C12.4 5.5 14.2 5.5 14.2 6.5 V12 M14.2 12 V8 C14.2 7 16 7 16 8 V14.5 C16 17.8 14 20 11 20 C8.2 20 6.5 18 6.5 15.2 V12.5 C6.5 11.4 8.2 11.4 8.2 12.5 V14"
        fill="#fffaf0"
      />
    </svg>
  );
}

/**
 * Borderless 3D-sculpted forest-moss clay contact bubble icon.
 */
export function ClayContactIcon({ size = 16 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="28%" cy="22%" r="84%">
          <stop offset="0%" stopColor="#69aa5e" />
          <stop offset="56%" stopColor="#356c37" />
          <stop offset="100%" stopColor="#1d4220" />
        </radialGradient>
      </defs>
      <path
        d="M13 3.2 C6.9 3.2 2.4 7.1 2.4 12.1 C2.4 15.1 4.0 17.7 6.5 19.3 L5.2 22.8 C5.0 23.3 5.5 23.7 6.0 23.5 L10.2 21.3 C11.1 21.5 12.0 21.6 13 21.6 C19.1 21.6 23.6 17.7 23.6 12.1 C23.6 7.1 19.1 3.2 13 3.2 Z"
        fill={`url(#${uid}-bg)`}
      />
      <ellipse cx="9.2" cy="7.4" rx="3.8" ry="1.4" transform="rotate(-18 9.2 7.4)" fill="#d6f5c4" opacity="0.46" />
      <g opacity="0.35">
        <circle cx="8.6" cy="13.0" r="1.45" fill="#18381a" />
        <circle cx="13.2" cy="13.0" r="1.45" fill="#18381a" />
        <circle cx="17.8" cy="13.0" r="1.45" fill="#18381a" />
      </g>
      <circle cx="8.4" cy="12.4" r="1.45" fill="#fffaf0" />
      <circle cx="13.0" cy="12.4" r="1.45" fill="#fffaf0" />
      <circle cx="17.6" cy="12.4" r="1.45" fill="#fffaf0" />
    </svg>
  );
}

/**
 * Borderless 3D-sculpted ceramic-blue clay LinkedIn icon.
 */
export function ClayLinkedInIcon({ size = 18 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="28%" cy="22%" r="84%">
          <stop offset="0%" stopColor="#7ec8eb" />
          <stop offset="56%" stopColor="#3c83b3" />
          <stop offset="100%" stopColor="#225375" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="22" height="22" rx="7" fill={`url(#${uid}-bg)`} />
      <ellipse cx="8.6" cy="6.2" rx="4.2" ry="1.5" fill="#e6f7ff" opacity="0.42" />
      <g transform="translate(0.4 0.8)" opacity="0.35">
        <circle cx="8.2" cy="8.3" r="1.55" fill="#183d57" />
        <path d="M8.2 11.8 V17.8" stroke="#183d57" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M12.6 17.8 V11.8 M12.6 13.8 C12.8 11.7 14.3 11.1 15.8 11.1 C17.5 11.1 18.2 12.2 18.2 13.9 V17.8"
          stroke="#183d57"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="8.2" cy="8.3" r="1.55" fill="#fffaf0" />
      <path d="M8.2 11.8 V17.8" stroke="#fffaf0" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M12.6 17.8 V11.8 M12.6 13.8 C12.8 11.7 14.3 11.1 15.8 11.1 C17.5 11.1 18.2 12.2 18.2 13.9 V17.8"
        stroke="#fffaf0"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Borderless 3D-sculpted putty-and-terracotta clay Gmail envelope icon.
 */
export function ClayGmailIcon({ size = 18 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-env`} cx="26%" cy="20%" r="86%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="58%" stopColor="#f2e4ca" />
          <stop offset="100%" stopColor="#cfb994" />
        </radialGradient>
        <radialGradient id={`${uid}-flap`} cx="28%" cy="20%" r="86%">
          <stop offset="0%" stopColor="#f08866" />
          <stop offset="56%" stopColor="#c84b31" />
          <stop offset="100%" stopColor="#882714" />
        </radialGradient>
      </defs>
      <rect x="2" y="4.5" width="22" height="17" rx="5.2" fill={`url(#${uid}-env)`} />
      <path
        d="M5.6 18.3 V9.1 L13 14.5 L20.4 9.1 V18.3"
        stroke="#9e7f5a"
        strokeWidth="3.0"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.28"
      />
      <path
        d="M5.6 17.8 V8.4 L13 13.8 L20.4 8.4 V17.8"
        stroke={`url(#${uid}-flap)`}
        strokeWidth="3.0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6.4 8.6 L12.4 13" stroke="#ffd2bf" strokeWidth="0.95" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

/**
 * Borderless 3D-sculpted warm espresso-bark clay GitHub medallion icon.
 */
export function ClayGitHubIcon({ size = 18 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="28%" cy="22%" r="84%">
          <stop offset="0%" stopColor="#735542" />
          <stop offset="56%" stopColor="#3b261a" />
          <stop offset="100%" stopColor="#21140d" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx="13" cy="13" r="10.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-clip)`}>
        <circle cx="13" cy="13" r="10.5" fill="#fffaf0" />
        <path
          transform="translate(0.28 0.28) scale(1.06)"
          fill={`url(#${uid}-bg)`}
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
        />
      </g>
      <ellipse cx="9.2" cy="6.6" rx="3.4" ry="1.4" transform="rotate(-24 9.2 6.6)" fill="#e8d4be" opacity="0.32" />
    </svg>
  );
}

export function SpeakerPortrait({
  kind,
}: {
  kind: SpeakerPortraitKind;
}) {
  if (kind === 'bramble') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="bramDisc" cx="28%" cy="20%" r="86%">
            <stop offset="0%" stopColor="#f5e9cf" />
            <stop offset="60%" stopColor="#d9c4a0" />
            <stop offset="100%" stopColor="#ab916a" />
          </radialGradient>
          <radialGradient id="bramSkin" cx="30%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#fff8ea" />
            <stop offset="56%" stopColor="#f1dfc2" />
            <stop offset="100%" stopColor="#bfa37d" />
          </radialGradient>
          <radialGradient id="bramCap" cx="28%" cy="22%" r="82%">
            <stop offset="0%" stopColor="#b5835e" />
            <stop offset="56%" stopColor="#815538" />
            <stop offset="100%" stopColor="#4c2f1d" />
          </radialGradient>
          <filter id="bramLift" x="-12%" y="-12%" width="128%" height="132%">
            <feDropShadow dx="1" dy="2.5" stdDeviation="1.6" floodColor="#26150a" floodOpacity="0.34" />
          </filter>
        </defs>
        <circle cx="34" cy="34" r="32" fill="url(#bramDisc)" />
        <g className="clay-puppet-nod" filter="url(#bramLift)">
          <ellipse cx="34" cy="57" rx="19" ry="12" fill="#2f6132" />
          {/* Gromit sky-blue polka-dot shawl! */}
          <ellipse cx="34" cy="48" rx="17.5" ry="7.4" fill="#4b98c4" />
          <circle cx="24" cy="48" r="2" fill="#f4ec9e" />
          <circle cx="44" cy="48" r="2" fill="#f4ec9e" />
          <ellipse cx="34" cy="34" rx="13.8" ry="12.2" fill="url(#bramSkin)" />
          <ellipse cx="34" cy="43.5" rx="11.8" ry="6.8" fill="#fbf3e2" />
          <ellipse cx="34" cy="48" rx="7.2" ry="4.4" fill="#f3e8d4" />
          <ellipse cx="24" cy="37" rx="2.8" ry="1.8" fill="#e58070" opacity="0.45" />
          <ellipse cx="44" cy="37" rx="2.8" ry="1.8" fill="#e58070" opacity="0.45" />
          <ellipse cx="34" cy="32.8" rx="8.8" ry="5" fill="#9a7852" opacity="0.24" />
          <ellipse cx="29.6" cy="32.4" rx="3.9" ry="4.6" fill="#fffdf8" />
          <ellipse cx="38.2" cy="32.4" rx="3.9" ry="4.6" fill="#fffdf8" />
          <g className="clay-pupil-look">
            <circle cx="29.9" cy="32.6" r="1.8" fill="#1e120b" />
            <circle cx="38.5" cy="32.6" r="1.8" fill="#1e120b" />
            <circle cx="29.1" cy="31.7" r="0.75" fill="#ffffff" />
            <circle cx="37.7" cy="31.7" r="0.75" fill="#ffffff" />
          </g>
          <path d="M25.6 30.8 A4.2 3 0 0 1 33.8 30.8 Z" fill="#dfc5a0" />
          <path d="M34.2 30.8 A4.2 3 0 0 1 42.4 30.8 Z" fill="#dfc5a0" />
          <g className="clay-eye-blink">
            <ellipse cx="29.6" cy="32.4" rx="4.2" ry="4.9" fill="#e8cfa9" />
            <ellipse cx="38.2" cy="32.4" rx="4.2" ry="4.9" fill="#e8cfa9" />
            <path d="M26.4 33 Q29.6 34.8 32.8 33 M35 33 Q38.2 34.8 41.4 33" stroke="#5a3b28" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <ellipse cx="33.9" cy="37.4" rx="4.2" ry="3.0" fill="#e49a7e" />
          <ellipse cx="34" cy="21" rx="20" ry="10.2" fill="url(#bramCap)" />
          <rect x="31.6" y="9" width="5" height="6.8" rx="2.5" fill="#5e3d28" />
        </g>
      </svg>
    );
  }

  if (kind === 'milly') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="millyDisc" cx="28%" cy="20%" r="86%">
            <stop offset="0%" stopColor="#f9edd8" />
            <stop offset="60%" stopColor="#e2c9a6" />
            <stop offset="100%" stopColor="#b5946d" />
          </radialGradient>
          <radialGradient id="millyHat" cx="28%" cy="22%" r="82%">
            <stop offset="0%" stopColor="#83ccee" />
            <stop offset="56%" stopColor="#4b98c4" />
            <stop offset="100%" stopColor="#265f82" />
          </radialGradient>
        </defs>
        <circle cx="34" cy="34" r="32" fill="url(#millyDisc)" />
        <g className="clay-puppet-nod">
          <ellipse cx="34" cy="58" rx="18" ry="11" fill="#c75436" />
          <ellipse cx="34" cy="56" rx="11" ry="9" fill="#f7ebd2" />
          <ellipse cx="34" cy="36" rx="14.5" ry="13" fill="#f5e3c6" />
          <ellipse cx="23.5" cy="40" rx="3.2" ry="2" fill="#e58070" opacity="0.48" />
          <ellipse cx="44.5" cy="40" rx="3.2" ry="2" fill="#e58070" opacity="0.48" />
          <ellipse cx="29.6" cy="34.5" rx="4" ry="4.6" fill="#fffdf8" />
          <ellipse cx="38.4" cy="34.5" rx="4" ry="4.6" fill="#fffdf8" />
          <g className="clay-pupil-look">
            <circle cx="30" cy="34.8" r="1.85" fill="#1e120b" />
            <circle cx="38.8" cy="34.8" r="1.85" fill="#1e120b" />
            <circle cx="29.2" cy="33.8" r="0.75" fill="#ffffff" />
            <circle cx="38" cy="33.8" r="0.75" fill="#ffffff" />
          </g>
          <ellipse cx="34" cy="39.5" rx="3.6" ry="2.6" fill="#e59a7d" />
          <path d="M29.4 43.4 Q34 46.8 38.6 43.4" stroke="#5a3622" strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="34" cy="22.5" rx="18" ry="9.5" fill="url(#millyHat)" />
          <circle cx="26" cy="21" r="2.2" fill="#f4ec9e" />
          <circle cx="37" cy="19.5" r="2.4" fill="#f4ec9e" />
          <circle cx="44" cy="23.5" r="1.8" fill="#f4ec9e" />
        </g>
      </svg>
    );
  }

  if (kind === 'toadie') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="toadieDisc" cx="28%" cy="20%" r="86%">
            <stop offset="0%" stopColor="#fff0dc" />
            <stop offset="60%" stopColor="#ecc7a2" />
            <stop offset="100%" stopColor="#be8c64" />
          </radialGradient>
          <radialGradient id="toadieCap" cx="28%" cy="20%" r="84%">
            <stop offset="0%" stopColor="#f28966" />
            <stop offset="56%" stopColor="#c94f32" />
            <stop offset="100%" stopColor="#822715" />
          </radialGradient>
        </defs>
        <circle cx="34" cy="34" r="32" fill="url(#toadieDisc)" />
        <g className="clay-puppet-nod">
          <ellipse cx="34" cy="58" rx="17" ry="10.5" fill="#3a733e" />
          <ellipse cx="34" cy="40" rx="13.5" ry="12" fill="#f6e7cc" />
          <ellipse cx="25" cy="43" rx="2.8" ry="1.8" fill="#e58070" opacity="0.46" />
          <ellipse cx="43" cy="43" rx="2.8" ry="1.8" fill="#e58070" opacity="0.46" />
          <ellipse cx="30" cy="38.5" rx="3.8" ry="4.4" fill="#fffdf8" />
          <ellipse cx="38" cy="38.5" rx="3.8" ry="4.4" fill="#fffdf8" />
          <g className="clay-pupil-look">
            <circle cx="30.4" cy="38.8" r="1.8" fill="#1e120b" />
            <circle cx="38.4" cy="38.8" r="1.8" fill="#1e120b" />
          </g>
          <path d="M29.6 45.2 Q34 48.2 38.4 45.2" stroke="#5a3622" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M12 29 C12 13, 56 13, 56 29 C56 33, 46 34.5, 34 34.5 C22 34.5, 12 33, 12 29 Z" fill="url(#toadieCap)" />
          <circle cx="23" cy="23" r="3.4" fill="#fff8e8" />
          <circle cx="36" cy="20" r="4" fill="#fff8e8" />
          <circle cx="47" cy="25.5" r="2.8" fill="#fff8e8" />
        </g>
      </svg>
    );
  }

  if (kind === 'luma') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="lumaDisc" cx="28%" cy="20%" r="86%">
            <stop offset="0%" stopColor="#dfd5f4" />
            <stop offset="60%" stopColor="#9e8bc5" />
            <stop offset="100%" stopColor="#5a4980" />
          </radialGradient>
        </defs>
        <circle cx="34" cy="34" r="32" fill="url(#lumaDisc)" />
        <g className="clay-puppet-nod">
          <ellipse cx="34" cy="56" rx="18" ry="13" fill="#8e6b54" />
          <ellipse cx="34" cy="57" rx="11.5" ry="10" fill="#f5e8d0" />
          <ellipse cx="34" cy="46" rx="15" ry="5" fill="#7c62ac" />
          <ellipse cx="22.5" cy="21" rx="4.8" ry="6.5" fill="#795944" />
          <ellipse cx="45.5" cy="21" rx="4.8" ry="6.5" fill="#795944" />
          <ellipse cx="34" cy="32" rx="15.5" ry="13.2" fill="#8e6b54" />
          <circle cx="28.2" cy="31.5" r="5.2" fill="#f8db72" />
          <circle cx="39.8" cy="31.5" r="5.2" fill="#f8db72" />
          <g className="clay-pupil-look">
            <circle cx="28.4" cy="31.5" r="2.4" fill="#1c1126" />
            <circle cx="40" cy="31.5" r="2.4" fill="#1c1126" />
            <circle cx="27.5" cy="30.5" r="0.9" fill="#ffffff" />
            <circle cx="39.1" cy="30.5" r="0.9" fill="#ffffff" />
          </g>
          <ellipse cx="34" cy="36.5" rx="3.4" ry="3" fill="#e9a93c" />
        </g>
      </svg>
    );
  }

  if (kind === 'gate') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <circle cx="34" cy="34" r="32" fill="#e4d4b6" />
        <path d="M16 55 V29 C16 17 52 17 52 29 V55 Z" fill="#9c8e7c" />
        <rect x="24" y="30" width="20" height="25" rx="3.5" fill="#c75235" />
        <circle cx="34" cy="40.5" r="4" fill="#f5ca5c" />
        <path d="M32.3 42.5 L35.7 42.5 L36.5 48 L31.5 48 Z" fill="#3a2316" />
        <circle cx="23" cy="25" r="2.4" fill="#f2c451" />
        <circle cx="34" cy="21.5" r="2.6" fill="#f2c451" />
        <circle cx="45" cy="25" r="2.4" fill="#f2c451" />
      </svg>
    );
  }

  if (kind === 'portal') {
    return (
      <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
        <circle cx="34" cy="34" r="32" fill="#e4d4b6" />
        <circle cx="34" cy="34" r="21" fill="#8f74bd" />
        <path
          d="M34 20 C42 20, 46 27, 45 34 C44 41, 37 45, 31 44 C26 43, 23 38, 24 33 C25 29, 29 27, 33 28 C36 29, 37 32, 35 35"
          stroke="#fbf4ff"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 68 68" className="w-16 h-16 shrink-0" aria-hidden="true">
      <circle cx="34" cy="34" r="32" fill="#e4d4b6" />
      <rect x="30" y="36" width="8.5" height="20" rx="3.5" fill="#6f4b34" />
      <rect x="14" y="16" width="40" height="23" rx="7.5" fill="#a87953" />
      <ellipse cx="23" cy="16" rx="7" ry="3.5" fill="#498249" />
      <path d="M21 24.5 H47 M21 31 H40" stroke="#52331f" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function ClayMimeStrip({
  kind,
  starsCollected = 0,
  hasKey = false,
}: {
  kind: ClayMimeKind;
  starsCollected?: number;
  hasKey?: boolean;
}) {
  const arrow = (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" className="shrink-0 text-[#7a583f]" aria-hidden="true">
      <path d="M2 7 H16 M12 3 L17 7 L12 11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const plus = (
    <span className="font-display font-bold text-sm text-[#7a583f] leading-none" aria-hidden="true">
      +
    </span>
  );

  const miniGate = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 21 V11 C4 5.5 20 5.5 20 11 V21 Z" fill="#9c8e7c" />
      <rect x="8.5" y="11" width="7" height="10" rx="1.5" fill="#c75235" />
      <circle cx="12" cy="15.5" r="1.5" fill="#f5ca5c" />
    </svg>
  );

  const miniPortal = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#8f74bd" />
      <path d="M12 6.5 C16 6.5 17.5 10.5 16 14 C14.5 17 10 17.5 8.5 14.5 C7.5 12 9 9.5 11.5 10" stroke="#fff7ff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );

  const miniBoulder = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12.5" r="8.5" fill="#8b7d6e" />
      <ellipse cx="9.5" cy="9.5" rx="3" ry="1.8" fill="#cbc0b2" opacity="0.6" />
      <ellipse cx="14.5" cy="7.5" rx="3.8" ry="2.2" fill="#498249" />
    </svg>
  );

  const miniRunePad = (
    <svg width="26" height="22" viewBox="0 0 26 22" fill="none" aria-hidden="true">
      <rect x="2" y="11" width="22" height="8" rx="4" fill="#c75235" />
      <ellipse cx="13" cy="11" rx="7" ry="3.5" fill="#9b7ec9" />
    </svg>
  );

  const miniMushroom = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="12" width="6" height="9" rx="2.5" fill="#f4e6ca" />
      <ellipse cx="12" cy="10.5" rx="9.5" ry="6.2" fill="#c75235" />
      <circle cx="8.5" cy="9.2" r="1.7" fill="#fff7e6" />
      <circle cx="14.5" cy="8.5" r="2" fill="#fff7e6" />
    </svg>
  );

  return (
    <div
      className="clay-recess mt-2 px-3 py-1.5 inline-flex items-center flex-wrap gap-2"
      aria-hidden="true"
    >
      {kind === 'side-quest' ? (
        <>
          <ClayChestIcon found size={22} />
          {arrow}
          <ClayBonusStarIcon found size={21} />
          {arrow}
          <ClaySparkleIcon size={20} />
        </>
      ) : kind === 'boulder-puzzle' ? (
        <>
          {miniBoulder}
          {arrow}
          {miniRunePad}
          {arrow}
          <ClayKeyIcon found size={22} />
        </>
      ) : kind === 'creek-bounce' ? (
        <>
          {miniMushroom}
          {arrow}
          <ClayStarIcon filled size={22} />
        </>
      ) : kind === 'gate-ready' ? (
        <>
          <span className="inline-flex items-center gap-0.5">
            <ClayStarIcon filled size={21} />
            <span className="font-display font-bold text-xs text-[#3b2619] tabular-nums">5/5</span>
          </span>
          {plus}
          <ClayKeyIcon found size={21} />
          {arrow}
          {miniGate}
          {arrow}
          {miniPortal}
        </>
      ) : (
        <>
          <span className="inline-flex items-center gap-1">
            <ClayStarIcon filled={starsCollected >= 5} size={21} />
            <span className="font-display font-bold text-xs text-[#3b2619] tabular-nums">
              {starsCollected}/5
            </span>
          </span>
          {plus}
          <ClayKeyIcon found={hasKey} size={21} />
          {arrow}
          {miniGate}
          {arrow}
          {miniPortal}
        </>
      )}
    </div>
  );
}
