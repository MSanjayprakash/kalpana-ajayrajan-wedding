'use strict';
// Four independent gold scratch surfaces, with touch, pointer and keyboard support.
(()=>{
  const timer=document.querySelector('.wedding-countdown');if(!timer)return;
  const units=['Days','Hours','Minutes','Seconds'];
  const hint=document.createElement('p');hint.className='scratch-hint';hint.textContent='Scratch the gold cards to reveal our countdown';timer.parentElement.append(hint);
  [...timer.children].forEach((card,index)=>{
    const canvas=document.createElement('canvas');canvas.className='scratch-cover';canvas.tabIndex=0;canvas.setAttribute('role','button');canvas.setAttribute('aria-label','Reveal '+units[index].toLowerCase()+': scratch here, or press Enter');card.append(canvas);
    const context=canvas.getContext('2d',{willReadFrequently:true});if(!context){canvas.remove();return;}
    const paths=[];let width=1,height=1,down=false,revealed=false,last=null,current=null;
    function stroke(points){if(!points.length)return;context.save();context.globalCompositeOperation='destination-out';context.lineCap='round';context.lineJoin='round';context.lineWidth=Math.max(26,Math.min(width,height)*.3);context.beginPath();context.moveTo(points[0].x*width,points[0].y*height);if(points.length===1)context.lineTo(points[0].x*width+.1,points[0].y*height+.1);else for(const p of points.slice(1))context.lineTo(p.x*width,p.y*height);context.stroke();context.restore();}
    function paint(){
      if(revealed)return;const box=card.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);width=Math.max(1,box.width);height=Math.max(1,box.height);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);
      const gold=context.createLinearGradient(0,0,width,height);gold.addColorStop(0,'#f3dfac');gold.addColorStop(.3,'#c69a4e');gold.addColorStop(.57,'#ead19a');gold.addColorStop(1,'#ac7c35');context.fillStyle=gold;context.fillRect(0,0,width,height);
      // Fine diagonal foil strokes are drawn once; scratching erases only this layer.
      context.strokeStyle='#fff8dc35';context.lineWidth=.7;for(let x=-height;x<width+height;x+=7){context.beginPath();context.moveTo(x,0);context.lineTo(x+height,height);context.stroke();}
      context.strokeStyle='#fff5d8a0';context.strokeRect(5.5,5.5,width-11,height-11);context.fillStyle='#4c2d13';context.textAlign='center';context.textBaseline='middle';context.font='italic 600 '+Math.max(18,Math.min(24,width*.2))+'px "Cormorant Garamond",Georgia,serif';context.fillText('Scratch',width/2,height*.38);context.font='500 '+Math.max(8,Math.min(10,width*.09))+'px "DM Sans",Arial,sans-serif';context.fillText('TO REVEAL',width/2,height*.59);context.font='600 '+Math.max(9,Math.min(11,width*.1))+'px "DM Sans",Arial,sans-serif';context.fillText(units[index].toUpperCase(),width/2,height*.81);
      for(const p of paths)stroke(p);
    }
    function reveal(){if(revealed)return;revealed=true;down=false;canvas.classList.add('is-revealed');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');canvas.removeAttribute('role');canvas.removeAttribute('aria-label');card.classList.add('scratch-revealed');if(timer.querySelectorAll('.scratch-revealed').length===4)hint.textContent='Counting down to 8 February 2027 · 6:00 AM IST';}
    function point(e){const box=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-box.left)/box.width)),y:Math.max(0,Math.min(1,(e.clientY-box.top)/box.height))};}
    function checkCoverage(){const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;let empty=0,total=0;for(let i=3;i<pixels.length;i+=64){total++;if(pixels[i]<80)empty++;}if(empty/total>.38)reveal();}
    canvas.addEventListener('pointerdown',e=>{if(revealed)return;e.preventDefault();down=true;last=point(e);current=[last];paths.push(current);stroke(current);canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!down||revealed)return;e.preventDefault();const next=point(e);current.push(next);stroke([last,next]);last=next;});
    function finish(e){if(!down)return;down=false;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);checkCoverage();}
    canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
    canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal();}});
    const resize=new ResizeObserver(paint);resize.observe(card);paint();document.fonts?.ready.then(paint);
  });
})();
