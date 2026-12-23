/**
 * Makes the drawn art for A Song of Rat and Man: the foot soldiers, the castles, the gold, and a
 * everyone whose real art isn't here yet, with a blank where their face goes. Shapes are drawn below, then lit and
 * given a grain so they sit beside the photo-real friends, and saved to public/arcade/rat-and-man.
 *
 *   CHROME=/path/to/chrome-headless-shell bun apps/web/art/rat-and-man.ts     (needs ImageMagick)
 *
 * Everyone faces right and stands on y = 190 of a 200 by 200 square. `hole` is where the face is:
 * the game puts a "?", or whoever claimed the spot, there (HEADS in src/arcade/rat-and-man/art.ts).
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const INK = "#2b1d12";

interface Drawing {
  body: string;
  /** Where the face goes: x, y and radius. None for the foot soldiers, who have their own. */
  hole?: [number, number, number];
}

const eye = (x: number, y: number, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.35}" fill="#fff" stroke="none"/>`;

const DRAWINGS: Record<string, Drawing> = {
  townsman: {
    body: `
      <path d="M150 188V52M138 40v26q12 10 24 0V40M150 38v22" fill="none" stroke="#8a5a2b" stroke-width="6"/>
      <path d="M78 150l-6 38h24l6-30 8 30h24l-10-42z" fill="#5a4632"/>
      <path d="M62 104q36-18 68 0l6 54q-40 14-80 0z" fill="#3f6ea8"/>
      <path d="M58 146q38 12 78 0l1 11q-40 13-80 0z" fill="#d8a43a"/>
      <path d="M120 108q22 4 32 16l-7 11q-14-10-28-10z" fill="#4c7fbd"/><circle cx="151" cy="126" r="8" fill="#e8b48c"/>
      <circle cx="98" cy="78" r="29" fill="#efbd95"/>
      <path d="M96 88q12 8 22-2" fill="none"/>${eye(100, 76)}${eye(116, 76)}<path d="M120 80q9 2 4 8" fill="#efbd95"/>
      <path d="M68 66L74 30h50l6 36z" fill="#9aa5ae"/><path d="M62 66h74" stroke-width="7"/><path d="M74 42q24 6 50 0" fill="none" stroke="#6f7b85"/>`,
  },
  rat: {
    body: `
      <path d="M58 160q-44 6-42-30 2-16 16-12" fill="none" stroke="#d98f96" stroke-width="8"/>
      <path d="M70 176l-4 14h22l2-14M112 176l2 14h22l-6-16" fill="#d98f96"/>
      <path d="M52 156q-2-54 46-58 44 2 42 50 0 34-42 34-44 0-46-26z" fill="#85786d"/>
      <path d="M92 118q34-2 36 32 0 24-24 26-22-6-12-58z" fill="#b8a99b"/>
      <circle cx="82" cy="62" r="19" fill="#85786d"/><circle cx="82" cy="62" r="11" fill="#d98f96"/>
      <path d="M84 74q14-26 44-18 30 14 46 36-4 14-30 16-46 8-60-34z" fill="#978a7e"/>
      <circle cx="173" cy="92" r="7" fill="#d98f96"/>${eye(132, 78, 5)}
      <path d="M118 66l22 4" stroke-width="5"/><path d="M144 104l3 10 6-1 1-11z" fill="#fff"/>
      <path d="M96 58q24-34 48-2l-46 8z" fill="#a4483c"/><path d="M116 40l4-18" stroke-width="5"/>
      <path d="M128 142l34-16" stroke="#8a5a2b" stroke-width="6"/><path d="M160 116l24-2-15 20z" fill="#f4c542"/><circle cx="131" cy="141" r="8" fill="#d98f96"/>`,
  },
  squirrel: {
    body: `
      <path d="M66 176Q6 172 14 104 18 40 66 34q34 2 32 34-18-12-30 4-10 30 16 60z" fill="#b5642c"/><path d="M58 158Q26 140 32 100q6-38 34-46-18 22-14 52 4 26 20 40z" fill="#dd9150"/>
      <path d="M78 176l-2 14h26l2-14M114 174l2 16h24l-4-16" fill="#8f4a1d"/><path d="M74 150q0-46 34-48 36 2 36 44 0 34-34 34-36 0-36-30z" fill="#b5642c"/><path d="M104 114q28 0 30 32-2 26-22 28-20-10-8-60z" fill="#f2d9b0"/>
      <path d="M98 46l4-28 18 20zM124 38l16-22 6 28z" fill="#8f4a1d"/><path d="M86 72q0-34 38-34 32 2 40 32 10 6 12 14-8 12-26 12-10 10-28 8-34-4-36-32z" fill="#c9743a"/><circle cx="176" cy="82" r="5" fill="${INK}"/>${eye(138, 66, 5)}
      <path d="M154 94l2 9 7-1 1-9z" fill="#fff"/><path d="M92 52q30-26 60-4l-4 12q-26-14-54 4z" fill="#4f7340"/>
      <path d="M136 132l34-34" stroke="#7a5230" stroke-width="7"/><path d="M160 82q22-4 26 14-4 16-20 14-16-10-6-28z" fill="#8a5a2b"/><path d="M158 86q14-12 30 6l-6 8q-10-12-24-6z" fill="#5f3d1c"/><circle cx="138" cy="130" r="9" fill="#c9743a"/>`,
  },
  max: {
    hole: [114, 66, 25],
    body: `
      <path d="M50 118q-6 40 6 64h34l4-20h24l4 20h34q14-44-2-74-54-30-104 10z" fill="#7a4f2c"/>
      <path d="M84 116q34-14 54 6 8 34-12 52H96q-20-26-12-58z" fill="#a87647"/>
      <path d="M58 110q-26 14-24 44l20 4q4-20 22-28zM146 104q28 8 34 34l-18 10q-10-18-26-22z" fill="#7a4f2c"/>
      <circle cx="78" cy="40" r="14" fill="#7a4f2c"/><circle cx="146" cy="40" r="14" fill="#7a4f2c"/>
      <circle cx="112" cy="66" r="42" fill="#7a4f2c"/>
      <path d="M72 50q4-38 42-38t42 38q-42-14-84 0z" fill="#eebb2f"/><path d="M69 54q44-18 88 0v-11q-44-18-88 0z" fill="#d89c17"/>
      <circle cx="113" cy="10" r="8" fill="#fff3d0"/>`,
  },
  nolan: {
    hole: [142, 62, 25],
    body: `
      <path d="M48 128l-4 62h20l6-52M78 140l-2 50h20l4-50M116 138l2 52h20l4-54M138 128l10 62h20l-8-68" fill="#4d3423"/>
      <path d="M32 116q0-34 44-36 40-4 74 4 20 12 14 42-8 24-62 24-66 0-70-34z" fill="#6b4a31"/><path d="M118 84q34 0 42 30l-20 26q-26-16-22-56z" fill="#3f2a1c"/>
      <path d="M118 34q-30 4-44-14-10-10-4-20 10 2 10 12 6-10 14-10 0 12 10 14 2-10 12-8 0 14 14 16zM150 30q24 6 36-10 8-10 2-18-8 2-8 10-6-8-12-6 0 10-8 12-4-8-10-6 0 10-6 12z" fill="#c9a778"/>
      <path d="M110 62q0-36 34-36 30 0 32 30 18 12 18 28 0 16-20 16-12 0-16-8-46 4-48-30z" fill="#6b4a31"/><path d="M138 98q10 14 4 32-12-8-14-30z" fill="#4d3423"/>
      <path d="M44 34h48q10 0 10 12v44H34V46q0-12 10-12z" fill="#4f7340"/><path d="M42 24h52v12H42z" fill="#b7543a"/><path d="M34 62h68M58 62v18h20V62" fill="none"/>`,
  },
  bij: {
    hole: [134, 60, 23],
    body: `
      <path d="M48 132Q8 128 10 88q20-6 32 12 8 14 26 16z" fill="#77808c"/>
      <path d="M58 142l-8 48h18l10-40M84 150l-2 40h17l5-40M118 148l4 42h17l2-46M140 138l12 52h16l-10-56" fill="#5f6874"/>
      <path d="M44 128q4-32 46-32 34-2 60 6 18 12 12 38-8 20-52 20-62 0-66-32z" fill="#77808c"/><path d="M112 104q30 6 30 34l-14 20q-22-14-16-54z" fill="#c9ced6"/>
      <path d="M104 40l4-32 24 20zM140 24l18-20 8 32z" fill="#5f6874"/>
      <path d="M96 66q0-42 40-42 30 0 36 26l22 14q4 12-14 16-10 24-44 22-38-4-40-36z" fill="#8a939f"/><circle cx="192" cy="64" r="6" fill="${INK}"/>
      <path d="M166 80l4 9 5-9 4 8 4-9" fill="#fff" stroke-width="2.5"/>`,
  },
  wolf: {
    body: `
      <path d="M48 132Q8 128 10 88q20-6 32 12 8 14 26 16z" fill="#77808c"/>
      <path d="M58 142l-8 48h18l10-40M84 150l-2 40h17l5-40M118 148l4 42h17l2-46M140 138l12 52h16l-10-56" fill="#5f6874"/>
      <path d="M44 128q4-32 46-32 34-2 60 6 18 12 12 38-8 20-52 20-62 0-66-32z" fill="#77808c"/><path d="M112 104q30 6 30 34l-14 20q-22-14-16-54z" fill="#c9ced6"/>
      <path d="M104 40l4-32 24 20zM140 24l18-20 8 32z" fill="#5f6874"/>
      <path d="M96 66q0-42 40-42 30 0 36 26l22 14q4 12-14 16-10 24-44 22-38-4-40-36z" fill="#8a939f"/><circle cx="192" cy="64" r="6" fill="${INK}"/>
      <path d="M166 80l4 9 5-9 4 8 4-9" fill="#fff" stroke-width="2.5"/><circle cx="140" cy="54" r="5" fill="#ffd34d"/><circle cx="141" cy="54" r="2.500" fill="${INK}"/>`,
  },
  bus: {
    body: `
      <path d="M8 60q0-14 14-14h120q12 0 14 14l6 28h20q12 2 12 16v52H8z" fill="#f5b81f"/><path d="M8 112h186v10H8z" fill="#2c2620"/>
      <path d="M20 58h26v30H20zM52 58h26v30H52zM84 58h26v30H84zM118 58h24l8 30h-32z" fill="#bfe3f2"/>
      <circle cx="33" cy="76" r="9" fill="#efbd95"/><circle cx="65" cy="76" r="9" fill="#d99b72"/><circle cx="97" cy="76" r="9" fill="#efbd95"/>
      <circle cx="46" cy="160" r="22" fill="#2c2620"/><circle cx="46" cy="160" r="9" fill="#b9bec6"/><circle cx="150" cy="160" r="22" fill="#2c2620"/><circle cx="150" cy="160" r="9" fill="#b9bec6"/>
      <circle cx="188" cy="104" r="6" fill="#fff6c9"/><path d="M62 92h42v14H62z" fill="#fff3d9"/>`,
  },
  jason: {
    hole: [104, 62, 25],
    body: `
      <path d="M62 112Q20 60 4 84q12 4 8 20 14-2 14 14 14-6 38 14zM146 112q42-52 54-28-10 4-6 20-14-2-14 14-14-6-36 14z" fill="#5c1420"/>
      <path d="M140 160q42 10 44-26l-12 2 20-24 6 30-8-4q0 44-52 36z" fill="#8f1e2c"/>
      <path d="M78 150l-8 40h26l6-32M116 150l8 40h-26l-4-32" fill="#8f1e2c"/><path d="M64 108q40-22 80 0 10 34-6 58-34 12-68 0-16-26-6-58z" fill="#b3283a"/><path d="M84 116q20-10 42 0 6 28-6 44H92q-14-20-8-44z" fill="#e0685c"/>
      <path d="M74 40Q52 28 60 2q12 20 32 20zM134 40q22-12 14-38-12 20-32 20z" fill="#e9d6ae"/><circle cx="104" cy="62" r="42" fill="#b3283a"/>
      <path d="M154 112h32v32h-32z" fill="#fff6e0"/><circle cx="162" cy="120" r="3"/><circle cx="178" cy="120" r="3"/><circle cx="162" cy="136" r="3"/><circle cx="178" cy="136" r="3"/><circle cx="170" cy="128" r="3"/>`,
  },
  ben: {
    hole: [134, 80, 23],
    body: `
      <path d="M42 132q-34 0-36-26 22-10 40 10z" fill="#e8e3d8"/>
      <path d="M50 150l-6 40h28l6-30M118 156l6 34h28l-8-42" fill="#26242a"/><path d="M34 134q2-46 62-48 56 2 60 44-2 36-60 38-58-2-62-34z" fill="#26242a"/><path d="M36 122q8-40 62-42 40 0 56 30-60-14-118 12z" fill="#e8e3d8"/>
      <path d="M94 84q0-42 40-42 32 2 40 32 14 6 16 18-8 12-24 12-12 18-32 18-38-4-40-38z" fill="#26242a"/><path d="M96 74q4-34 38-34 26 0 36 24-38-10-74 10z" fill="#e8e3d8"/><circle cx="188" cy="92" r="6" fill="#4a3a3a"/>
      <path d="M154 106l5 10 5-10 5 9 5-10" fill="#fff" stroke-width="2.5"/><path d="M144 150l22 10M148 142l24 4M140 158l18 14" stroke="#f0ece2" stroke-width="5"/>`,
  },
  q: {
    hole: [122, 60, 23],
    body: `
      <path d="M62 166Q2 170 8 108q22-8 38 14 10 24 28 30z" fill="#dc7028"/><path d="M8 108q2 24 20 30 0-18 12-22-14-14-32-8z" fill="#fff3e2"/>
      <path d="M80 160l-6 30h24l6-24M114 162l4 28h24l-8-32" fill="#3b2420"/><path d="M74 104q38-18 66 2 14 40 2 66-36 10-70 0-12-36 2-68z" fill="#5b2f6b"/><path d="M96 100l14 32 18-30q-2 46 0 70H98q4-34-2-72z" fill="#f6f1e6"/><path d="M104 102l8 7 9-7v14l-9-7-8 7z" fill="#d33b3b"/>
      <path d="M86 32l-2-30 26 18zM134 20l24-18 0 30z" fill="#dc7028"/><path d="M76 60q0-44 46-44 38 2 46 34 14 8 24 20-14 14-32 12-12 20-38 20-42-4-46-42z" fill="#e8813a"/><circle cx="190" cy="70" r="6" fill="${INK}"/>
      <path d="M142 124l26-10 12 30-26 10z" fill="#fff"/><path d="M158 124q8-2 8 6-2 6-6 10-6-4-10-8 0-8 8-8z" fill="#d33b3b" stroke-width="2"/><path d="M146 118l26-2 2 32-28 2z" fill="none"/>`,
  },
  justin: {
    hole: [144, 104, 23],
    body: `
      <path d="M12 152L2 132l20 0-10-22 22 4-6-26 22 12 2-28 18 18 10-26 14 24 18-20 4 26 22-14-2 26 18 10-14 60-60 20z" fill="#5a4638"/>
      <path d="M26 156q-2-58 62-68 50 2 60 40l-10 50q-50 18-92 4z" fill="#77604d"/><path d="M50 116l-8 18M70 104l-6 18M92 98l-4 18M58 138l-8 18M80 128l-8 18" stroke-width="4"/>
      <path d="M62 166l-4 24h26l4-20M116 168l2 22h26l0-26" fill="#d9b48c"/><circle cx="120" cy="72" r="11" fill="#d9b48c"/>
      <path d="M106 108q0-38 38-38 28 2 34 26 14 6 18 18-10 12-26 12-10 16-28 16-34-2-36-34z" fill="#ecd0a8"/><circle cx="192" cy="112" r="7" fill="${INK}"/>`,
  },
  david: {
    hole: [102, 72, 26],
    body: `
      <path d="M84 176v12M116 176v12" stroke="#e0a030" stroke-width="8"/>
      <path d="M46 92q-8 86 54 88 62-2 54-88-54-42-108 0z" fill="#7b5a3c"/>
      <path d="M72 116q28-14 56 0 4 48-28 56-32-8-28-56z" fill="#d9bd8d"/><path d="M80 130q6 8 12 0 6 8 12 0 6 8 12 0M84 148q6 8 12 0 6 8 12 0" fill="none" stroke-width="3"/>
      <path d="M48 98q-22 36 0 66 16-20 16-54zM152 98q22 36 0 66-16-20-16-54z" fill="#5e432c"/>
      <circle cx="101" cy="72" r="42" fill="#8d6a48"/>
      <path d="M50 38l50-22 52 22-52 18z" fill="#28304a"/><path d="M142 40v26" stroke="#f0c048" stroke-width="4"/><circle cx="142" cy="68" r="5" fill="#f0c048"/>`,
  },
  tortoise: {
    hole: [152, 92, 22],
    body: `
      <path d="M50 160v28h24v-22M112 164v24h24v-28" fill="#8aa04c"/>
      <path d="M116 142q10-24 8-50 6-34 34-32 30 6 26 40-4 24-24 26-6 24-30 28z" fill="#9db85a"/>
      <path d="M20 156q2-82 62-84 58 4 62 84-62 18-124 0z" fill="#6b4d2a"/>
      <path d="M62 82l40 0 12 30-30 22-32-20zM52 114l-26 14M84 134v32M114 112l24 18" fill="#8f6a3a"/>
      <path d="M16 152q66 18 132 0v14q-66 18-132 0z" fill="#c69a55"/><path d="M22 150l-14 8 14 6z" fill="#8aa04c"/>
      <path d="M130 64q20-22 46 0" fill="none" stroke="#d3d7da" stroke-width="7"/>`,
  },
  rooster: {
    hole: [130, 58, 22],
    body: `
      <path d="M88 168l-2 20h20M112 168l4 20h20" fill="none" stroke="#e8a32c" stroke-width="7"/>
      <path d="M66 126Q18 126 22 60q18 6 26 26 0-32 18-44 16 30 14 64z" fill="#1f6b52"/><path d="M40 80q10 30 36 40M62 60q2 30 16 48" fill="none" stroke="#3fae83"/>
      <path d="M56 130q30 6 44-34 2-60 32-64 30 4 26 44-2 26-12 42 0 52-46 54-38-4-44-42z" fill="#c4442b"/>
      <path d="M72 128q28-10 46 8-8 24-34 20-14-12-12-28z" fill="#8f2d1c"/><path d="M98 98q28 18 54 2l-4 22q-26 10-54-6z" fill="#e9a23b"/>
      <path d="M112 34q-4-22 10-18 4-16 14-4 12-10 14 8 12 0 4 18-20-12-42-4z" fill="#e02f2f"/>
      <path d="M154 54l24 8-24 8z" fill="#f0b63a"/><path d="M150 78q10 4 6 18-12 0-12-14z" fill="#e02f2f"/>`,
  },
  payton: {
    hole: [142, 70, 23],
    body: `
      <path d="M44 138v50h16l4-40M72 146v42h16v-40M108 146v42h16l2-42M132 140l4 48h16l-2-56" fill="#e6dfd2"/>
      <path d="M32 116q0-26 36-26h48q8-52 34-50 32 4 28 44-2 26-18 32-4 34-34 36-46 6-78-4-16-10-16-32z" fill="#f4efe4"/>
      <path d="M34 108q-18-6-16-24 14 0 24 14z" fill="#f4efe4"/>
      <path d="M126 44q-10-34-40-32 16 6 18 42zM150 38q2-34-26-36 10 12 8 38z" fill="#a58a63"/>
      <path d="M116 62q-22-4-26 10 14 10 28 0z" fill="#e6dfd2"/><path d="M144 106q14 6 24-4 0 24-12 32-10-10-12-28z" fill="#d8cfbd"/>
      <path d="M112 116q24 14 50 0" fill="none" stroke="#d3a02c" stroke-width="7"/><circle cx="140" cy="132" r="13" fill="#f4c542"/><path d="M140 126v12M135 128l5-3" stroke-width="3"/>`,
  },
  jake: {
    hole: [124, 56, 23],
    body: `
      <path d="M64 170q-50 6-48-40 2-22 22-22-8 30 34 36z" fill="#a8683a"/>
      <path d="M78 164l-8 24h26l4-20M116 166l4 22h26l-10-26" fill="#a8683a"/>
      <path d="M74 98q40-18 66 4 14 40 6 74-40 14-82 0-6-42 10-78z" fill="#3b2a3f"/>
      <path d="M98 96l16 28 18-26q-4 62 0 80h-32q6-40-2-82z" fill="#e8d6b4"/>
      <path d="M86 128q26 8 42-2l6 10q-26 16-54 4zM146 124q-10 10-24 6l-4 10q20 8 34-4z" fill="#594060"/><circle cx="128" cy="134" r="9" fill="#d9a679"/>
      <circle cx="90" cy="28" r="13" fill="#a8683a"/><circle cx="148" cy="28" r="12" fill="#a8683a"/><circle cx="90" cy="28" r="6" fill="#e2a4a0"/><circle cx="148" cy="28" r="6" fill="#e2a4a0"/>
      <path d="M82 60q-2-40 40-42 36 0 42 30 16 10 20 20-10 12-26 10-14 22-38 20-34-4-38-38z" fill="#b87642"/><circle cx="183" cy="68" r="6" fill="${INK}"/>
      <path d="M150 70l30-6M152 78l28 2" stroke-width="2"/>`,
  },
  raccoon: {
    hole: [122, 62, 22],
    body: `
      <path d="M62 164Q8 170 14 112q8-20 26-12 0 34 34 40z" fill="#8b8f96"/><path d="M15 128q14 4 26-4M22 148q14 0 24-12M42 162q8-6 14-20" fill="none" stroke="#3a3d43" stroke-width="9"/>
      <path d="M78 164l-6 24h26l4-20M116 166l4 22h26l-10-26" fill="#3a3d43"/>
      <path d="M70 106q40-20 72 2 14 42 0 70-38 10-74 0-14-34 2-72z" fill="#8b8f96"/><path d="M90 112q24-8 38 6 6 34-8 54H98q-16-24-8-60z" fill="#c9ccd1"/>
      <path d="M78 32l-2-26 26 14zM144 22l24-14-2 28z" fill="#8b8f96"/>
      <path d="M72 62q0-46 50-46t52 40q12 8 14 16-10 14-28 12-14 20-40 18-44-4-48-40z" fill="#a3a7ae"/><path d="M80 62q12-22 42-22 34 0 48 22-14 24-46 24-32 0-44-24z" fill="#3a3d43"/><circle cx="186" cy="72" r="6" fill="${INK}"/>
      <path d="M136 124q30-12 44 12 6 36-22 38-30-4-22-50z" fill="#d9b26a"/><path d="M140 126q14 8 30 0" fill="none"/><path d="M156 142v18M150 146q12-6 12 4-12 2-12 6 0 8 13 2" fill="none" stroke-width="3"/>`,
  },
  possum: {
    hole: [128, 74, 22],
    body: `
      <path d="M50 146q-38-4-30-46 6-26 26-14 8 14-8 18" fill="none" stroke="#e2a4a0" stroke-width="9"/>
      <path d="M58 160l-4 28h22l6-24M112 164l2 24h22l-4-30" fill="#5b5550"/>
      <path d="M40 142q0-46 52-48 54 2 50 46-2 32-50 32t-52-30z" fill="#a9a29a"/><path d="M50 122l12 10M66 108l10 14M92 102l4 16M54 146l14 2" stroke="#7b746d"/>
      <circle cx="98" cy="38" r="15" fill="#3a3633"/><circle cx="146" cy="36" r="13" fill="#3a3633"/>
      <path d="M88 76q0-42 42-42 30 0 40 28 18 10 26 24-10 12-34 12-12 14-34 12-38-4-40-34z" fill="#f0ebe3"/><circle cx="194" cy="86" r="6" fill="#e2a4a0"/>
      <path d="M166 98l4 8 4-8 4 7 4-8" fill="#fff" stroke-width="2.5"/><path d="M60 110q-16-22 4-34 10 10 4 32z" fill="#fff"/><path d="M58 90h8" stroke="#c33" stroke-width="3"/>`,
  },
  skunk: {
    hole: [136, 80, 22],
    body: `
      <path d="M58 152Q2 140 14 70q10-52 60-50 22 6 14 26-34-8-34 30 0 30 26 52z" fill="#2a2a31"/><path d="M50 130Q22 108 30 66q8-32 40-34-30 24-26 54 4 26 22 44z" fill="#f4f1ea"/>
      <path d="M64 162l-4 26h22l6-22M114 166l2 22h22l-4-30" fill="#2a2a31"/>
      <path d="M50 146q2-42 50-44 48 2 46 40-4 32-48 32-46-2-48-28z" fill="#2a2a31"/><path d="M54 134q22-26 60-24-26 10-36 34z" fill="#f4f1ea"/>
      <circle cx="112" cy="46" r="12" fill="#2a2a31"/><circle cx="158" cy="46" r="12" fill="#2a2a31"/>
      <path d="M98 82q0-40 40-40 32 2 38 32 12 6 16 16-10 10-22 10-12 16-34 16-36-4-38-34z" fill="#2a2a31"/><path d="M130 42q8-4 16 0l-4 18h-8z" fill="#f4f1ea"/><circle cx="190" cy="90" r="6" fill="#e2a4a0"/>
      <path d="M22 26q-10-10 2-18M42 12q-6-8 4-12M6 50q-8-6-2-14" fill="none" stroke="#9ccc3d" stroke-width="5"/>`,
  },
  mole: {
    hole: [116, 72, 23],
    body: `
      <path d="M52 176q0-104 60-108 56 4 54 108z" fill="#54474f"/><path d="M86 176q-6-54 28-60 34 6 28 60z" fill="#7a6a72"/>
      <path d="M66 74q2-46 50-46 40 0 48 34 20 8 26 20-10 12-30 10-14 16-42 16-46-2-52-34z" fill="#63545c"/><circle cx="188" cy="80" r="9" fill="#ee8f9a"/>
      <path d="M66 46q46-46 96-2l2 12q-52-18-100 4z" fill="#f0b429"/><circle cx="146" cy="30" r="12" fill="#fff6c9"/><circle cx="146" cy="30" r="6" fill="#ffe26b"/>
      <path d="M54 122q-26 4-28 26l12 2 2 10 12-6 6 10 14-16zM162 118q24 6 26 28l-12 2-4 10-10-8-8 8-8-18z" fill="#ee8f9a"/>
      <path d="M22 188q8-22 32-14 14-16 36-6 22-12 42 2 26-8 44 18z" fill="#7a4f2c"/>`,
  },
  owen: {
    hole: [104, 60, 23],
    body: `
      <path d="M72 176H40q-32-8-30-50 26 26 60 18z" fill="#4f7a35"/><path d="M14 128l-8-12 16 4M26 142l-6-14 16 6" fill="#3a5c26"/>
      <path d="M72 162l-4 26h30l4-20M114 166l4 22h30l-8-28" fill="#4f7a35"/>
      <path d="M62 96q42-20 76 0 18 44 2 78-40 12-80 0-16-38 2-78z" fill="#5d8f3e"/><path d="M84 104q26-8 46 2 10 36-2 64H88q-12-34-4-66z" fill="#cfd98a"/><path d="M83 122h52M82 140h54M85 156h48" stroke-width="3"/>
      <path d="M68 84l-12-6 12-8M62 64l-10-8 14-4M72 44l-6-12 14 4" fill="#3a5c26"/>
      <path d="M66 62q2-42 42-42 26 2 34 24 30 2 52 14 6 14-4 20l-52 2q-8 22-34 22-38-4-38-40z" fill="#5d8f3e"/>
      <path d="M134 80l56 0q4 14-8 18l-44 2q-10-8-4-20z" fill="#4f7a35"/><path d="M140 80l5 9 5-9 5 9 5-9 5 9 5-9 5 9 5-9 4 8 4-8" fill="#fff" stroke-width="2.5"/>
      <circle cx="186" cy="58" r="3.5" fill="${INK}"/><path d="M136 34q6-14 18-4l-4 14z" fill="#5d8f3e"/>${eye(146, 34)}
      <path d="M46 118q-14 10-12 28l16 2 12-14zM146 112q22 4 30 20l-12 10-20-10z" fill="#5d8f3e"/>`,
  },
};

