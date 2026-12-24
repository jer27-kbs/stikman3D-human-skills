import type { Story } from '../engine/story.ts';

export const ASK = ['Quick favor?', 'This too?', 'And this.', 'One more?', 'No.'];
export const END = 'They could carry it all along.';

export const yesStory: Story = {
  title: 'Yes',
  shelved: 'clear, but the client found nothing to follow: nobody loses anything that matters, nobody is loved',
  clarity: {
    say: 'He just wants to go home, but every yes is a box to carry, until he drops them all.',
    idea: 'saying yes to everyone', object: 'a cardboard box with YES on it, piled up in his arms',
    want: { see: 'his own front door, lit, with HOME above it', from: 0 }, against: { see: 'three people with boxes standing in between', from: 0 },
    leaps: ['a box is a favour (said by the first bubble)'],
  },
  insight: 'People who cannot say no carry what others could carry themselves.',
  premise: 'Someone is five steps from home, but each person on the way hands over a favour, therefore the pile hides the door and the hands are no longer free to open it.',
  goal: 'Go home.', stakes: 'Standing outside your own door with your arms full of other people.',
  hooks: [
    { image: 'A line of people holding boxes between someone and a door marked HOME; the first box is already changing hands.', question: 'Will he get home?', verdict: 'Everything is in one picture: who, what he wants, what is in the way. Chosen.' },
    { image: 'Someone at their own door, a pile of boxes up to the eyes, unable to open.', question: 'How did he get into this?', verdict: 'Funny and clear, but the pile growing in front of us is the best part and would be told afterwards.' },
    { image: 'Three boxes marked YES crash to the ground.', question: 'Who dropped them, and why does everyone stare?', verdict: 'Strong sound, but it spends the turn in the first second.' },
  ],
  chosen: 0, promise: 'Will he reach his door?',
  payoff: { at: 14.5, intellectual: 'He only needed one word to have his hands free.', emotional: 'Nothing terrible happens: the others simply pick up their boxes.' },
  share: 'The friend who always says yes: "this is you".',
  acting: { hero: 'Helpful, then slower and lower with every box, then very calm.', three: 'Not villains: they ask because it works.', last: 'Sincerely surprised by a no.' },
  colour: 'cool street, one warm door; the warmth reaches him only at the end',
  tests: {
    silent: 'Holds without words: boxes pile up, door out of reach, boxes dropped, door opened.',
    caption: 'Bubbles of one to three words give the tone. The final line says what the easy walk of the neighbour proves.',
    silhouette: 'The pile grows upward against a plain wall: the clearest shape in the film.',
    causality: 'Each box makes the next step slower; full hands cause the failure at the door; the failure causes the no.',
    hookPayoff: 'He reaches his door.', emotion: 'Prepared by the free hand that almost works at 8.5 s.',
    mobile: 'One camera, bodies in full, word YES on every box.', share: 'A very common trait, said without insult.',
    originality: 'Burdens drawn as objects is an old idea. Ours: the box is the yes itself, and the owners could carry it all along.',
  },
  beats: [
    { from: 0, to: 2.1, still: 1.15, shot: 'Everything in one frame, side view', action: 'The first neighbour hands over a box. It becomes a YES.', says: [ASK[0]], sound: 'Cardboard, quiet street', knows: 'He is going home; people have boxes.', assumes: 'He is kind.', question: 'Will he get home?', emotion: 'curiosity', purpose: ['context', 'curiosity'], link: 'opening', because: '', weakness: 'Five figures at once: the box in motion must lead the eye.' },
    { from: 2.1, to: 4.4, still: 3.45, shot: 'Same camera, drifting closer', action: 'Second box, on top of the first.', says: [ASK[1]], sound: 'Cardboard, a little heavier', knows: 'It will happen each time.', assumes: 'It will get too high.', question: 'How far will it go?', emotion: 'amusement', purpose: ['challenge'], link: 'therefore', because: 'he said yes once', weakness: 'A repeat: it is shorter and the pile is visibly higher.' },
    { from: 4.4, to: 7.6, still: 6.0, shot: 'Closer', action: 'Third box. It hides his face. He walks bent, with small steps.', says: [ASK[2]], sound: 'Slower steps', knows: 'He can no longer see.', assumes: 'He will drop it.', question: 'Can he still get in?', emotion: 'worry', purpose: ['challenge', 'stakes'], link: 'therefore', because: 'nobody stops once he accepts', weakness: 'Third time: only the hidden face renews it.' },
    { from: 7.6, to: 9.0, still: 8.5, shot: 'At the door', action: 'He frees one hand for the door. The pile tips. He grabs it back.', sound: 'The pile slips', knows: 'His hands are full: he cannot open his own door.', assumes: 'He is stuck.', question: 'What can he do?', emotion: 'tension', purpose: ['stakes', 'payoff'], link: 'but', because: 'a door needs a hand', weakness: 'The gesture is quick: the door handle must be lit.' },
    { from: 9.0, to: 10.9, still: 9.9, shot: 'Same', action: 'A last neighbour offers a tiny box. He looks at it, at the door, at it again.', says: [ASK[3]], sound: 'Almost nothing', knows: 'It never ends.', assumes: 'He will take it.', question: 'Yes again?', emotion: 'suspense', purpose: ['challenge', 'breathe'], link: 'but', because: 'someone still asks', weakness: 'He must be seen thinking.' },
    { from: 10.9, to: 13.6, still: 11.95, shot: 'Same', action: 'He opens his arms. Everything falls. "No."', says: [ASK[4]], sound: 'Three heavy boxes, then silence', knows: 'He can refuse.', assumes: 'They will be angry.', question: 'What will they do?', emotion: 'relief', purpose: ['payoff'], link: 'therefore', because: 'one more is one too many', weakness: 'None: this is the reason to watch.' },
    { from: 13.6, to: 16.2, still: 14.7, shot: 'Same', action: 'He opens the door with his free hand. Warm light. He goes in.', sound: 'Door, two piano notes', knows: 'He is home.', assumes: 'It is over.', question: 'And the boxes?', emotion: 'warmth', purpose: ['payoff'], link: 'therefore', because: 'his hands are free', weakness: 'He is seen from behind: the light does the smiling.' },
    { from: 16.2, to: 21.2, still: 19.4, shot: 'Drifting back', action: 'A neighbour picks up a box and walks away with it, easily.', caption: END, sound: 'Light steps, one last note', knows: 'They never needed him for that.', assumes: 'Nothing more.', question: 'None: closed.', emotion: 'amused recognition', purpose: ['payoff', 'breathe'], link: 'but', because: 'the boxes still have owners', weakness: 'Coming after the door, it must bring something new: it does, the ease.' },
  ],
};
