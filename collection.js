(() => {
'use strict'
const $ = (query, parent=document) => parent.querySelector(query)
const all = (query, parent=document) => [...parent.querySelectorAll(query)]
const mobile=matchMedia('(max-width:800px)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const slug=document.body.dataset.slug
const index=$('#titles'), trigger=$('#toggle'), album=$('.album'), film=$('.film')
const spreads=all('.spread'), cuts=all('.cut'), prints=all('.print')
const positions=all('.positions button')
const viewer=$('#viewer'), motion=$('#reel')
const layout=()=>album?.dataset.layout||'editorial'
const key='jc.7.'+slug
const url=new URL(location.href)
const firstVisit=performance.getEntriesByType('navigation')[0]?.type==='navigate'
const mod=(n,len)=>(n%len+len)%len
function saved(){
 try{return +sessionStorage.getItem(key)||0}catch{return 0}
}
function record(i){
 try{sessionStorage.setItem(key,String(i))}catch{}
}
function updateURL(i){
 const address=new URL(location.href)
 address.searchParams.delete('image')
 address.searchParams.delete('frame')
 if(i)address.searchParams.set('p',i+1);else address.searchParams.delete('p')
 try{history.replaceState(history.state,'',address)}catch{}
}
const shared=prints.find(a=>a.dataset.id===url.searchParams.get('frame'))
const requested=shared&&album?Number(shared.dataset.spread)+1:Number(url.searchParams.get('p'))
function enableCopy(button,resolve){
 let timer
 button.onclick=async()=>{
  const link=resolve()
  try{
   await navigator.clipboard.writeText(link)
   clearTimeout(timer)
   button.textContent='Copied'
   timer=setTimeout(()=>button.textContent='Copy link',1800)
  }catch{window.prompt('Copy this link',link)}
 }
}
function initial(length){
 const i=requested?requested-1:firstVisit?0:saved()
 return Number.isInteger(i)&&i>=0&&i<length?i:0
}
const ease='cubic-bezier(.22,.72,.22,1)'
function reveal(element,duration=300){
 if(reduced.matches||!element.animate)return
 element.animate([{opacity:.25},{opacity:1}],{duration,easing:ease})
}
function clickNav(event){
 return !event.ctrlKey&&!event.shiftKey&&!event.metaKey&&!event.altKey&&event.button===0
}
function toggleMenu(open){
 if(!trigger)return
 trigger.setAttribute('aria-expanded',open)
 $('main').inert=open
 document.documentElement.classList.toggle('choosing',open)
 if(open){
  const active=$('a[aria-current]',index)
  if(active.offsetTop+active.offsetHeight>index.clientHeight)index.scrollTop=active.offsetTop-index.clientHeight*.5
  reveal(index,200)
 }
}
if(trigger){
 trigger.onclick=()=>toggleMenu(trigger.getAttribute('aria-expanded')!=='true')
 mobile.addEventListener('change',()=>toggleMenu(false))
 index.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||!clickNav(e))return
  if(a.hasAttribute('aria-current')&&a.getAttribute('href')===slug+'.html'){
   e.preventDefault()
   if(trigger.getAttribute('aria-expanded')==='true'){toggleMenu(false);trigger.focus({preventScroll:true})}
   else window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
  }
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&trigger.getAttribute('aria-expanded')==='true'){
   toggleMenu(false);trigger.focus({preventScroll:true})
  }
 })
 window.addEventListener('pageshow',()=>toggleMenu(false))
}
function swipe(node,action,enabled=()=>true){
 let start=null
 node.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&enabled()?e.touches[0]:null
 },{passive:true})
 node.addEventListener('touchcancel',()=>{start=null},{passive:true})
 node.addEventListener('touchend',e=>{
  if(!start||!enabled())return
  const point=e.changedTouches[0], dx=start.clientX-point.clientX,dy=start.clientY-point.clientY
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.55))action(Math.sign(dx))
  start=null
 },{passive:true})
}
function bindArrows(node,step){
 $('.prev',node).onclick=()=>step(-1)
 $('.next',node).onclick=()=>step(1)
}
let current=initial(spreads.length||cuts.length), token=0
if(spreads.length||cuts.length){
 if(requested||firstVisit)record(current)
 else if(current)updateURL(current)
}

