/**
 * The avatar set: nine drawn characters, lifted 1:1 from the agreed Home design (1G). The sprite is
 * mounted once (<AvatarSprite />); <Av name="shark" /> draws one anywhere.
 */
import type { Avatar } from "@home-game/protocol";

export const AVATAR_LABELS: Record<Avatar, string> = {
  shark: "Shark",
  fish: "Fish",
  cowboy: "Cowboy",
  robot: "Robot",
  ghost: "Ghost",
  fox: "Fox",
  tophat: "Top hat",
  octopus: "Octopus",
  alien: "Alien",
};

export function AvatarSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <clipPath id="disc">
          <circle cx="32" cy="32" r="32" />
        </clipPath>
        <symbol id="av-shark" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#2f4b57" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M27 29 L33 13 L40 28Z" fill="#a9b8bb" />
              <path d="M9 41 L1 31 L4 41 L1 52Z" fill="#a9b8bb" />
              <path
                d="M8 41 C16 29 34 23 50 28 C56 30 60 34 62 39 C54 47 28 49 8 41Z"
                fill="#a9b8bb"
              />
              <path d="M20 43 C32 46 50 45 61 40 C52 47 30 49 20 43Z" fill="#efe4cc" />
              <path d="M37 33 v6 M41 32 v6" fill="none" />
              <path d="M48 39.5 l2 2.2 l2 -2.2 l2 2.2 l2 -2.2" fill="none" strokeWidth="1.6" />
            </g>
            <circle cx="49" cy="33" r="2.2" fill="#17130f" />
          </g>
        </symbol>

        <symbol id="av-fish" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#2c5850" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M44 34 L58 22 L55 34 L58 46Z" fill="#d07845" />
              <path d="M23 24 Q31 13 40 24Z" fill="#d07845" />
              <ellipse cx="30" cy="35" rx="17" ry="12.5" fill="#d07845" />
              <path
                d="M34 28 q3 3 0 6 M39 29 q3 3 0 6 M34 37 q3 3 0 6"
                fill="none"
                strokeWidth="1.6"
              />
              <circle cx="21" cy="32" r="5" fill="#efe4cc" />
              <path d="M13 38.5 q2.5 2 5 0" fill="none" />
              <circle cx="10" cy="20" r="2.6" fill="none" stroke="#efe4cc" strokeWidth="1.6" />
              <circle cx="15" cy="12" r="1.7" fill="none" stroke="#efe4cc" strokeWidth="1.4" />
            </g>
            <circle cx="20" cy="32.5" r="2.3" fill="#17130f" />
          </g>
        </symbol>

        <symbol id="av-cowboy" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#6a3a2a" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M16 64 Q16 52 32 51 Q48 52 48 64Z" fill="#c79a5e" />
              <circle cx="32" cy="39" r="13" fill="#efd8b6" />
              <path d="M19 29 C18 16 24 11 28 14 Q32 17 36 14 C40 11 46 16 45 29Z" fill="#c79a5e" />
              <path
                d="M6 30 Q14 25 20 28 L44 28 Q50 25 58 30 Q46 36 32 35 Q18 36 6 30Z"
                fill="#c79a5e"
              />
              <path
                d="M23 45.5 Q27.5 42.5 32 45 Q36.5 42.5 41 45.5 Q37 48.5 32 47 Q27 48.5 23 45.5Z"
                fill="#3a2418"
              />
            </g>
            <path d="M20 25.5 H44" stroke="#3a2418" strokeWidth="3" />
            <circle cx="27" cy="39.5" r="1.7" fill="#17130f" />
            <circle cx="37" cy="39.5" r="1.7" fill="#17130f" />
          </g>
        </symbol>

        <symbol id="av-robot" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#3a4150" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M32 18 V12" fill="none" />
              <circle cx="32" cy="10" r="3.2" fill="#d07845" />
              <path d="M14 64 Q14 52 32 52 Q50 52 50 64Z" fill="#a9b8bb" />
              <rect x="27" y="45" width="10" height="7" fill="#6f7b80" />
              <rect x="10.5" y="27" width="5" height="11" rx="2" fill="#6f7b80" />
              <rect x="48.5" y="27" width="5" height="11" rx="2" fill="#6f7b80" />
              <rect x="15" y="18" width="34" height="28" rx="7" fill="#a9b8bb" />
              <rect x="21" y="25" width="8" height="8" rx="2" fill="#efe4cc" />
              <rect x="35" y="25" width="8" height="8" rx="2" fill="#efe4cc" />
              <rect x="23" y="37" width="18" height="4.5" rx="1.5" fill="#17130f" />
            </g>
            <circle cx="25" cy="29" r="2" fill="#17130f" />
            <circle cx="39" cy="29" r="2" fill="#17130f" />
            <path d="M27.5 37.5v3.5M32 37.5v3.5M36.5 37.5v3.5" stroke="#a9b8bb" strokeWidth="1.4" />
          </g>
        </symbol>

        <symbol id="av-ghost" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#4a3a58" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path
                d="M17 31 A15 15 0 0 1 47 31 V53 Q44 49 41 53 Q38.5 57 35.5 53 Q32 49 29 53 Q26 57 23 53 Q20 49 17 53Z"
                fill="#efe4cc"
              />
              <path d="M17 38 Q12 37 11 32" fill="none" />
              <path d="M47 38 Q52 37 53 32" fill="none" />
            </g>
            <ellipse cx="26.5" cy="31" rx="2.6" ry="3.6" fill="#17130f" />
            <ellipse cx="37.5" cy="31" rx="2.6" ry="3.6" fill="#17130f" />
            <ellipse cx="32" cy="40.5" rx="2.6" ry="3.2" fill="#17130f" />
          </g>
        </symbol>

        <symbol id="av-fox" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#2b463b" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path
                d="M11 14 L25 27 L39 27 L53 14 L51 35 Q47 47 32 54 Q17 47 13 35Z"
                fill="#d07845"
              />
              <path d="M15 20 L22 27 L16 30Z" fill="#3a2418" />
              <path d="M49 20 L42 27 L48 30Z" fill="#3a2418" />
              <path
                d="M14 36 Q24 37 32 45 Q40 37 50 36 Q46 47 32 54 Q18 47 14 36Z"
                fill="#efe4cc"
              />
            </g>
            <path
              d="M21 33 l6 1.6 M43 33 l-6 1.6"
              stroke="#17130f"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <ellipse cx="32" cy="47" rx="3" ry="2.2" fill="#17130f" />
          </g>
        </symbol>

        <symbol id="av-tophat" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#5a2f37" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M17 64 Q17 53 32 52 Q47 53 47 64Z" fill="#26221e" />
              <path d="M27 52 L32 58 L37 52" fill="#efe4cc" />
              <rect x="20" y="8" width="24" height="26" rx="2" fill="#2b2622" />
              <rect x="20" y="26" width="24" height="5" fill="#c79a5e" />
              <ellipse cx="32" cy="34" rx="18" ry="4.5" fill="#2b2622" />
              <path
                d="M17 47 Q21 40 27 43 Q31 45 32 43.5 Q33 45 37 43 Q43 40 47 47 Q43 44.5 39 48 Q35 50.5 32 48.5 Q29 50.5 25 48 Q21 44.5 17 47Z"
                fill="#efe4cc"
              />
            </g>
            <path
              d="M24 12 V22"
              stroke="#efe4cc"
              strokeOpacity=".35"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </symbol>

        <symbol id="av-octopus" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#373d5c" />
            <g fill="none" strokeLinecap="round">
              <g stroke="#17130f" strokeWidth="7.5">
                <path d="M20 36 Q13 46 19 51 Q24 53 22 47" />
                <path d="M27 38 Q25 50 30 55" />
                <path d="M37 38 Q39 50 34 55" />
                <path d="M44 36 Q51 46 45 51 Q40 53 42 47" />
              </g>
              <g stroke="#d98f86" strokeWidth="4">
                <path d="M20 36 Q13 46 19 51 Q24 53 22 47" />
                <path d="M27 38 Q25 50 30 55" />
                <path d="M37 38 Q39 50 34 55" />
                <path d="M44 36 Q51 46 45 51 Q40 53 42 47" />
              </g>
            </g>
            <path
              d="M15 37 C15 16 49 16 49 37 Q32 42 15 37Z"
              fill="#d98f86"
              stroke="#17130f"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="25.5" cy="30" r="2.6" fill="#17130f" />
            <circle cx="38.5" cy="30" r="2.6" fill="#17130f" />
            <path
              d="M29 35 q3 2 6 0"
              stroke="#17130f"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="36" cy="21" r="1.6" fill="#efe4cc" opacity=".55" />
            <circle cx="41" cy="24" r="1.1" fill="#efe4cc" opacity=".55" />
          </g>
        </symbol>

        <symbol id="av-alien" viewBox="0 0 64 64">
          <g clipPath="url(#disc)">
            <circle cx="32" cy="32" r="32" fill="#3d4a2c" />
            <g stroke="#17130f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M24 15 L19 7 M40 15 L45 7" fill="none" />
              <circle cx="19" cy="7" r="2.4" fill="#a9c48f" />
              <circle cx="45" cy="7" r="2.4" fill="#a9c48f" />
              <path
                d="M32 12 C48 12 53 24 51 32 C49 42 41 52 32 55 C23 52 15 42 13 32 C11 24 16 12 32 12Z"
                fill="#a9c48f"
              />
              <path d="M18 31 Q24 25 30 33 Q24 37.5 18 31Z" fill="#17130f" />
              <path d="M46 31 Q40 25 34 33 Q40 37.5 46 31Z" fill="#17130f" />
              <path d="M29 45 q3 1.6 6 0" fill="none" />
            </g>
            <circle cx="23" cy="30.5" r="1.2" fill="#efe4cc" />
            <circle cx="41" cy="30.5" r="1.2" fill="#efe4cc" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

/** One avatar. `size`: s 24, (none) 32, m 40, l 56, xl 64, as 1G's .av classes. */
export function Av({
  name,
  size,
  className,
}: {
  name: Avatar | string;
  size?: "s" | "m" | "l" | "xl";
  className?: string;
}) {
  return (
    <span className={["av", size, className].filter(Boolean).join(" ")}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <use href={`#av-${name}`} />
      </svg>
    </span>
  );
}
