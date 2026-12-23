/**
 * Rat Jack at the poker table: El Taquero from A Song of Rat and Man, with the art he has there.
 * He pushes his taco cart in from the left to someone's seat, sits down with a taco between two
 * shaking maracas, and goes. One at a time, and he takes no taps. He also opens ¡Destino!.
 */
import { ART, path } from "../arcade/rat-and-man/art";
import { reducedMotion } from "./tune";

const art = ART.jack;
const ride = path(art?.walk.file ?? "jack-push");
const sit = path(art?.busy?.file ?? "jack-eat");

/** Him standing still, for the buttons. */
export const JackFace = () => (
  <span className="jack-face" aria-hidden="true" style={{ backgroundImage: `url(${sit})` }} />
);

/**
 * ¡Destino!'s opening: he rolls the cart in over the title as the offer goes up, then sits and
 * shakes the maracas while everyone decides. All in CSS (table-2g.css), so with reduced motion he's
 * simply there.
 */
export const FiestaJack = () => (
  <div className="fiesta-jack" aria-hidden="true">
    <div className="jack riding">
      <i style={{ backgroundImage: `url(${ride})` }} />
    </div>
    <div className="jack sitting">
      <i style={{ backgroundImage: `url(${sit})` }} />
      <b className="left">🪇</b>
      <b className="right">🪇</b>
    </div>
  </div>
);

const loaded = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
};

/** Where he sits: centred on `x`, his feet at `bottom` (page pixels). */
export async function rideIn(fx: HTMLElement, at: { x: number; bottom: number }, size: number) {
  if (fx.querySelector(".jack") || typeof fx.animate !== "function") return;
  const el = document.createElement("div");
  el.className = "jack";
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.opacity = "0";
  const body = document.createElement("i");
  body.style.backgroundImage = `url(${ride})`;
  el.append(body);
  fx.append(el);
  // His pictures load the first time he's called.
  await Promise.all([loaded(ride), loaded(sit)]);
  if (!el.isConnected) return;
  const x = Math.max(4, Math.min(at.x - size / 2, innerWidth - size - 4));
  const y = Math.max(4, at.bottom - size);
  const still = reducedMotion();
  el.style.opacity = "";
  el.style.transform = `translate(${x}px,${y}px)`;
  if (!still) {
    await el
      .animate(
        [{ transform: `translate(${-size}px,${y}px)` }, { transform: `translate(${x}px,${y}px)` }],
        { duration: Math.max(900, Math.min(2200, (x + size) * 4)), easing: "ease-out" },
      )
      .finished.catch(() => {});
  }
  if (!el.isConnected) return;
  el.classList.add("sitting");
  body.style.backgroundImage = `url(${sit})`;
  for (const side of ["left", "right"]) {
    const maraca = document.createElement("b");
    maraca.className = side;
    maraca.textContent = "🪇";
    el.append(maraca);
  }
  await el
    .animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 3000 })
    .finished.catch(() => {});
  el.remove();
}
