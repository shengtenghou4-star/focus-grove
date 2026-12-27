// No browser storage, clock access, network, or task names in the planning model.
export const groups = ['read', 'make', 'practice', 'other'];
export function emptyTotals() {
  return groups.map(() => [0, 0, 0]);
}
export function summarize(base, tasks) {
  const totals = base.map(row => row.slice());
  for (const task of tasks) {
    if (task.actual === null) continue;
    const row = totals[task.group];
    row[0]++;
    row[1] += task.plan;
    row[2] += task.actual;
  }
  return totals;
}
export function suggestion(totals, group, estimate) {
  const [n, planned, actual] = totals[group];
  if (!n) return estimate;
  // A 30-minute prior keeps one very short task from dominating.
  const factor = Math.max(.5, Math.min(2, (actual + 30) / (planned + 30)));
  return Math.max(1, Math.min(720, Math.round(factor * estimate)));
}
export function report(totals) {
  return JSON.stringify({format:'focus-grove/1', totals:totals.map(([n,p,a])=>[n,p,a])}, null, 2);
}
export function parseReport(s) {
  function fail(){throw Error('Invalid summary')}
  if (typeof s !== 'string' || s.length > 4096) fail();
  const obj = JSON.parse(s);
  if (obj?.format !== 'focus-grove/1' || Object.keys(obj).length !== 2 ||
      !Array.isArray(obj.totals) || obj.totals.length !== groups.length) fail();
  return obj.totals.map(row => {
    if (!Array.isArray(row) || row.length !== 3 ||
        !row.every(x => Number.isSafeInteger(x) && x>=0)) fail();
    const [n,p,a]=row;
    if (n>100000000 || p<n || p>720*n || a>1440*n) fail();
    return [n,p,a];
  });
}
export function elapsed(task, now) {
  return Math.min(86400000, task.ms + (task.start === null ? 0 : Math.max(0, now-task.start)));
}
export function pauseAll(tasks,now) {
  for(const t of tasks) {
    t.ms=elapsed(t,now);
    t.start=null;
  }
}
export function toggle(tasks,task,now){
  if (!tasks.includes(task) || task.actual!==null) return;
  const running=task.start!==null;
  pauseAll(tasks,now);
  if (!running && task.ms<86400000) task.start=now;
}
