// The night regulars of Teluk Senja. One of them whispers a single line each
// time a star settles, so the wind-down has voices, not just mechanics.
// v2: each regular also carries an initial for the story strip's portrait
// circle, and a shore note — where they stand along the bay while the
// windows go out one by one — so the characters are visible, not just quoted.
export const KEEPER = {
  name: 'Mira',
  role: 'keeper of the lantern',
  initial: 'M',
  line: 'Easy now. The bay is already half asleep.',
};
export const REGULARS = [
  { name: 'Mira', role: 'keeper of the lantern', initial: 'M', line: 'Easy now. The bay is already half asleep.' },
  { name: 'Pak Darma', role: 'fisherman, out since dusk', initial: 'D', line: 'The fish can wait till morning, child.' },
  { name: 'Nia', role: 'night nurse, just home', initial: 'N', line: 'Night shift ends when the last light dims.' },
  { name: 'Kiko', role: 'the lantern cat', initial: 'K', line: 'purr… even the cat has stopped counting.' },
  { name: 'Mira', role: 'keeper of the lantern', initial: 'M', line: 'One more turn, and the moon will sit down.' },
  { name: 'Pak Darma', role: 'fisherman, out since dusk', initial: 'D', line: 'Listen — the water has gone quiet.' },
  { name: 'Nia', role: 'night nurse, just home', initial: 'N', line: 'There. The Swan is settled. Now breathe.' },
];
// The constellation the seven stars form when every turn is done.
export const CONSTELLATION = 'The Sleeping Swan';
export function whisperForTurn(turn) {
  return REGULARS[Math.max(0, Math.min(REGULARS.length - 1, turn - 1))];
}
// How many shore windows are still lit after `settled` stars: one window
// goes dark per settled star, so the count itself tells the dimming story.
export function windowsLit(settled) {
  return Math.max(0, 7 - settled);
}
