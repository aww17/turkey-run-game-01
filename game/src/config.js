export const FIELD = Object.freeze({ width: 1280, height: 720, ground: 566 });
export const STEP = 1 / 60;
export const GOAL = 2000;
export const BEST_KEY = 'gobble-escape.best';
export const SPEEDS = Object.freeze({ cruise: 7, sprint: 10, brake: 4, farmer: 6.2, jump: 800 });
export const STAGES = Object.freeze([
  { name: 'FARMYARD', start: 0, end: 700, skyTop: '#f6b65b', skyBottom: '#ef7858', ground: '#476947', accent: '#e1a83f' },
  { name: 'BARN', start: 700, end: 1400, skyTop: '#c56f62', skyBottom: '#553b63', ground: '#4c4b4d', accent: '#d88d3f' },
  { name: 'KITCHEN', start: 1400, end: 2000, skyTop: '#8c4f61', skyBottom: '#272640', ground: '#5f3f45', accent: '#ffc861' },
]);
export const PALETTE = Object.freeze({
  ink: '#271b2c', cream: '#fff2ce', gold: '#f6c453', amber: '#d98235', red: '#b9443f',
  turkey: '#754331', feather: '#c75335', featherGold: '#e7a83e', wattle: '#d74845', blue: '#355c76',
  green: '#477349', leaf: '#d97842', shadow: 'rgba(35,20,26,.28)', white: '#fffaf0', danger: '#e34b48',
});
export const SPAWN = Object.freeze({ lookAhead: 125, minGap: 18, maxGap: 34 });
