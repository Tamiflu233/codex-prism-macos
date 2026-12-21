/* Codex Prism · Mac Studio 704 · GPL-3.0-only · 2026-12-22 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../src/runtime/studio-days.js',import.meta.url),'utf8');
const studioDays=runInNewContext(source+'\nstudioDays');
const march=new Date(2024,2,3,12);

test('Weeks start on Monday, with leap day, null pads and no synthetic readings',()=>{
  const week=studioDays({days:null,summary:{lifetimeTokens:999}},7,march);
  assert.equal(week.start,'2024-02-26');
  assert.equal(week.end,'2024-03-03');
  assert.equal(week.cells.length,7);
  assert.equal(week.cells[3].date,'2024-02-29');
  assert.ok(week.cells.every(c=>c.tokens===null && c.level===0));
  assert.equal(week.reported,0);
  for (const key of ['total','active','peak','today']) assert.equal(week[key],null);
  for (const span of [182,30,7]) {
    const {cells,start,end}=studioDays({},span,new Date(2027,0,1));
    assert.equal(end,'2027-01-01');
    assert.equal(cells.length%7,0);
    assert.equal(cells.filter(Boolean).length,span);
    assert.equal(cells.at(-1),null);
    assert.equal(cells.at(-2),null);
    assert.equal(cells.at(-3).date,end);
    assert.equal(cells.find(Boolean).date,start);
    for (const [i,cell] of cells.entries()) {
      if (cell) assert.equal(new Date(cell.date).getUTCDay(),(i+1)%7);
    }
  }
});

test('Heatmap uses only reported days in range, preserves zero and scales by the local peak',()=>{
  const snapshot={days:[
    ['2024-02-25',900],['2024-02-26',0],['2024-02-27',1],['2024-02-28',4],
    ['2024-02-29',9],['2024-03-01',16],['2024-03-02',25],['2024-03-04',700]
  ]};
  const {cells,total,peak,active,today,reported}=studioDays(snapshot,7,march);
  assert.deepEqual(Array.from(cells,c=>c.level),[0,1,2,3,4,5,0]);
  assert.equal(cells[0].tokens,0);
  assert.deepEqual([total,peak,active,today,reported],[55,25,5,null,6]);
  const zero=studioDays({days:[['2024-03-03',0]]},7,march);
  for (const key of ['total','active','peak','today']) assert.equal(zero[key],0);
  assert.equal(zero.reported,1);
  assert.equal(studioDays(snapshot,30,march).total,955);
});

test('Malformed, conflicting and unsafe readings cannot inflate activity',()=>{
  const days=[null,{},['2024-02-30',1000],['2024-02-26',-1],['2024-02-27',1.5],
    ['2024-02-28',1],['2024-02-28',2],['2024-02-29','45'],['2024-03-03',Number.MAX_SAFE_INTEGER+1]];
  assert.equal(studioDays({days},7,march).reported,0);
  const {total,peak,active,today}=studioDays({days:[['2024-03-02',Number.MAX_SAFE_INTEGER],['2024-03-03',1]]},7,march);
  assert.equal(total,null);
  assert.equal(peak,Number.MAX_SAFE_INTEGER);
  assert.equal(active,2);
  assert.equal(today,1);
});

test('Local days stay consecutive across both DST boundaries and opposite UTC offsets',t=>{
  const before=process.env.TZ;
  t.after(()=>{if (before===undefined) delete process.env.TZ; else process.env.TZ=before;});
  for (const [zone,instant,first,last] of [
    ['America/Los_Angeles','2026-03-12T07:15Z','2026-03-06','2026-03-12'],
    ['America/Los_Angeles','2026-11-06T07:45Z','2026-10-30','2026-11-05'],
    ['Pacific/Kiritimati','2026-12-31T10:05Z','2026-12-26','2027-01-01'],
    ['Asia/Shanghai','2026-12-31T15:55Z','2026-12-25','2026-12-31']
  ]) {
    process.env.TZ=zone;
    const now=new Date(instant);
    const range=studioDays({days:[[first,2],[last,3]]},7,now);
    assert.equal(range.start,first);
    assert.equal(range.end,last);
    assert.equal(range.total,5);
    assert.equal(range.today,3);
    assert.equal(new Set(range.cells.filter(Boolean).map(cell=>cell.date)).size,7);
    assert.equal(now.getTime(),Date.parse(instant));
  }
});
