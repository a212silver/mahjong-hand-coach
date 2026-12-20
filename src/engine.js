// Mahjong Hand Coach — offline analysis engine for American Mah Jongg (NMJL rules).
// Pure JavaScript, no network. Two modes:
//  1. Section mode: scores the hand against the usual card section families.
//  2. Card mode: scores the hand against exact lines the player typed from their own card.

export const SUITS = ['B', 'C', 'D'];
export const SUIT_NAME = { B: 'Bam', C: 'Crak', D: 'Dot' };
export const DRAGON_OF = { B: 'GD', C: 'RD', D: 'WD' };
export const ALL_CODES = [
  ...SUITS.flatMap(s => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => n + s)),
  'N', 'E', 'S', 'W', 'GD', 'RD', 'WD', 'F', 'J',
];
export const MAX_OF = code => (code === 'F' || code === 'J' ? 8 : 4);

const ORDER = Object.fromEntries(ALL_CODES.map((c, i) => [c, i]));
export const sortTiles = a => [...a].sort((x, y) => ORDER[x] - ORDER[y]);

export function tileName(code) {
  if (/^[1-9][BCD]$/.test(code)) return `${code[0]} ${SUIT_NAME[code[1]]}`;
  return { N: 'North', E: 'East', S: 'South', W: 'West', GD: 'Green Dragon', RD: 'Red Dragon', WD: 'Soap (White Dragon)', F: 'Flower', J: 'Joker' }[code] || code;
}
const num = c => (/^[1-9][BCD]$/.test(c) ? +c[0] : null);
const isDragon = c => c === 'GD' || c === 'RD' || c === 'WD';
const isWind = c => 'NESW'.includes(c) && c.length === 1;

