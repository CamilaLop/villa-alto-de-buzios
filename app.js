const views=[...document.querySelectorAll('.view')],nav=[...document.querySelectorAll('nav button')];
function go(id){views.forEach(v=>v.classList.toggle('on',v.id===id));nav.forEach(n=>n.classList.toggle('on',n.dataset.go===id));scrollTo(0,0)}
document.querySelectorAll('.go').forEach(x=>x.onclick=()=>go(x.dataset.go));
const sheet=document.querySelector('.sheet'),back=document.querySelector('.back'),body=document.querySelector('.sheetBody');
const sheets={
  wifi:`<em>CONEXÃO</em><h2>Wi‑Fi da Villa</h2><p>Para que você se conecte sem perder tempo.</p><div class="box"><small>REDE</small><b>CASA_48</b></div><div class="box"><small>SENHA</small><b>09080908</b></div><button class="copy" onclick="navigator.clipboard&&navigator.clipboard.writeText('09080908');this.textContent='Senha copiada'">Copiar senha</button>`,
  arrival:`<em>SUA CHEGADA</em><h2>Entrada tranquila, desde o primeiro minuto.</h2><p>Para que a portaria deixe tudo preparado, envie antes da chegada o <b>nome dos hóspedes e a placa do veículo</b>.</p><p>O horário de check‑in é o informado na sua reserva.</p>`,
  rules:`<em>BOA CONVIVÊNCIA</em><h2>Pequenos cuidados para preservar a tranquilidade.</h2><ul><li>Silêncio das <b>22h às 9h</b>.</li><li>Recipientes de vidro não são permitidos na área da piscina.</li><li>Bebidas em lata são permitidas.</li><li>Animais não são permitidos na área da piscina.</li></ul>`,
  checkout:`<em>ATÉ A PRÓXIMA</em><h2>Antes de partir.</h2><ul><li>Confira seus pertences.</li><li>Desligue ar-condicionado e luzes.</li><li>Feche portas e janelas.</li></ul><p>O horário de checkout é o informado na sua reserva.</p>`
};
document.querySelectorAll('[data-sheet]').forEach(x=>x.onclick=()=>{body.innerHTML=sheets[x.dataset.sheet];sheet.classList.add('on');back.classList.add('on')});
function close(){sheet.classList.remove('on');back.classList.remove('on')}
document.querySelector('.close').onclick=close;back.onclick=close;
document.querySelectorAll('.filters button').forEach(f=>f.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('sel'));f.classList.add('sel');const q=f.dataset.filter;document.querySelectorAll('.places article').forEach(p=>p.classList.toggle('hide',q!=='all'&&!p.dataset.tags.includes(q)))})

document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{const value=btn.dataset.copy;try{await navigator.clipboard.writeText(value);btn.textContent='Senha copiada';setTimeout(()=>btn.textContent='Copiar senha',1500)}catch(e){btn.textContent=value}}));