function shift(node,direction){
 if(reduced.matches||!node.animate)return
 node.animate([{transform:'translate3d('+(Math.sign(direction)*14)+'px,0,0)'},{transform:'none'}],{duration:330,easing:ease})
}
function sizeSteps(){
 if(!album||mobile.matches||layout()!=='editorial')return
 const turn=$('.turn',album)
 const art=$('.current .join',album)
 if(art)album.style.setProperty('--spread-width',art.offsetWidth+'px')
 $('.prev',album).disabled=current===0
 const last=current===spreads.length-1
 $('.next',album).setAttribute('aria-label',last?turn.textContent.trim():'Next spread')
 if(turn.offsetWidth)album.style.setProperty('--jump-width',turn.offsetWidth+24+'px')
}
const wall=$('.sheet,.cinema,.directory')
if(wall){
 const tiles=all('[data-owner]',wall),entries=all('a[data-project]',index)
 function clear(){
  wall.classList.remove('found')
  tiles.forEach(t=>t.classList.remove('subdued'))
  entries.forEach(a=>a.classList.remove('lit'))
 }
 function highlight(owner,byTitle){
  if(mobile.matches)return
  if(wall.classList.contains('directory')&&['classics','open-qualifiers','ape-squad-vs-envy'].includes(owner))owner='broadcast'
  const dim=(byTitle||wall.classList.contains('directory'))&&tiles.some(t=>t.dataset.owner===owner)
  wall.classList.toggle('found',dim)
  tiles.forEach(t=>t.classList.toggle('subdued',dim&&t.dataset.owner!==owner))
  entries.forEach(a=>a.classList.toggle('lit',!byTitle&&a.dataset.project===owner))
 }
 for(const el of [...entries,...tiles]){
  const light=()=>highlight(el.dataset.project||el.dataset.owner,!!el.dataset.project)
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')light()})
  el.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))light()})
  el.addEventListener('focusout',clear)
  el.addEventListener('pointerleave',clear)
 }
 mobile.addEventListener('change',clear)
 document.addEventListener('click',clear,true)
 const watch=all('.window video',wall)
 function still(v){
  v.pause()
  v.parentElement.classList.remove('playing')
 }
 for(const video of watch){
  const tile=video.parentElement
  function play(){
   if(reduced.matches||navigator.connection?.saveData||document.hidden)return
   watch.filter(v=>v!==video).forEach(still)
   if(!video.src)video.src=video.dataset.file
   video.muted=true
   video.play().catch(()=>{})
  }
  video.onplaying=()=>{if(!video.paused)tile.classList.add('playing')}
  tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')play()})
  tile.addEventListener('focus',()=>{if(tile.matches(':focus-visible'))play()})
  tile.addEventListener('blur',()=>still(video))
  tile.addEventListener('pointerleave',()=>still(video))
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)still(video)}).observe(tile)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)watch.forEach(still)})
 reduced.addEventListener('change',()=>watch.forEach(still))
 const bookmark=key+'.position'
 function saveRow(){
  try{sessionStorage.setItem(bookmark,JSON.stringify({y:scrollY,w:innerWidth,h:document.documentElement.scrollHeight}))}catch{}
 }
 window.addEventListener('pagehide',()=>{saveRow();clear();watch.forEach(still)})
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(a&&!a.classList.contains('print'))saveRow()
 },true)
 if(firstVisit){
  try{
   const previous=JSON.parse(sessionStorage.getItem(bookmark))
   if(previous&&previous.y>0){
    const restore=()=>scrollTo(0,innerWidth===previous.w?previous.y:previous.y*document.documentElement.scrollHeight/previous.h)
    requestAnimationFrame(restore)
   }
  }catch{}
 }
}

