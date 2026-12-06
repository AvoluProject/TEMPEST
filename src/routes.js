export const routes = [
  { id:'overview', group:'workspace', icon:'activity', stage:'01' },
  { id:'earth', group:'explore', icon:'globe', stage:'02' },
  { id:'radar', group:'explore', icon:'radar', stage:'03' },
  { id:'satellite', group:'explore', icon:'satellite', stage:'04' },
  { id:'wind', group:'intelligence', icon:'wind', stage:'03' },
  { id:'storms', group:'intelligence', icon:'storm', stage:'04' },
  { id:'forecast', group:'intelligence', icon:'cloud', stage:'03' },
  { id:'atmosphere', group:'intelligence', icon:'activity', stage:'05' },
  { id:'lightning', group:'intelligence', icon:'lightning', stage:'05' },
  { id:'alerts', group:'intelligence', icon:'shield', stage:'04' },
  { id:'field', group:'field', icon:'compass', stage:'06' },
  { id:'climate', group:'insights', icon:'chart', stage:'05' },
  { id:'archive', group:'insights', icon:'archive', stage:'05' },
  { id:'settings', group:'settings', icon:'settings', stage:'01' }
];

export const groups = [
  { id:'workspace', label:'workspace', routes:['overview'] },
  { id:'explore', label:'explore', routes:['earth','radar','satellite'] },
  { id:'intelligence', label:'intelligence', routes:['wind','storms','forecast','atmosphere','lightning','alerts'] },
  { id:'field', label:'fieldOps', routes:['field'] },
  { id:'insights', label:'insights', routes:['climate','archive'] }
];

export function getRoute(id) {
  return routes.find((route) => route.id === id) || routes[0];
}