const flag = (x: number, y: number, fill: string) =>
  `<path d="M${x} ${y}v-34" stroke="#5a4128" stroke-width="4"/><path d="M${x} ${y - 34}q16-6 30 2-8 6 0 14-16-4-30 2z" fill="${fill}"/>`;

/** The Keep, for the men, and the Sewer, for the rats: 260 by 200, standing on y = 190. */
function castle(kingdom: "men" | "rats" | "wild"): string {
  const stone = (x: number, y: number) =>
    `<path d="M${x} ${y}h14M${x + 6} ${y + 12}h12" stroke="#8d8f96" stroke-width="3"/>`;
  const teeth = (x: number, y: number, n: number, w: number) =>
    Array.from(
      { length: n },
      (_, i) => `<path d="M${x + i * w * 1.6} ${y}v-13h${w}v13z" fill="#c4c6cc"/>`,
    ).join("");
  if (kingdom === "wild")
    return `${flag(52, 80, "#e08a2c")}${flag(208, 80, "#e08a2c")}
      <path d="M40 66q-26-34 14-50 14-22 50-14 28-18 58 0 40-6 50 20 34 20 6 48-30 26-84 20-66 8-94-24z" fill="#5d8a35"/><path d="M62 30q20-14 42-6M120 18q26-10 50 6M70 60q30 14 60 4M150 58q26 4 44-10" fill="none" stroke="#3f6523" stroke-width="5"/>
      <path d="M10 190q34-12 44-44 10-40 6-78 60 20 140 0-4 40 8 78 10 32 42 44z" fill="#7c5631"/><path d="M74 92q4 40-8 80M186 92q-2 40 10 80M100 84v26M160 84v24" fill="none" stroke="#553719" stroke-width="5"/>
      <path d="M94 190v-40q36-52 72 0v40z" fill="#24180f"/><path d="M94 150q36-52 72 0" fill="none" stroke="#a57a47" stroke-width="8"/><circle cx="118" cy="160" r="5" fill="#ffd84a"/><circle cx="140" cy="160" r="5" fill="#ffd84a"/>
      <circle cx="130" cy="100" r="13" fill="#24180f"/><circle cx="130" cy="100" r="13" fill="none" stroke="#a57a47" stroke-width="5"/>
      <path d="M26 184q10-22 26-12-2 14-26 12zM206 172q18-10 28 12-22 4-28-12z" fill="#5d8a35"/><path d="M190 178q0-14 12-14t12 14z" fill="#d0442e"/><path d="M198 178h8v12h-8z" fill="#f1e2c4"/>`;
  const body =
    kingdom === "men"
      ? `${flag(46, 62, "#2f62b5")}${flag(206, 62, "#2f62b5")}${flag(130, 38, "#f0b62f")}
        <path d="M94 190V54h72v136z" fill="#b1b4bb"/>${teeth(92, 54, 4, 13)}
        <path d="M20 190V76h56v114zM184 190V76h56v114z" fill="#c4c6cc"/>${teeth(17, 76, 3, 14)}${teeth(181, 76, 3, 14)}
        <path d="M68 190v-74h124v74z" fill="#d2d4d9"/>${teeth(66, 116, 6, 13)}
        <path d="M106 190v-34q24-30 48 0v34z" fill="#6d4524"/><path d="M118 190v-42M130 190v-46M142 190v-42" stroke-width="3"/>
        <path d="M40 104q8-14 16 0v18H40zM204 104q8-14 16 0v18h-16zM122 80q8-14 16 0v16h-16z" fill="#39415a"/>
        <path d="M76 126h20v34l-10-8-10 8zM164 126h20v34l-10-8-10 8z" fill="#2f62b5"/><circle cx="86" cy="138" r="5" fill="#46c0a0"/><circle cx="174" cy="138" r="5" fill="#46c0a0"/>
        ${stone(28, 142)}${stone(196, 150)}${stone(106, 124)}${stone(44, 166)}`
      : `${flag(64, 74, "#8c1f34")}${flag(196, 70, "#8c1f34")}
        <path d="M6 190q0-52 42-66 10-52 82-60 74 6 84 58 42 16 42 68z" fill="#7a5b3a"/><path d="M24 176q16-34 40-38M236 176q-10-28-36-36M84 92q18-14 40-14" fill="none" stroke="#5b4128" stroke-width="5"/>
        <circle cx="130" cy="140" r="50" fill="#8f979c"/><circle cx="130" cy="140" r="37" fill="#1d1a22"/>
        <path d="M108 112v58M122 105v70M138 105v70M152 112v58" stroke="#5e666b" stroke-width="5"/>
        <path d="M112 146q8-7 14 0-7 6-14 0zM136 146q8-7 14 0-7 6-14 0z" fill="#ffd84a"/>
        <path d="M96 178q34 14 68 0l10 12H86z" fill="#7fae3f"/>
        <path d="M98 88l64-6-4-30q-30-22-56 6z" fill="#f4c542"/><circle cx="118" cy="68" r="6" fill="#d79c1f"/><circle cx="142" cy="60" r="4" fill="#d79c1f"/><circle cx="140" cy="76" r="5" fill="#d79c1f"/>
        <path d="M30 190v-34q12-14 24 0v34z" fill="#4e3a24"/><path d="M206 190v-34q12-14 24 0v34z" fill="#4e3a24"/>`;
  return body;
}

