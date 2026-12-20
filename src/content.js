export const LESSONS = [
  {
    title: '1. The tiles (152)',
    points: [
      'Three suits numbered 1–9: Bams (bamboo), Craks (characters) and Dots (circles). Four of each tile.',
      'Four Winds (N, E, S, W) and three Dragons. Each dragon belongs to a suit: Green with Bams, Red with Craks, White ("Soap") with Dots.',
      'Soap also stands in as a zero in year hands like 2026.',
      '8 Flowers (all interchangeable) and 8 Jokers.',
    ],
  },
  {
    title: '2. Reading the card',
    points: [
      'Each year the National Mah Jongg League prints a new card. Only hands on the current card can win.',
      'Hands are grouped into sections: year hands, 2468, like numbers, runs, odd numbers, winds and dragons, and so on.',
      'Colors on a line mean suits: one color = one suit, two or three colors = that many different suits. You choose which suits.',
      'X means you may expose groups by calling discards. C means concealed: you can only call a discard for Mah Jongg. The number is the hand\'s value.',
    ],
  },
  {
    title: '3. The Charleston',
    points: [
      'Before play, everyone passes 3 tiles: right, then across, then left. This first round is required.',
      'Any player can stop the optional second round (left, across, right).',
      'Then an optional courtesy pass across: 0–3 tiles, as agreed with that player.',
      'You may never pass a Joker. On the last pass of each round you may "blind pass" tiles you just got without looking.',
      'Pick 2–3 target lines and pass what fits none of them. That\'s what the Coach tab does for you.',
    ],
  },
  {
    title: '4. Jokers',
    points: [
      'A Joker can stand for any tile in a group of 3 or more of the same tile: pung (3), kong (4), quint (5) or sextet (6).',
      'Never in a single or a pair. That\'s why Singles & Pairs hands are hard: jokers can\'t help.',
      'On your turn you can swap a real tile for a Joker in anyone\'s exposed group.',
    ],
  },
  {
    title: '5. Calling and play',
    points: [
      'Dealer (East) starts with 14 tiles and discards first; everyone else has 13.',
      'You may call a discard to complete a pung, kong or quint, then expose that group. You can\'t call for a single or pair unless it gives you Mah Jongg.',
      'Exposed groups tell everyone what you\'re building. Watch others\' exposures and discards: tiles that are gone are "dead" for you.',
    ],
  },
  {
    title: '6. How strong players build',
    points: [
      'For each candidate line, count your real tiles plus the jokers you can use in it. More real tiles in joker-friendly groups = a stronger line.',
      'Stay flexible through the Charleston, then commit to one line once play starts.',
      'Prefer lines whose pairs and singles you already hold, since jokers can\'t fill those.',
      'Exposed (X) hands are easier to finish than concealed (C) hands.',
    ],
  },
];

export const CARD_HELP = [
  'One hand per line. Start a line with # to name a section, e.g. "# 2468". Lines below it belong to that section.',
  'Write each group with spaces between: "222" is a pung of 2s, "FFFF" is four flowers, "NN" is a pair of North.',
  'Different characters in one group are singles: "2026" means one 2, one 0, one 2, one 6.',
  'Tiles: 1–9 numbers, 0 = Soap, F = Flower, N E S W = Winds, D = the dragon of that group\'s suit.',
  'Colors: add /1, /2 or /3 after a group. Same number = same suit, different numbers = different suits. Example: "222/1 444/2" means 2s in one suit, 4s in another.',
  'Any-number lines: use letters. a = any number, b = a+1, c = a+2. "aaa/1 aaa/2 aaa/3" = like numbers in three suits; "aaa/1 bbbb/1 ccc/1" = a run.',
  'End with X or C and the points: "FF 222/1 4444/2 666/3 88/1 X 25". Each line must add up to 14 tiles.',
];
