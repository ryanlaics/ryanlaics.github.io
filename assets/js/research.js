// Synthetic examples of research questions. No trained weights or patient data.
(() => {
  const lab = document.querySelector('.lab');
  const $ = selector => lab.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gold='#ffd18b', ink='#fff8f0', soft='#e5aca9', dim='#ffffff33';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const text=(x,y,str,color=ink,size=15,align='middle')=>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="${align}" font-size="${size}">${str}</text>`;
  const line=(d,color=dim,w=1.5,extra='')=>
    `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none" ${extra}/>`;
  const pulse='class="flow" stroke-dasharray="5 7"';
  const dot=(x,y,r,color=gold)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const box=(x,y,w,h,color=dim,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const series=(n,fn)=>repeat(n,i=>(i?'L':'M')+fn(i).join(' '));
  const scenes={};
  function paint(id,svg,caption,scene) {
    scenes[id]=scene;
    const panel=$('#'+id);
    panel.querySelector('svg').innerHTML=svg;
    panel.querySelector('.insight').textContent=caption;
  }
  function choices(id,initial,draw) {
    const groups=[...$('#'+id).querySelectorAll('.choice')];
    const refresh=()=>{
      groups.forEach((g,k)=>[...g.querySelectorAll('button')].forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===initial[k]));
      }));
      draw(...initial);
    };
    groups.forEach((g,k)=>[...g.querySelectorAll('button')].forEach((b,i)=>{
      b.onclick=()=>{ initial[k]=i; refresh(); };
    }));
    refresh();
    return refresh;
  }

  // Illustrative rankings replace learned correlations. Never use the target as context.
  choices('sensor',[1,1],(target,budget)=>{
    const names='ABCD', sources=[[1,3,2],[0,2,3],[3,1,0],[2,0,1]][target].slice(0,budget+1);
    const y=i=>21+37*i;
    let svg='';
    for(let i=0;i<4;i++){
      const missing=i===target, active=sources.includes(i);
      const color=missing?gold:active?ink:soft;
      const signal=series(61,j=>[36+j*2.1,y(i)+8*Math.sin(.21*j+i*.55)+3*Math.cos(.53*j+i)]);
      svg+=text(12,y(i)+5,names[i],color)+line('M34 '+y(i)+'h132',dim);
      if(missing)svg+=box(34,y(i)-13,130,26,'#ffca721a')+text(99,y(i)+5,'offline',gold);
      else svg+=line(signal,active?ink:'#ffffff46',2);
      svg+=dot(177,y(i),4,active?gold:dim);
      if(active)svg+=line(`M177 ${y(i)} C224 ${y(i)} 215 77 257 77`,gold,2,pulse);
    }
    svg+=dot(260,77,15,'#ffce7a26')+dot(260,77,6)+line('M276 77H308M301 71L308 77L301 83',gold,2);
    svg+=text(260,114,'Context',soft)+box(318,40,94,74,'#ffd18b1e',12)+text(365,65,'Impute',ink)+text(365,98,names[target],gold,28);
    paint('sensor',svg,`Use ${sources.map(i=>names[i]).join(' + ')} to estimate only ${names[target]}. The budget limits how many correlated sensors can contribute.`,{target,sources});
  });

  // Two trips share a ZL path and duration. A pause is visible in the local speed trace.
  const route='M12 30 H105 Q115 30 105 38 L18 115 Q9 123 23 123 H115 Q125 123 128 112 L151 36 Q155 24 155 38 V112 Q155 123 167 123 H225';
  const clock=$('#clock'), motion=$('#motion');
  let tripTime=.455, playing=!reduced.matches, shown=false, frame=0, previous=0;
  let track, length, dots, cursor;
  const pausedProgress=t=>t<.3?t*1.2:t<.55 ? .36 : .36+(t-.55)*.64/.45;
  function position(){
    const t=tripTime;
    const paused=pausedProgress(t);
    [t,paused].forEach((v,i)=>{
      const p=track.getPointAtLength(length*v);
      dots[i].setAttribute('cx',p.x);
      dots[i].setAttribute('cy',p.y);
    });
    cursor.setAttribute('d',`M${257+150*t} 34V115`);
    clock.value=Math.round(t*1000);
    clock.setAttribute('aria-valuetext',Math.round(t*100)+'% of trip');
  }
  function sync(){
    cancelAnimationFrame(frame);
    motion.classList.toggle('paused',!playing);
    motion.setAttribute('aria-label',playing?'Pause trips':'Play trips');
    previous=0;
    if(!$('#trip').hidden){
      length=track.getTotalLength();
      position();
      if(playing&&shown&&!document.hidden)frame=requestAnimationFrame(tick);
    }
  }
  function tick(now){
    if(previous)tripTime=(tripTime+Math.min(80,now-previous)/10000)%1;
    previous=now;
    position();
    frame=requestAnimationFrame(tick);
  }
  choices('trip',[1],mode=>{
    const labels=['Distance','Speed','Time patches'];
    let svg=line(route,soft,2,'id="route"')+text(332,24,labels[mode],ink);
    if(mode===2)svg+=repeat(5,i=>box(257+30*i,34,28,80,i%2?'#ffffff0c':'#ffcf8026'));
    svg+=line('M257 36V113H407',dim);
    svg+=line(mode===0?'M257 113L407 40':'M257 64H407',ink,2);
    svg+=line(mode===0?'M257 113L302 86.72H339.5L407 40':'M257 54.2H302V113H339.5V43.3H407',gold,2.5);
    svg+=line('M0 34V115',soft,1.5,'id="trip-cursor"')+text(294,141,'Steady',ink)+text(376,141,'Pause',gold);
    svg+='<circle id="steady" r="7" fill="#fff8f0"/><circle id="stop" r="5" fill="#ffd18b"/>';
    paint('trip',svg,[
      'Both trips trace ZL and finish together. The gold trip stops along the way.',
      'The gold trip pauses, then speeds up. Geometry alone misses that difference.',
      'Local patches capture stops and turns. Relations across patches describe the whole trip.'
    ][mode],{mode});
    track=$('#route');dots=[$('#steady'),$('#stop')];cursor=$('#trip-cursor');
    sync();
  });
  motion.onclick=()=>{playing=!playing;sync()};
  clock.oninput=()=>{playing=false;tripTime=clock.value/1000;sync()};
  reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()});
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;sync()}).observe(lab);
  document.addEventListener('visibilitychange',sync);

  // A last temporal feature summarizes the preceding history. It is not a raw point.
  choices('forecast',[0],stage=>{
    let svg='';
    if(stage<2){
      svg+=text(70,19,'History')+text(202,19,'Last feature',gold)+text(350,19,'Across series',stage?gold:soft);
      for(let r=0;r<3;r++){
        const y=48+39*r;
        svg+=line(series(61,j=>[7+j*2,y+10*Math.sin(j*.18+r)+3*Math.cos(j*.53+r)]),ink,2);
        svg+=line(`M136 ${y}H171`,gold,2,pulse);
        svg+=repeat(4,k=>box(179+k*13,y-11,10,22,[gold,ink,soft,'#ffc26880'][(k+r)%4],2));
        for(let q=0;q<3;q++)svg+=line(`M236 ${y} C282 ${y} 284 ${48+q*39} 331 ${48+q*39}`,stage?(q===r?ink:gold):dim,stage?1.6:1);
        svg+=dot(340,y,6,stage?gold:dim)+line(`M352 ${y}l14 -5 12 9 16 -12 16 4`,stage?ink:dim,2);
      }
    }else{
      svg=text(75,19,'Teacher')+text(345,19,'Student')+text(210,58,'Features',gold)+text(210,119,'Attention',gold);
      for(const [x,n] of [[75,8],[345,4]]){
        svg+=repeat(n,i=>box(x+(i-n/2)*12,39,9,27,i%3?ink:gold,2));
        svg+=repeat(15,i=>box(x-32+(i%5)*13,94+Math.floor(i/5)*13,11,11,[gold,'#ffffff33',soft,'#ffffff18'][i%4],2));
      }
      svg+=line('M132 53H169 M251 53H303 M295 48L303 53L295 58 M120 113H165 M255 113H300 M292 108L300 113L292 118',gold,2);
    }
    paint('forecast',svg,[
      'Each sensor’s history becomes a sequence of temporal features. Only the last feature moves forward.',
      'Spatial attention connects the compressed features across sensors before forecasting.',
      'LightCTS⋆ trains a smaller student to match teacher features and attention patterns.'
    ][stage],{stage});
  });

  // Illustrate retrieval from a tiny codebook and a separate local residual.
  const coverage=$('#coverage');
  const retrieve=choices('retrieval',[1],stage=>{
    const n=+coverage.value;
    coverage.disabled=!stage;
    const motif=(t,i)=>Math.sin(t*2*Math.PI+i*1.8);
    let svg=text(73,18,'Codebook')+text(302,18,stage?'Local adjustment':'Shared pattern',gold);
    for(let i=0;i<3;i++){
      const y=44+i*41;
      svg+=box(8,y-17,127,34,i===1?'#ffd18b25':'#ffffff09',6);
      svg+=line(series(41,j=>[18+2.65*j,y-10*motif(j/40,i)]),i===1?gold:soft,2);
    }
    svg+=line('M135 85H179M171 79L179 85L171 91',gold,2);
    const base=i=>87-24*motif(i/80,1);
    const local=i=>base(i)-16*Math.sin(i*.09)-4*Math.cos(i*.41);
    const residual=Array.from({length:n},(_,j)=>local(26-j*3)-base(26-j*3));
    const shift=residual.reduce((a,b)=>a+b,0)/(n+1);
    const x=i=>193+i*2.7;
    svg+=box(x(27),38,2.7*27,96,'#ffcf8119',5);
    svg+=line(series(81,i=>[x(i),base(i)]),soft,1.7,'stroke-dasharray="3 5"');
    svg+=line(series(14,i=>[x(i),local(i)]),ink,2)+line(series(27,i=>[x(i+54),local(i+54)]),ink,2);
    svg+=repeat(n,j=>dot(x(26-j*3),local(26-j*3),3.5,ink));
    svg+=line(series(28,i=>[x(i+27),base(i+27)+(stage?shift:0)]),gold,3);
    paint('retrieval',svg,stage?
      'White dots provide local context. In this example, more observations give the local shift more weight.':
      'The highlighted codebook entry supplies a recurring pattern. The dashed line shows it before local adaptation.',{stage,n,shift});
  });
  coverage.oninput=retrieve;

  // Follow adaTD's decision and threshold updates on synthetic unit embeddings.
  // Closest prototype stands in for the trained clustering step.
  const angles=[0,.12,.3,.5,1.68,1.7,1.42,.12,.36,.62,1.58,1.6];
  let reference=angles[0], threshold=.91, state=0;
  const stream=angles.map((angle,i)=>{
    const similarity=Math.cos(angle-reference);
    const check=i===0||similarity<threshold;
    const before=threshold, old=state;
    if(i){
      if(check)state=Number(angle>.85);
      if(old!==state)reference=angle;
      threshold *= (check && old===state) ? 0.90 : 1.015;
    }
    return {state,check,before,similarity,change:old!==state};
  });
  let step=4;
  const nav=[...$('#states').querySelectorAll('button')];
  function streamView(){
    const v=stream[step];
    const x=i=>18+i*35,y=value=>92-58*value;
    let svg=text(7,16,'Similarity',ink,15,'start')+text(410,16,'Adaptive threshold',gold,15,'end');
    svg+=box(x(step)-15,24,30,125,'#ffffff14',6);
    svg+=line(series(step+1,i=>[x(i),y(stream[i].before)]),gold,2,'stroke-dasharray="4 4"');
    svg+=line(series(step+1,i=>[x(i),y(stream[i].similarity)]),ink,2);
    stream.forEach((s,i)=>{
      const active=i<=step;
      svg+=box(x(i)-13,114,26,30,!active?'#ffffff0d':s.state?'#ffbe6955':'#ffffff23',5);
      if(!active)return;
      svg+=dot(x(i),y(s.similarity),3.7,ink)+dot(x(i),y(s.before),2.4,gold);
      svg+=text(x(i),135,s.state?'B':'A',s.check?gold:ink);
    });
    nav[0].disabled=!step;nav[1].disabled=step===stream.length-1;
    $('#states output').textContent=(step+1)+' / '+stream.length;
    paint('states',svg,!step?'Cluster the first window to establish a reference state. Step through the stream.':
      !v.check?'Similarity stays above the threshold. Reuse the state and raise the threshold slightly.':
      v.change?'Similarity drops below the threshold. Clustering confirms a change and sets a new reference.':
      'Clustering finds the same state. Lower the threshold to avoid repeated false alarms.',{step});
  }
  nav.forEach((b,i)=>b.onclick=()=>{step=i===2?0:step+(i?1:-1);streamView()});
  streamView();

  // A schematic occlusal view. Both halves use the same mirrored tooth outlines.
  const midline='M0 -29 L-2 -24 1 -19 -1 -15 2 -10 -2 -5 1 0 -1 6 2 11 -2 17 1 23 -1 29 0 36';
  function palate(){
    const teeth=[[8,-42,11,7,9],[22,-37,10,7,28],[34,-27,9,9,45],
      [41,-14,10,10,64],[45,0,11,10,78],[47,16,14,12,87],[47,34,14,12,92]];
    const half=teeth.map(([x,y,w,h,angle],i)=>
      `<g transform="translate(${x} ${y}) rotate(${angle})">
        <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="3" fill="#ffe4c946" stroke="#ffe7d1"/>
        ${i>2?line('M-3 0H3 M0 -2V2',soft,1):''}</g>`).join('');
    return `<path d="M-55 43 Q-62 -52 0 -52 Q62 -52 55 43" stroke="#ffc5b8" fill="#4b1124" stroke-width="1.5"/>
      ${half}<g transform="scale(-1 1)">${half}</g>
      ${repeat(4,i=>line('M-'+(37-i*5)+' 37 Q-'+(40-i*5)+' '+(-32+i*6)+' 0 '+(-32+i*6)+' Q'+(40-i*5)+' '+(-32+i*6)+' '+(37-i*5)+' 37','#ffd5ad38',1))}
      ${line(midline,'#ffac5355',7)}${line(midline,gold,2.6,'class="msm-line" pathLength="1"')}`;
  }
  const arch=palate();
  // Inspecting an input changes its emphasis, never its inclusion or a clinical score.
  choices('fusion',[0],focus=>{
    const names=['CBCT','Age','Gender','Vertebrae','Third molar'];
    let svg='';
    names.forEach((name,i)=>{
      const y=17+i*30,active=focus===i;
      const d=`M115 ${y} C162 ${y} 169 74 210 74`;
      svg+='<g class="msm-input" data-cue="'+i+'">'+box(0,y-13,124,26,active?'#ffd18b23':'transparent',6)+
        text(8,y+5,name,active?gold:ink,16,'start')+dot(114,y,active?5:3,active?gold:soft)+'</g>';
      svg+=line(d,active?gold:'#ffd6cf66',active?2:1.25);
      svg+=line(d,active?ink:gold,active?4:2.2,`pathLength="1" class="msm-packet" style="animation-delay:${i*.08}s"`);
    });
    svg+=dot(217,74,21,'#ffd18b22')+dot(217,74,7)+
      '<circle class="msm-hub" cx="217" cy="74" r="17" fill="none" stroke="#ffd18b" stroke-width="2" stroke-dasharray="16 5"/>'+
      text(217,115,'Fusion',gold)+line('M239 74H274 M266 67L274 74L266 81',ink,2)+
      line('M239 74H274',gold,4,'pathLength="1" class="msm-packet" style="animation-delay:.86s"');
    svg+='<g transform="translate(345 66)">'+arch+
      line('M-66 -41V-55H-52 M52 -55H66V-41 M66 36V50H52 M-52 50H-66V36',soft,1.6)+
      '<g class="msm-scan">'+box(-62,-4,124,8,'#ffce8233')+line('M-62 0H62',gold,1.6)+'</g></g>';
    svg+=text(345,143,'Suture staging');
    paint('fusion',svg,[
      'Cone-beam CT shows the midpalatal suture. The gold midline marks the structure being assessed.',
      'Age provides chronological context alongside imaging and other maturity indicators.',
      'Gender is a demographic input. The model combines all five inputs to estimate the maturation stage.',
      'Cervical vertebral maturation (CVM) provides a skeletal maturity indicator.',
      'Calcification of the lower third molar provides a dental maturity indicator.'
    ][focus],{focus});
  });

  $('#fusion svg').addEventListener('click',e=>{
    const cue=e.target.closest('[data-cue]');
    if(cue)$('#fusion .choice').querySelectorAll('button')[Number(cue.dataset.cue)].click();
  });

  const views=[...lab.querySelectorAll('[data-view]')];
  views.forEach(button=>button.onclick=()=>{
    views.forEach(b=>{
      b.setAttribute('aria-pressed',String(b===button));
      $('#'+b.dataset.view).hidden=b!==button;
    });
    sync();
  });
  $('.viz-controls').addEventListener('keydown',event=>{
    if(event.altKey || event.metaKey || event.ctrlKey || event.isComposing)return;
    const i=views.indexOf(event.target);
    const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:views.length-1}[event.key];
    if(i<0 || next===undefined)return;
    event.preventDefault();
    const button=views[(next+views.length)%views.length];
    button.focus({preventScroll:true});
    button.click();
  });
  lab.hidden=false;
  sync();

  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('bio-visible');
      reveal.unobserve(entry.target);
    }
  },{threshold:.1});
  document.querySelectorAll('#about .content > p').forEach(el=>reveal.observe(el));

  // Four nearest sensor sites on the 42px hero grid. Only redraw on input.
  const hero=lab.closest('#hero');
  const field=document.createElementNS('http://www.w3.org/2000/svg','svg');
  field.classList.add('sensor-field');
  field.setAttribute('aria-hidden','true');
  field.innerHTML='<path fill="none" stroke="#ffc583" stroke-dasharray="3 5"/>'+
    repeat(4,()=>dot(0,0,3))+dot(0,0,4,ink)+
    '<circle fill="none" stroke="#ffc583"/>';
  hero.prepend(field);
  const [links,...nodes]=field.children;
  let pending=0;
  function query(x,y,bounds){
    const sites=[];
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const u=(Math.round(x/42)+i)*42,v=(Math.round(y/42)+j)*42;
      if(u<0 || v<0 || u>=bounds.width || v>=bounds.height)continue;
      sites.push({u,v,d:Math.hypot(u-x,v-y)});
    }
    if(sites.length<4)return clear();
    sites.sort((a,b)=>a.d-b.d);
    const nearest=sites.slice(0,4);
    links.setAttribute('d',nearest.map(({u,v})=>'M'+x+' '+y+'L'+u+' '+v).join(''));
    nodes.forEach((node,i)=>{
      node.setAttribute('cx',nearest[i]?.u??x);
      node.setAttribute('cy',nearest[i]?.v??y);
    });
    nodes[5].setAttribute('r',nearest[3].d);
    field.classList.add('tracking');
  }
  function clear(){
    cancelAnimationFrame(pending);
    field.classList.remove('tracking');
  }
  function trackPointer(e){
    if(reduced.matches || e.target.closest('a,button,input,.experiment,.data-stage'))return clear();
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>{
      const bounds=hero.getBoundingClientRect();
      query(e.clientX-bounds.left,e.clientY-bounds.top,bounds);
    });
  }
  hero.addEventListener('pointermove',trackPointer);
  hero.addEventListener('pointerdown',trackPointer);
  hero.addEventListener('pointerleave',clear);
  hero.addEventListener('pointercancel',clear);
  reduced.addEventListener('change',clear);

  // Ambient, schematic projections of the six examples. Reuse the controls
  // and synthetic states above rather than maintaining another simulation.
  const stage=hero.querySelector('.data-stage'), canvas=stage.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const label=stage.querySelector('.stage-label'), play=stage.querySelector('.stage-play');
  const size=stage.querySelector('.stage-size');
  const names={sensor:'Sensor context',trip:'ZL trajectory',forecast:'Temporal features',
    retrieval:'Pattern retrieval',states:'State stream',fusion:'Multimodal fusion'};
  let id='sensor',visible=false,running=!reduced.matches,raf=0,last=0,time=0;
  let width=0,height=0,pointer=-1,transition=1;
  const lanes=20, samples=84;
  const points=Array.from({length:lanes*samples},()=>({x:0,y:0,fromX:0,fromY:0}));
  const smooth=x=>x*x*(3-2*x);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const letters='ABCD';
  function updateScene(){
    const selected=views.find(b=>b.getAttribute('aria-pressed')==='true');
    id=selected.dataset.view;
    const data=scenes[id];
    const title=id==='sensor'?data.sources.map(i=>letters[i]).join(' + ')+' → '+letters[data.target]:
      id==='states'?'Window '+(data.step+1)+' / '+stream.length:
      [...$('#'+id).querySelectorAll('.choice [aria-pressed=true]')].map(b=>b.textContent).join(' ');
    label.textContent=names[id]+'  /  '+title;
    for(const p of points){p.fromX=p.x;p.fromY=p.y;}
    transition=running&&!reduced.matches?0:1;
    schedule();
  }
  function render(now){
    raf=0;
    const dt=last?Math.min(.05,(now-last)/1000):0;
    last=now;
    if(running)time+=dt;
    transition=running?Math.min(1,transition+dt*1.15):1;
    const blend=smooth(transition),burst=Math.sin(Math.PI*blend);
    const data=scenes[id];
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    const h=height-36;
    const stride=width<600?2:1;
    for(let r=0;r<lanes;r+=stride){
      const v=r/(lanes-1),depth=v-.5;
      let bright=false;
      ctx.beginPath();
      for(let j=0;j<samples;j++){
        const u=j/(samples-1),p=points[r*samples+j];
        let x=u,y=0;
        const twist=Math.sin(7*u+time*.9+v*4);
        switch(id){
          case 'sensor': {
            const source=data.sources[Math.floor(v*.999*data.sources.length)];
            const merge=smooth(clamp((u-.12)*1.65));
            y=((source-1.5)*(1-merge)+(data.target-1.5)*merge)*.21+
              (.082+.07*Math.sin(u*6))*twist+.13*depth;
            bright=r%5===0;
            break;
          }
          case 'trip': {
            const point=routePoints[j];
            x=.04+.92*(point.x-12)/213+depth*.037;
            y=(point.y-74)/137+depth*.18+.04*twist;
            bright=r===0||r===10;
            break;
          }
          case 'forecast': {
            const channel=Math.floor(r/7)-1;
            const end=data.stage===1?(r%3-1)*.30:data.stage===2?depth*.32:channel*.3;
            y=channel*.3+.12*depth+.09*twist;
            y+=(end-y)*smooth(clamp((u-.34)*2.5));
            bright=r%3===0;
            break;
          }
          case 'retrieval':
            y=.21*Math.sin(u*6*Math.PI+1.8)+depth*.28;
            if(data.stage)y-=data.shift/100*smooth(clamp(10*(u-.32)))*smooth(clamp(10*(.74-u)));
            bright=r>7&&r<12;
            break;
          case 'states': {
            const k=Math.min(stream.length-1,Math.floor(u*stream.length));
            y=(stream[k].state?-.21:.21)+depth*.29+.03*twist;
            bright=k<=data.step;
            break;
          }
          case 'fusion': {
            // Five input bundles narrow into a shared representation, then
            // sweep over the two sides of the schematic dental arch.
            const cue=Math.floor(r/4),side=(r%4<2?-1:1);
            bright=cue===data.focus;
            if(u<.5){
              y=(cue-2)*.19*(1-smooth(clamp(u*2.6)))+.036*twist;
            }else{
              const a=clamp((u-.5)*2);
              const span=Math.min(.21,h/width*.62);
              const center=.89-span;
              if(a<.3){
                const q=a/.3;
                x=.5+(center-.5)*q;
                y=-.4*smooth(q)+.02*twist;
              }else{
                const q=(a-.3)/.7;
                const radius=.58+.095*cue+.03*(r%2);
                x=center+side*span*radius*Math.sqrt(q*(2-q));
                y=-.4+.81*q+.06*(1-radius)*Math.sin(q*Math.PI);
              }
            }
            break;
          }
        }
        const d=x-pointer;
        if(pointer>=0)y-=.15*Math.exp(-d*d*260)*Math.cos(depth*3);
        p.x=p.fromX*(1-blend)+x*blend+.055*burst*Math.sin(8*v+u*9);
        p.y=p.fromY*(1-blend)+y*blend+.25*burst*Math.cos(11*u+v*4);
        ctx.lineTo(p.x*width,(.5+p.y)*h);
      }
      ctx.lineWidth=bright?1.25:.8;
      ctx.strokeStyle=bright?'#ffad575e':'#ff626238';
      ctx.stroke();
      for(let j=0;j<samples;j+=2){
        const p=points[r*samples+j];
        ctx.fillStyle=bright?'#ffcf8799':'#ff916f70';
        ctx.fillRect(width*p.x,(.5+p.y)*h,1.6,1.6);
      }
      const t=(time*.23+r*.153)%1;
      const f=(id==='trip'&&r>=10?pausedProgress(t):t)*(samples-1);
      const a=points[r*samples+Math.floor(f)],b=points[r*samples+Math.ceil(f)];
      const x=(a.x+(b.x-a.x)*(f%1))*width,y=(.5+a.y+(b.y-a.y)*(f%1))*h;
      ctx.drawImage(spark,x-13,y-13,26,26);
    }
    if(running)schedule();
  }
  function schedule(){
    if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(render);
  }
  const spark=document.createElement('canvas');
  spark.width=spark.height=52;
  const light=spark.getContext('2d'),glow=light.createRadialGradient(26,26,0,26,26,26);
  glow.addColorStop(0,'#fff6cc');glow.addColorStop(.14,'#ffbc62');
  glow.addColorStop(.35,'#ff5a3944');glow.addColorStop(1,'#ff402000');
  light.fillStyle=glow;light.fillRect(0,0,52,52);
  const routeLength=track.getTotalLength();
  const routePoints=Array.from({length:samples},(_,j)=>track.getPointAtLength(routeLength*j/(samples-1)));
  function setRunning(value){
    running=value;
    play.textContent=running?'Ⅱ':'▶';
    play.setAttribute('aria-label',(running?'Pause':'Play')+' particle animation');
    last=0;
    schedule();
  }
  play.onclick=()=>setRunning(!running);
  size.onclick=()=>{
    const expanded=stage.classList.toggle('expanded');
    size.setAttribute('aria-expanded',String(expanded));
    size.setAttribute('aria-label',(expanded?'Collapse':'Expand')+' visualization');
  };
  stage.addEventListener('pointermove',e=>{
    if(!reduced.matches&&running)pointer=(e.clientX-stage.getBoundingClientRect().left)/width;
  });
  stage.addEventListener('pointerleave',()=>pointer=-1);
  lab.addEventListener('click',e=>{if(e.target.closest('button'))updateScene()});
  lab.addEventListener('input',updateScene);
  reduced.addEventListener('change',()=>{pointer=-1;setRunning(!reduced.matches)});
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    last=0;
    schedule();
  }).observe(stage);
  new ResizeObserver(()=>{
    width=stage.clientWidth;height=stage.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=width*ratio;canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    schedule();
  }).observe(stage);
  stage.hidden=false;
  updateScene();
  transition=1;
  setRunning(running);
})();
