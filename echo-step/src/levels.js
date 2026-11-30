// Tile size and grid height (12 tiles tall; width varies per scrolling level)
const T = 32, H = 12;
let W = 20;

// Legend:
//   #  ground / wall        B  oak & iron block     ?  treasure chest (+50 pts, always on a block)
//   |  medieval stone       ^  spikes               P  player start
//   p  pressure plate       D  castle door          M  clockwork soot-puff
//   E  Cat House (goal)     .  empty
const sky = (w) => "#" + ".".repeat(w - 2) + "#";

// Every level must have 12 rows of equal width W.
const LV = [
  {
    n: "1-1 Castle Meadow",
    h: "Open treasure chests (+50), stomp soot-puffs (+100), and reach the Cat House!",
    m: [
      sky(44),
      sky(44),
      sky(44),
      sky(44),
      sky(44),
      "#..........?...............................#",
      "#.........BBB..........?...................#",
      "#.......?.............BBB..................#",
      "#......BBB.................................#",
      "#..............||................||........#",
      "#P.............||..........M.....||...M..E.#",
      "#####################...####################",
    ],
  },
  {
    n: "1-2 Watchtower Pillar",
    h: "Press E beside the tall stone pillar, jump to the peak, press E again and bounce over!",
    m: [
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      "#.............................?..............#",
      "#...................||.......BBB.............#",
      "#.........?.........||.......................#",
      "#........BBB........||..............||.......#",
      "#P..................||......M.......||..M..E.#",
      "##############################################",
    ],
  },
  {
    n: "1-3 Courtyard Gate",
    h: "Press E near the switch, stand on the plate, then press E again to snap back!",
    m: [
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      sky(46),
      "#........................D...................#",
      "#........................D.......?...........#",
      "#..............BBB.......D......BBB..........#",
      "#........................D...................#",
      "#P.....p.................D...M.........M..E..#",
      "####################...#######################",
    ],
  },
  {
    n: "1-4 Royal Cat Keep",
    h: "Send your echo to unlock the royal gate, cross the platforms, and reach the Cat House!",
    m: [
      sky(52),
      sky(52),
      sky(52),
      sky(52),
      sky(52),
      "#......................................D...........#",
      "#.......................?..............D...........#",
      "#......................BBB.............D...........#",
      "#...............BBBB.........BBBB......D...........#",
      "#......................................D...........#",
      "#P.....p........^^^^^^^^^^^^^^^^^......D....M...E..#",
      "####################################################",
    ],
  },
];