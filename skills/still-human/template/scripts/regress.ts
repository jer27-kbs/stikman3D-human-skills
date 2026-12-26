import { reviewDirection, type Direction } from './direction.ts';
// node scripts/regress.ts : do the checks still catch the mistakes that were made on real films, and accept their corrections?
import { reviewSilences } from '../src/engine/audio/silence.ts';
import { reviewCamera, dive, handheld, jolt, type View } from '../src/engine/camera.ts';
import { reviewChain, type Chain } from '../src/engine/chain.ts';
import { reviewTones, type Tone } from '../src/engine/craft.ts';
import { looksAngry, MOODS, soften, type Face } from '../src/engine/face.ts';
import { digits, FIST, fingersTo, handOf, inPalm, OPEN, turnHand, type Hand } from '../src/engine/hands.ts';
import { rgb } from '../src/engine/palette.ts';
import { add, len, mul, solve, STAND, sub } from '../src/engine/rig.ts';
import type { Story } from '../src/engine/story.ts';
import { holdStory, LAST, SEE } from '../src/episodes/hold.story.ts';
import { brace, breath, carried, gust, reviewWind, streamer, type Wind } from '../src/engine/wind.ts';
import { H, measure, verdict, W } from './look.ts';
import { reviewScript } from './storyboard.ts';