/* Loader V1 — Canvas puro inspirado no loader escolhido */
(() => {
  const loader = document.getElementById('villaLoader');
  const canvas = document.getElementById('villaLoaderCanvas');
  if (!loader || !canvas) {
    document.body.classList.remove('loading');
    return;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    loader.remove();
    document.body.classList.remove('loading');
    return;
  }

  const TAU = Math.PI * 2;
  const LENGTH = 30;
  const RADIUS = 5.6;
  const CAMERA_Z = 150;
  const BASE_ROTATE = 0.035;
  const DURATION = 2850;
  const END_START = 0.52;
  const RING_START = 0.89;
  let startTime = performance.now();
  let meshRotationX = 0;
  let raf = 0;
  let finished = false;
  let cssW = 500, cssH = 500;

  function easeInOutCubic(t) {
    return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
  }
  function clamp(v,a=0,b=1){ return Math.max(a,Math.min(b,v)); }

  function resizeCanvas(){
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = rect.width || 500;
    cssH = rect.height || 500;
    canvas.width = Math.max(1, Math.round(cssW*dpr));
    canvas.height = Math.max(1, Math.round(cssH*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function curve(percent){
    const x = LENGTH * Math.sin(TAU * percent);
    const y = RADIUS * Math.cos(TAU * 3 * percent);
    let t = (percent % .25) / .25;
    t = (percent % .25) - (2 * (1-t) * t * -0.0185 + t*t * .25);
    const quarter = Math.floor(percent / .25);
    if (quarter === 0 || quarter === 2) t *= -1;
    const z = RADIUS * Math.sin(TAU * 2 * (percent - t));
    return {x,y,z};
  }

  function rotateProject(p, groupY, groupZ){
    const crx=Math.cos(meshRotationX), srx=Math.sin(meshRotationX);
    const y1=p.y*crx-p.z*srx;
    const z1=p.y*srx+p.z*crx;
    const x1=p.x;
    const cry=Math.cos(groupY), sry=Math.sin(groupY);
    const x2=x1*cry+z1*sry;
    const z2=-x1*sry+z1*cry+groupZ;
    const y2=y1;
    const perspective=CAMERA_Z/(CAMERA_Z-z2);
    const scale=Math.min(cssW,cssH)*0.0108;
    return {x:cssW/2+x2*scale*perspective,y:cssH/2-y2*scale*perspective,z:z2,perspective};
  }

  function drawTube(groupY, groupZ, opacity){
    const segments=[];
    const count=210;
    let prev=rotateProject(curve(0),groupY,groupZ);
    for(let i=1;i<=count;i++){
      const cur=rotateProject(curve(i/count),groupY,groupZ);
      segments.push({a:prev,b:cur,z:(prev.z+cur.z)/2,p:(prev.perspective+cur.perspective)/2});
      prev=cur;
    }
    segments.sort((a,b)=>a.z-b.z);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    for(const s of segments){
      const depth=clamp((s.z+12)/35);
      ctx.beginPath();ctx.moveTo(s.a.x,s.a.y+2.8);ctx.lineTo(s.b.x,s.b.y+2.8);
      ctx.strokeStyle=`rgba(91,43,29,${0.07*opacity*(1-depth*.3)})`;
      ctx.lineWidth=Math.max(4.2,8.7*s.p);ctx.stroke();
      ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);
      ctx.strokeStyle=`rgba(255,255,255,${opacity*(.70+depth*.30)})`;
      ctx.lineWidth=Math.max(3.8,7.4*s.p);ctx.stroke();
      ctx.beginPath();ctx.moveTo(s.a.x,s.a.y-1.0);ctx.lineTo(s.b.x,s.b.y-1.0);
      ctx.strokeStyle=`rgba(255,255,255,${opacity*(.18+depth*.32)})`;
      ctx.lineWidth=Math.max(1,1.45*s.p);ctx.stroke();
    }
  }

  function drawRing(opacity, scale=1){
    if(opacity<=0) return;
    const r=Math.min(cssW,cssH)*.047*scale;
    ctx.save();
    ctx.translate(cssW/2,cssH/2);
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);
    ctx.strokeStyle=`rgba(255,255,255,${opacity})`;
    ctx.lineWidth=Math.max(4,r*.22);
    ctx.shadowColor='rgba(84,39,26,.12)';ctx.shadowBlur=12;ctx.shadowOffsetY=5;
    ctx.stroke();
    ctx.restore();
  }

  function frame(now){
    const p=clamp((now-startTime)/DURATION);
    let acceleration=0, groupY=0, groupZ=0, tubeOpacity=1, ringOpacity=0, ringScale=.9;
    if(p>END_START){
      const endP=clamp((p-END_START)/(1-END_START));
      acceleration=easeInOutCubic(endP);
      groupY=-Math.PI/2*acceleration;
      groupZ=50*acceleration;
    }
    if(p>RING_START){
      const rp=clamp((p-RING_START)/(1-RING_START));
      tubeOpacity=1-rp;
      ringOpacity=rp;
      ringScale=.90+.10*rp;
    }
    meshRotationX += BASE_ROTATE + acceleration*.11;
    ctx.clearRect(0,0,cssW,cssH);
    drawTube(groupY,groupZ,tubeOpacity);
    drawRing(ringOpacity,ringScale);
    if(p<1) raf=requestAnimationFrame(frame);
    else setTimeout(finish,120);
  }

  function finish(){
    if(finished) return;
    finished=true;
    cancelAnimationFrame(raf);
    loader.classList.add('is-exiting');
    document.body.classList.remove('loading');
    setTimeout(()=>{ if(loader.parentNode) loader.remove(); },760);
  }

  resizeCanvas();
  window.addEventListener('resize',resizeCanvas,{passive:true});
  raf=requestAnimationFrame(frame);
  // Fail-safe: o hóspede nunca fica preso no loader.
  setTimeout(finish,5200);
})();

