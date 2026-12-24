/**
 * The ranges this module teaches, in one place so its lessons can't drift apart. Rounded so a
 * person can remember them, for live $1/$2 and $2/$5 at about 100 big blinds. Later modules start
 * people on these too.
 */

/** Six or more people still to act: the front of a full table. 11%. */
export const EARLY = "66+, A9s+, A3s-A5s, KTs+, QTs+, JTs, T9s, 98s, 87s, 76s, AQo+";
/** Four or five still to act: the hijack, and first in at a six-handed table. 19%. */
export const MIDDLE = "44+, A2s+, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, ATo+, KJo+";
/** Three still to act. 28%. */
export const CUTOFF =
  "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A8o+, KTo+, QTo+, JTo";
/** Just the blinds. 38%. */
export const BUTTON =
  "22+, A2s+, K2s+, Q5s+, J7s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A5o+, K9o+, Q9o+, J9o+, T9o, 98o";

/** The strong list, 70 combos, 5%: re-raises an ordinary raise, and squeezes. */
export const STRONG = "TT+, AJs+, KQs, AQo+";
/** The strong list stretched, 10%: against somebody who raises a lot, or calls too much. */
export const STRETCHED = "77+, ATs+, KTs+, QJs, AJo+, KQo";

/** Raising a limp from up front. 8%. */
export const ISO_EARLY = "88+, ATs+, A5s, KJs+, QTs+, JTs, AQo+";
/** Raising a late limp from the button. 25%. */
export const ISO_LATE = "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 98s, 87s, 76s, A8o+, KTo+, QJo";

/** Calls behind an ordinary raise when you have the button. */
export const BUTTON_CALLS = "22-99, ATs, A4s-A5s, KTs-KJs, QTs+, JTs, T9s, 98s, 87s, 76s";

/** The big blind against somebody who raises most buttons, to about $10 at $1/$2. */
export const BLIND_RERAISE = "99+, ATs+, KJs+, AJo+";
export const BLIND_CALLS =
  "22-88, A2s-A9s, K8s-KTs, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A8o-ATo, KTo+, QJo";
