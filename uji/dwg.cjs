// Ujian pengesan: node uji/dwg.cjs. Semua pelan di sini rekaan.
const fs=require('fs'), vm=require('vm'), path=require('path'), assert=require('assert');
const ctx=vm.createContext({TextDecoder,console}); vm.runInContext((h=>h.slice(h.indexOf('const DWG=('),h.indexOf('// ---------- Seret DWG')))(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'))+'\nthis.DWG=DWG;this.KESAN=KESAN',ctx);
const {DWG,KESAN}=ctx; let n=0;
// Lukisan rekaan dalam DXF. l: garisan [x1,y1,x2,y2,{c,lt,layer}], t: teks [s,x,y]
const ent=(l,t=[],k=1)=>l.map(([a,b,c,d,o={}])=>`0\nLINE\n8\n${o.layer||'0'}\n${o.c?`62\n${o.c}\n`:''}${o.lt?`6\n${o.lt}\n`:''}10\n${a*k}\n20\n${b*k}\n11\n${c*k}\n21\n${d*k}\n`).join('')+t.map(([s,x,y])=>`0\nTEXT\n8\nL\n10\n${x*k}\n20\n${y*k}\n40\n0.2\n1\n${s}\n`).join('');
const dxf=(model,blocks='')=>Buffer.from(`0\nSECTION\n2\nTABLES\n0\nLTYPE\n2\nDASHED\n73\n2\n0\nLAYER\n2\nMERAH\n62\n1\n0\nENDSEC\n0\nSECTION\n2\nBLOCKS\n${blocks}0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${model}0\nENDSEC\n0\nEOF\n`);
const blok=(name,body)=>`0\nBLOCK\n2\n${name}\n10\n0\n20\n0\n${body}0\nENDBLK\n`, ins=(name,x,y,r=0,sx=1)=>`0\nINSERT\n8\n0\n2\n${name}\n10\n${x}\n20\n${y}\n41\n${sx}\n42\n1\n50\n${r}\n`;
const petak=(x,y,w,h,o)=>[[x,y,x+w,y,o],[x+w,y,x+w,y+h,o],[x+w,y+h,x,y+h,o],[x,y+h,x,y,o]];
const baca=(b,o)=>KESAN.rumah(DWG.read(b),o), r2=v=>Math.round(v*100)/100;
const ruang=p=>{ const m={}; for (const b of p.boxes) m[b.name]=r2((m[b.name]||0)+b.w*b.h-Object.values(b.serong||{}).reduce((a,[x,y])=>a+x*y/2,0)); return m };
const uji=(t,f)=>{ f(); n++; console.log('ok  '+t) }, sama=(a,b)=>assert.deepStrictEqual(JSON.parse(JSON.stringify(a)),b);
const RUMAH=[...petak(0,0,6,9),[0,5,6,5],[3,5,3,9]], TEKS=[['KEDIAMAN',3,2],['BILIK TIDUR',1.5,7],['DAPUR',4.5,7]], JADI={Kediaman:30,'Bilik Tidur':12,Dapur:12};

uji('satu garisan, tiga bilik',()=>{ const d=baca(dxf(ent(RUMAH,TEKS))); assert.equal(d.rumah.length,1); sama(ruang(d.rumah[0].plans[0]),JADI) });
uji('merah dan warna lain diabaikan',()=>sama(ruang(baca(dxf(ent([...RUMAH,...petak(6,0,3,4,{c:1}),...petak(-3,0,3,4,{layer:'MERAH'}),[1,1,5,1,{c:3}]],TEKS))).rumah[0].plans[0]),JADI));
uji('tanpa tulisan langsung',()=>{ const p=baca(dxf(ent(RUMAH))).rumah[0].plans[0]; sama(ruang(p),{Kediaman:30,'Bilik 1':12,'Bilik 2':12}); assert.equal(p.ragu,2) });
uji('lukisan dalam mm',()=>{ const d=baca(dxf(ent(RUMAH,TEKS,1000))); assert.equal(d.unit,.001); sama(ruang(d.rumah[0].plans[0]),JADI) });
uji('block bernombor, diputar, dicermin dan dalam block lain',()=>{ const b=blok('1',ent(RUMAH,TEKS))+blok('2',ent(RUMAH,TEKS))+blok('3',ins('1',5,5,37)), d=baca(dxf(ins('1',0,0)+ins('2',40,0,90,-1)+ins('3',90,0),b)); sama(d.rumah.map(h=>h.name),['1','2','3']); for (const h of d.rumah) { const o=ruang(h.plans[0]); for (const k in JADI) assert.ok(Math.abs(o[k]-JADI[k])<.15,h.name+k+o[k]) } });
uji('bukaan pintu sebaris, di sudut, dan daun pintu',()=>{ const l=[[0,0,6,0],[6,0,6,9],[6,9,0,9],[0,9,0,0],[0,5,1,5],[1.9,5,6,5],[1,5,1,5.9],[3,5.9,3,9],[3,5,3.9,5]]; sama(ruang(baca(dxf(ent(l,TEKS))).rumah[0].plans[0]),JADI) });
uji('dinding dua lapis: luas ikut garisan luar',()=>{ const p=baca(dxf(ent([...petak(0,0,6,9),...petak(.15,.15,5.7,4.85),...petak(.15,5.15,2.85,3.7),...petak(3.15,5.15,2.7,3.7)],TEKS))).rumah[0].plans[0]; assert.equal(Object.keys(ruang(p)).length,3); assert.ok(Math.abs(p.area-54)<.05,p.area) });
uji('anak tangga tidak jadi bilik',()=>{ const t=[...petak(0,1,1,3)]; for (let y=1.25;y<4;y+=.25) t.push([0,y,1,y]); const o=ruang(baca(dxf(ent([...RUMAH,...t],TEKS))).rumah[0].plans[0]); sama(o,JADI) });
uji('bentuk L ikut dua kotak senama',()=>{ const p=baca(dxf(ent([[0,0,6,0],[6,0,6,5],[6,5,3,5],[3,5,3,9],[3,9,0,9],[0,9,0,0]],[['KEDIAMAN',2,2]]))).rumah[0].plans[0]; sama(ruang(p),{Kediaman:42}); assert.equal(p.boxes.length,2) });
uji('porch garisan putus-putus jadi ruang terbuka',()=>{ const p=baca(dxf(ent([...RUMAH,[0,0,0,-4,{lt:'DASHED'}],[0,-4,3,-4,{lt:'DASHED'}],[3,-4,3,0,{lt:'DASHED'}]],TEKS))).rumah[0].plans[0]; assert.equal(p.boxes.filter(b=>b.open).length,1); assert.equal(p.boxes.find(b=>b.open).w,3) });
uji('void bersilang X',()=>{ const p=baca(dxf(ent([...RUMAH,...petak(4,1,2,2),[4,1,6,3],[4,3,6,1]],TEKS))).rumah[0].plans[0]; assert.equal(p.boxes.filter(b=>b.void).length,1); assert.equal(r2(ruang(p).Kediaman),26) });
uji('sudut serong',()=>{ const p=baca(dxf(ent([[0,0,4,0],[4,0,6,1.5],[6,1.5,6,9],[6,9,0,9],[0,9,0,0]],[['KEDIAMAN',2,4]]))).rumah[0].plans[0]; sama(ruang(p),{Kediaman:52.5}); sama(p.boxes.find(b=>b.serong).serong,{nb:[2,1.5]}) });
uji('sempadan condong panjang merentas dua bilik',()=>{ const p=baca(dxf(ent([[0,0,6,0],[6,0,8,10],[8,10,0,10],[0,10,0,0],[0,5,7,5]],[['KEDIAMAN',2,2]]))).rumah[0].plans[0]; assert.ok(Math.abs(p.area-70)<.1,p.area); assert.equal(Object.keys(ruang(p)).length,2) });
uji('dua tingkat bersebelahan dengan tulisan tingkat',()=>{ const g=RUMAH.map(([a,b,c,d])=>[a+10,b,c+10,d]), h=baca(dxf(ent([...RUMAH,...g],[...TEKS,['FIRST FLOOR',3,-1],['GROUND FLOOR',13,-1]]))).rumah; assert.equal(h.length,1); sama(h[0].plans.map(p=>p.f),[1,0]); const d=KESAN.data(h[0]); assert.equal(d.floors,2) });
uji('luas tertulis dibandingkan',()=>{ const f=v=>baca(dxf(ent(RUMAH,[...TEKS,[`(${v})`,3,1]]))).rumah[0].plans[0].luas; sama(f('54.00 m2'),[{v:54,ok:true}]); sama(f('60.00'),[{v:60,ok:false}]) });
uji('tiada garisan putih: warna lain disenaraikan',()=>{ const b=dxf(ent(RUMAH.map(l=>[...l.slice(0,4),{c:3}]),TEKS)); assert.equal(baca(b).rumah.length,0); sama(baca(b).warna,{hijau:6}); sama(ruang(baca(b,{warna:'hijau'}).rumah[0].plans[0]),JADI) });
uji('garisan tak bertutup: fail tetap diterima dengan garisan latar',()=>{ const h=baca(dxf(ent([[0,0,6,0],[0,0,0,9]]))).rumah; assert.equal(h.length,1); sama(h[0].plans[0].boxes,[]); assert.equal(KESAN.data(h[0]).latar.length,2) });
uji('garisan lukisan tangan yang lari sikit',()=>sama(ruang(baca(dxf(ent(RUMAH.map(([a,b,c,d],i)=>[a+.006*(i%2),b-.004,c,d+.005*(i%3===0)]),TEKS))).rumah[0].plans[0]),JADI));
uji('fail salah dan versi lama ditolak dengan sebab',()=>{ assert.throws(()=>DWG.read(Buffer.from('AC1027xxxxx')),/versi lama/); assert.throws(()=>DWG.read(Buffer.from('hello')),/bukan fail/); assert.throws(()=>DWG.read(Buffer.concat([Buffer.from('AC1032'),Buffer.alloc(900)])),/AUDIT/) });
console.log(n+' ujian lulus');
