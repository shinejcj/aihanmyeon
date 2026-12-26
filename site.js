const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const tick=()=>{one('#clock').textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())+' KST'}
tick();setInterval(tick,30000)
one('#theme').onclick=()=>{const el=document.documentElement;el.dataset.mode=el.dataset.mode==='dark'?'light':'dark';save('theme',el.dataset.mode)}
function rotate(nodes,active){
 nodes.forEach((el,n)=>el.hidden=n!==active)
}
if(one('.stage')){
 let slide=0,idx=0
 const panels=all('[data-cover]'),buttons=all('[data-select]'),news=all('.moving')
 function show(n){
  slide=(panels.length+n)%panels.length
  rotate(panels,slide)
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===slide)))
 }
 all('[data-turn]').forEach(b=>b.onclick=()=>show(slide+Number(b.dataset.turn)))
 buttons.forEach((b,n)=>b.onclick=()=>show(n))
 all('[data-move]').forEach(b=>b.onclick=()=>{idx=(idx+Number(b.dataset.move)+news.length)%news.length;rotate(news,idx)})
 const box=one('.show')
 let x,y
 box.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 box.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)show(slide+(dx<0?1:-1))
 }
 box.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(slide+(e.key==='ArrowLeft'?-1:1));buttons[slide].focus()}}
}
if(one('#ranking')){
 fetch(document.body.dataset.root+'models.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
 function show(mode){
 const hot=mode==='trending'
 const items=data[mode].slice(0,5).map(i=>{
 const li=document.createElement('li'),a=document.createElement('a'),name=document.createElement('span'),value=document.createElement('small')
 if(!i.url.startsWith('https://huggingface.co/'))throw Error()
 a.href=i.url;name.textContent=i.name;a.title=i.id;value.textContent=hot?i.trendingScore+'점':Math.round(i.downloads/10000).toLocaleString()+'만'
 a.append(name,value);li.append(a);return li
 })
 if(!items.length)return
 one('#ranking').replaceChildren(...items)
 one('#basis').textContent=(hot?'HF 트렌딩 점수':'HF 최근 30일 다운로드')+' · '+data.date
 for(const btn of all('[data-list]'))btn.setAttribute('aria-pressed',String(btn.dataset.list===mode))
 }
 show('popular')
 for(const btn of all('[data-list]'))btn.onclick=()=>show(btn.dataset.list)
 }).catch(()=>{one('[data-list=trending]').disabled=true;one('#basis').append(' · 저장본')})
}
const form=one('form[role=search]')
if(form){
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
 const filter=()=>{
 const q=norm(form.elements.q.value)
 for(const r of all('#results .row'))r.hidden=!norm(r.textContent+r.dataset.text+r.dataset.tags).includes(q)
 one('#empty').hidden=!!one('#results .row:not([hidden])')
 }
 form.elements.q.value=new URLSearchParams(location.search).get('q')||''
 form.oninput=filter;filter()
}
if(one('#prefs')){
 const rows=all('#results .row'),fields=all('#prefs input')
 let selected=[]
 try{selected=JSON.parse(localStorage.getItem('prefs')||'[]')}catch{}
 fields.forEach(f=>f.checked=selected.includes(f.value))
 const sort=()=>{
 const choices=fields.filter(f=>f.checked).map(f=>f.value)
 save('prefs',JSON.stringify(choices))
 const score=r=>choices.filter(c=>r.dataset.tags.includes(c)).length
 one('#results').replaceChildren(...rows.slice().sort((a,b)=>score(b)-score(a)))
 }
 one('#prefs').onchange=sort;one('#clear').onclick=()=>{fields.forEach(f=>f.checked=false);sort()};sort()
}
