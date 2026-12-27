function zipEntry(buf){
 let v=new DataView(buf),u=i=>v.getUint32(i,true),w=i=>v.getUint16(i,true);
 let i=buf.byteLength-22;
 while(i>=0&&i>buf.byteLength-65559&&u(i)!==0x06054b50)i--;
 if(i<0||u(i)!==0x06054b50||w(i+10)>256)throw Error('Не удалось открыть ZIP. Выбери сам файл .sav.');
 let j=u(i+16),found=[];
 for(let z=0;z<w(i+10);z++){
 if(u(j)!==0x02014b50)throw Error('Повреждён ZIP');
 let n=w(j+28),name=new TextDecoder().decode(new Uint8Array(buf,j+46,n));
 if(/\.sav$/i.test(name)&&!name.startsWith('__MACOSX/')){
 let off=u(j+42);if(u(off)!==0x04034b50||w(j+8)&1||u(j+24)>4000000)throw Error('Нужен обычный .sav без пароля.');
 found.push({crc:u(j+16),method:w(j+10),size:u(j+24),body:new Uint8Array(buf,off+30+w(off+26)+w(off+28),u(j+20))})
 }
 j+=46+n+w(j+30)+w(j+32)
 }
 if(found.length!==1)throw Error('Выбери один файл .sav из папки Saved Games.');
 return found[0]
}
async function unpack(buf){
 let z=zipEntry(buf);
 function verify(bytes){
 let c=-1;
 for(let byte of bytes){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 if(bytes.length!==z.size||((~c)>>>0)!==z.crc)throw Error('Повреждён ZIP. Выбери файл .sav.');
 return bytes
}
 if(!z.method)return verify(z.body);
 if(z.method!==8||typeof DecompressionStream==='undefined')throw Error('Распакуй архив и выбери файл .sav.');
 let reader=new Blob([z.body]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 let data=new Uint8Array(z.size),offset=0;
 while(true){let c=await reader.read();if(c.done)break;if(offset+c.value.length>z.size){await reader.cancel();throw Error('Проверь ZIP')}data.set(c.value,offset);offset+=c.value.length}
 if(offset!==z.size)throw Error('Неполный файл');return verify(data)
}


function changes(){
 const added=[...staged].filter(i=>!done.has(i)).length,removed=$('merge').checked?0:[...done].filter(i=>!staged.has(i)).length;
 $('diff').textContent='Добавится отметок — '+added+' · Снимется — '+removed+(imported?' · Личных меток в копии — '+imported.notes.length:'');
 $('applyGame').textContent='Применить · '+(done.size+added-removed)+'/'+points.length
}
$('merge').onchange=changes;
$('loadGame').onclick=()=>$('fileGame').click();
$('importJson').onclick=()=>$('jsonFile').click();
$('exportJson').onclick=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));
 link.href=url;link.download=game.id+'-map-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
};
let busy=false;
function notifyUser(msg){$('status').textContent=msg;$('status').scrollIntoView({block:'nearest'})}
async function loadFile(f){
 if(!f||busy||card.open||$('preview').open)return;
 busy=true;staged=imported=null;menu(true);$('layout').classList.remove('wide');notifyUser('Проверяю файл…');
 try{
 if(/\.json$/i.test(f.name)){
 imported=transfer.decode(await f.text());staged=imported.ids
 }else{
 if(!/\.(sav|zip)$/i.test(f.name))throw Error('Выбери .sav, .zip или .json.');
 if(f.size>24000000)throw Error('Выбери отдельный файл .sav.');
 const buf=await f.arrayBuffer();
 staged=mapped(game.readSave(/\.zip$/i.test(f.name)?await unpack(buf):new Uint8Array(buf)))
 }
 $('previewTitle').textContent=imported?'Восстановить карту?':'Прогресс в игре';
 $('source').textContent=f.name;
 $('counts').innerHTML=[...cities,'Всего'].map((name,i)=>{
 const items=points.filter(p=>i===cities.length||p.m===i);
 function stat(t){const list=items.filter(p=>(p.g===7)===t);return list.length?list.filter(p=>staged.has(p.id)).length+' / '+list.length:'—'}
 return '<tr><td>'+name+'</td><td>'+stat(false)+'</td><td>'+stat(true)+'</td></tr>'
 }).join('');
 $('merge').checked=false;$('merge').parentElement.hidden=!!imported;
 $('explain').textContent=imported?'Копия заменит прогресс, настройки и личные метки. Метки из старой версии переносятся приблизительно. Импорт можно отменить.':'Сейв обновит флаги и тамплиеров. Свои метки и настройки останутся. Некоторые соседние точки могут быть перепутаны.';
 changes();$('status').textContent='';$('preview').showModal()
 }catch(err){staged=imported=null;notifyUser((err instanceof RangeError?'Не удалось прочитать файл.':err.message)+' Прогресс не изменён.')}
 finally{busy=false}
}
for(const id of ['fileGame','jsonFile'])$(id).onchange=e=>{const f=e.target.files[0];e.target.value='';return loadFile(f)};
window.ondragover=e=>{e.preventDefault();if(Array.from(e.dataTransfer.types).includes('Files'))$('drop').hidden=false};
window.ondragleave=e=>{if(!e.relatedTarget)$('drop').hidden=true};
window.ondrop=e=>{e.preventDefault();$('drop').hidden=true;if(e.dataTransfer.files.length===1)loadFile(e.dataTransfer.files[0]);else notifyUser('Перетащи один файл.')};
$('cancelGame').onclick=()=>$('preview').close();
$('preview').onclose=()=>{staged=imported=null};
$('applyGame').onclick=()=>{
 if(!staged)return;
 const before=snapshot();
 if(imported)restore(imported);else done=$('merge').checked?new Set([...done,...staged]):new Set(staged);
 backup=before;$('preview').close();$('search').value='';select(m);save();notifyUser('Готово. Отмечено '+done.size+' из '+points.length+'.')
};
$('undo').onclick=()=>{
 if(!backup||!confirm('Вернуть прогресс, настройки и метки до импорта? Более поздние изменения будут отменены.'))return;
 restore(transfer.decode(backup));backup=null;select(m);save();notifyUser('Восстановлена карта до импорта.')
};
