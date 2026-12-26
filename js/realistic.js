// Art layer only: preserve the simulation, music and save modules.
(()=>{
 const coords={bigeop:[77,76],rival:[86,82],siksang:[25,76],innovation:[35,69],jaeseong:[23,40],trade:[33,47],gwanseong:[48,54],command:[58,60],inseong:[75,37],research:[85,43]};
 Object.assign(positions,coords);
 const prev=render;
 render=function(){prev();
 document.querySelectorAll('#structures .structure').forEach(e=>e.remove());
 const rank=Math.min(5,1+Math.floor(BUILDINGS.reduce((n,b)=>n+(state.levels[b.id]||0),0)/6));
 const crest=document.createElement('span');crest.className='royal-rank';crest.textContent='왕궁 Lv.'+rank+' · '+'✦'.repeat(rank);document.getElementById('structures').append(crest);
 document.querySelectorAll('#buildings .bldg img').forEach((im,i)=>{if(BUILDINGS[i])im.src='assets/realistic/'+BUILDINGS[i].id+'.webp';});
 for(const [id,name] of [['palace','king'],['counsel','advisor']]){const im=document.querySelector('#'+id+' .portrait7');if(im)im.src='assets/realistic/'+name+'.webp';}
 document.querySelectorAll('#residents .walker img').forEach((im,i)=>{im.src='assets/realistic/'+['resident','merchant','soldier'][i%3]+'.png';});
 };
 render();
})();