/** A pile of gold: 100 by 70. */
const GOLD = `<path d="M8 60v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="18" cy="60" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="18" cy="60" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M26 60v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="36" cy="60" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="36" cy="60" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M40 60v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="50" cy="60" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="50" cy="60" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M58 60v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="68" cy="60" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="68" cy="60" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M77 60v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="87" cy="60" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="87" cy="60" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M15 50v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="25" cy="50" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="25" cy="50" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M33 50v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="43" cy="50" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="43" cy="50" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M49 50v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="59" cy="50" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="59" cy="50" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M68 50v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="78" cy="50" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="78" cy="50" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M23 40v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="33" cy="40" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="33" cy="40" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M41 40v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="51" cy="40" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="51" cy="40" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M57 40v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="67" cy="40" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="67" cy="40" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M32 30v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="42" cy="30" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="42" cy="30" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M49 30v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="59" cy="30" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="59" cy="30" rx="6" ry="3" fill="#f4b92c" stroke="none"/>
  <path d="M42 21v5a10 5.500 0 0 0 20 0v-5z" fill="#d99a1c"/><ellipse cx="52" cy="21" rx="10" ry="5.500" fill="#ffd44d"/><ellipse cx="52" cy="21" rx="6" ry="3" fill="#f4b92c" stroke="none"/>`;

