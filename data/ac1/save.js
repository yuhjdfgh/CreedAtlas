const limits=[60,100,20,100,100,33,34,33],labels=['Тамплиеры','Королевство','Масиаф','Иерусалим','Дамаск','Акра · Средний','Акра · Богатый','Акра · Бедный'];
function parseAC(bytes){
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u=i=>d.getUint32(i);
 if(bytes.length<1000||u(0)!==bytes.length||u(4)!==0x1234fedc||d.getUint16(8)!==15)throw Error('Неизвестный формат сохранения AC1.');
 function read(i,limits){
 let result=[];
 for(let max of limits){
 if(i+9>=bytes.length||bytes[i]>1||u(i+1)<1||u(i+1)>2)return;
 let n=u(i+5);if(n>max||i+9+n>=bytes.length||((u(i+1)===2)!==(n===max)))return;
 let list=Array.from(bytes.subarray(i+9,i+9+n));if(list.some(v=>v>=max)||new Set(list).size!==n)return;
 result.push(list);i+=9+n
 }
 return {result,end:i}
 }
 let matches=[];
 for(let i=14;i<bytes.length-100;i++){
 if(bytes[i+4]!==1&&bytes[i+4]!==2)continue;
 let a=read(i,limits.slice(0,5));if(!a)continue;
 let j=a.end;
 if(j+60>=bytes.length||bytes[j]>1||u(j+1)>2||u(j+6)>2)continue;
 for(let k=j+180;k<Math.min(j+600,bytes.length-55);k++){
 let c=read(k,limits.slice(5));if(!c||c.end+20>=bytes.length)continue;
 if([0,5,10,15].every(o=>bytes[c.end+o]<=1&&[1,2].includes(u(c.end+o+1))))matches.push([i,k,...a.result,...c.result])
 }
 }
 if(matches.length!==1)throw Error('Не удалось однозначно определить группы предметов. Прогресс не изменён. Вариантов: '+matches.length);
 return matches[0].slice(2)
}
function mapped(record){
 const out=new Set();
 lookup.forEach(([g,id],index)=>{if(record[g].includes(id))out.add(index)});
 if(out.size!==record.reduce((s,a)=>s+a.length,0))throw Error('Не все ID распознаны.');
 return out
}