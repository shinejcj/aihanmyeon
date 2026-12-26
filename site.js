const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const tick=()=>{one('#clock').textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())+' KST'}
tick();setInterval(tick,30000)
one('#theme').onclick=()=>{const el=document.documentElement;el.dataset.mode=el.dataset.mode==='dark'?'light':'dark';save('theme',el.dataset.mode)}
const list=all('.headlines .row')
let idx=0
for(const el of all('[data-dir]'))el.onclick=()=>{
 idx=(idx+Number(el.dataset.dir)+list.length)%list.length
 one('#ticker').href=list[idx].href
 one('#ticker').textContent=list[idx].querySelector('h3').textContent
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