/** One of Sol's wings, 200 by 200, joined to him at 60, 170. The game flaps it, and one behind. */
const WING = `
  <path d="M60 170Q24 96 44 40 58 6 104 12q60 10 82 50 8 34-34 58-30 20-92 50z" fill="#17110f"/>
  <path d="M60 170q50-24 84-18 34 8 26 28-14 20-46 14-34-4-64-24z" fill="#17110f"/>
  <g stroke="none"><path d="M62 156Q36 98 52 54l22 6q-6 50-12 96z" fill="#f58a1c"/><path d="M68 156q4-50 14-94l34 6q-14 48-48 88z" fill="#ff9d2a"/><path d="M76 154q34-38 48-82l30 14q-22 38-78 68z" fill="#f7861a"/><path d="M58 44q14-24 44-20l12 34-58-10z" fill="#e8700f"/>
  <path d="M74 170q34-16 60-12l-8 20q-26 4-52-8zM140 160q24 4 20 16-10 10-28 8z" fill="#f0781a"/>
  <g fill="#fff6e2"><circle cx="120" cy="26" r="4"/><circle cx="138" cy="34" r="4.500"/><circle cx="154" cy="46" r="4.500"/><circle cx="168" cy="60" r="4"/><circle cx="174" cy="76" r="3.500"/><circle cx="162" cy="92" r="3.500"/><circle cx="44" cy="70" r="3"/><circle cx="44" cy="54" r="3"/><circle cx="162" cy="164" r="3"/><circle cx="164" cy="178" r="3"/><circle cx="150" cy="188" r="3"/><circle cx="132" cy="190" r="3"/></g></g>`;

