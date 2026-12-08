Verdict: fix
Scores (1–10): fits the brief 6, clarity 8, taste 9, craft 7
The five-second read: Sunday PLO is live with five seated and $1,317 on the table; you owe Marcus $40 and Dev owes you $65. The structure reads right away, but the second half is wrong: it should say Nate owes you $65.

Fixes, most important first (at most 8):
1. Games › Your money: three values no longer match the brief.
   - "This month −$40" → "+$65", in the up colour.
   - The "You owe Marcus $40" sub-line says "Thursday PLO · Dec 4" → "Bomb pot night · Nov 30 · @marcus-bell".
   - "Dev owes you $65" with the fish avatar → "Nate owes you $65" with the fox avatar, sub-line "Thursday PLO · Dec 4 · 3 days unpaid".
2. Games › Sunday PLO, the filled brass button says "Sit down", but Hunter is already seated at this table → rename it "Back to your seat" and keep it as the one filled button. Leave Watch and the link as they are.
3. Games › Past games, two rows are wrong.
   - Thursday PLO Dec 4: settle-up "2 of 3 paid" → "3 of 4 paid".
   - Bomb pot night: biggest winner "Hunter +$185" (shark) → "Marcus +$185" (cowboy). Its settle-up "Settled" with a check → "5 of 6 paid" with the open brass dot. Fix both the desktop cells and the phone `.pm` line.
   - In the script's `GAMES.bomb30.m`, replace "settled" with "5 of 6 paid", so the sheet header for that game agrees.
4. Past game sheet › Settle-up: the paid flags are swapped.
   - "Nate pays Hunter $65" is marked Paid → mark it "Not marked paid" with the dot.
   - "Tyler pays Sam $30" is marked not paid → mark it Paid with the check.
   - Put the rows in the brief's order: Dev→Marcus $265, Nate→Marcus $45, Nate→Hunter $65, Tyler→Sam $30.
5. Past game sheet › Hand 107: three numbers are wrong.
   - Pot "$420" → "$474" in the header.
   - "Marcus wins $420" → "Marcus wins $474", followed by "+$252 on the hand" in the muted role.
   - In the hands list, "107 Marcus +$210" → "107 Marcus +$252".
6. My profile › Your numbers: Hands 2,914 and Aggression 2.4 carry a "sample" tag, but both are now in the brief as Hunter's all-time extras → remove both `<small>sample</small>` tags. Delete the "Marked sample" line from the top comment too.
7. Whole page: `font-variant-numeric: tabular-nums` appears nowhere → add it to `.res td`, `.past td.n`, `.pay .amt`, `.hand-btn .hn`, `.seat .stack`, `.mine dd`, `.player` stat figures and `.net-all`. Gloock may not have tabular figures. In that case, keep the results table's Net column and the settle-up amounts right-aligned in a fixed-width cell, so their right edges line up.
8. Phone (≤640px), some controls and labels are too small or lost.
   - Raise these to 44px tall: the Late one "Sit down" button (36px), the hand's step back/forward buttons and Share in chat (32px), and the group's Net/Games/Name and All time/This month toggles (30px).
   - Keep "Share in chat" as a text label rather than an icon-only button.
   - Stop hiding the settle-up status labels (`.pay .st .lbl{display:none}`). Without them, paid vs unpaid is only a check against a 7px dot. Shorten the labels to "Paid" / "Not paid" if space is tight.

Facts and data model:
- This month: −$40 → +$65.
- What Hunter owes: listed as "Thursday PLO · Dec 4" → Bomb pot night, Nov 30.
- Who owes Hunter: "Dev owes you $65" → Nate.
- Sunday PLO button: "Sit down" → "Back to your seat".
- Thursday PLO Dec 4 settle-up: 2 of 3 paid → 3 of 4.
- Bomb pot night: biggest winner Hunter +$185 → Marcus +$185. Status "Settled" → 5 of 6 paid, in both the list and the sheet meta.
- Settle-up flags: Nate→Hunter $65 is shown paid but should be unpaid; Tyler→Sam $30 is shown unpaid but should be paid.
- Hand 107: pot $420 → $474; winner line $420 → $474 (+$252); hands list +$210 → +$252.
- My profile: 2,914 hands and 2.4 aggression are marked "sample" but are now brief facts.
- Everything else traces: group table, Sunday PLO stacks and their $1,317 sum, Late one, Thursday PLO results table, hand log actions and cards, invite key, footer.
- Nothing invented. Dev's mucked cards are shown as backs only.

Good, keep:
- The lit table. One warm panel in a dark room, with Gloock stacks under each avatar and a single filled brass button. It is unmistakably this product, and the swap test fails in the best way.
- The drawn avatar set (shark, fish, cowboy and the rest) is consistent and has character. The hand replay works well: street by street, with mucked cards drawn face down and "never shown".
