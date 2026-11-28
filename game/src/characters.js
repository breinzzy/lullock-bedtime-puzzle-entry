// The night regulars of Teluk Senja. One of them whispers a single line each
// time a star settles, so the wind-down has voices, not just mechanics.
export const KEEPER = {
  name: 'Mira',
  role: 'keeper of the lantern',
  line: 'Easy now. The bay is already half asleep.',
};
export const REGULARS = [
  { name: 'Mira', role: 'keeper of the lantern', line: 'Easy now. The bay is already half asleep.' },
  { name: 'Pak Darma', role: 'fisherman, out since dusk', line: 'The fish can wait till morning, child.' },
  { name: 'Nia', role: 'night nurse, just home', line: 'Night shift ends when the last light dims.' },
  { name: 'Kiko', role: 'the lantern cat', line: 'purr… even the cat has stopped counting.' },
  { name: 'Mira', role: 'keeper of the lantern', line: 'One more turn, and the moon will sit down.' },
  { name: 'Pak Darma', role: 'fisherman, out since dusk', line: 'Listen — the water has gone quiet.' },
  { name: 'Nia', role: 'night nurse, just home', line: 'There. The Swan is settled. Now breathe.' },
];
// The constellation the seven stars form when every turn is done.
export const CONSTELLATION = 'The Sleeping Swan';
export function whisperForTurn(turn) {
  return REGULARS[Math.max(0, Math.min(REGULARS.length - 1, turn - 1))];
}
