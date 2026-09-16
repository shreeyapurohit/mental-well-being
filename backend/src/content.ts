// Static content mapped to each mood: a short list of affirmations
// (one is picked at random) and a single coping exercise.
// Keeping this on the server means the frontend never has to duplicate
// this data, and it's easy to expand later (e.g. move into the DB).

export interface MoodDefinition {
  key: string;
  emoji: string;
  label: string;
}

export interface MoodContent {
  affirmations: string[];
  exercise: {
    title: string;
    text: string;
  };
}

export const MOODS: MoodDefinition[] = [
  { key: "happy", emoji: "😄", label: "Happy" },
  { key: "calm", emoji: "😌", label: "Calm" },
  { key: "okay", emoji: "🙂", label: "Okay" },
  { key: "tired", emoji: "😴", label: "Tired" },
  { key: "sad", emoji: "😔", label: "Sad" },
  { key: "anxious", emoji: "😟", label: "Anxious" },
  { key: "angry", emoji: "😤", label: "Frustrated" },
  { key: "overwhelmed", emoji: "😵", label: "Overwhelmed" },
];

export const CONTENT: Record<string, MoodContent> = {
  happy: {
    affirmations: [
      "Your joy is valid and worth celebrating — let it fill up the whole room.",
      "Great things happen when you show up as yourself. Keep going.",
      "This good feeling is a reminder of how far you've come.",
    ],
    exercise: {
      title: "Bottle the moment",
      text: "Write down one sentence about what made today good. On a harder day, come back and read it.",
    },
  },
  calm: {
    affirmations: [
      "Peace looks good on you. Let yourself stay here a little longer.",
      "You don't need to rush this feeling — it's allowed to last.",
      "A calm mind is a strong mind. You're doing great.",
    ],
    exercise: {
      title: "Anchor breath",
      text: "Breathe in for 4 counts, hold for 4, out for 6. Repeat 5 times, noticing your shoulders relax a little more each time.",
    },
  },
  okay: {
    affirmations: [
      "Okay is a perfectly good place to be. Not every day has to be a highlight.",
      "You're showing up, and that counts for something.",
      "Steady days build the foundation for great ones.",
    ],
    exercise: {
      title: "Tiny check-in",
      text: "Name one thing your body needs right now — water, a stretch, fresh air — and give it to yourself in the next 5 minutes.",
    },
  },
  tired: {
    affirmations: [
      "Rest isn't a reward you have to earn — it's something you need.",
      "It's okay to slow down. Your worth isn't measured in hours awake.",
      "Being tired doesn't mean you're behind. It means you're human.",
    ],
    exercise: {
      title: "Two-minute reset",
      text: "Close your eyes, relax your jaw and shoulders, and take 6 slow breaths. If you can, plan for an earlier bedtime tonight.",
    },
  },
  sad: {
    affirmations: [
      "It's okay to not be okay right now. This feeling is real, and so is your strength to move through it.",
      "You don't have to have it all figured out today. One small step is enough.",
      "This heaviness won't last forever, even when it feels like it will.",
    ],
    exercise: {
      title: "Name and notice",
      text: "Put words to the feeling: 'I feel ___ because ___.' Then think of one person you trust you could share this with, even just a sentence.",
    },
  },
  anxious: {
    affirmations: [
      "You are safe in this moment. Your feelings are valid, and they will pass.",
      "You've gotten through hard moments before — you have what it takes to get through this one too.",
      "One breath at a time is enough.",
    ],
    exercise: {
      title: "5-4-3-2-1 grounding",
      text: "Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. This helps bring your mind back to the present.",
    },
  },
  angry: {
    affirmations: [
      "Your frustration makes sense. It's okay to feel it without acting on it right away.",
      "Strong feelings don't make you a bad person — how you handle them is what matters.",
      "You're allowed to set boundaries and protect your peace.",
    ],
    exercise: {
      title: "Cool-down pause",
      text: "Step away for a moment if you can. Breathe out slowly like you're blowing through a straw, 5 times. Then decide what, if anything, needs saying.",
    },
  },
  overwhelmed: {
    affirmations: [
      "You don't have to solve everything at once. One thing at a time is enough.",
      "It's okay to ask for help — that's a sign of strength, not weakness.",
      "You are capable, even when it doesn't feel like it right now.",
    ],
    exercise: {
      title: "Brain dump + pick one",
      text: "Write down everything on your mind, no order needed. Then circle just one thing to focus on next — let the rest wait.",
    },
  },
};

export function isValidMood(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(CONTENT, key);
}

export function pickAffirmation(mood: string): string {
  const list = CONTENT[mood].affirmations;
  return list[Math.floor(Math.random() * list.length)];
}