let bad = 0;
const test = (name: string, problems: string[], want: RegExp | null) => { const hit = want ? problems.find((p) => want.test(p)) : undefined, ok = want ? !!hit : !problems.length; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${want ? `\n        ${hit ?? `expected ${want}, got: ${problems.join(' | ') || 'nothing'}`}` : problems.length ? `\n        ${problems.join('\n        ')}` : '  (no problem reported)'}`); };
const change = (f: (s: Story) => void) => { const s = structuredClone(holdStory); f(s); return reviewScript(s).problems; };

test('corrected script (Hold On)', reviewScript(holdStory).problems, null);
console.log('\nA. The hero climbs twice in the same way');
test('A1 declared, but nothing is different', change((s) => { s.craft!.repeats[0].differs = {}; }), /climbing the stairs.*same risk/);
test('A2 told twice without being declared', change((s) => { s.craft!.repeats = []; s.beats[10].action = s.beats[3].action; }), /tells the same action/);
test('A3 a shot where nobody changes', change((s) => { s.beats[10].play!.to = s.beats[10].play!.from; }), /same before and after/);
console.log('\nB. The danger disappears before the brave act');
test('B1 the shadow is gone when he takes her hand', change((s) => { s.craft!.proof!.danger.until = s.craft!.proof!.after.at - 1; }), /nothing is brave once it is safe/);
test('B2 the change is never shown', change((s) => { delete s.craft!.proof; }), /nothing shows that the hero has changed/);
test('B3 one answer for both questions', change((s) => { s.craft!.questions.mystery!.answered = s.craft!.questions.emotional.answered; }), /both answers fall at the same moment/);
console.log('\nC. Blue on blue on blue');
const tone = (o: Partial<Tone>): Tone[] => [{ from: 0, to: 1, name: 'under the blanket', back: '#475580', second: '#284173', figure: '#D4D9E8', accent: '#5E84BC', focus: 'blanket', light: 'window', change: 'cold', ...o }];
test('C1 colours measured on the finished film "Closer" at 19.5s', reviewTones(tone({}), 1), /share one colour family|too close/);
test('C2 corrected: darker wall, wooden floor, brighter blanket', reviewTones(tone({ back: '#141A26', second: '#4A3426', figure: '#E4E7EE', accent: '#6C9FE8' }), 1), null);
test('C3 grey child on a grey wall', reviewTones(tone({ back: '#9AA3B5', figure: '#BDC9DB', accent: '#E5AE68' }), 1), /melts into the background/);
const picture = (back: string, disc: string) => { const a = new Uint8Array(W * H * 3), b = rgb(back), d = rgb(disc); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) a.set(Math.hypot(i - 45, j - 80) < 6 ? d : b, (j * W + i) * 3); return verdict(measure(a, 0.5, 0.5)); };
test('C4 picture: blue figure on a blue wall', picture('#475580', '#5E70A0'), /melts|lost in grey/);
test('C5 picture: ivory figure on a dark wall', picture('#141A26', '#E4E7EE'), null);
test('C6 picture: a lamp elsewhere pulls harder than the subject', (() => { const a = new Uint8Array(W * H * 3), b = rgb('#475580'); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) a.set(Math.hypot(i - 25, j - 110) < 6 ? rgb('#7D8AB0') : Math.hypot(i - 70, j - 40) < 6 ? rgb('#FFF3C0') : b, (j * W + i) * 3); return verdict(measure(a, 25 / W, 110 / H)); })(), /pulls .* times harder/);
console.log('\nD. The film ends several times and explains itself');
test('D1 a line after the last gesture', change((s) => { s.beats.at(-1)!.says = ['And it was tiny.']; s.craft!.close = LAST; }), /the film ends twice/);
test('D2 the lines of "Closer" after the embrace', change((s) => { s.beats[12].says = ['You came back!']; s.beats[13].says = ['Weren\'t you scared?']; s.beats[14].says = ['Yes, for you.', 'And it was tiny.']; }), /the film explains itself/);
test('D3 only one ending was imagined', change((s) => { s.craft!.endings.length = 1; }), /write 3 different last gestures/);
test('D4 the last picture starts before the answers', change((s) => { s.craft!.close = SEE; }), /before both questions are answered/);
console.log('\nF. Smiles, hands and silences (Hold On)');
const smile = (f: Face, above: number) => (looksAngry(f, above) ? ['level brows over a smile seen from above look angry'] : []);
test('F1 happy face, camera above and head bowed', smile(MOODS.happy, 0.55), /look angry/);
test('F2 the same face, softened', smile(soften(MOODS.happy), 0.55), null);
test('F3 the same face at eye level is left alone', smile(MOODS.happy, 0.05), null);
const palm = turnHand(handOf({ pos: [0, 0, 0], yaw: 0, pose: STAND }, 1), [0.6, -0.8, 0], [0, 0, 1]), guest = inPalm(palm), tips = (h: Hand) => digits(h).filter((_, i) => i < 6 && i % 2).map((d) => d.b);
const holds = (h: Hand) => tips(h).flatMap((p, i) => { const over = (p[2] - h.at[2]) / h.r; return over > 0.9 ? [] : [`finger ${i + 1} does not close over what lies in the palm`]; });
test('F4 a closed hand wraps the hand that lies in it', [...holds({ ...palm, curl: FIST }), ...(len(sub(guest, add(palm.at, mul(palm.n, palm.r)))) < 1e-6 ? [] : ['the other palm does not rest on this one'])], null);
test('F5 an open hand holds nothing', holds({ ...palm, curl: OPEN }), /does not close/);
test('F6 fingers close one after the other', (() => { const c = fingersTo(0.4, 0, 1, OPEN, FIST); return c[0] > c[1] && c[1] > c[2] ? [] : ['the fingers move in one block']; })(), null);
const RATE = 4000, sound = (level: (t: number) => number): [Float32Array, Float32Array] => { const a = Float32Array.from({ length: 6 * RATE }, (_, i) => level(i / RATE) * Math.sin(i * 0.9)); return [a, a]; };
const cloth = [{ at: 4.5, frame: 135, track: 'object' as const, cause: 'his hand closes tighter', sound: 'cloth', take: 0, db: 6, pan: 0, metres: 0.8, peakAt: 4.5 }], quiet = (level: (t: number) => number) => reviewSilences(sound(level), [{ at: 4, seconds: 1 }], cloth, RATE).flatMap((q) => q.problem ?? []);
test('F7 a cloth heard from very near fills the silence', quiet((t) => (t < 4 ? 0.3 : t > 4.5 && t < 4.7 ? 0.5 : 0.03)), /jumps out.*his hand closes tighter.*close-up/);
test('F8 the ambience does not step back', quiet(() => 0.3), /only 0 dB quieter/);
test('F9 the sound goes down, but too little to be felt', quiet((t) => (t < 4 ? 0.3 : 0.17)), /only 4\.9 dB quieter/);
test('F10 a real silence, with a breath in it', quiet((t) => (t < 4 ? 0.3 : t > 4.5 && t < 4.7 ? 0.08 : 0.03)), null);
console.log('\nFreedom: a story without a fall, a mystery or a proof is accepted when it says why');
test('E1 declared', change((s) => { delete s.struggle; delete s.craft!.proof; delete s.craft!.questions.mystery; s.craft!.without = { struggle: 'a joke: the second try fails too', proof: 'nobody changes, that is the joke', mystery: 'we know everything from the start' }; }), null);
test('E2 not declared', change((s) => { delete s.struggle; }), /no ordeal/);
const sample: Direction = {
  rough: { opening:[0,2], action:[1,3], climax:[3,5] },
  shots: [{ from:0,to:5,phase:'choice',intensity:4,position:'at the latch',lens:'close',move:'still',subject:'two hands',why:'see who lets go',transition:'end',weight:'heel loads',secondary:'rope swings',sync:'catch opens at 2',
    thoughts:[{who:'A',state:'safe',notices:'smoke',understands:'too hot',decides:'retreat',at:1.8,body:'pulls',response:'B reaches',release:{initiator:'A',partner:'B',separate:2,partnerMoves:2.3}}]}],
};
const plan = (f: (d:Direction)=>void) => { const d=structuredClone(sample); f(d); return reviewDirection(d,5); };
test('G1 shared grip, A pulls first', reviewDirection(sample,5,[]), null);
test('G2 partner withdraws a frame too soon',plan(d=>{d.shots[0].thoughts[0].release!.partnerMoves=1.96}),/before the other hand/);
test('G3 no reason for a camera move',plan(d=>{d.shots[0].why=''}),/missing why/);
test('G4 missing end of rough cut',plan(d=>{d.rough.climax=[4,6]}),/rough climax/);
test('G5 hidden cut',reviewDirection(sample,5,[2]),/timing.cuts/);
test('G6 decision after shot',plan(d=>{d.shots[0].thoughts[0].at=5}),/decision outside/);
test('G7 directed script requires shot list',reviewScript(holdStory,true).problems,/missing direction/);
test('G8 timeline gap',plan(d=>{d.shots[0].from=1}),/gap/);
test('G9 missing intensity',plan(d=>{d.shots[0].intensity=0}),/intensity/);

console.log('\nH. Wind and camera');
const air = (force: (t: number) => number, turn = 0): Wind => (t) => ({ dir: [-Math.cos(turn * t), 0, Math.sin(turn * t)], force: force(t) }), storm = air((t) => (0.4 + 0.5 * gust(t, 3)) * breath(t) * (t > 7 ? Math.max(0, 1 - (t - 7)) : 1));
test('H1 a gust that starts in one frame', reviewWind(air((t) => (t < 3 ? 0.1 : 0.9)), 10), /jumps by/);
test('H2 a storm that never changes', reviewWind(air((t) => 0.7 * breath(t)), 10), /same all along/);
test('H3 a wind that turns round', reviewWind(air((t) => 0.3 + 0.5 * gust(t, 3), 0.3), 10), /it turns by/);
test('H4 gusts, then calm', reviewWind(storm, 10), null);
test('H5 cloth hangs in calm air and streams in a storm', (() => { const tip = (f: number) => streamer([0, 1.4, 0], 0.6, air(() => f), 2).at(-1)!, a = tip(0), b = tip(0.9); return Math.abs(a[0]) < 0.08 && a[1] < 0.85 && b[0] < -0.45 ? [] : [`calm ${a}, storm ${b}`]; })(), null);
test('H6 the body leans against the wind, whichever way it faces, feet planted', [Math.PI / 2, -Math.PI / 2, 0].flatMap((yaw) => { const a = { pos: [0, 0, 0] as [number, number, number], yaw, pose: { ...STAND } }, was = solve(STAND).chest, b = brace(a, air(() => 0.8), 2), s = solve(b.pose).chest, x = (s[0] - was[0]) * Math.cos(yaw) + (s[2] - was[2]) * Math.sin(yaw); return x > 0.08 && b.pose.footL === STAND.footL ? [] : [`yaw ${yaw}: chest moves ${x.toFixed(2)} m against the wind`]; }), null);
test('H7 leaves never jump while they are visible', Array.from({ length: 290 }, (_, f) => f / 30).flatMap((t) => { const a = carried(storm, t, 20), b = carried(storm, t + 1 / 30, 20); return a.flatMap((p, i) => (len(sub(b[i].pos, p.pos)) > 0.6 && Math.min(p.alpha, b[i].alpha) > 0.2 && Math.abs(b[i].pos[0] - p.pos[0]) > 0.6 ? [`leaf ${i} jumps at ${t.toFixed(2)}s`] : [])); }), null);
const still: View = { pos: [0, 1.4, 5], look: [0, 1.1, 0], fov: 36 };
test('H8 a camera that shakes all the time', reviewCamera((t) => ({ ...still, look: [0.12 * Math.sin(t * 40), 1.1 + 0.1 * Math.sin(t * 33), 0] }), 10), /it shakes for/);
test('H9 the film ends on a tilted horizon', reviewCamera(() => ({ ...still, roll: 0.12 }), 10), /tilted horizon/);
test('H10 too much tilt', reviewCamera((t) => ({ ...still, roll: 0.5 * Math.sin((Math.PI * t) / 10) }), 10), /tilts by/);
test('H11 a dive, a hand-held storm and one blow are accepted', reviewCamera((t) => jolt(handheld(dive(t, 0, 1.8, { pos: [9, 6, 25], look: [0, -2, 0], fov: 40 }, still), t, 1), t, [[6, 1]]), 9), null);
test('H12 a dive shrinks the distance evenly and ends on the near view', (() => { const far: View = { pos: [0, 1, 41], look: [0, 1, 0], fov: 40 }, d = [0, 1, 2].map((t) => { const v = dive(t, 0, 2, far, still, (x) => x); return len(sub(v.pos, v.look)); }), end = dive(2, 0, 2, far, still); return Math.abs(d[1] / d[0] - d[2] / d[1]) < 1e-6 && len(sub(end.pos, still.pos)) < 1e-6 ? [] : [`distances ${d}`]; })(), null);
console.log('\nI. Each event has a cause');
const chain: Chain = { rule: { see: 'one lamp, and two paths that part', at: 0.5 }, threat: { what: 'the fog', grows: [{ see: 'a white line far below', at: 1 }, { see: 'the fence is gone', at: 9 }, { see: 'he cannot see his own feet', at: 17 }] },
  turns: [{ at: 4, problem: 'she has no lamp', from: 'rule', answer: 'he gives her his' }, { at: 11, problem: 'he walks blind and falls', from: 'answer', answer: 'he calls, and she turns round' }, { at: 19, problem: 'the fog covers the lamp', from: 'threat', answer: 'she lights the dry grass' }],
  object: { thing: 'the lamp', passes: [{ see: 'he puts it in her hand', at: 5 }, { see: 'she puts it back in his', at: 24 }] }, bookend: { first: 'he ties the lamp to her wrist', last: 'she ties it to his' } };
const link = (f: (c: Chain) => void) => { const c = structuredClone(chain); f(c); return reviewChain(c, 28); };
test('I1 a complete chain', link(() => {}), null);
test('I2 the rule is learnt too late', link((c) => { c.rule.at = 8; }), /rule of the story is only seen/);
test('I3 the threat is forgotten', link((c) => { c.threat!.grows[1].at = 14; }), /nobody sees the threat/);
test('I4 bad luck in the middle', link((c) => { c.turns[1].from = 'chance'; }), /happens by luck/);
test('I5 answers that cost nothing', link((c) => { c.turns[1].from = 'threat'; }), /no answer ever costs/);
test('I6 the object never changes hands', link((c) => { c.object!.passes.length = 1; }), /never changes hands/);
test('I7 the ending repeats the opening', link((c) => { c.bookend.last = c.bookend.first; }), /first one unchanged/);
test('I8 a story without a threat or an object', link((c) => { delete c.threat; delete c.object; c.turns[2].from = 'answer'; }), null);
test('I9 a new film with an ordeal must write its chain', reviewScript(holdStory, true).problems, /needs its rule/);

console.log(bad ? `\n${bad} test(s) failed` : '\nAll tests passed'); process.exit(bad ? 1 : 0);
