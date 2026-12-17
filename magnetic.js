// Measure the static lockup, then move just the figure. Never chase its animated bounds.
(() => {
 const anchor = document.querySelector('main h1')
 const mark = anchor.querySelector('.falling-man')
 const link = anchor.querySelector('.man-link')
 let drop=null
 const still = matchMedia('(prefers-reduced-motion: reduce)')
 let x=0,y=0,z=0, vx=0,vy=0,vz=0, tx=0,ty=0,tz=0
 let frame=0, last=0, held=false, bounds
 function animate(now) {
  const dt=Math.min((now-last)/1000, .032)
  last=now
  // Integrate in small steps so the spring feels the same across refresh rates.
  const count=Math.max(1,Math.ceil(dt*120)), step=dt/count
  for(let i=0;i<count;i++){
   vx+=((tx-x)*190-20*vx)*step
   vy+=((ty-y)*190-20*vy)*step
   vz+=((tz-z)*240-21*vz)*step
   x+=vx*step; y+=vy*step; z+=vz*step
  }
  const resting=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tz-z)+
    (Math.abs(vx)+Math.abs(vy)+Math.abs(vz))*.05 < .018
  if(resting){x=tx;y=ty;z=tz;vx=vy=vz=0}
  mark.style.transform=x||y||z
    ? 'translate3d('+x+'px,'+y+'px,0) rotate('+(x*.16-y*.1)+'deg) scale('+(1+z*.001)+')'
    : ''
  frame=resting?0:requestAnimationFrame(animate)
 }
 function start(){
  if(drop||frame||still.matches||document.hidden)return
  last=performance.now()
  frame=requestAnimationFrame(animate)
 }
 function home(){
  held=false
  if(tx||ty||tz){tx=ty=tz=0; start()}
 }
 function stop(){
  cancelAnimationFrame(frame)
  x=y=z=vx=vy=vz=tx=ty=tz=frame=0
  held=false;bounds=null;mark.style.transform=''
 }
 function follow(e){
  if(drop||still.matches||!e.isPrimary||e.pointerType==='touch'&&!held)return
  if(e.target.closest('a:not(.man-link),button,header'))return home()
  bounds ||= anchor.getBoundingClientRect()
  const dx=e.clientX-bounds.x-bounds.width*.1608,dy=e.clientY-bounds.y-bounds.height*.474
  const r=Math.hypot(dx/Math.max(bounds.width*.89,innerWidth*.4),dy/Math.max(bounds.height*1.8,innerHeight*.46))
  if(r>=1.1)return home()
  const k=Math.min(1,(1.1-r)/.65)
  const weight=k*k*(3-2*k)
  // Leave room for the nearest letter on the right, with more travel into open space.
  tx=Math.tanh(dx/(bounds.width*.19))*bounds.width*(dx>0 ? .011 : .074)*weight
  ty=Math.tanh(dy/(bounds.height*.66))*Math.min(39,bounds.height*.23,innerHeight*.065)*weight
  tz=(held?-65:link.contains(e.target)?65:20)*weight
  start()
 }
 // Release from the exact pose of the spring. Sample gravity in screen space
 // so even a short landscape screen clears the entire rotating figure.
 link.addEventListener('click',e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||still.matches||!mark.animate)return
  e.preventDefault()
  if(drop)return
  cancelAnimationFrame(frame)
  frame=0
  const box=anchor.getBoundingClientRect()
  const travel=innerHeight-box.top+box.height*1.25
  const drift=Math.max(-.3,Math.min(.04,vx*.001-.095))*box.width
  const rotation=x*.16-y*.1
  const poses=Array.from({length:33},(_,i)=>{
   const t=i/32
   const dx=x+drift*t
   const dy=y+travel*(1.22*t*t-.22*t)
   const angle=rotation-(82+Math.min(48,Math.abs(vx)*.25))*t
   const scale=1+z*.001*(1-t)
   return {transform:`translate3d(${dx}px,${dy}px,0) rotate(${angle}deg) scale(${scale})`}
  })
  drop=mark.animate(poses,{duration:Math.min(750,Math.max(540,Math.sqrt(travel/1800)*1000)),fill:'forwards'})
  drop.finished.then(()=>{if(drop)location.assign(link.href)},()=>{})
 })
 function restore(){
  drop?.cancel()
  drop=null
  stop()
 }
 addEventListener('pointermove',follow,{passive:true})
 addEventListener('pointerdown',e=>{
  if(drop||!e.isPrimary||e.button!==0||still.matches||e.target.closest('header,button'))return
  held=true;follow(e)
  if(held){vz=-195;start()}
 },{passive:true})
 addEventListener('pointerup',e=>{if(held){home();if(e.pointerType==='mouse')follow(e)}})
 document.documentElement.addEventListener('pointerleave',home)
 addEventListener('pointercancel',home)
 addEventListener('blur',home)
 addEventListener('resize',stop)
 addEventListener('pagehide',restore)
 addEventListener('pageshow',e=>{if(e.persisted)restore()})
 document.addEventListener('visibilitychange',stop)
 still.addEventListener('change',stop)
 mark.addEventListener('load',()=>{bounds=null})
})()