function prepare(i){
 if(!spreads.length)return
 for(const img of all('img',spreads[mod(i,spreads.length)]))img.loading='eager'
}
function showSpread(i,instant=false){
 const next=spreads[i]
 if(!next)return
 spreads.forEach(s=>s.classList.toggle('current',s===next))
 positions.forEach((button,n)=>{
  if(n===i)button.setAttribute('aria-current','step')
  else button.removeAttribute('aria-current')
 })
 prepare(i)
 sizeSteps()
 if(!instant){
  reveal(next)
  record(i)
  updateURL(i)
 }
 $('#announce').textContent=$('figcaption',next).innerText.replaceAll('\n',' ')
}
async function pageBy(step){
 if(!step||mobile.matches||viewer.open||layout()!=='editorial')return
 if(current+step>=spreads.length){
  if(!spreads.at(-1).classList.contains('current'))return
  $('.turn',album).click()
  return
 }
 if(current+step<0)return
 current+=step
 const i=current,id=++token
 prepare(i)
 const ready=all('img',spreads[i]).map(img=>img.decode().catch(()=>{}))
 await Promise.all(ready)
 if(token===id){showSpread(i);shift(spreads[i],step);prepare(i+Math.sign(step))}
}
if(album){
 const switches=all('[data-layout]', $('.editions'))
 function changeMode(mode,restore=false){
  if(!switches.some(b=>b.dataset.layout===mode))mode='editorial'
  album.dataset.layout=mode
  for(const print of prints){
   const img=$('img',print)
   // Use the light contact prints for grid browsing. Already decoded pictures can stay.
   if(mode==='grid'&&!img.naturalWidth)img.src='media/prints/'+print.dataset.id+'.webp'
   if(mode!=='grid'&&img.src!==print.href)img.src=print.href
  }
  switches.forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===mode))
  if(restore)return
  const path=new URL(location.href)
  if(mode==='editorial')path.searchParams.delete('layout')
  else path.searchParams.set('layout',mode)
  history.replaceState(history.state,'',path)
  showSpread(current,true)
  if(mode==='editorial'&&current>0&&mobile.matches)spreads[current].scrollIntoView({block:'start'})
  reveal(album,260)
 }
 changeMode(url.searchParams.get('layout'),true)
 switches.forEach(b=>b.onclick=()=>changeMode(b.dataset.layout))
 showSpread(current,true)
 document.fonts.ready.then(sizeSteps)
 window.addEventListener('resize',sizeSteps)
 bindArrows(album,pageBy)
 // Keep the same click point when the next spread has a wider crop.
 const edges=$('.steps',album)
 let repeat
 function releaseEdge(e){
  if(!repeat)return
  if(e?.type==='pointermove'&&Math.hypot(e.clientX-repeat.x,e.clientY-repeat.y)<9)return
  repeat.button.style.minWidth=''
  repeat=null
 }
 edges.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||!e.detail||(e.pointerType&&e.pointerType!=='mouse'))return
  releaseEdge()
  const bounds=edges.getBoundingClientRect()
  const reach=button.classList.contains('prev')?e.clientX-bounds.left:bounds.right-e.clientX
  button.style.minWidth=Math.min(reach+10,bounds.width*.45)+'px'
  repeat={button,x:e.clientX,y:e.clientY}
 })
 for(const type of ['pointermove','keydown','blur','resize','scroll'])window.addEventListener(type,releaseEdge,{passive:true})
 positions.forEach((button,i)=>{
  button.onclick=()=>pageBy(i-current)
  button.addEventListener('pointerenter',()=>{if(!navigator.connection?.saveData)prepare(i)})
 })
 swipe(album,pageBy,()=>!mobile.matches)
 const scrollToSaved=isFirst=>{
  const region=spreads[current]
  const image=isFirst&&shared||isFirst&&region&&all('.print',region).find(a=>a.dataset.id===url.searchParams.get('image'))
  if(image||current>0&&region)(image||region).scrollIntoView({block:'start',behavior:'instant'})
 }
 function enterLayout(isFirst){
  if(mobile.matches||layout()!=='editorial'){
   if(isFirst&&!firstVisit)return
   requestAnimationFrame(()=>scrollToSaved(isFirst))
  }else{
   showSpread(current,true)
   if(!isFirst)scrollTo(0,0)
  }
 }
 mobile.addEventListener('change',()=>enterLayout(false))
 enterLayout(true)
 let ticket=0
 window.addEventListener('scroll',()=>{
  if(!mobile.matches||ticket||viewer.open||layout()!=='editorial')return
  ticket=requestAnimationFrame(()=>{
   ticket=0
   const i=spreads.findLastIndex(s=>s.getBoundingClientRect().top<innerHeight*.52)
   if(i>=0&&current!==i){current=i;record(i);updateURL(i)}
  })
 },{passive:true})
 window.addEventListener('load',()=>{if(!mobile.matches)prepare(current+1)},{once:true})
}
// A single image viewer for the overview and the spreads. The gallery remains in place.
if(viewer){
 const mat=$('.mat',viewer), img=$('img',mat), zoom=$('.magnify',viewer)
 const origin=$('#origin',viewer), readout=$('.number',viewer)
 enableCopy($('.share',viewer),()=>{
  const address=new URL(location.pathname,location.href)
  const meta=prints[active].dataset
  if(album)address.searchParams.set('p',Number(meta.spread)+1)
  address.searchParams.set('frame',meta.id)
  return address.href
 })
 let active=0,opened=0,scale=1,x=0,y=0,grab,dragged=false,version=0
 function apply(animate=false){
  const bx=Math.max(0,(img.offsetWidth*scale-mat.clientWidth)/2)
  const by=Math.max(0,(img.offsetHeight*scale-mat.clientHeight)/2)
  x=Math.min(bx,Math.max(-bx,x));y=Math.min(by,Math.max(-by,y))
  img.style.transition=animate&&!reduced.matches?'transform .35s '+ease:'none'
  img.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
  mat.classList.toggle('zoomed',scale>1)
  zoom.setAttribute('aria-pressed',scale>1)
  zoom.setAttribute('aria-label',scale>1?'Zoom out':'Zoom in')
 }
 function reset(){x=y=0;scale=1;grab=null;dragged=false;apply()}
 function magnify(point){
  img.getAnimations().forEach(a=>a.cancel())
  if(scale>1){scale=1;x=y=0}
  else{
   const rect=img.getBoundingClientRect()
   scale=Math.min(3.4,Math.max(2,innerWidth*1.12/Math.max(1,rect.width)))
   if(point){
    x=(rect.left+rect.width*.5-point.clientX)*(scale-1)
    y=(rect.top+rect.height*.5-point.clientY)*(scale-1)
   }
  }
  apply(true)
 }

 let idle
 function wake(){
  clearTimeout(idle)
  viewer.classList.remove('resting')
  if(!reduced.matches&&matchMedia('(hover:hover)').matches){
   idle=setTimeout(()=>{if(viewer.open)viewer.classList.add('resting')},2400)
  }
 }
 for(const type of ['pointermove','pointerdown','keydown','focusin'])viewer.addEventListener(type,wake,{passive:true})
 // Match the visible portion of a thumbnail with the same area of the uncropped print.
 function expand(link){
  if(reduced.matches||!img.animate)return
  const source=link.getBoundingClientRect(),original=$('img',link)
  const ratio=Number(original.getAttribute('width'))/Number(original.getAttribute('height'))
  const box=mat.getBoundingClientRect()
  const width=Math.min(box.width-(mobile.matches?0:innerWidth*.083),box.height*ratio,+original.getAttribute('width'))
  const height=width/ratio
  if(!width||!height||source.bottom<0||source.top>innerHeight)return
  img.style.width=width+'px'
  img.style.aspectRatio=String(ratio)
  const from=Math.max(source.width/width,source.height/height)
  const [cx,cy]=getComputedStyle(original).objectPosition.split(' ').map(p=>parseFloat(p)/100)
  const dx=(width*from-source.width),dy=(height*from-source.height)
  const x=source.x+source.width*.5+dx*(.5-cx)-box.x-box.width*.5
  const y=source.y+source.height*.5+dy*(.5-cy)-box.y-box.height*.5
  const inset=[dy*cy,dx*(1-cx),dy*(1-cy),dx*cx].map(n=>Math.max(0,n/from)+'px').join(' ')
  img.animate([
   {transform:'translate3d('+x+'px,'+y+'px,0) scale('+from+')',clipPath:'inset('+inset+')'},
   {transform:'none',clipPath:'inset(0px)'}
  ],{duration:410,easing:'cubic-bezier(.18,.7,.2,1)'})
 }

 function framePath(n){
  const loc=new URL(location.href)
  loc.searchParams.delete('image')
  loc.searchParams.set('frame',prints[n].dataset.id)
  if(album)loc.searchParams.set('p',Number(prints[n].dataset.spread)+1)
  return loc
 }
 function display(n){
  img.getAnimations().forEach(a=>a.cancel())
  img.style.width="";img.style.aspectRatio=""
  active=mod(n,prints.length)
  const link=prints[active],meta=link.dataset
  if(viewer.open)try{history.replaceState(history.state,'',framePath(active))}catch{}
  $('.share',viewer).textContent='Copy link'
  const alt=$('img',link).alt
  img.style.setProperty('--frame','frame-'+meta.id)
  $('#vtitle').textContent=slug==='paintings'?alt:meta.title
  readout.textContent=(active+1)+' / '+prints.length
  $('.sr',mat).textContent=alt+', '+(active+1)+' of '+prints.length
  origin.replaceChildren()
  if(slug==='archive'){
   const jump=document.createElement('a')
   jump.href=meta.owner+'.html?p='+(Number(meta.spread)+1)+'&image='+meta.id
   jump.textContent='View series '
   jump.append($('header .out').cloneNode(true))
   origin.append(jump)
  }else if(album&&active===prints.length-1){
   const next=$(".turn",album).cloneNode(true)
   next.setAttribute("aria-label",next.textContent.trim())
   origin.append(next)
  }
  reset()
  const request=++version
  const full=new Image()
  full.src=link.href
  img.alt=alt
  img.src=$('img',link).currentSrc||$('img',link).src
  full.decode().then(()=>{
   if(request===version&&viewer.open){img.src=full.src;apply()}
  }).catch(()=>{})
  reveal(img,240)
  if(!navigator.connection?.saveData){const preload=new Image();preload.src=prints[mod(active+1,prints.length)].href}
 }
 function move(step){
  display(active+step)
  shift(mat,step)
  wake()
 }
 function dismiss(){
  if(!viewer.open)return
  const link=prints[active],box=link.getBoundingClientRect(),rect=img.getBoundingClientRect()
  if(reduced.matches||scale!==1||!img.animate||!rect.width||!box.width||box.top<0||box.bottom>innerHeight){
   viewer.close();return
  }
  if(viewer.classList.contains('leaving'))return
  viewer.classList.add('leaving')
  const factor=Math.max(box.width/rect.width,box.height/rect.height)
  const dx=box.left+box.width/2-rect.left-rect.width/2,dy=box.top+box.height/2-rect.top-rect.height/2
  const clipX=(rect.width-box.width/factor)*.5,clipY=(rect.height-box.height/factor)*.5
  const out=img.animate([{transform:'none',clipPath:'inset(0)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+factor+')',clipPath:'inset('+clipY+'px '+clipX+'px)'}],{duration:235,easing:ease,fill:'forwards'})
  viewer.animate([{opacity:1},{opacity:0}],{duration:235,easing:'ease-in',fill:'forwards'})
  out.finished.then(()=>{if(viewer.open)viewer.close()}).catch(()=>{})
 }
 prints.forEach((link,n)=>link.addEventListener('click',e=>{
  if(!clickNav(e))return
  e.preventDefault()
  token++
  if(album)current=+link.dataset.spread
  try{history.pushState({lightbox:true},'',framePath(n))}catch{}
  opened=n;viewer.showModal();display(n);expand(link);wake()
 }))
 addEventListener('popstate',()=>{
  const f=new URL(location.href).searchParams.get('frame')
  const n=prints.findIndex(a=>a.dataset.id===f)
  if(n===-1){
   if(viewer.open)viewer.close()
   else if(album&&!mobile.matches)updateURL(current)
   return
  }
  if(!viewer.open){opened=n;viewer.showModal()}
  display(n);wake()
 })
 if(shared){
  opened=prints.indexOf(shared)
  shared.focus({preventScroll:true})
  viewer.showModal();display(opened);wake()
 }
 bindArrows(viewer,move)
 swipe(mat,move,()=>scale===1)
 $('.close',viewer).onclick=dismiss
 mat.onclick=e=>{
  if(dragged){dragged=false;return}
  if(mobile.matches&&scale===1){
   const side=Math.max(52,mat.clientWidth*.20)
   if(e.clientX<side||e.clientX>mat.clientWidth-side)return move(e.clientX<side?-1:1)
  }
  if(e.target===img)magnify(e);else dismiss()
 }
 zoom.onclick=()=>magnify()
 img.onpointerdown=e=>{
  dragged=false
  if(scale===1||e.button!==0)return
  img.setPointerCapture(e.pointerId)
  grab={x,y,ax:e.clientX,ay:e.clientY}
 }
 img.onpointermove=e=>{
  if(!grab)return
  const dx=e.clientX-grab.ax,dy=e.clientY-grab.ay
  if(Math.abs(dx)+Math.abs(dy)<4&&!dragged)return
  dragged=true;x=grab.x+dx;y=grab.y+dy;apply()
 }
 img.onlostpointercapture=()=>{grab=null}
 img.ondragstart=e=>e.preventDefault()
 window.addEventListener('resize',()=>{if(viewer.open){img.style.width="";img.style.aspectRatio="";reset()}})
 viewer.onclose=()=>{
  const back=history.state?.lightbox
  if(back)history.back()
  else if(new URL(location.href).searchParams.has('frame'))updateURL(album?+prints[active].dataset.spread:0)
  viewer.classList.remove('leaving')
  viewer.getAnimations().forEach(a=>a.cancel())
  img.getAnimations().forEach(a=>a.cancel())
  clearTimeout(idle);version++;reset();img.removeAttribute('src')
  viewer.classList.remove('resting')
  if(album){
   const target=+prints[active].dataset.spread
   if(target!==current){
    current=target;showSpread(target,!!back)
   }
  }
  if(opened!==active){
   const link=prints[active]
   link.focus({preventScroll:true})
   if(mobile.matches||!album||layout()!=='editorial')link.scrollIntoView({block:'nearest',behavior:'instant'})
  }
 }
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||document.documentElement.classList.contains('choosing')||viewer.classList.contains('leaving'))return
  const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
  if(step&&(viewer.open||album&&!mobile.matches&&layout()==='editorial')){
   e.preventDefault()
   if(viewer.open)move(step)
   else if(!e.repeat||current!==spreads.length-1)pageBy(step)
  }
  if(viewer.open&&(e.key==='+'||e.key==='='||e.key==='-')&&!e.repeat){
   if((scale>1)===(e.key==='-'))magnify()
  }
 })
}
if(film){
 enableCopy($('.share',film),()=>new URL(location.pathname,location.href).href)
 for(const cut of cuts){
  const button=$('.action',cut),player=$('video',cut)
  if(player){
   const poster=$('.screen-play',cut)
   const noun=slug==='showreel'?'reel':'clip'
   player.defaultMuted=player.muted=player.playsInline=player.loop=true
   const scrub=$('.scrub',cut),full=$('.fullscreen',cut)
   const seekLabel=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
   const progress=()=>{
    if(!Number.isFinite(player.duration)||!player.duration)return
    scrub.value=player.currentTime
    scrub.style.setProperty('--played',100*player.currentTime/player.duration+'%')
    scrub.setAttribute('aria-valuetext',seekLabel(player.currentTime)+' of '+seekLabel(player.duration))
   }
   player.controls=false
   player.addEventListener('loadedmetadata',()=>{
    scrub.max=player.duration
    scrub.hidden=false
    full.hidden=!(document.fullscreenEnabled&&player.requestFullscreen||player.webkitEnterFullscreen)
    progress()
   })
   player.addEventListener('timeupdate',progress)
   scrub.oninput=()=>{player.currentTime=+scrub.value;progress()}
   // Keep familiar native playback controls when the film fills the screen.
   full.onclick=async()=>{
    try{
     player.controls=true
     if(document.fullscreenEnabled&&player.requestFullscreen)await player.requestFullscreen()
     else player.webkitEnterFullscreen()
    }catch{player.controls=false}
   }
   document.addEventListener('fullscreenchange',()=>{player.controls=document.fullscreenElement===player})
   player.addEventListener('webkitendfullscreen',()=>{player.controls=false})
   const sync=()=>{
    poster.hidden=!player.paused||(!player.ended&&player.currentTime>.01)
    poster.classList.toggle('ready',player.paused)
    button.textContent=(player.paused?'Play ':'Pause ')+noun
    button.setAttribute('aria-label',button.textContent)
   }
   player.onplaying=player.onpause=player.onended=sync
   const play=()=>player.play().catch(sync)
   poster.onclick=button.onclick=()=>player.paused?play():player.pause()
   player.addEventListener('click',()=>{if(!player.controls)button.click()})
   document.addEventListener('keydown',e=>{
    if(!document.querySelector('dialog[open]')&&e.code==='Space'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&
       !e.target.closest('a,button,input,video')&&!document.fullscreenElement&&trigger?.getAttribute('aria-expanded')!=='true'){
     e.preventDefault()
     button.click()
    }
   })
   // Muted playback is optional for browsers with autoplay or data restrictions.
   if(!reduced.matches&&!navigator.connection?.saveData)play()
   else sync()
   reduced.addEventListener('change',()=>{if(reduced.matches)player.pause()})
   const links=all('.film-index a',film),active=links.findIndex(a=>a.hasAttribute('aria-current'))
   if(active>=0){
    document.addEventListener('keydown',e=>{
     if(document.querySelector('dialog[open]')||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target===player||e.target===scrub||
       document.fullscreenElement||trigger?.getAttribute('aria-expanded')==='true')return
     const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
     if(step){e.preventDefault();links[mod(active+step,links.length)].click()}
    })
    links[active].addEventListener('click',e=>{
     if(!clickNav(e))return
     e.preventDefault()
     player.currentTime=0
     play()
    })
   }
  }else{
   const poster=$('.poster',cut)
   const image=$('img',poster)
   image.onerror=()=>{image.hidden=true}
   if(image.complete&&!image.naturalWidth)image.hidden=true
   const launch=e=>{
    if(!clickNav(e)||location.protocol==='file:')return
    e.preventDefault()
    const iframe=document.createElement('iframe')
    iframe.title=poster.getAttribute('aria-label')
    iframe.referrerPolicy='strict-origin-when-cross-origin'
    iframe.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
    iframe.src='https://www.youtube-nocookie.com/embed/'+poster.dataset.film+'?autoplay=1'
    poster.hidden=true;button.hidden=true;cut.classList.add('started')
    $('.screen',cut).append(iframe)
   }
   button.onclick=poster.onclick=launch
  }
 }

}
if(motion){
 const player=$('video',motion)
 $('.preview').onclick=e=>{
  if(!clickNav(e))return
  e.preventDefault();motion.showModal();player.play().catch(()=>player.focus())
 }
 $('.close',motion).onclick=()=>motion.close()
 motion.onclick=e=>{if(e.target===motion)motion.close()}
 motion.onclose=()=>player.pause()
}
if($('#copy')){
 $('#copy').onclick=async()=>{
  const email=$('.address a'),note=$('#confirmation')
  try{
   await navigator.clipboard.writeText(email.textContent.trim())
   note.textContent='Email address copied.'
  }catch{
   getSelection().selectAllChildren(email)
   note.textContent='Address selected. Use Copy to save it.'
  }
 }
}
document.documentElement.classList.add('enhanced')
if(album)sizeSteps()
})()
