(() => {
const form=document.getElementById('lookup'),query=document.getElementById('query'),status=document.getElementById('search-status'),results=document.getElementById('results');
let cached=null, serial=0;
async function fetchIndex(){
 const links=[...document.querySelectorAll('a.month')].map(a=>({url:a.href,type:'工友修繕'}));
 links.push({url:new URL('vendor/',location.href).href,type:'廠商修繕'});
 const pages=await Promise.allSettled(links.map(async link=>{
   const response=await fetch(link.url,{cache:'no-cache'}); if(!response.ok)throw Error(response.status);
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   if(link.type==='廠商修繕')return [...doc.querySelectorAll('a.month')].map(a=>({title:a.querySelector('strong')?.textContent||a.textContent,meta:link.type+' · '+(a.querySelector('time')?.textContent||''),text:a.textContent,href:new URL(a.getAttribute('href'),link.url).href}));
   const month=doc.querySelector('header span')?.textContent||'';
   return [...doc.querySelectorAll('.job')].map(job=>({title:job.querySelector('h2')?.textContent||'修繕紀錄',meta:month+' · '+(job.querySelector('.date')?.firstChild?.textContent||'')+' · '+(job.querySelector('.tag')?.textContent||''),text:job.textContent+' '+[...job.querySelectorAll('.photo')].map(p=>p.dataset.caption||'').join(' '),href:link.url+'#'+job.id}));
 }));
 return {entries:pages.flatMap(p=>p.status==='fulfilled'?p.value:[]),failed:pages.filter(p=>p.status==='rejected').length};
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const token=++serial;const q=query.value.trim().toLocaleLowerCase();results.replaceChildren();results.hidden=true;status.hidden=false;
 if(!q){status.textContent='請輸入修繕關鍵字。';query.focus();return}
 status.textContent='正在查詢公開月報與廠商紀錄…';
 try{const data=await(cached||fetchIndex());if(!data.failed)cached=Promise.resolve(data);if(token!==serial)return;
 const terms=q.split(/\s+/);const found=data.entries.filter(x=>terms.every(t=>(x.title+' '+x.meta+' '+x.text).toLocaleLowerCase().includes(t)));
 status.textContent=(found.length?'找到 '+found.length+' 筆紀錄。':'沒有符合的紀錄，請試試其他關鍵字。')+(data.failed?' 有 '+data.failed+' 個頁面載入失敗，結果可能不完整。':'');
 found.forEach(x=>{const a=document.createElement('a'),b=document.createElement('strong'),s=document.createElement('small');a.href=x.href;b.textContent=x.title;s.textContent=x.meta;a.append(b,s);results.append(a)});results.hidden=!found.length;
 }catch(err){if(token===serial)status.textContent='查詢暫時無法完成，請重試或直接瀏覽月份。'}
});
query.addEventListener('search',()=>{if(!query.value){serial++;status.hidden=true;results.hidden=true;results.replaceChildren()}});
})();