/** A face still to come: a dark, empty one. The game writes the "?" on it. */
const blank = ([x, y, r]: [number, number, number]) =>
  `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="#2a211b" stroke="#120d0a" stroke-width="3"/>`;

type Look = "fur" | "stone";

/** Light from the upper left over a bumpy surface. */
function filter(look: Look): string {
  const [grain, rough, bump] = look === "stone" ? [".09 .13", 3, 0.09] : [".55 .8", 2.5, 0.06];
  return `<filter id="lit" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${grain}" numOctaves="4" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="s"/>
    <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .1 .3 .1 .5 0"/>
    <feGaussianBlur stdDeviation="6" result="h"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 .5 0 0 0" result="na"/>
    <feComposite in="h" in2="na" operator="arithmetic" k2="1" k3="${bump}" result="bump"/>
    <feDiffuseLighting in="bump" surfaceScale="13" diffuseConstant="1.25" lighting-color="#fff3df" result="light"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
    <feComposite in="s" in2="light" operator="arithmetic" k1="${look === "stone" ? 1 : 1.15}" k2=".12" result="lit"/>
    <feComposite in="lit" in2="s" operator="in"/></filter>`;
}

const CHROME = process.env.CHROME;
if (!CHROME) throw new Error("Set CHROME to a headless Chrome.");
const work = mkdtempSync(join(tmpdir(), "rat-and-man-"));
const out = new URL("../public/arcade/rat-and-man/", import.meta.url).pathname;

