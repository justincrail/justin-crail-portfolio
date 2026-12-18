// Work only. All films, image sequences and project links still work without scripting.
(()=>{
'use strict'
const $=(q,el=document)=>el.querySelector(q),all=(q,el=document)=>Array.from(el.querySelectorAll(q))
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:800px)')
const screen=$('.cut .screen'),film=screen&&$('video',screen)
const timeline=$('.chapters')
if(timeline){
 const shots=all('.track button'),links=all('#related-films a'),now=$('.now'),counter=$('.elapsed')
 const ids=new Map(links.map(a=>[a.dataset.id,a]))
 const track=$('.track')
 let last=-1,pinned=false,manual=0,task
 function paint(){
  const time=film.currentTime
  const i=Math.max(0,shots.findLastIndex(b=>+b.dataset.start<=time+.001))
  counter.textContent='00:'+String(Math.floor(time)).padStart(2,'0')
  if(i===last)return
  const item=shots[i],a=ids.get(item.dataset.id)
  shots[last]?.removeAttribute('aria-current')
  item.setAttribute('aria-current','true')
  if(Date.now()>manual&&(!matchMedia('(hover:hover)').matches||!track.matches(':hover,:focus-within'))&&track.scrollWidth>track.clientWidth){
   const x=item.offsetLeft-track.scrollLeft
   if(x<0||x+item.offsetWidth>track.clientWidth)
    track.scrollTo({left:item.offsetLeft-track.clientWidth*.36,behavior:reduce.matches?'instant':'smooth'})
  }
  if(!pinned){
   now.href=a.href
   $('b',now).textContent=a.textContent
   $('span',now).textContent=a.dataset.credit
  }
  last=i
 }
 function loop(){paint();if(!film.paused)task=requestAnimationFrame(loop)}
 film.addEventListener('playing',()=>{cancelAnimationFrame(task);loop()})
 film.addEventListener('pause',()=>{cancelAnimationFrame(task);paint()})
 film.addEventListener('seeked',paint)
 film.addEventListener('timeupdate',paint)
 for(const type of ['pointerdown','touchstart','wheel'])track.addEventListener(type,()=>{manual=Date.now()+3800},{passive:true})
 for(const b of shots){
  const name=ids.get(b.dataset.id).textContent
  b.title=name
  b.onclick=()=>{
   const jump=()=>{film.currentTime=+b.dataset.start+.01;pinned=false;last=-1;paint()}
   if(film.readyState)jump()
   else film.addEventListener('loadedmetadata',jump,{once:true})
   film.play().catch(()=>{})
  }
 }
 const lock=()=>{pinned=true}
 const release=()=>{if(!now.matches(':hover,:focus-visible')){pinned=false;last=-1;paint()}}
 now.onpointerenter=e=>{if(e.pointerType==='mouse')lock()}
 now.onfocus=lock;now.onblur=release;now.onpointerleave=release
 const list=$('.reel-list'),nav=$('#related-films')
 list.onclick=()=>{
  nav.hidden=!nav.hidden
  list.setAttribute('aria-expanded',!nav.hidden)
  if(!nav.hidden)nav.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})
 }
 paint()
}
const wall=$('.sheet')
if(wall){
 const buttons=all('[data-layout]'),links=all('.print',wall)
 function use(mode,init=false){
  const editorial=mode==='editorial'
  wall.dataset.layout=editorial?'editorial':'grid'
  for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.layout===wall.dataset.layout)
  if(editorial)for(const a of links){
   const img=$('img',a)
   if(!img.complete)img.loading='lazy'
   if(img.src!==a.href)img.src=a.href
  }
  if(!init){
   const url=new URL(location.href)
   if(editorial)url.searchParams.set('layout',mode)
   else url.searchParams.delete('layout')
   history.replaceState(history.state,'',url)
   if(!reduce.matches)wall.animate([{opacity:.3},{opacity:1}],{duration:260})
  }
 }
 buttons.forEach(b=>b.onclick=()=>use(b.dataset.layout))
 use(new URL(location.href).searchParams.get('layout'),true)
}
// Keep the approved print visible while its high-resolution counterpart loads.
const observer=new IntersectionObserver(entries=>{
 for(const {target:img,isIntersecting} of entries){
  if(!isIntersecting)continue
  observer.unobserve(img)
  if(img.complete||img.src.includes('/prints/'))continue
  const a=img.parentElement
  a.style.backgroundImage='url("media/prints/'+a.dataset.id+'.webp")'
  img.addEventListener('load',()=>{
   if(!reduce.matches)img.animate([{opacity:.05},{opacity:1}],{duration:280})
   setTimeout(()=>a.style.backgroundImage='',300)
  },{once:true})
 }
},{rootMargin:'300px'})
for(const img of all('.join .print img'))observer.observe(img)
if(film){
 const wide=matchMedia('(orientation:landscape) and (max-height:520px) and (max-width:1100px)')
 function settle(){
  if(document.querySelector('dialog[open]')||document.fullscreenElement)return
  const pos=screen.getBoundingClientRect()
  if(pos.bottom<0||pos.top>innerHeight)return
  requestAnimationFrame(()=>{
   if(wide.matches)screen.scrollIntoView({block:'start',behavior:'instant'})
   else if(pos.top<=20)scrollTo(0,0)
  })
 }
 wide.addEventListener('change',settle)
 if(wide.matches&&!location.hash)settle()
 const links=all('.film-index a')
 const which=links.findIndex(a=>a.hasAttribute('aria-current'))
 if(which>=0){
  let start
  screen.addEventListener('touchstart',e=>{
   start=e.touches.length===1&&!e.target.closest('input')&&!film.controls?e.touches[0]:null
  },{passive:true})
  screen.addEventListener('touchcancel',()=>start=null)
  screen.addEventListener('touchend',e=>{
   if(!start)return
   const t=e.changedTouches[0],dx=start.clientX-t.clientX,dy=start.clientY-t.clientY
   start=null
   if(Math.abs(dx)<Math.max(45,Math.abs(dy)*1.65))return
   if(e.cancelable)e.preventDefault()
   links[(which+Math.sign(dx)+links.length)%links.length].click()
  },{passive:false})
 }
 const full=$('#fullfilm')
 if(full){
  const v=$('video',full),open=$('.full-cut')
  let resume=false
  open.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   resume=!film.paused;film.pause();full.showModal()
   v.play().catch(()=>v.focus())
  }
  $('.close',full).onclick=()=>full.close()
  full.onclick=e=>{if(e.target===full)full.close()}
  full.onclose=()=>{v.pause();if(resume)film.play().catch(()=>{})}
 }
 let resumePreview=false
 const viewer=$('#viewer')
 if(viewer)new MutationObserver(()=>{
  if(viewer.open){resumePreview=!film.paused;film.pause()}
  else if(resumePreview)film.play().catch(()=>{})
 }).observe(viewer,{attributes:true,attributeFilter:['open']})
}
const live=$('.air-play')
if(live){
 const v=$('.air-motion')
 const sync=()=>{
  live.textContent=v.paused?'Play broadcast excerpt':'Pause excerpt'
  live.setAttribute('aria-pressed',!v.paused)
  v.classList.toggle('rolling',!v.paused||v.currentTime>0)
 }
 let enabled=!reduce.matches&&!navigator.connection?.saveData,inView=false
 const update=()=>{if(inView&&enabled&&!document.hidden)v.play().catch(sync);else v.pause()}
 live.onclick=()=>{enabled=v.paused;update()}
 // Match the still opened in the viewer to the current cut of the live program.
 v.parentElement.addEventListener('click',e=>{
  if(v.paused||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const index=Math.min(2,Math.floor(v.currentTime/3))
  if(index){e.preventDefault();e.stopImmediatePropagation();all('.case .strip .print')[index].click()}
 },true)
 const box=$('#viewer')
 if(box)new MutationObserver(()=>{
  if(box.open)v.pause()
  else update()
 }).observe(box,{attributes:true,attributeFilter:['open']})
 v.onplaying=v.onpause=sync
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update()},{threshold:.28}).observe(v)
 document.addEventListener('visibilitychange',update)
 reduce.addEventListener('change',()=>{if(reduce.matches){enabled=false;update()}})
}
// Reclaim the mobile viewport while reading. Never hide a focused control.
let anchor=scrollY
function restore(){document.documentElement.classList.remove('reading');anchor=scrollY}
addEventListener('scroll',()=>{
 const y=scrollY
 if(!phone.matches||y<55||document.querySelector('dialog[open],#toggle[aria-expanded=true],header :focus-visible,#collections :focus-visible'))return restore()
 if(Math.abs(y-anchor)>13){document.documentElement.classList.toggle('reading',y>anchor);anchor=y}
},{passive:true})
addEventListener('resize',restore)
addEventListener('pageshow',restore)
document.addEventListener('focusin',e=>{if(e.target.closest('header,#collections'))restore()})
// A small pull at the edge of a link, with the hit area kept in place.
const fine=matchMedia('(hover:hover) and (pointer:fine)')
for(const a of all('header nav a, .identity, .turn, .reel-link,.directory-link,.related-row')){
 const sign=a.matches('.identity')?$('img',a):$('svg',a)
 if(!sign&&!a.matches('header nav a'))continue
 const mark=sign||a
 a.addEventListener('pointermove',e=>{
  if(reduce.matches||!fine.matches||e.pointerType!=='mouse')return
  const b=a.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5
  mark.style.translate=x*(sign?9:4)+'px '+y*(sign?7:4)+'px'
  if(a.matches('.identity'))mark.style.rotate=(x*34)+'deg'
 })
 const release=()=>{mark.style.translate='';mark.style.rotate=''}
 a.addEventListener('pointerleave',release)
 a.addEventListener('click',release)
}
const badge=$('.identity')
badge.addEventListener('pointerdown',()=>{
 if(!reduce.matches)$('img',badge).animate([{transform:'scale(1)'},{transform:'translateY(5px) rotate(-20deg) scale(.92)'},{transform:'none'}],{duration:350})
})
})()
