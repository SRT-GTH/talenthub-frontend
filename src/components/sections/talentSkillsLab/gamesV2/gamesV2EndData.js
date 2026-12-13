/*
 * gamesV2EndData — copy of the in-game end screen (GameV2EndCard): what a player reads when a game stops before the result card.
 * Figma draws the Memory Match "Time’s up" card and the result card only, so the other endings reuse their wording and voice.
 * ⚠️ ASSUMPTION: every line here is ours (win · lose · draw · time · quit), written in the voice of the result card.
 *
 * Tones: win · lose · draw · time (the clock ran out) · quit (you stopped, or resigned).
 * `?end=<tone>` on a play URL previews the end screen of any game (`gameEndCopy`); a game passes its own live `end` instead.
 */
export const GAME_V2_END_TONES = ['win', 'lose', 'draw', 'time', 'quit'];

export const GAME_V2_END_KICKERS = {
  win: 'WELL DONE',
  lose: 'GAME OVER',
  draw: 'DRAW',
  time: 'TIME’S UP',
  quit: 'GAME STOPPED',
};

const BASE = {
  win: { title: 'You finished the game.', text: 'Your score is ready.' },
  lose: {
    title: 'Not this time.',
    text: 'It happens to everyone. Your score counts what you got right.',
  },
  draw: { title: 'It ended in a draw.', text: 'Neither side won. Your score is ready.' },
  time: {
    title: 'The clock ran out.',
    text: 'Unfinished games still count for what you completed.',
  },
  quit: {
    title: 'You stopped here.',
    text: 'Stopping early never counts as a fail. Your score counts what you completed.',
  },
};

/* per-game lines for the endings that mean something different there */
const OVERRIDES = {
  'tower-shift': {
    win: { title: 'Tower moved.', text: 'Every disc is on the Goal peg.' },
    time: { title: 'Out of time.', text: 'Some discs were still on the other pegs.' },
    quit: { title: 'You stopped here.', text: 'Some discs were still on the other pegs.' },
  },
  'errand-run': {
    win: { title: 'All maps planned.', text: 'Every town map has a route.' },
    time: { title: 'Out of time.', text: 'The maps you planned still count.' },
  },
  'chess-tactics': {
    win: { title: 'All puzzles done.', text: 'You found the mates.' },
    lose: { title: 'No mate found.', text: 'The puzzles you solved still count.' },
  },
  'chess-match': {
    win: { title: 'Checkmate. You win.', text: 'Kwaku has no move left.' },
    lose: { title: 'Checkmate. Kwaku wins.', text: 'Your graded moves still count.' },
    draw: { title: 'The game is drawn.', text: 'Neither side can win from here.' },
    quit: { title: 'You resigned.', text: 'Your graded moves still count.' },
  },
  'three-in-a-row': {
    win: { title: 'You win the match.', text: 'Kwaku could not stop you.' },
    lose: { title: 'Kwaku wins the match.', text: 'Your games still count.' },
    draw: { title: 'The match is level.', text: 'Neither side won more games.' },
  },
};

export const gameEndCopy = (gameId, tone) => {
  const t = GAME_V2_END_TONES.includes(tone) ? tone : 'quit';
  return {
    tone: t,
    kicker: GAME_V2_END_KICKERS[t],
    ...BASE[t],
    ...(OVERRIDES[gameId]?.[t] ?? {}),
  };
};
