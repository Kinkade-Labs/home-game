import { actionLabelPosition } from "./layout";

it("places action words below chips and moves aside for cards", () => {
  const bet = { left: 90, right: 150, top: 10, bottom: 34 };
  expect(actionLabelPosition(bet, 40, 16, [], [390, 844])).toEqual([100, 37]);
  expect(actionLabelPosition(bet, 40, 16, [{ ...bet, top: 35, bottom: 100 }], [390, 844])).toEqual([
    45, 37,
  ]);
});
