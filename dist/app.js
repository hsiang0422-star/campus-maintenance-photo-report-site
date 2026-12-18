(() => {
const main=document.querySelector('main'), nav=main?.querySelector('nav[aria-label="工作目錄"]'), jobs=[...document.querySelectorAll('.job')];
if(!main||!nav||!jobs.length)return;
const tools=document.createElement('div');tools.className='report-tools';
tools.innerHTML='<label>尋找本月修繕<input type="search" placeholder="地點、設備、工作名稱" aria-label="尋找本月修繕"></label><label>修繕分類<select aria-label="修繕分類"><option value="">所有分類</option></select></label><label>日期排序<select aria-label="日期排序"><option value="original">原始順序</option><option value="newest">最新在前</option><option value="oldest">最早在前</option></select></label><button type="button" data-expand>展開全部照片</button><button type="button" data-reset>清除篩選</button><p class="report-status" role="status"></p>';
nav.before(tools);
const input=tools.querySelector('input'),[category,sort]=tools.querySelectorAll('select'),status=tools.querySelector('.report-status'),expand=tools.querySelector('[data-expand]'),reset=tools.querySelector('[data-reset]');
const getTag=j=>j.querySelector('.tag')?.textContent.trim()||'其他';
const dateKey=j=>{let s=j.querySelector('.date')?.firstChild?.textContent||'',m=s.match(/(\d{1,2})[.\/-](\d{1,2})/);return m?Number(m[1])*100+Number(m[2]):null};
const rows=jobs.map((j,i)=>({j,i,tag:getTag(j),date:dateKey(j),search:(j.textContent+' '+[...j.querySelectorAll('.photo')].map(p=>p.dataset.caption||'').join(' ')).toLocaleLowerCase()}));
for(const tag of [...new Set(rows.map(x=>x.tag))]){const opt=document.createElement('option');opt.value=opt.textContent=tag;category.append(opt)}
const links=[...nav.querySelectorAll('a')];const marker=document.createComment('report-job-end');jobs[jobs.length-1].after(marker);
function apply(){
 const terms=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);const ordered=[...rows];
 if(sort.value!=='original')ordered.sort((a,b)=>a.date===null?(b.date===null?a.i-b.i:1):b.date===null?-1:(sort.value==='newest'?b.date-a.date:a.date-b.date)||a.i-b.i);
 let shown=0,n=0;
 ordered.forEach(({j,tag,search})=>{j.hidden=!(terms.every(t=>search.includes(t))&&(!category.value||tag===category.value));if(!j.hidden){shown++;n+=j.querySelectorAll('.photo').length}marker.before(j);const link=links.find(l=>l.getAttribute('href')==='#'+j.id);if(link){link.hidden=j.hidden;nav.append(link)}});
 status.textContent=shown?'顯示 '+shown+' / '+jobs.length+' 項工作 · '+n+' 張照片':'沒有符合的修繕紀錄，請更換關鍵字或清除篩選。';
}
input.addEventListener('input',apply);category.addEventListener('change',apply);sort.addEventListener('change',apply);
reset.addEventListener('click',()=>{input.value=category.value='';sort.value='original';apply();input.focus()});
expand.addEventListener('click',()=>{const details=jobs.filter(j=>!j.hidden).flatMap(j=>[...j.querySelectorAll('details')]);const open=details.some(d=>!d.open);details.forEach(d=>d.open=open);expand.textContent=open?'收合額外照片':'展開全部照片'});
apply(); const up=document.createElement('a');up.className='up-link';up.href='#';up.textContent='回到頁首';main.append(up);
const modal=document.querySelector('dialog');if(!modal)return;
const image=modal.querySelector('img'),caption=modal.querySelector('p'),position=modal.querySelector('.photo-position'),prev=modal.querySelector('.prev-photo'),next=modal.querySelector('.next-photo');
if(!image||!caption||!position||!prev||!next)return;
const stage=document.createElement('div');stage.className='viewer-stage';image.before(stage);stage.append(image);
const zoom=document.createElement('button');zoom.type='button';zoom.textContent='放大';zoom.setAttribute('aria-pressed','false');next.after(zoom);
const hint=document.createElement('div');hint.className='viewer-hint';hint.textContent='可使用左右方向鍵或左右滑動切換照片';modal.append(hint);
let photos=[],currentIndex=0,opener=null;
function zoomed(on){stage.classList.toggle('zoomed',on);zoom.textContent=on?'還原':'放大';zoom.setAttribute('aria-pressed',String(on));stage.scrollTop=stage.scrollLeft=0;}
function showPhoto(index){if(!photos.length)return;currentIndex=(index+photos.length)%photos.length;const p=photos[currentIndex];image.src=p.dataset.src;image.alt=p.dataset.caption||'修繕紀錄照片';caption.textContent=p.dataset.caption||'';position.textContent=(currentIndex+1)+' / '+photos.length;prev.disabled=next.disabled=photos.length<2;zoomed(false)}
jobs.forEach(j=>j.querySelectorAll('.photo').forEach(button=>button.addEventListener('click',()=>{photos=[...main.querySelectorAll('.job:not([hidden]) .photo')];opener=button;showPhoto(photos.indexOf(button));if(!modal.open)modal.showModal()})));
prev.addEventListener('click',()=>showPhoto(currentIndex-1));next.addEventListener('click',()=>showPhoto(currentIndex+1));zoom.addEventListener('click',()=>zoomed(!stage.classList.contains('zoomed')));
modal.querySelector('.close')?.addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{zoomed(false);opener?.focus({preventScroll:true})});
modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(currentIndex-1)}else if(e.key==='ArrowRight'){e.preventDefault();showPhoto(currentIndex+1)}});
let touch=null;stage.addEventListener('touchstart',e=>{touch=stage.classList.contains('zoomed')?null:{x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});stage.addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))showPhoto(currentIndex+(dx<0?1:-1))},{passive:true});stage.addEventListener('touchcancel',()=>touch=null);
})();