function save(name: string, body: string, look: Look, w: number, h: number, by: number) {
  const page = join(work, `${name}.html`);
  const shot = join(work, `${name}.png`);
  return Bun.write(
    page,
    `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w * by}" height="${h * by}" viewBox="0 0 ${w} ${h}" style="display:block"><defs>${filter(look)}</defs><g filter="url(#lit)"><g transform="translate(${w * 0.04} ${h * 0.02}) scale(.92 .97)" stroke="rgba(43,29,18,.32)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></g></svg>`,
  ).then(() => {
    const size = `--window-size=${w * by},${h * by}`;
    Bun.spawnSync([
      CHROME as string,
      "--headless",
      "--default-background-color=00000000",
      `--screenshot=${shot}`,
      size,
      `file://${page}`,
    ]);
    const made = Bun.spawnSync(["magick", shot, "-quality", "84", join(out, `${name}.webp`)]);
    if (!made.success) throw new Error(`${name}: ${made.stderr}`);
  });
}

for (const [id, d] of Object.entries(DRAWINGS))
  await save(id, d.body + (d.hole ? blank(d.hole) : ""), "fur", 200, 200, 2);
for (const k of ["men", "rats", "wild"] as const)
  await save(`castle-${k}`, castle(k), "stone", 260, 200, 2);
await save("wing", WING, "fur", 200, 200, 1.5);
await save("gold", GOLD, "fur", 100, 70, 2);
