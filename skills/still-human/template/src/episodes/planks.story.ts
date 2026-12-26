import { edit } from '../engine/edit.ts';
import type { Story } from '../engine/story.ts';

/** Film time: the start of each shot. OPEN = the room, before the staircase (its own seconds: 0 to PRO, a cut at WIN). */
export const OPEN = -20, WIN = 4.5, PRO = 6.5, TEEN = 7.4, MAN = 13.6;
/** The ordeal: the step breaks, he hits the ground, his father sees it, he gets up, he climbs again. */
export const FALL = MAN + 1.95, HIT = FALL + 0.6, HELP = HIT + 2.3, RISE = HELP + 2.05, AGAIN = RISE + 1.7;
export const TOP = AGAIN + 0.85, BACK = TOP + 4.1, SEES = BACK + 4, RET = SEES + 2, BUILD = RET + 5.1, JOY = BUILD + 3.6, STOP = JOY + 6;
/** 45 seconds at most: what is kept, and how fast. Longer stretches exist in the animation. */
export const CUT = edit([
  { from: OPEN, to: OPEN + WIN }, { from: OPEN + WIN, to: OPEN + PRO },
  { from: 0, to: 2.75, speed: 1.2 }, { from: 4.58, to: TEEN, speed: 1.08 }, { from: TEEN, to: 10.32, speed: 1.2 },
  { from: MAN, to: HELP }, { from: HELP, to: RISE }, { from: RISE, to: AGAIN }, { from: AGAIN, to: TOP }, { from: TOP, to: BACK, speed: 1.1, cut: false },
  { from: BACK + 0.4, to: BACK + 3.05, speed: 1.1 },
  { from: OPEN + 2.9, to: OPEN + 3.66, again: true }, { from: 9.17, to: 10.05, speed: 1.15, again: true }, { from: HELP + 1.05, to: HELP + 1.83, again: true },
  { from: SEES + 0.05, to: SEES + 1.7, speed: 1.15 }, { from: RET + 0.35, to: RET + 4.6, speed: 1.15 }, { from: BUILD, to: JOY, speed: 1.4 }, { from: JOY, to: STOP, speed: 1.12 },
]);
export const real = CUT.real;

export const MISS = 'I miss Mom.';
export const DREAM = 'Mom wanted you to reach your dream.';
export const WILL = 'I will, Mom!';
export const HIGHER = 'Higher!';
export const PROMISE = 'I promised Mom.';
export const DID = 'I did it, Mom!';
export const LOOK = 'Dad, look!';
export const LINE = 'Every step was Dad\'s home.';
export const FOR_YOU = 'For you, Dad.';
const M0 = CUT.memories[0].at;

