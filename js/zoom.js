(()=>{
 const vp=document.getElementById('worldViewport'), map=vp.querySelector('.map');
 const plus=document.getElementById('zoomIn'), minus=document.getElementById('zoomOut'), reset=document.getElementById('zoomReset');
 const readout=document.getElementById('zoomLevel'); let scale=1;
 const clamp=n=>Math.max(.5,Math.min(3,n));
 function apply(n,x=vp.clientWidth/2,y=vp.clientHeight/2){
  const old=map.getBoundingClientRect(), box=vp.getBoundingClientRect();
  const fx=old.width?(box.left+x-old.left)/old.width:.5, fy=old.height?(box.top+y-old.top)/old.height:.5;
  scale=clamp(n); const w=vp.clientWidth,h=vp.clientHeight;
  map.style.width=Math.round(w*scale)+'px'; map.style.height=Math.round(h*scale)+'px';
  const next=map.getBoundingClientRect();
  vp.scrollLeft+=next.left+fx*next.width-box.left-x; vp.scrollTop+=next.top+fy*next.height-box.top-y;
  readout.textContent=Math.round(scale*100)+'%'; plus.disabled=scale>=3;minus.disabled=scale<=.5;
 }
 plus.onclick=()=>apply(scale+.25);minus.onclick=()=>apply(scale-.25);reset.onclick=()=>{apply(1);vp.scrollLeft=vp.scrollTop=0};
 vp.addEventListener('wheel',e=>{e.preventDefault();const r=vp.getBoundingClientRect();apply(scale*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 const points=new Map();let pinch=null,drag=null;
 vp.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest('button'))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});vp.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};if(points.size===2){const [a,b]=points.values();pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),scale};}});
 vp.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&pinch){const [a,b]=points.values(),r=vp.getBoundingClientRect();apply(pinch.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance),(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);}else if(points.size===1&&drag){vp.scrollLeft+=drag.x-e.clientX;vp.scrollTop+=drag.y-e.clientY;drag={x:e.clientX,y:e.clientY};}});
 function end(e){points.delete(e.pointerId);pinch=null;drag=points.size===1?[...points.values()][0]:null;}
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>vp.addEventListener(n,end));
 new ResizeObserver(()=>apply(scale)).observe(vp);apply(1);
})();
