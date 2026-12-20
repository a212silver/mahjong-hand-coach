import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, useColorScheme, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { analyze, parseCard, ALL_CODES, MAX_OF, sortTiles, tileName } from './src/engine';
import { LESSONS, CARD_HELP } from './src/content';

const K_CARD = 'mjc.card', K_YEAR = 'mjc.year', K_HIST = 'mjc.history';
const C = {
  felt: '#0e5a43', felt2: '#0a3a2c', red: '#d62839', ivory: '#f8f3e3', rack: '#4a2f1b',
  bam: '#17803d', crak: '#c0202f', dot: '#1f4fa8', joker: '#7a2fb0', flower: '#b0641a',
};
const theme = dark => ({
  bg: dark ? '#0d1512' : '#f4f1ea', card: dark ? '#16211d' : '#ffffff', ink: dark ? '#e9efe9' : '#14201b',
  mut: dark ? '#9fb0a7' : '#53625b', line: dark ? '#2a3933' : '#dcd8cc', soft: dark ? '#0f1916' : '#f4f1ea',
});

// ------------------------------------------------------------------ Tile
function tileFace(code) {
  if (/^[1-9][BCD]$/.test(code)) return { big: code[0], sm: { B: 'Bam', C: 'Crak', D: 'Dot' }[code[1]], col: { B: C.bam, C: C.crak, D: C.dot }[code[1]] };
  return ({
    N: { big: 'N', sm: 'North' }, E: { big: 'E', sm: 'East' }, S: { big: 'S', sm: 'South' }, W: { big: 'W', sm: 'West' },
    GD: { big: '發', sm: 'Green', col: C.bam }, RD: { big: '中', sm: 'Red', col: C.crak }, WD: { big: '▢', sm: 'Soap', col: '#111', bold: true },
    F: { big: '✿', sm: 'Flower', col: C.flower }, J: { big: 'J', sm: 'Joker', col: C.joker },
  })[code] || { big: '?', sm: code };
}
function Tile({ code, small, onPress, selected, badge, dim, label }) {
  const f = tileFace(code);
  const w = small ? 30 : 42, h = small ? 40 : 56;
  const body = (
    <View style={[s.tile, { width: w, height: h, opacity: dim ? 0.35 : 1 }, selected && { borderColor: C.red, borderWidth: 2 }]}>
      {code === 'WD'
        ? <View style={{ width: small ? 16 : 24, height: small ? 18 : 26, borderWidth: small ? 3 : 4, borderColor: '#111', borderRadius: 3 }} />
        : <Text style={{ fontSize: small ? 14 : 20, fontWeight: f.bold ? '900' : '800', color: f.col || '#222' }}>{f.big}</Text>}
      <Text style={{ fontSize: small ? 7 : 9, fontWeight: f.bold ? '900' : '600', color: f.col || '#444', marginTop: 2 }}>{f.sm}</Text>
      {badge ? <View style={s.badge}><Text style={s.badgeT}>{badge}</Text></View> : null}
    </View>
  );
  if (!onPress) return body;
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label || tileName(code)} hitSlop={2}>{body}</Pressable>;
}
const TileRow = ({ tiles }) => <View style={s.wrapRow}>{tiles.map((c, i) => <Tile key={i} code={c} small />)}</View>;

// ------------------------------------------------------------------ Coach
const PICKER_ROWS = [
  ['Bams', ALL_CODES.filter(c => c.endsWith('B'))],
  ['Craks', ALL_CODES.filter(c => c.endsWith('C'))],
  ['Dots', ALL_CODES.filter(c => c.endsWith('D') && c !== 'GD' && c !== 'RD' && c !== 'WD')],
  ['Winds & Dragons', ['N', 'E', 'S', 'W', 'GD', 'RD', 'WD']],
  ['Flowers & Jokers', ['F', 'J']],
];