function countsOf(hand) {
  const m = {};
  for (const c of hand) m[c] = (m[c] || 0) + 1;
  return m;
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const list = a => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

// ---------------------------------------------------------------- Section mode

function sectionDefs(year) {
  const yd = String(year).split('').map(Number); // e.g. 2026 -> [2,0,2,6]
  const yearNums = [...new Set(yd.filter(d => d > 0))];
  const usesSoap = yd.includes(0);
  return [
    {
      id: 'year', name: `${year} year hands`, section: `"${year}" section`,
      fits: c => (num(c) && yearNums.includes(num(c))) || c === 'F' || (usesSoap && c === 'WD') || isDragon(c),
      jokers: true,
      shape: `Hands built around the digits ${yd.join(' ')}${usesSoap ? ' (Soap is the 0)' : ''}, usually with flowers, dragons or pungs/kongs of the year's numbers.`,
      why: `Your hand holds year digits (${yearNums.join(', ')}${usesSoap ? ', Soap' : ''}) and tiles that pad these hands, like flowers and dragons.`,
      tips: ['Soap (White Dragon) counts as zero here, so keep any Soaps.', 'The year itself is usually singles (one of each digit), and jokers can\'t fill singles, so you need the real tiles.', 'Kongs of flowers or of a year number are where your jokers go.'],
    },
    {
      id: 'evens', name: '2468 hands', section: '"2468" section',
      fits: c => [2, 4, 6, 8].includes(num(c)) || c === 'F' || isDragon(c),
      jokers: true,
      shape: 'Even numbers only (2, 4, 6, 8), in one, two or three suits, often with flowers or dragons.',
      why: 'Most of your numbered tiles are even.',
      tips: ['Pass odd numbers early: they never help here.', 'Count which suits your evens are in. Lines often need two or three suits, so don\'t throw a suit away too fast.', 'Pungs and kongs of evens can use jokers; pairs can\'t.'],
    },
    {
      id: 'odds', name: '13579 hands', section: '"13579" section',
      fits: c => [1, 3, 5, 7, 9].includes(num(c)) || c === 'F' || isDragon(c),
      jokers: true,
      shape: 'Odd numbers only (1, 3, 5, 7, 9), often with flowers or dragons.',
      why: 'Most of your numbered tiles are odd.',
      tips: ['Pass even numbers: they never help here.', 'There are many odd-number lines, so stay flexible on which odds you keep until after the Charleston.', 'Look for pairs of odds you can turn into pungs with a joker.'],
    },
    {
      id: '369', name: '369 hands', section: '"369" section',
      fits: c => [3, 6, 9].includes(num(c)) || c === 'F' || isDragon(c),
      jokers: true,
      shape: 'Only 3s, 6s and 9s, usually across two or three suits.',
      why: 'You hold a lot of 3s, 6s and 9s.',
      tips: ['Every number other than 3, 6 and 9 can be passed.', 'These hands usually spread one number per suit, so keep 3s, 6s and 9s in different suits.', 'Pungs of 3, 6 or 9 are good joker targets.'],
    },
    {
      id: 'like', name: 'Any Like Numbers', section: '"Any Like Numbers" section',
      jokers: true, special: 'like',
      shape: 'The same number in all three suits (for example all 5s), with flowers or dragons.',
      tips: ['Pick the number you hold most of and pass the other numbers.', 'You need that number in all three suits, so watch what others discard.', 'Pungs and kongs of your number are where jokers go.'],
    },
    {
      id: 'run', name: 'Consecutive Run', section: '"Consecutive Run" section',
      jokers: true, special: 'run',
      shape: 'Numbers in a row (for example 3-4-5 or 5-6-7-8), in one or more suits.',
      tips: ['Your best stretch of numbers decides the hand: keep it and pass numbers outside it.', 'Run lines can usually slide up or down ("any consecutive numbers"), which keeps you flexible.', 'Kongs and pungs in the run can use jokers; single tiles can\'t.'],
    },
    {
      id: 'winds', name: 'Winds & Dragons', section: '"Winds – Dragons" section',
      fits: c => isWind(c) || isDragon(c) || c === 'F',
      jokers: true,
      shape: 'Mostly winds (N, E, S, W) and dragons, sometimes with flowers or one number.',
      why: 'You hold several winds and dragons, which most other hands throw away.',
      tips: ['Other players often pass and discard winds, so you can collect them.', 'Pungs and kongs of winds can use jokers.', 'Pass numbered tiles unless your card line includes a number.'],
    },
    {
      id: 'quints', name: 'Quints', section: '"Quints" section',
      jokers: true, special: 'quints',
      shape: 'Groups of five of the same tile. There are only four of each tile, so every quint needs at least one joker.',
      tips: ['You need lots of jokers. Treat every joker as gold.', 'Keep tiles you already hold 2–3 of.', 'Quint hands are usually exposed, so you can call discards to build them.'],
    },
    {
      id: 'sp', name: 'Singles & Pairs', section: '"Singles and Pairs" section',
      jokers: false, special: 'sp',
      shape: 'Only single tiles and pairs, always concealed. Jokers can\'t be used at all.',
      tips: ['Jokers are useless here. If you hold 2 or more, this is a poor choice.', 'Concealed: you can\'t call discards except for Mah Jongg, so build from your draws.', 'Value pairs most; match them to a line on your card.'],
    },
  ];
}

function sectionScore(def, hand, cnt) {
  const J = cnt.J || 0;
  const nonJ = hand.filter(c => c !== 'J');
  let useful = [];
  let why = def.why;
  if (def.special === 'like') {
    let best = 0, bn = 5;
    for (let n = 1; n <= 9; n++) {
      const k = nonJ.filter(c => num(c) === n).length;
      if (k > best) { best = k; bn = n; }
    }
    useful = nonJ.filter(c => num(c) === bn || c === 'F' || isDragon(c));
    const suits = new Set(nonJ.filter(c => num(c) === bn).map(c => c[1]));
    why = `You hold ${plural(best, 'tile')} of the number ${bn}${suits.size > 1 ? ` across ${suits.size} suits` : ''}.`;
    def = { ...def, name: `Any Like Numbers (${bn}s)`, focusNum: bn };
  } else if (def.special === 'run') {
    let best = -1, bs = 1;
    for (let s = 1; s <= 5; s++) {
      const k = nonJ.filter(c => num(c) >= s && num(c) <= s + 4).length;
      if (k > best) { best = k; bs = s; }
    }
    useful = nonJ.filter(c => num(c) >= bs && num(c) <= bs + 4);
    why = `Your numbers cluster between ${bs} and ${bs + 4}.`;
    def = { ...def, name: `Consecutive Run (${bs}–${bs + 4})` };
  } else if (def.special === 'quints') {
    useful = nonJ.filter(c => cnt[c] >= 2);
    why = J ? `You have ${plural(J, 'joker')} and ${plural(new Set(useful).size, 'tile')} you hold multiples of.` : 'You hold several tiles in multiples, but quints need jokers.';
  } else if (def.special === 'sp') {
    useful = nonJ.filter(c => cnt[c] === 2);
    const pairs = new Set(useful).size;
    why = `You hold ${plural(pairs, 'pair')}${J ? `, but your ${plural(J, 'joker')} won't help` : ' and no jokers to waste'}.`;
  } else {
    useful = nonJ.filter(def.fits);
  }
  // multiples count extra in pung-based families (jokers can extend them)
  const multi = def.jokers ? useful.filter((c, i) => useful.indexOf(c) !== i).length : 0;
  let value = useful.length + 0.4 * multi + (def.jokers ? J : 0);
  if (def.special === 'quints') value = useful.length * 0.8 + J * 2.2;
  if (def.special === 'sp') value = useful.length + (nonJ.length - useful.length) * 0.15 - J * 1.5;
  const fit = Math.max(3, Math.min(92, Math.round((value / 14) * 100)));
  const pass = sortTiles(nonJ.filter(c => !useful.includes(c)));
  const have = sortTiles(useful);
  const need = 14 - useful.length - (def.jokers ? J : 0);
  return {
    key: def.id,
    name: def.name,
    section: def.section,
    concealed: def.special === 'sp' ? true : null,
    pattern: def.shape + ' Find the matching line in this section of your card.',
    have,
    pass,
    use: new Set(useful),
    need: need > 0 ? `About ${plural(need, 'more tile')} that fit this section${def.jokers && !J ? ' (jokers you draw will help)' : ''}.` : 'You have enough tiles to aim for a line here; match them to your card.',
    why: `${why} That gives you about ${Math.min(14, useful.length + (def.jokers ? J : 0))} of the 14 tiles you need.`,
    focus: def.tips,
    jokers: def.jokers ? (J ? `Your ${plural(J, 'joker')} can fill any pung, kong or quint in this section.` : 'Any jokers you draw can fill pungs, kongs and quints, but not singles or pairs.') : 'Jokers can\'t be used in Singles & Pairs hands.',
    fit,
    score: value,
  };
}

// ---------------------------------------------------------------- Card mode
// Notation (one hand per line, "#" starts a section heading):
//   groups separated by spaces, then X or C and the points, e.g.
//   FF 222/1 4444/2 666/3 88/1 X 25
// Group of identical characters = that many of one tile ("222" = pung of 2s).
// Group of different characters = single tiles ("2026").
// 1-9 numbers, 0 Soap, F flower, N E S W winds, D dragon of the group's suit.
// /1 /2 /3 = suit slot: same slot = same suit, different slot = different suit.
// a b c d ... = consecutive "any" numbers: a is any number, b = a+1, c = a+2.

export function parseCard(text) {
  const out = [];
  let section = 'My card';
  const lines = String(text || '').split(/\r?\n/);
  lines.forEach((raw, ln) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('#')) { section = line.replace(/^#+\s*/, '') || section; return; }
    const r = parseLine(line);
    out.push({ ...r, section, raw: line, ln: ln + 1 });
  });
  return out;
}

export function parseLine(line) {
  const parts = line.split(/\s+/);
  let concealed = null, points = null;
  while (parts.length) {
    const p = parts[parts.length - 1];
    if (/^\d{2,3}$/.test(p) && points === null && parts.length > 1 && /^[xXcC]$/.test(parts[parts.length - 2] || '')) { points = +p; parts.pop(); continue; }
    if (/^[xX]$/.test(p)) { concealed = false; parts.pop(); break; }
    if (/^[cC]$/.test(p)) { concealed = true; parts.pop(); break; }
    break;
  }
  const groups = [];
  const errors = [];
  for (const p of parts) {
    const m = p.match(/^([0-9FNESWDa-i]+)(?:\/([123]))?$/);
    if (!m) { errors.push(`"${p}" isn't valid`); continue; }
    const body = m[1], slot = +(m[2] || 1);
    const toks = body.split('');
    if (toks.every(t => t === toks[0])) groups.push({ tok: toks[0], size: toks.length, slot });
    else toks.forEach(t => groups.push({ tok: t, size: 1, slot }));
  }
  const total = groups.reduce((s, g) => s + g.size, 0);
  if (groups.length && total !== 14) errors.push(`adds up to ${total} tiles, not 14`);
  for (const g of groups) if (g.size > 4 && !(g.tok === 'F')) {/* quints+ are fine with jokers */}
  return { groups, concealed, points, total, errors };
}

function permutations(arr, k) {
  if (k === 0) return [[]];
  const res = [];
  arr.forEach((x, i) => {
    const rest = arr.filter((_, j) => j !== i);
    for (const p of permutations(rest, k - 1)) res.push([x, ...p]);
  });
  return res;
}

function resolve(tok, suit, a) {
  if (/[1-9]/.test(tok)) return tok + suit;
  if (tok === '0') return 'WD';
  if (tok === 'D') return DRAGON_OF[suit];
  if ('FNESW'.includes(tok)) return tok;
  const off = tok.charCodeAt(0) - 97; // a=0
  const n = a + off;
  return n >= 1 && n <= 9 ? n + suit : null;
}

function evalVariant(groups, cnt, J) {
  // groups: [{tile,size}]; allocate real tiles to small groups first (jokers can't fill them)
  const left = { ...cnt };
  const order = groups.map((g, i) => i).sort((x, y) => groups[x].size - groups[y].size);
  const got = groups.map(() => 0);
  for (const i of order) {
    const g = groups[i];
    const take = Math.min(left[g.tile] || 0, g.size);
    got[i] = take; left[g.tile] = (left[g.tile] || 0) - take;
  }
  let jl = J;
  const jk = groups.map(() => 0);
  // fill biggest gaps in joker-eligible groups
  const elig = groups.map((g, i) => i).filter(i => groups[i].size >= 3).sort((x, y) => (groups[y].size - got[y]) - (groups[x].size - got[x]));
  for (const i of elig) { const m = groups[i].size - got[i]; const u = Math.min(m, jl); jk[i] = u; jl -= u; }
  const real = got.reduce((s, x) => s + x, 0);
  const jUsed = J - jl;
  const missing = groups.reduce((s, g, i) => s + g.size - got[i] - jk[i], 0);
  return { got, jk, real, jUsed, missing };
}

function scoreLine(line, hand, cnt) {
  const J = cnt.J || 0;
  const slots = [...new Set(line.groups.map(g => g.slot))].sort();
  const usesVar = line.groups.some(g => /[a-i]/.test(g.tok));
  const maxOff = Math.max(0, ...line.groups.filter(g => /[a-i]/.test(g.tok)).map(g => g.tok.charCodeAt(0) - 97));
  let best = null;
  for (const perm of permutations(SUITS, Math.min(3, slots.length))) {
    const suitOf = Object.fromEntries(slots.map((s, i) => [s, perm[i]]));
    for (let a = 1; a <= (usesVar ? 9 - maxOff : 1); a++) {
      const groups = line.groups.map(g => ({ ...g, tile: resolve(g.tok, suitOf[g.slot], a) }));
      if (groups.some(g => !g.tile)) continue;
      const v = evalVariant(groups, cnt, J);
      const key = v.missing * 10 - v.real;
      if (!best || key < best.key) best = { ...v, groups, key, a, suitOf };
    }
  }
  return best;
}

function lineAdvice(line, best, hand, cnt) {
  const J = cnt.J || 0;
  const { groups, got, jk } = best;
  const use = new Set(groups.map(g => g.tile));
  const have = [];
  groups.forEach((g, i) => { for (let k = 0; k < got[i]; k++) have.push(g.tile); });
  const pass = [];
  const left = countsOf(have);
  for (const c of hand) { if (c === 'J') continue; if (left[c]) left[c]--; else pass.push(c); }
  const needBits = [], focus = [];
  const pairsNeeded = [];
  groups.forEach((g, i) => {
    const miss = g.size - got[i] - jk[i];
    const kind = g.size === 1 ? 'single' : g.size === 2 ? 'pair' : g.size === 3 ? 'pung' : g.size === 4 ? 'kong' : g.size === 5 ? 'quint' : 'sextet';
    if (miss > 0) {
      needBits.push(`${miss} × ${tileName(g.tile).replace(' (White Dragon)', '')} for the ${kind}${g.size >= 3 ? ' (or jokers)' : ''}`);
      if (g.size <= 2) pairsNeeded.push(`${tileName(g.tile)} (${kind})`);
    }
  });
  const shown = groups.map((g, i) => `${g.size}×${tileName(g.tile)}`).join(' · ');
  if (pairsNeeded.length) focus.push(`Hunt for ${list(pairsNeeded)}. Jokers can't fill singles or pairs, so you need the real tile${line.concealed ? ' from your own draws' : ', and you can only call it as your Mah Jongg tile'}.`);
  const callable = groups.filter((g, i) => g.size >= 3 && g.size - got[i] - jk[i] > 0);
  if (callable.length && !line.concealed) focus.push(`You can call discards of ${list([...new Set(callable.map(g => tileName(g.tile)))])} to finish ${callable.length > 1 ? 'those groups' : 'that group'} and expose ${callable.length > 1 ? 'them' : 'it'}.`);
  if (line.concealed) focus.push('This is a concealed (C) hand: build from your own draws. You can\'t call discards except for Mah Jongg.');
  if (pass.length) focus.push(`Get rid of ${list([...new Set(pass)].slice(0, 4).map(tileName))} first; they don't help this line.`);
  if (focus.length < 3) focus.push('Watch other players\' exposures. If the tiles you need are already exposed, switch to your next-best line.');
  const total = best.real + best.jUsed;
  const suitSlots = new Set(line.groups.filter(g => /[1-9a-iD]/.test(g.tok)).map(g => String(g.slot)));
  const suits = Object.entries(best.suitOf).filter(([s]) => suitSlots.has(String(s))).map(([s, su]) => `color ${s} = ${SUIT_NAME[su]}s`).join(', ');
  return {
    have: sortTiles(have),
    pass: sortTiles(pass),
    use,
    need: needBits.length ? `Still need ${list(needBits)}.` : 'Nothing! This is Mah Jongg.',
    why: `You already hold ${plural(best.real, 'real tile')} for this line${best.jUsed ? `, plus ${plural(best.jUsed, 'joker')} in its bigger groups` : ''}, so you have ${total} of 14 with ${plural(best.missing, 'tile')} to go.${suits ? ` Best fit: ${suits}${/[a-i]/.test(line.raw) ? `, starting at ${best.a}` : ''}.` : ''}`,
    pattern: `${line.raw}\n= ${shown}`,
    focus: focus.slice(0, 3),
    jokers: groups.some(g => g.size >= 3)
      ? (J ? (best.jUsed === J ? `${J === 1 ? 'Your joker goes' : `All ${J} of your jokers go`} into this line's pungs and kongs.` : `${best.jUsed} of your ${J} jokers fit this line's pungs and kongs; keep the spare in case you switch lines.`) : 'Jokers you draw can fill the pungs, kongs and quints here.')
      : 'This line has no groups of 3+, so jokers can\'t help.',
  };
}

// ---------------------------------------------------------------- Main

export function analyze(hand, { cardText = '', year = 2026, stage = 'pre' } = {}) {
  hand = sortTiles(hand);
  const cnt = countsOf(hand);
  const J = cnt.J || 0;
  const lines = parseCard(cardText).filter(l => !l.errors.length && l.groups.length);
  let picks, mode;
  if (lines.length) {
    mode = 'card';
    picks = lines.map(l => {
      const best = scoreLine(l, hand, cnt);
      if (!best) return null;
      const adv = lineAdvice(l, best, hand, cnt);
      const rank = best.missing + (l.concealed ? 0.75 : 0);
      return {
        key: 'L' + l.ln, name: l.points ? `${l.section} · ${l.points} pts` : l.section,
        section: l.section, concealed: l.concealed,
        fit: Math.max(3, Math.round(((14 - best.missing) / 14) * 100) - (l.concealed ? 5 : 0)),
        rank, ...adv,
      };
    }).filter(Boolean).sort((a, b) => a.rank - b.rank || b.fit - a.fit);
  } else {
    mode = 'sections';
    picks = sectionDefs(year).map(d => sectionScore(d, hand, cnt)).sort((a, b) => b.score - a.score);
  }
  const top = picks.slice(0, 3);

  // Charleston / discard advice: pass what none of the top 3 use; never jokers
  const usedBy = c => top.filter(p => p.use.has(c)).length;
  const nonJ = hand.filter(c => c !== 'J');
  const ranked = [...new Set(nonJ)].sort((a, b) => usedBy(a) - usedBy(b) || (cnt[a] - cnt[b]));
  const passTiles = [];
  for (const c of ranked) { for (let k = 0; k < cnt[c] && passTiles.length < 3; k++) passTiles.push(c); if (passTiles.length >= 3) break; }
  const deadAll = passTiles.filter(c => usedBy(c) === 0);
  const charleston = stage === 'pre'
    ? `Pass ${list(passTiles.map(tileName))}. ${deadAll.length === passTiles.length ? 'None of your top 3 lines use them, so all three stay alive.' : `${deadAll.length ? 'Some of these fit none of your lines; ' : ''}the rest only help your weakest line, so you give up the least.`} Never pass a joker.`
    : `Discard ${tileName(passTiles[0] || nonJ[0])} first. ${usedBy(passTiles[0]) === 0 ? 'None of your top lines use it.' : 'It helps the fewest of your top lines.'} Commit to line 1 soon, but keep line 2 as a backup.`;

  // Lesson
  const pairs = Object.values(cnt).filter(v => v === 2).length;
  let lesson;
  if (J >= 2) lesson = `With ${J} jokers, lean toward lines built on pungs, kongs and quints, where jokers count. Jokers can never fill a single or a pair.`;
  else if ((cnt.F || 0) >= 3) lesson = 'Flowers are all interchangeable, so a hand of flowers is flexible. Many lines open with a pair or kong of flowers.';
  else if (pairs >= 4) lesson = 'Lots of pairs is tempting for Singles & Pairs, but those hands are concealed and can\'t use jokers. Check how many tiles you\'d still need before committing.';
  else if (mode === 'sections') lesson = 'Early on, keep two or three lines alive and pass tiles that fit none of them. Commit to one line once the Charleston ends. Add your card under My card to get exact lines.';
  else lesson = 'Count real tiles plus usable jokers for each line. The line needing the fewest tiles, especially the fewest singles and pairs, is usually your best bet.';

  return {
    mode, tiles: hand, stage, t: Date.now(),
    read: summarize(hand, cnt),
    picks: top.map(({ use, score, rank, ...p }) => p),
    passTiles, charleston, lesson,
  };
}

function summarize(hand, cnt) {
  const bySuit = SUITS.map(s => [s, hand.filter(c => c[1] === s && num(c)).length]).sort((a, b) => b[1] - a[1]);
  const winds = hand.filter(isWind).length, drag = hand.filter(isDragon).length;
  const bits = [];
  if (bySuit[0][1]) bits.push(`heaviest in ${SUIT_NAME[bySuit[0][0]]}s (${bySuit[0][1]})`);
  if (winds + drag >= 3) bits.push(`${winds + drag} winds and dragons`);
  if (cnt.F) bits.push(plural(cnt.F, 'flower'));
  bits.push(cnt.J ? plural(cnt.J, 'joker') : 'no jokers');
  const multi = Object.entries(cnt).filter(([c, v]) => v >= 2 && c !== 'J' && c !== 'F').map(([c]) => tileName(c));
  return `Your hand is ${list(bits)}.${multi.length ? ` Multiples to build on: ${list(multi)}.` : ' No multiples yet, so stay flexible.'}`;
}
