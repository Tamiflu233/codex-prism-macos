/* Codex Prism · Mac Studio 704 · GPL-3.0-only · 2026-12-22 */
function studioDays(snapshot, span=182, now=new Date()) {
  if (span!==7 && span!==30 && span!==182) span=182;
  // Keep the local calendar date. Use UTC only for date arithmetic so a
  // daylight-saving change cannot repeat or skip a bucket.
  const cursor=new Date(0);
  cursor.setUTCFullYear(now.getFullYear(),now.getMonth(),now.getDate()+1-span);
  const cells=Array((cursor.getUTCDay()+6)%7).fill(null);
  const start=cursor.toISOString().slice(0,10);
  const buckets=new Map();
  if (Array.isArray(snapshot?.days)) {
    for (const pair of snapshot.days) {
      if (!Array.isArray(pair) || pair.length!==2) continue;
      const [day,value]=pair;
      if (typeof day!=='string' || day<start || !Number.isSafeInteger(value) || value<0) continue;
      // A duplicated calendar label is ambiguous. Leave just that cell unknown.
      buckets.set(day,buckets.has(day)?null:value);
    }
  }
  let total=0, active=0, peak=0, reported=0;
  for (let i=0;i<span;i++) {
    const date=cursor.toISOString().slice(0,10);
    const tokens=buckets.get(date)??null;
    cells.push({date,tokens,level:0});
    if (tokens!==null) {
      reported++;
      total+=tokens;
      if (tokens>0) active++;
      peak=Math.max(peak,tokens);
    }
    cursor.setUTCDate(cursor.getUTCDate()+1);
  }
  const {date:end,tokens:today}=cells.at(-1);
  while (cells.length%7) cells.push(null);
  for (const cell of cells) {
    if (cell?.tokens>0) cell.level=Math.ceil(5*Math.sqrt(cell.tokens/peak));
  }
  if (!reported) total=active=peak=null;
  else if (!Number.isSafeInteger(total)) total=null;
  return {cells,start,end,total,active,peak,reported,today};
}