function Coach({ t, card, year, onSaved }) {
  const [hand, setHand] = useState([]);
  const [stage, setStage] = useState('pre');
  const [res, setRes] = useState(null);
  const counts = useMemo(() => hand.reduce((m, c) => ((m[c] = (m[c] || 0) + 1), m), {}), [hand]);
  const add = c => {
    if (hand.length >= 14) return Alert.alert('Hand is full', 'A starting hand is 13 tiles, or 14 if you are dealer.');
    if ((counts[c] || 0) >= MAX_OF(c)) return;
    setHand(sortTiles([...hand, c])); setRes(null);
  };
  const remove = i => { const h = [...hand]; h.splice(i, 1); setHand(h); setRes(null); };
  const run = async () => {
    const r = analyze(hand, { cardText: card, year, stage });
    setRes(r);
    try {
      const prev = JSON.parse((await AsyncStorage.getItem(K_HIST)) || '[]');
      await AsyncStorage.setItem(K_HIST, JSON.stringify([r, ...prev].slice(0, 30)));
      onSaved();
    } catch {}
  };
  const n = hand.length;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={s.felt}>
        <View style={s.seg}>
          {[['pre', 'Before Charleston'], ['post', 'After Charleston']].map(([k, l]) => (
            <Pressable key={k} onPress={() => { setStage(k); setRes(null); }} style={[s.segB, stage === k && s.segOn]} accessibilityState={{ selected: stage === k }}>
              <Text style={[s.segT, stage === k && { color: C.felt2 }]}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.feltH}>Your rack · {n} tile{n === 1 ? '' : 's'}</Text>
        <View style={s.rack}>
          {n ? hand.map((c, i) => <Tile key={i + c} code={c} onPress={() => remove(i)} label={`Remove ${tileName(c)}`} />)
            : <Text style={{ color: '#e9d8c4', padding: 8 }}>Tap tiles below to build your hand.</Text>}
        </View>
        <Text style={s.feltS}>{n === 13 || n === 14 ? 'Ready. Tap a rack tile to remove it.' : 'Add 13 tiles (14 if you are dealer).'}</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Pressable style={[s.btn, { backgroundColor: C.red, opacity: n >= 13 ? 1 : 0.5 }]} disabled={n < 13} onPress={run}>
            <Text style={s.btnT}>Find my top 3 lines</Text>
          </Pressable>
          <Pressable style={[s.btn, { backgroundColor: '#ffffff22' }]} onPress={() => { setHand([]); setRes(null); }}>
            <Text style={s.btnT}>Clear</Text>
          </Pressable>
        </View>
      </View>

      {!res && (
        <View style={{ padding: 16 }}>
          {PICKER_ROWS.map(([label, codes]) => (
            <View key={label} style={{ marginBottom: 12 }}>
              <Text style={[s.lbl, { color: t.mut }]}>{label}</Text>
              <View style={s.wrapRow}>
                {codes.map(c => <Tile key={c} code={c} onPress={() => add(c)} badge={counts[c]} dim={(counts[c] || 0) >= MAX_OF(c)} label={`Add ${tileName(c)}`} />)}
              </View>
            </View>
          ))}
          {!card.trim() ? <Text style={[s.note, { color: t.mut }]}>Tip: add your NMJL card lines under My card once, and the coach will rank exact lines from it. Without it, it ranks card sections.</Text> : null}
        </View>
      )}
      {res && <Results r={res} t={t} />}
    </ScrollView>
  );
}

function Results({ r, t }) {
  return (
    <View style={{ padding: 16 }}>
      <Text style={{ color: t.ink, fontSize: 17, fontWeight: '500', marginBottom: 14 }}>{r.read}</Text>
      {r.picks.map((p, i) => (
        <View key={p.key} style={[s.pick, { backgroundColor: t.card, borderColor: t.line }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={s.rk}><Text style={s.rkT}>{i + 1}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.h3, { color: t.ink }]}>{p.name}</Text>
              <Text style={{ color: t.mut, fontSize: 13 }}>{p.section}{p.concealed === true ? ' · Concealed (C)' : p.concealed === false ? ' · Exposed OK (X)' : ''}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <Text style={{ color: t.ink, fontWeight: '700', fontSize: 13 }}>Fit {p.fit}%</Text>
            <View style={[s.bar, { backgroundColor: t.line }]}><View style={{ width: `${p.fit}%`, height: '100%', backgroundColor: C.red }} /></View>
          </View>
          <Text style={[s.pat, { backgroundColor: t.soft, color: t.ink }]}>{p.pattern}</Text>
          <Text style={[s.lbl, { color: t.mut }]}>Why this line</Text>
          <Text style={[s.p, { color: t.ink }]}>{p.why}</Text>
          {p.have.length ? <><Text style={[s.lbl, { color: t.mut }]}>Tiles you have for it</Text><TileRow tiles={p.have} /></> : null}
          <Text style={[s.lbl, { color: t.mut }]}>Still needed</Text>
          <Text style={[s.p, { color: t.ink }]}>{p.need}</Text>
          {p.pass.length ? <><Text style={[s.lbl, { color: t.mut }]}>Doesn't help this line</Text><TileRow tiles={p.pass} /></> : null}
          <Text style={[s.lbl, { color: t.mut }]}>Focus while building</Text>
          {p.focus.map((f, k) => <Text key={k} style={[s.p, { color: t.ink }]}>•  {f}</Text>)}
          <Text style={[s.lbl, { color: t.mut }]}>Jokers</Text>
          <Text style={[s.p, { color: t.ink }]}>{p.jokers}</Text>
        </View>
      ))}
      <View style={[s.pick, { backgroundColor: C.felt, borderColor: C.felt }]}>
        <Text style={[s.h3, { color: '#fff' }]}>{r.stage === 'pre' ? 'Your first Charleston pass' : 'Your first discard'}</Text>
        {r.passTiles?.length ? <View style={{ marginTop: 8 }}><TileRow tiles={r.stage === 'pre' ? r.passTiles : r.passTiles.slice(0, 1)} /></View> : null}
        <Text style={[s.p, { color: '#e3f1ea', marginTop: 8 }]}>{r.charleston}</Text>
      </View>
      <View style={[s.pick, { backgroundColor: t.card, borderColor: t.line }]}>
        <Text style={[s.h3, { color: t.ink }]}>Lesson from this hand</Text>
        <Text style={[s.p, { color: t.ink, marginTop: 6 }]}>{r.lesson}</Text>
      </View>
      <Text style={[s.note, { color: t.mut }]}>Fit scores estimate how well your tiles match each line. They aren't exact odds, and the Charleston and other players' discards will change them.</Text>
    </View>
  );
}

// ------------------------------------------------------------------ Learn
function Learn({ t }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={[s.h2, { color: t.ink }]}>Learn American Mah Jongg</Text>
      <Text style={[s.note, { color: t.mut, marginBottom: 6 }]}>The essentials, in the order you'll need them at the table.</Text>
      <View style={[s.wrapRow, { marginVertical: 8 }]}>{['1B', '5C', '9D', 'E', 'GD', 'RD', 'WD', 'F', 'J'].map(c => <Tile key={c} code={c} small />)}</View>
      {LESSONS.map(l => (
        <View key={l.title} style={[s.pick, { backgroundColor: t.card, borderColor: t.line }]}>
          <Text style={[s.h3, { color: t.ink, marginBottom: 6 }]}>{l.title}</Text>
          {l.points.map((p, i) => <Text key={i} style={[s.p, { color: t.ink }]}>•  {p}</Text>)}
        </View>
      ))}
    </ScrollView>
  );
}

// ------------------------------------------------------------------ My card
function MyCard({ t, card, setCard, year, setYear }) {
  const [txt, setTxt] = useState(card);
  const [yr, setYr] = useState(String(year));
  const [saved, setSaved] = useState('');
  useEffect(() => setTxt(card), [card]);
  const parsed = useMemo(() => parseCard(txt), [txt]);
  const good = parsed.filter(l => !l.errors.length && l.groups.length).length;
  const bad = parsed.filter(l => l.errors.length);
  const save = async () => {
    const y = Math.max(2000, Math.min(2099, parseInt(yr, 10) || year));
    try { await AsyncStorage.multiSet([[K_CARD, txt], [K_YEAR, String(y)]]); } catch {}
    setCard(txt); setYear(y); setYr(String(y)); setSaved('Saved on this phone.');
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <Text style={[s.h2, { color: t.ink }]}>My card</Text>
      <Text style={[s.p, { color: t.ink }]}>Type the lines from your own NMJL card once a year. The coach then ranks exact lines instead of card sections. Everything stays on your phone.</Text>
      <Text style={[s.lbl, { color: t.mut }]}>Card year</Text>
      <TextInput value={yr} onChangeText={setYr} keyboardType="number-pad" maxLength={4} style={[s.input, { color: t.ink, borderColor: t.line, backgroundColor: t.card, width: 110 }]} />
      <Text style={[s.lbl, { color: t.mut }]}>Card lines</Text>
      <TextInput value={txt} onChangeText={v => { setTxt(v); setSaved(''); }} multiline autoCapitalize="none" autoCorrect={false}
        placeholder={'# 2468\nFF 222/1 4444/2 666/3 88/1 X 25'} placeholderTextColor={t.mut}
        style={[s.input, { color: t.ink, borderColor: t.line, backgroundColor: t.card, minHeight: 200, textAlignVertical: 'top', fontFamily: 'monospace' }]} />
      <Text style={{ color: t.mut, marginTop: 6 }}>{good} line{good === 1 ? '' : 's'} ready{bad.length ? ` · ${bad.length} need fixing` : ''}</Text>
      {bad.slice(0, 5).map(l => <Text key={l.ln} style={{ color: C.red, marginTop: 4 }}>Line {l.ln}: {l.errors.join('; ')}</Text>)}
      <Pressable style={[s.btn, { backgroundColor: C.red, marginTop: 12, alignSelf: 'flex-start' }]} onPress={save}><Text style={s.btnT}>Save card</Text></Pressable>
      {saved ? <Text style={{ color: t.mut, marginTop: 6 }}>{saved}</Text> : null}
      <View style={[s.pick, { backgroundColor: t.card, borderColor: t.line, marginTop: 18 }]}>
        <Text style={[s.h3, { color: t.ink, marginBottom: 6 }]}>How to type a line</Text>
        {CARD_HELP.map((p, i) => <Text key={i} style={[s.p, { color: t.ink }]}>•  {p}</Text>)}
      </View>
    </ScrollView>
  );
}

// ------------------------------------------------------------------ History
function History({ t, tick }) {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => { AsyncStorage.getItem(K_HIST).then(v => setList(JSON.parse(v || '[]'))).catch(() => {}); }, [tick]);
  const clear = async () => { try { await AsyncStorage.removeItem(K_HIST); } catch {} setList([]); };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={[s.h2, { color: t.ink }]}>History</Text>
      {!list.length ? <Text style={[s.p, { color: t.mut }]}>No hands yet. Analyze one on the Coach tab.</Text> : null}
      {list.map(r => (
        <View key={r.t} style={[s.pick, { backgroundColor: t.card, borderColor: t.line }]}>
          <Pressable onPress={() => setOpen(open === r.t ? null : r.t)} accessibilityRole="button">
            <Text style={{ color: t.ink, fontWeight: '700' }}>{new Date(r.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · {r.picks[0]?.name}</Text>
            <View style={{ marginTop: 6 }}><TileRow tiles={r.tiles} /></View>
          </Pressable>
          {open === r.t ? <Results r={r} t={t} /> : null}
        </View>
      ))}
      {list.length ? <Pressable onPress={clear} style={[s.btn, { backgroundColor: t.line, alignSelf: 'flex-start' }]}><Text style={[s.btnT, { color: t.ink }]}>Clear history</Text></Pressable> : null}
    </ScrollView>
  );
}

// ------------------------------------------------------------------ App
export default function App() {
  const dark = useColorScheme() === 'dark';
  const t = theme(dark);
  const [tab, setTab] = useState('coach');
  const [card, setCard] = useState('');
  const [year, setYear] = useState(2026);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    AsyncStorage.multiGet([K_CARD, K_YEAR]).then(([[, c], [, y]]) => { if (c) setCard(c); if (y) setYear(+y); }).catch(() => {});
  }, []);
  const TABS = [['coach', 'Coach'], ['learn', 'Learn'], ['card', 'My card'], ['hist', 'History']];
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.felt }} edges={['top']}>
        <StatusBar style="light" />
        <View style={s.header}>
          <Text style={s.h1}>Mahjong Hand Coach</Text>
          <Text style={s.sub}>Build your hand. Learn why it works.</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: t.bg }}>
          {tab === 'coach' && <Coach t={t} card={card} year={year} onSaved={() => setTick(x => x + 1)} />}
          {tab === 'learn' && <Learn t={t} />}
          {tab === 'card' && <MyCard t={t} card={card} setCard={setCard} year={year} setYear={setYear} />}
          {tab === 'hist' && <History t={t} tick={tick} />}
        </View>
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: t.card, borderTopWidth: 1, borderColor: t.line }}>
          <View style={{ flexDirection: 'row' }}>
            {TABS.map(([k, l]) => (
              <Pressable key={k} onPress={() => setTab(k)} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
                <View style={[s.tabDot, { backgroundColor: tab === k ? C.red : 'transparent' }]} />
                <Text style={{ color: tab === k ? t.ink : t.mut, fontWeight: tab === k ? '700' : '500', fontSize: 13 }}>{l}</Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  header: { backgroundColor: C.felt, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 },
  h1: { color: '#fff', fontSize: 28, fontWeight: '800' },
  sub: { color: '#cfe6dc', marginTop: 2 },
  h2: { fontSize: 26, fontWeight: '800', marginBottom: 6 },
  h3: { fontSize: 18, fontWeight: '700' },
  p: { fontSize: 15, lineHeight: 22, marginVertical: 2 },
  lbl: { fontSize: 12, fontWeight: '700', marginTop: 12, marginBottom: 6, textTransform: 'none' },
  note: { fontSize: 13, lineHeight: 19, marginTop: 6 },
  felt: { backgroundColor: C.felt2, padding: 16 },
  feltH: { color: '#fff', fontWeight: '700', marginTop: 14 },
  feltS: { color: '#cfe6dc', fontSize: 13, marginTop: 8 },
  seg: { flexDirection: 'row', backgroundColor: '#00000044', borderRadius: 12, padding: 4 },
  segB: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.ivory },
  segT: { color: '#cfe6dc', fontWeight: '600', fontSize: 14 },
  rack: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, backgroundColor: C.rack, borderRadius: 10, padding: 8, marginTop: 8, minHeight: 72, borderBottomWidth: 6, borderBottomColor: '#2f1d10' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tile: { backgroundColor: C.ivory, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: '#c9bf9f', borderWidth: 0, borderColor: 'transparent' },
  badge: { position: 'absolute', top: -6, right: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeT: { color: '#fff', fontSize: 11, fontWeight: '700' },
  btn: { minHeight: 46, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#fff', fontWeight: '700', fontSize: 15 },
  pick: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 14 },
  rk: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.felt, alignItems: 'center', justifyContent: 'center' },
  rkT: { color: '#fff', fontWeight: '800', fontSize: 18 },
  bar: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  pat: { marginTop: 12, padding: 10, borderRadius: 10, fontWeight: '600', fontSize: 14 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, fontSize: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, minHeight: 52, justifyContent: 'center' },
  tabDot: { width: 18, height: 3, borderRadius: 2, marginBottom: 5 },
});
