/**
 * The player types as faces, drawn like the avatars (../avatars.tsx) and used the same way: `Av`
 * and the felt take the name "type-nit". Mounted once with <TypeSprite />.
 */
import type { PlayerType } from "@home-game/training";
import { Av } from "../avatars";

const INK = "#17130f";
const CREAM = "#efe4cc";

const FACES: Record<PlayerType, { bg: string; art: React.ReactNode }> = {
  // A padlock, shut.
  nit: {
    bg: "#4b5140",
    art: (
      <>
        <path d="M22 30v-7a10 10 0 0 1 20 0v7" fill="none" strokeWidth="7" />
        <path d="M22 30v-7a10 10 0 0 1 20 0v7" fill="none" stroke="#b9c0b0" strokeWidth="3.4" />
        <rect x="16" y="29" width="32" height="23" rx="4" fill="#d3a44a" />
        <circle cx="32" cy="38" r="3.4" fill={INK} stroke="none" />
        <path d="M32 39v6" strokeWidth="3" />
      </>
    ),
  },
  // Headphones on.
  reg: {
    bg: "#2f4b57",
    art: (
      <>
        <circle cx="32" cy="35" r="14.5" fill={CREAM} />
        <path d="M15 36v-3a17 17 0 0 1 34 0v3" fill="none" strokeWidth="7" />
        <path d="M15 36v-3a17 17 0 0 1 34 0v3" fill="none" stroke="#a9b8bb" strokeWidth="3.4" />
        <rect x="10" y="31" width="9" height="14" rx="4" fill="#d07845" />
        <rect x="45" y="31" width="9" height="14" rx="4" fill="#d07845" />
        <path d="M24 34h6M34 34h6M28 42h8" fill="none" />
      </>
    ),
  },
  // A beer.
  rec: {
    bg: "#5b4128",
    art: (
      <>
        <path d="M43 27h5a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5" fill="none" strokeWidth="6" />
        <path
          d="M43 27h5a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5"
          fill="none"
          stroke={CREAM}
          strokeWidth="2.6"
        />
        <path d="M18 22h26v28a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill="#e0a23c" />
        <path d="M25 31v15M31 31v15M37 31v15" fill="none" strokeWidth="1.6" />
        <path
          d="M17 26a5 5 0 0 1 0-10 7 7 0 0 1 12-3 7 7 0 0 1 11 2 5.5 5.5 0 0 1 5 11c-4 1-6-1-9 0s-5 3-8 1-7 1-11-1z"
          fill={CREAM}
        />
      </>
    ),
  },
  // The telephone: always calling.
  station: {
    bg: "#5a3547",
    art: (
      <>
        <path d="M19 33h26l5 17a3 3 0 0 1-3 4H17a3 3 0 0 1-3-4z" fill="#c4574a" />
        <circle cx="32" cy="43" r="6.5" fill={CREAM} />
        <circle cx="32" cy="43" r="1.6" fill={INK} stroke="none" />
        <path
          d="M10 27c0-8 9-13 22-13s22 5 22 13c0 4-10 5-11 1-.6-3-4-4-11-4s-10.4 1-11 4c-1 4-11 3-11-1z"
          fill="#c4574a"
        />
        <path d="M26 24v9M38 24v9" fill="none" />
      </>
    ),
  },
  whale: {
    bg: "#20465f",
    art: (
      <>
        <path d="M27 19c-1-5-5-6-8-4M27 19c1-5 5-6 8-4M27 19v5" fill="none" stroke="#bfe0ea" />
        <path d="M49 27c-1-6 1-10 5-12 0 3 1 4 5 5-1 5-4 7-6 8" fill="#7fb0c7" />
        <path
          d="M7 38c0-10 9-15 20-15 9 0 14 4 18 6 3 1 6-1 8-3 2 13-5 26-24 26C14 52 7 47 7 38z"
          fill="#7fb0c7"
        />
        <path d="M8 42c6 4 14 4 20 1 0 5-4 9-7 9-7-1-12-5-13-10z" fill={CREAM} />
        <circle cx="19" cy="36" r="2" fill={INK} stroke="none" />
      </>
    ),
  },
  // Fuse lit.
  maniac: {
    bg: "#5a2a22",
    art: (
      <>
        <path d="M39 20c2-6 7-7 10-3" fill="none" stroke="#d8c9a4" strokeWidth="2.6" />
        <path
          d="M50 8l1.5 5 5-1.5-3 4.5 4.5 3-5.3.6.4 5.4-3.8-3.9-3.8 3.7.6-5.3-5.2-.9 4.6-2.8z"
          fill="#f2a73e"
        />
        <circle cx="28" cy="37" r="17" fill="#39424f" />
        <path d="M34 19l8 7-4 5-9-7z" fill="#6f7c90" />
        <path d="M18 33a11 11 0 0 1 6-7" fill="none" stroke="#9aa6b6" strokeWidth="2.6" />
      </>
    ),
  },
  unknown: {
    bg: "#2b3546",
    art: (
      <>
        <circle cx="32" cy="24" r="10" fill="#7c8aa0" />
        <path d="M12 58c0-13 8-20 20-20s20 7 20 20z" fill="#7c8aa0" />
      </>
    ),
  },
};

export function TypeSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <clipPath id="type-disc">
          <circle cx="32" cy="32" r="32" />
        </clipPath>
        {Object.entries(FACES).map(([type, { bg, art }]) => (
          <symbol key={type} id={`av-type-${type}`} viewBox="0 0 64 64">
            <g clipPath="url(#type-disc)">
              <circle cx="32" cy="32" r="32" fill={bg} />
              <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                {art}
              </g>
            </g>
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export const typeFace = (type: PlayerType) => `type-${type}`;

export function TypeBadge({ type, size }: { type: PlayerType; size?: "s" | "m" | "l" }) {
  return <Av name={typeFace(type)} size={size} className="tr-face" />;
}
