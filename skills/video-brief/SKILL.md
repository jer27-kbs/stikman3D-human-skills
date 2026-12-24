---
name: video-brief
description: Interview the user before making a video so the AI knows exactly what to produce - asks a few short, concrete, multiple-choice questions, proposes the story in one sentence, gets it approved, and writes a brief.md that production skills follow. Use before creating any video, short, reel, animation, ad or episode when the request leaves the subject, message, audience, tone, length, text or ending open ("fais-moi une vidéo", "je veux un short sur...", "make me a video"), when the user says "interroge-moi", "pose-moi des questions", "ask me what you need", or when a previous video missed what they wanted.
---
# Video brief: ask, propose, confirm

The cost of a wrong guess is a whole film. The cost of a good question is ten seconds. Ask only what changes the film, and never make the user write a script.

Speak the user's language, with plain words. No jargon: say "first image", not "hook"; "what stops them", not "obstacle".

## 1. Read before asking
Use what is already known: the message, the conversation, supplied files, an existing `brief.md`, earlier episodes, brand rules. If reference videos were given, run `video-rea` on them first and ask about the result ("In your examples the idea is always an object we can see. Keep that?"). Never ask for something already answered.

If the user said "surprise me" or "you decide", skip to step 3 with your own choices.

## 2. Ask
Use the question tool when there is one (choices, recommended option first, free answer always possible); otherwise a short numbered list. **One round of 3 or 4 questions, a second only if an answer opened a real choice.** Each option is a concrete example made for their subject, not a category. "A phone that gets heavier with every message" helps; "metaphorical" does not.

Pick the ones that are still open, in this order:

| Decision | Ask it like this |
|---|---|
| **Message** | "What should someone say after watching?" with 3 sentences |
| **Situation** | "Which scene shows it best?" with 3 complete stories in eight short lines each (use the option preview): goal, **why they want it** (a real-life moment), **price**, **the fall and what makes them get up**, the turn, the end, the meaning |
| **Feeling at the end** | laugh / relief / moved / motivated |
| **Who it is for** | a precise person: "the friend who always says yes" |
| **Text** | none / a few words on objects and in bubbles (easiest to understand) / a sentence at the end; and the language |
| **Length and shape** | 15 s / 30 s / 45 s (45 at most by default); one story or two people compared |
| **Limits** | what must not appear, brand, deadline, where it is posted |

Choose the technical details yourself (camera, lights, frame rate, sounds) and say so in one line.

When a past video failed, start with one question: "What did you understand from it, and where did you lose interest?" The gap between that answer and the intention tells what to repair.

## 3. Propose, and get a yes
Before any production, show this and nothing more:

> **In one sentence:** To help his son reach his dream, a father gives his whole house, plank by plank, and says nothing.
> **First image:** ... **Why they want it:** ... **What stops them:** ... **What it costs, and to whom:** ... **When all seems lost, and why they get up:** ... **What changes:** ... **Last image:** ...
> **Words on screen:** ... **Length:** ...

Check it yourself first: the first five seconds must make us feel why the hero wants it, someone must love someone, something precious must get visibly worse, the hero must fall and get up for a reason, a symbol must have one meaning only (name it in the proposal), and the end must cost a choice. A clear story without a price is boring, and the user will say so after the work is done.

Then ask one question: "Is this the film you want?" If the user cannot repeat the idea or hesitates, the idea is too complicated: simplify the story, do not explain it better. Offer at most three versions.

A yes covers this story only. A later change to the message, the situation or the ending goes back to them; a change to a gesture or a light does not.

## 4. Write `brief.md`
In the project folder (or `briefs/<name>.md` when there are several):

```markdown
# <title>
Sentence: <the approved one>
Message / for whom / feeling at the end:
Hero wants: <thing we can see>   Because: <moment we can see>   In the way: <thing we can see>
Falls when / gets up because:   Symbol = <one meaning, words that say it>
First image / turn / last image:
Words on screen (exact, language):
Length, format, where it is posted:
References and what to take from them:
Must not appear:
Decided by the user: ...
Chosen by the AI: ...
Approved: yes, <date> / not yet
```
Keep the last three lines honest: the next person must see which choices are really the user's.

## 5. Hand over
Continue at once with the production skill that fits (`still-human` for stick figures), which follows the brief. Show the storyboard or a small version early and ask one thing without explaining the story first: "What do you understand?" Their answer is the only real clarity test.
