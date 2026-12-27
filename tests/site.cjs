const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f));
const html=read('../index.html').toString(),js=[...html.matchAll(/<script src="([^"]+)/g)].map(t=>read('../'+t[1])).join('\n');
const els={},el=()=>({children:[],style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},append(b){this.children.push(b)},replaceChildren(){this.children=[]},querySelectorAll(){return []},checked:true,appendChild(){},getBoundingClientRect(){return {left:0,top:0,width:1024,height:800}},clientWidth:1024,clientHeight:800,value:'',textContent:'',open:false,close(){this.open=false},showModal(){this.open=true},scrollIntoView(){},parentElement:{}});
for(let [,id] of html.matchAll(/id="(\w+)"/g))els[id]=el();
els.markerSize.value='1';els.hide.checked=false;
let ls={},doc={getElementById(id){if(id.startsWith('image-'))return el();if(!els[id])throw Error('Missing '+id);return els[id]},createElement:el};

const app=new Function('fs','path','document','window','localStorage','matchMedia','confirm','assert','read',js+`
return (async()=>{
const input=(name,body=fs.readFileSync(path.join(process.argv[2],name)))=>new File([body],name);
const progress=()=>[...done].sort((a,b)=>a-b);
const all=limits.map(n=>Array.from({length:n},(_,i)=>i));
assert.equal(mapped(all).size,480);
for(let i=0;i<5;i++){select(i);assert.equal($('pins').children.length,[20,130,110,110,110][i])}
let original; if(process.argv[2]){await loadFile(input('ac1.sav'));assert.equal(staged.size,126);$('applyGame').onclick();
original=progress();assert.equal(count(points.filter(p=>p.g===7)),15);
await loadFile(input('Saved Games.zip'));assert.equal(staged.size,126);$('applyGame').onclick();assert.deepEqual(progress(),original);
}else{toggle(points[0]);original=progress()}
select(1);show({m:1,x:250,y:200,g:8,text:''});$('note').value='Пример';$('desc').value='Описание';$('tone').value='#b9acff';$('icon').value='★';$('mark').onclick();
$('hide').checked=true;$('markerSize').value='1.3';save();
const exported=snapshot();$('reset').onclick();assert.equal(done.size,0);assert.equal(notes.length,1);$('erase').onclick();select(2);$('hide').checked=false;
await loadFile(input('copy.json',exported));$('applyGame').onclick();assert.deepEqual(progress(),original);
assert.equal(notes[0].icon,'★');assert.equal(notes[0].text,'Пример');assert.equal(notes[0].desc,'Описание');assert.equal(notes[0].tone,'#b9acff');assert.equal(m,1);assert.equal($('hide').checked,true);assert.equal($('markerSize').value,'1.3');
$('undo').onclick();assert.equal(done.size,0);assert.equal(notes.length,0);assert.equal(m,2);
for(const [name,v] of [['ac2.json',exported.replace('ac1','ac2')],['bad.json','{'],['bad.sav','short'],['bad.zip','bad']]){
await loadFile(input(name,v));assert.equal(staged,null);assert.equal(done.size,0)}
$('search').value='Королевство флаг ID 1';search();assert.equal($('results').children.length,1);$('results').children[0].onclick();assert.equal(current.n,26);
const legacy=JSON.parse(exported);legacy.version=1;legacy.notes=points.map(p=>({m:p.m,g:8,x:oldXY[p.id][0],y:oldXY[p.id][1],text:'marker'}));
const decoded=transfer.decode(JSON.stringify(legacy));assert.equal(decoded.notes.length,480);
for(const p of points){assert.equal(p.x,decoded.notes[p.id].x);assert.equal(p.y,decoded.notes[p.id].y);assert(p.x>=0&&p.x<=1024&&p.y>=0&&p.y<=1024);const [x,y,w,h]=frames[p.m];assert(p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h)}
return 'OK · migration 480 anchors / bounds / · 480 IDs / 5 maps / optional SAV and ZIP / JSON / notes / settings / undo / invalid inputs / search'
})()`);
app(fs,path,doc,{}, {getItem:k=>ls[k],setItem:(k,v)=>ls[k]=v},()=>({matches:false}),()=>true,assert,read).then(console.log).catch(e=>{console.error(e);process.exitCode=1});

