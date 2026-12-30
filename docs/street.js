// The street. Everything is measured from the middle of its plot, y going up.
// `solid` is what keeps the light out: [left, bottom, right, top].
export const GAP = 270, FIRST = 160, TREES = 6, PLOTS = 5;
export const WIDTH = FIRST * 2 + GAP * PLOTS;
export const treeX = i => FIRST + GAP * i;
export const plotX = i => FIRST + GAP * (i + 0.5);
export const seeds = [11, 23, 37, 41, 59, 67];

export const things = {
  nothing: { name: 'Nothing', solid: [] },
  cottage: { name: 'A cottage', solid: [[-88, 0, 88, 62], [-66, 62, 66, 84], [-34, 84, 34, 104]] },
  house: { name: 'A tall house', solid: [[-84, 0, 84, 236], [-46, 236, 46, 262]] },
  hoarding: { name: 'A billboard on legs', solid: [[-92, 104, 92, 206]] },
  tank: { name: 'A water tower', solid: [[-70, 168, 70, 262]] },
  chapelL: { name: 'Chapel, tower left', solid: [[-92, 0, -34, 250], [-34, 0, 92, 84]] },
  chapelR: { name: 'Chapel, tower right', solid: [[34, 0, 92, 250], [-92, 0, 34, 84]] },
};
export const order = Object.keys(things);

// What really stood there, left to right.
export const truth = ['house', 'nothing', 'chapelR', 'hoarding', 'cottage'];

// Everything the tree at place i could be shaded by, given a street.
export function solidsFor(i, street) {
  const out = [];
  for (const j of [i - 1, i])
    if (j >= 0 && j < PLOTS)
      for (const [a, b, c, d] of things[street[j]].solid)
        out.push([a + plotX(j), b, c + plotX(j), d]);
  return out;
}
