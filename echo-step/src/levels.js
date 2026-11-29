// Tile size and grid size (20 x 12 tiles = 640 x 384 px)
const T = 32, W = 20, H = 12;

// Legend:
//   #  wall          ^  spikes        P  player start
//   p  pressure plate   D  door       E  exit
//   .  empty
const EMPTY = "#..................#";
const CEIL = "#".repeat(20);
const rows = (n) => Array(n).fill(EMPTY);

// Every level must be exactly 12 rows of 20 characters.
const LV = [
  {
    n: "Warm-up",
    h: "Jump the spikes and reach the exit.",
    m: [CEIL, ...rows(9), "#P........^^.....E.#", CEIL],
  },
  {
    n: "Hold the plate",
    h: "Press E, run onto the plate and wait there. Press E again, then walk through the door.",
    m: [CEIL, ...Array(9).fill("#...........D......#"), "#P..p.......D....E.#", CEIL],
  },
  {
    n: "Step stool",
    h: "Record yourself waiting beside the wall for a few seconds, then climb onto your echo.",
    m: [
      CEIL, ...rows(7),
      "#........#.........#",
      "#........#.........#",
      "#P.......#.......E.#",
      CEIL,
    ],
  },
  {
    n: "Spike run",
    h: "Hold the plate with your echo, then jump the spikes before the door.",
    m: [CEIL, ...Array(9).fill("#............D.....#"), "#P..p...^^...D...E.#", CEIL],
  },
];