export const planksStory: Story = {
  title: 'The Planks', approved: '2026-12-26',
  clarity: {
    say: 'To help his son reach his dream, a father gives his whole house, plank by plank, and says nothing.',
    idea: 'what our parents give up so that we can reach our goals', object: 'planks: they are the roof of one and the steps of the other',
    sign: { thing: 'the star', means: 'his dream, the goal his mother believed in', said: DREAM },
    want: { see: 'a photo where his mother points at a star above him; he strokes it', from: 0 }, against: { see: 'she is gone; the star is far behind a window', from: 0 },
    why: { see: 'he misses his mother; his father tells him what she wanted for him', from: 0 },
    leaps: ['the child grows up between two shots', 'the staircase becomes the wood of the new house'],
  },
  heart: {
    bond: 'a father and his son, and the promise made to the mother', cost: { who: 'the father', what: 'his house, his shelter, his years', stages: ['a hole in the roof', 'no roof and half a wall, his hair turns grey', 'the last board over his head, in the storm, white-haired'] },
    tension: 'We see the house disappear and the father grow old; the son, looking up, does not. When will he turn round?',
    choice: 'He has his dream in his hands and lets it fall to hold his father.',
    before: 'a child alone in front of a photo', after: 'father and son together under her portrait, in front of a house twice as big', about: 'a parent',
  },
  struggle: {
    attempt: { see: 'in the storm, his fingers are a hand away from the star', at: real(MAN + 1.5) }, setback: { see: 'the last step breaks and he falls to the ground', at: real(FALL) },
    low: { see: 'he lies in the mud, the star far above him, the rain goes quiet', at: real(HIT + 0.45) }, reason: { see: 'his mother\'s scarf in his fist: "I promised Mom."', at: real(HIT + 0.6) },
    rise: { see: 'hands, one knee, up; behind him his father puts his last board in place of the broken step', at: real(RISE + 0.3) }, win: { see: 'he takes the star', at: real(TOP + 0.6) },
    price: 'The step that holds is the last roof his father had.',
  },
  craft: {
    questions: {
      emotional: { ask: 'Will he see what his father gives?', at: real(4.59), answer: 'He drops the star and holds his father', answered: real(RET + 2.9) },
      mystery: { ask: 'How can someone so small reach a star?', at: 0, answer: 'On the planks of his father\'s house, and he takes it', answered: real(TOP + 0.6) },
    },
    proof: { before: { see: 'he asks for one more plank without looking back', at: real(8.2) }, after: { see: 'he lets the star fall to hold his father', at: real(RET + 2.4) }, danger: { see: 'the storm on a man without a roof', until: real(BUILD) } },
    repeats: [
      { what: 'a plank leaves the house', at: [real(4.6), real(TEEN + 0.5), real(HELP + 0.2)], differs: { sacrifice: 'a hole, then a roof, then the last board over his head', knowledge: 'each time he knows better what it costs' } },
      { what: 'the highest step', at: [real(MAN + 0.5), real(AGAIN + 0.1)], differs: { risk: 'he has already fallen from it', consequence: 'it breaks / it holds, thanks to the last roof' } },
      { what: 'three memories', at: [0, M0], differs: { knowledge: 'we saw the price then; he sees it now' } },
    ],
    endings: [
      { gesture: 'Father and son arm in arm under her portrait, the star on the roof.', verdict: 'Chosen: the people, the promise and the house in one picture.' },
      { gesture: 'The embrace in the rain.', verdict: 'Shorter and very strong, but the father stays without a home.' },
      { gesture: 'The father hammers the last board of the new house himself.', verdict: 'He gives again: the debt is not paid.' },
    ],
    ending: 0, close: real(JOY + 2.35),
    silences: [{ at: real(HIT + 0.3), seconds: 1, why: 'The low point: the rain itself draws back.' }, { at: real(TOP + 2.95), seconds: 0.6, why: 'The music stops when he sees his father.' }],
    wordless: 'He misses her, wants the star, his father gives his house, he falls, he comes back. What is lost: that the star is the dream she wished for him.',
    tones: [
      { from: 0, to: PRO, name: 'the warm room', back: '#8A5230', second: '#4A2A1C', figure: '#D9CBB8', accent: '#DD5A6C', focus: 'the child and the photo', light: 'one lamp on the table', change: 'Warm and small: a home with someone missing.' },
      { from: PRO, to: real(MAN), name: 'clear blue evening', back: '#24407A', second: '#2B3F70', figure: '#A9B8DC', accent: '#FFE08A', focus: 'the plank between the house and the steps', light: 'the lit house and the star', change: 'Out in the cold: the only warm surface is the house, and it shrinks.' },
      { from: real(MAN), to: M0, name: 'the storm', back: '#22365C', second: '#1D2C4C', figure: '#C9D3E8', accent: '#DD5A6C', focus: 'him, his mother\'s scarf, then the star', light: 'the star, and grey rain light', change: 'Darker, the house has no light left; the scarf is the last warm colour.' },
      { from: M0, to: real(SEES), name: 'three memories', back: '#6B5233', figure: '#EBDDBE', accent: '#FFE39A', focus: 'one gesture in each picture', light: 'the lost house, seen again', change: 'The warmth of the first room comes back when he understands.' },
      { from: real(SEES), to: real(BUILD), name: 'grey rain', back: '#24406B', figure: '#C9D3E8', accent: '#DD5A6C', focus: 'the scarf going from son to father', light: 'the star he is about to drop', change: 'Cold again: now it is up to him.' },
      { from: real(BUILD), to: CUT.end, name: 'warm morning', back: '#E3A24B', second: '#8FAE6A', figure: '#6E6A6C', accent: '#C23B36', focus: 'the two of them', light: 'the morning sun', change: 'The blue is gone: the colour of the first room, now outside and twice as big.' },
    ],
  },
  reactions: [
    { at: 0.05, who: 'son', event: 'the photo of his mother', mood: 'sad', body: 'strokes the frame, head low' }, { at: 0.75, who: 'father', event: 'he hears him', mood: 'sad', body: 'wipes his own eye before he comes closer' },
    { at: 2.65, who: 'son', event: 'she believed in him', mood: 'wonder', body: 'turns and looks up at the star' }, { at: WIN + 0.15, who: 'son', event: 'his promise', mood: 'laugh', body: 'arms and hands to the window' },
    { at: WIN + 0.4, who: 'father', event: 'the star is so far', mood: 'worry', body: 'looks at it, at his son, breathes, nods' },
    { at: real(0.95), who: 'son', event: 'the star is too high', mood: 'sad', body: 'arms and shoulders fall' },
    { at: real(6.1), who: 'son', event: 'first step', mood: 'joy', body: 'jumps, arms up' }, { at: real(6.25), who: 'father', event: 'his son is happy', mood: 'joy', body: 'raises his arms with him' },
    { at: real(8.6), who: 'father', event: 'he sees what is left of the house', mood: 'worry', body: 'turns, hand to the mouth, then a breath' },
    { at: real(MAN + 1.3), who: 'son', event: 'almost there', mood: 'laugh', body: 'on his toes, arm stretched' }, { at: real(FALL), who: 'son', event: 'the step breaks', mood: 'shock', body: 'arms beat the air' },
    { at: real(HIT + 0.5), who: 'son', event: 'he has lost', mood: 'cry', body: 'face down, then looks up at the star and takes the scarf in his fist' },
    { at: real(HELP), who: 'father', event: 'his son has fallen', mood: 'shock', body: 'hand to the mouth' }, { at: real(HELP + 0.95), who: 'father', event: 'the last board over his head', mood: 'effort', body: 'reaches up and takes it down' },
    { at: real(RISE + 0.45), who: 'son', event: 'his promise', mood: 'effort', body: 'hands, knee, up' },
    { at: real(TOP + 0.85), who: 'son', event: 'he has the star', mood: 'joy', body: 'lifts it and jumps' }, { at: real(TOP + 2.95), who: 'son', event: 'he sees his father', mood: 'shock', body: 'freezes, the star sinks' },
    { at: real(BACK + 1.8), who: 'father', event: 'his son is looking', mood: 'brave', body: 'keeps the photo dry against him, wipes his tears, waves' }, { at: real(SEES + 0.05), who: 'son', event: 'he remembers everything', mood: 'cry', body: 'hand on his heart, shakes his head' },
    { at: real(RET + 0.95), who: 'father', event: 'his son comes back', mood: 'happyTears', body: 'opens his arms' }, { at: real(RET + 2.9), who: 'father', event: 'her scarf on his shoulders', mood: 'happyTears', body: 'holds his son' },
    { at: real(BUILD + 0.35), who: 'father', event: 'boards fly up', mood: 'wonder', body: 'hands on his cheeks' },
    { at: real(JOY + 1.2), who: 'father', event: 'the house is for him', mood: 'happyTears', body: 'hand to the mouth' }, { at: real(JOY + 2.3), who: 'son', event: 'his father is happy', mood: 'joy', body: 'jumps, arms up' }, { at: real(JOY + 2.35), who: 'father', event: 'home', mood: 'joy', body: 'jumps with him' },
  ],
  insight: 'We remember how hard we climbed. We rarely ask what the steps were made of.',
  premise: 'His mother wanted him to reach his dream, therefore he promises, but the staircase has no steps, therefore his father gives his roof plank by plank, but near the top the storm breaks a step and he falls, therefore he remembers his promise and gets up while his father gives the last board, therefore he reaches the star, but he looks back and remembers who paid for it.',
  goal: 'Reach the star: his dream, and his promise to his mother.', stakes: 'The father\'s house and his years, and noticing too late.',
  hooks: [
    { image: 'A small child in a scarf too big for him strokes the photo of a woman who points at a star. "I miss Mom."', question: 'What did she want for him?', verdict: 'Loss and goal in the same picture, understood in two seconds. Chosen.' },
    { image: 'A small child jumps toward a star above a staircase with no steps, next to a warm little house.', question: 'How will he get up there?', verdict: 'Used before: people did not see why he wanted a star.' },
    { image: 'A white-haired man takes down the last board of his roof in a storm.', question: 'Why would he do that?', verdict: 'Strong, but it shows the sacrifice before we care.' },
  ],
  plant: { at: 0, what: 'The scarf: hers in the photo, too big on the child, in his fist when he falls, then around his father\'s shoulders.' },
  chosen: 0, promise: 'Will he keep his promise, and who will pay for it?',
  payoff: { at: real(JOY + 1.2), intellectual: 'Every step was a piece of his father\'s home.', emotional: 'He gives back more than he received, while there is still time.' },
  share: 'A parent, or the child who left home: "I see it now".',
  acting: { father: 'Hides his pain from his son, never from us. Older in each part: dark, grey, white-haired and bent.', son: 'Stubborn: he fails, lies there, gets up. Pure joy at the top, broken in one second; then he runs.' },
  colour: 'warm room / clear blue evening / black storm / gold in his hands / sepia memories / grey rain / warm morning',
  tests: {
    silent: 'Holds: planks leave the house and become steps in the same picture; the fall and the getting up need no word.', caption: 'The star is named once, as a dream. "I promised Mom." gives the reason to get up. The line on the memories says what he understood.',
    silhouette: 'House frame, posts, a man on the ground under a star, raised arms: all read in outline.', causality: 'Each request takes a plank; the storm breaks one; the last roof replaces it; the view from the top causes the return.',
    hookPayoff: 'He keeps the promise of the first seconds, then pays a debt he did not know he had.', emotion: 'We see the price before he does, so we wait for him to turn round.',
    mobile: 'Wide shots with a small child: arms up, one bright star, one warm house.', share: 'Very common experience.',
    originality: 'Parents who give everything is a universal theme. Ours: one set of planks that is either a roof or a staircase.',
  },
  beats: [
    { from: 0, to: 1.6, still: 0.9, shot: 'Inside, evening, one lamp', action: 'A child in a scarf too big for him strokes a photo: his mother, in the same scarf, points at a star above him. His father hears him and wipes his own eye.', says: [MISS], sound: 'A clock, three piano notes', knows: 'His mother is gone. His father misses her too.', assumes: 'The father will comfort him.', question: 'What can he say?', emotion: 'loss', purpose: ['context', 'attachment'], link: 'opening', because: '', weakness: 'A photo is small: start close.',
      play: { wants: 'to keep her close', from: 'alone with the photo', to: 'heard', eye: 'the child and the photo', cut: 'same shot' } },
    { from: 1.6, to: WIN, still: 3.2, shot: 'Same', action: 'He goes down on one knee, a hand on the small shoulder, and points at the star in the window.', says: [DREAM], sound: 'Knee on the floor, piano', knows: 'The star is his dream, and she believed in it.', assumes: 'It is only a nice sentence.', question: 'Will the child believe it?', emotion: 'tenderness', purpose: ['attachment', 'plant'], link: 'therefore', because: 'he cannot leave him sad', weakness: 'The longest text of the film: nothing else moves.',
      play: { wants: 'to give him something to live for', from: 'helpless in front of his sadness', to: 'certain', eye: 'the finger that points at the star', cut: 'their two faces, seen from outside' } },
    { from: WIN, to: PRO, still: WIN + 0.9, shot: 'From outside, both faces behind the window', action: 'The child presses his hands to the glass and promises. The father looks at the star, at his son, breathes in, and nods.', says: [WILL], sound: 'Quieter, warmer', knows: 'He has made a promise.', assumes: 'It is impossible.', question: 'How could anyone do that?', emotion: 'hope', purpose: ['curiosity', 'stakes'], link: 'therefore', because: 'he believed him', weakness: 'The nod is the father\'s promise: hold it.',
      play: { wants: 'to keep a promise', from: 'sad', to: 'full of hope', eye: 'the child against the glass; then the nod', cut: 'from the wish to the place where it is hard' } },
    { from: PRO, to: real(1.4), still: real(0.2), shot: 'Everything in one frame', action: 'He jumps for the star. The staircase has no steps. His arms fall.', sound: 'Evening, one piano note', knows: 'He cannot reach it alone.', assumes: 'He will give up.', question: 'How will he get up?', emotion: 'disappointment', purpose: ['context', 'curiosity'], link: 'but', because: 'he is too small', weakness: 'The figures are small: movement must carry them.',
      play: { wants: 'to touch the star', from: 'full of hope', to: 'discouraged', eye: 'the star, then the child under it', cut: 'the father has seen it' } },
    { from: real(1.4), to: real(5.5), still: real(4.6), shot: 'In on the father, then wide', action: 'The father pulls a plank off his own roof and lays it as the first step.', sound: 'Wood', knows: 'The step is a piece of his house.', assumes: 'One plank is nothing.', question: 'Will one be enough?', emotion: 'admiration', purpose: ['stakes', 'attachment'], link: 'therefore', because: 'he has nothing else to build with', weakness: 'The hole in the roof must stay visible.',
      play: { wants: 'to give him a first step', from: 'watching', to: 'giving', eye: 'the plank that leaves the roof', cut: 'the child already has a foot on it' } },
    { from: real(5.5), to: real(TEEN), still: real(6.6), shot: 'Same', action: 'The child climbs, arms up; his father cheers.', says: [HIGHER], sound: 'Small steps, piano', knows: 'He wants more.', assumes: 'The father will continue.', question: 'How far?', emotion: 'joy', purpose: ['challenge'], link: 'therefore', because: 'the step holds', weakness: 'None.',
      play: { wants: 'to go higher', from: 'discouraged', to: 'delighted', eye: 'the raised arms', cut: 'years pass' } },
    { from: real(TEEN), to: real(MAN), still: real(9.15), shot: 'Wide, years later, then in on the father', action: 'The son asks for more. The father, grey now, turns to his half-open house, hesitates, and pulls another plank.', says: [HIGHER], sound: 'Evening, wood', knows: 'The house is disappearing and the father is getting older.', assumes: 'There will always be one more.', question: 'When will there be nothing left?', emotion: 'worry', purpose: ['stakes', 'attachment'], link: 'but', because: 'the star is still far', weakness: 'The hesitation must be seen close.',
      play: { wants: 'to say yes once more', from: 'proud', to: 'torn, then giving', eye: 'the hand on the mouth, then the plank', cut: 'the son is a man now' } },
    { from: real(MAN), to: real(FALL), still: real(MAN + 1.6), shot: 'Storm, wide to close', action: 'A man now. On the highest step, on his toes, his fingers are a hand away from the star.', sound: 'Thunder, rain, a rising tune', knows: 'He is about to win.', assumes: 'He has it.', question: 'Will he touch it?', emotion: 'excitement', purpose: ['challenge', 'curiosity'], link: 'therefore', because: 'years of steps', weakness: 'He must really look about to win.',
      play: { wants: 'to reach it at last', from: 'impatient', to: 'sure of winning', eye: 'the fingers under the star', cut: 'same shot: the step breaks' } },
    { from: real(FALL), to: real(HELP), still: real(HIT + 1.2), shot: 'The camera falls with him; the star stays high above', action: 'The step breaks. He falls, hits the ground and lies still, his mother\'s scarf in his fist.', says: [PROMISE], sound: 'A crack, a thud, then almost nothing', knows: 'He has lost everything he climbed, and he made a promise.', assumes: 'It is over.', question: 'Will he get up?', emotion: 'despair', purpose: ['stakes', 'breathe'], link: 'but', because: 'the wood was wet and old', weakness: 'Needs a full second of stillness.',
      play: { wants: 'to understand what happened', from: 'sure of winning', to: 'broken', eye: 'the fist on the scarf', cut: 'someone has seen him fall' } },
    { from: real(HELP), to: real(RISE), still: real(HELP + 1.1), shot: 'Close on the father', action: 'White-haired and bent, dry under the last board of his roof. He sees the fall, looks up at the board, and takes it down. The rain reaches him.', sound: 'Rain, wood', knows: 'He gives the last thing he has.', assumes: 'The son will see it this time.', question: 'Will it be enough?', emotion: 'heartache', purpose: ['stakes', 'attachment'], link: 'therefore', because: 'his son is on the ground', weakness: 'The board over his head must be seen before he takes it.',
      play: { wants: 'to save his son\'s dream', from: 'frightened for him', to: 'decided to have nothing left', eye: 'the last board over his head', cut: 'the son moves' } },
    { from: real(RISE), to: real(AGAIN), still: real(RISE + 1.1), shot: 'Both in one picture', action: 'He pushes on his hands, one knee, and stands up. Behind his back his father puts the board in place of the broken step.', sound: 'Her tune, rising', knows: 'He gets up for her, and thanks to him.', assumes: 'He did it alone.', question: 'Will this step hold?', emotion: 'courage', purpose: ['challenge', 'attachment'], link: 'therefore', because: 'a promise is a promise', weakness: 'Two actions: the son is in front, the father behind.',
      play: { wants: 'to keep his promise', from: 'broken', to: 'standing', eye: 'his knee, then his face; the father behind', cut: 'the same step, seen close' } },
    { from: real(AGAIN), to: real(TOP + 2.95), still: real(TOP + 1.35), shot: 'Close, at the top', action: 'The same step. It holds. He takes the star, lifts it, jumps, and turns to share it with his father.', says: [DID, LOOK], sound: 'Rain far away, rising notes', knows: 'He kept his promise.', assumes: 'His father will cheer.', question: 'What will he see?', emotion: 'joy', purpose: ['payoff'], link: 'therefore', because: 'he tried again', weakness: 'The joy must be complete, or what follows is weak.',
      play: { wants: 'to share it with his father', from: 'standing', to: 'overjoyed', eye: 'the star in his hands', cut: 'same shot, closer' } },
    { from: real(TOP + 2.95), to: real(BACK), still: real(TOP + 3.4), shot: 'Closer', action: 'His face breaks. The star sinks.', sound: 'A caught breath, the music stops', knows: 'He sees something terrible.', assumes: 'Something happened to his father.', question: 'What does he see?', emotion: 'shock', purpose: ['challenge'], link: 'but', because: 'he looked back', weakness: 'None.',
      play: { wants: 'to be seen by his father', from: 'overjoyed', to: 'struck', eye: 'his face', cut: 'what he sees' } },
    { from: real(BACK), to: M0, still: real(BACK + 2.9), shot: 'What he sees, from above', action: 'An old man on a chair in the rain where the house was. He notices, wipes his tears, smiles and waves.', sound: 'Rain close, cello', knows: 'The father hides his pain.', assumes: 'It is too late.', question: 'Does he understand?', emotion: 'guilt and love', purpose: ['payoff'], link: 'therefore', because: 'we look through his eyes', weakness: 'None.',
      play: { wants: 'to hide his cold', from: 'caught', to: 'smiling for his son', eye: 'the old man waving', cut: 'the son remembers' } },
    { from: M0, to: real(SEES), still: M0 + 1.1, shot: 'Three memories, warm and faded', action: 'A young father on his knee beside him; a grey one with his hand on his mouth; an old one taking down his last board.', caption: LINE, sound: 'Her tune, one note for each memory', knows: 'Every step came from the house.', assumes: 'He never saw it.', question: 'What will he do?', emotion: 'gratitude and shame', purpose: ['payoff', 'attachment'], link: 'therefore', because: 'he looks at his father at last', weakness: 'Short pictures: each has one gesture.',
      play: { wants: 'to understand', from: 'struck', to: 'aware of every plank', eye: 'one gesture in each picture', cut: 'back to his face' } },
    { from: real(SEES), to: real(RET), still: real(SEES + 0.8), shot: 'His face', action: 'Tears, a hand on his heart, he shakes his head, then goes.', sound: 'Cello', knows: 'He understands.', assumes: 'He will go down.', question: 'What will he do with the star?', emotion: 'sorrow', purpose: ['attachment'], link: 'therefore', because: 'he remembers', weakness: 'None.',
      play: { wants: 'to go down', from: 'aware of every plank', to: 'ashamed and in a hurry', eye: 'his tears', cut: 'he is already on the way' } },
    { from: real(RET), to: real(BUILD), still: real(RET + 4), shot: 'In to the embrace', action: 'He comes back through the rain, lets the star fall, puts his mother\'s scarf around his father and holds him.', sound: 'Steps, a knock, low piano', knows: 'His father matters more than the star.', assumes: 'They will stay in the ruins.', question: 'And the house?', emotion: 'relief', purpose: ['payoff', 'breathe'], link: 'therefore', because: 'nothing up there is worth this', weakness: 'Faces must stay visible in the embrace.',
      play: { wants: 'to hold his father', from: 'ashamed and in a hurry', to: 'forgiven', eye: 'the scarf going round the father', cut: 'the rain stops' } },
    { from: real(BUILD), to: real(JOY), still: real(BUILD + 1.7), shot: 'Wide, the rain stops', action: 'Board after board the son raises a house twice as big. The father holds his cheeks.', sound: 'Hammer, wood, rising piano, birds', knows: 'He gives back more.', assumes: 'It is for them both.', question: 'How big will it be?', emotion: 'wonder', purpose: ['payoff', 'curiosity'], link: 'therefore', because: 'now he knows where the wood came from', weakness: 'Fast on purpose: the only magical moment.',
      play: { wants: 'to give back', from: 'forgiven', to: 'tireless', eye: 'the house growing', cut: 'it is finished' } },
    { from: real(JOY), to: real(JOY + 2.35), still: real(JOY + 1.7), shot: 'In front of the house, morning', action: 'The star lands on the roof. The son presents the house; the father cries with joy.', says: [FOR_YOU], sound: 'Full piano', knows: 'The house is for the father.', assumes: 'He will thank him.', question: 'How does he take it?', emotion: 'gratitude', purpose: ['payoff'], link: 'therefore', because: 'the house is finished', weakness: 'None.',
      play: { wants: 'to offer it', from: 'tireless', to: 'shy, proud', eye: 'the father\'s face', cut: 'same shot' } },
    { from: real(JOY + 2.35), to: CUT.end, still: real(JOY + 2.8), shot: 'Slowly in on both', action: 'They jump, then stand arm in arm and look up at her portrait, under the star.', sound: 'Highest notes, birds', knows: 'They are happy.', assumes: 'It will last.', question: 'None: closed.', emotion: 'joy', purpose: ['payoff', 'breathe'], link: 'therefore', because: 'they have each other again', weakness: 'Must not be cut short.',
      play: { wants: 'to stay together', from: 'shy, proud', to: 'home', eye: 'the two of them', cut: 'end' } },
  ],
};
