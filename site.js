const $=s=>document.querySelector(s)
const video=$('.hero video')
if(video){
 const play=$('#play'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 video.muted=true
 function run(){
   if(!video.src)video.src='media/work/opening.mp4'
   video.play().catch(()=>play.textContent='Play motion')
 }
 play.onclick=()=>video.paused?run():video.pause()
 video.onplaying=()=>play.textContent='Pause motion'
 video.onpause=()=>play.textContent='Play motion'
 video.onerror=()=>play.hidden=true
 reduce.onchange=()=>{if(reduce.matches)video.pause()}
 if(!reduce.matches&&!navigator.connection?.saveData)run()
 const tabs=$('.tabs')
 tabs.hidden=false
 tabs.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  for(const b of tabs.children)b.setAttribute('aria-pressed',b===e.target)
  const cat=e.target.textContent
  for(const a of document.querySelectorAll('article'))a.hidden=cat!=='All'&&a.dataset.cat!==cat
 }
}
const box=$('dialog')
if(box){
 const imgs=[...document.querySelectorAll('.still img')]
 let current=0
 function openImage(i){
  current=(i+imgs.length)%imgs.length
  const img=imgs[current]
  $('dialog img').src=img.src
  $('dialog img').alt=img.alt
  if(!box.open)box.showModal()
 }
 imgs.forEach((img,i)=>img.parentElement.onclick=()=>openImage(i))
 $('#close').onclick=()=>box.close()
 $('#prev').onclick=()=>openImage(current-1)
 $('#next').onclick=()=>openImage(current+1)
 box.onkeydown=e=>{
  if(e.key==='ArrowRight')openImage(current+1)
  if(e.key==='ArrowLeft')openImage(current-1)
 }
}
