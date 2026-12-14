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
  function paint(id,svg,caption) {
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
    paint('sensor',svg,`Use ${sources.map(i=>names[i]).join(' + ')} to estimate only ${names[target]}. The budget limits how many correlated sensors can contribute.`);
  });

  // Two trips share a ZL path and duration. A pause is visible in the local speed trace.
  const route='M12 30 H105 Q115 30 105 38 L18 115 Q9 123 23 123 H115 Q125 123 128 112 L151 36 Q155 24 155 38 V112 Q155 123 167 123 H225';
  const clock=$('#clock'), motion=$('#motion');
  let tripTime=.455, playing=!reduced.matches, shown=false, frame=0, previous=0;
  let track, length, dots, cursor;
  function position(){
    const t=tripTime;
    const paused=t<.3?t*1.2:t<.55 ? .36 : .36+(t-.55)*.64/.45;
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
    ][mode]);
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
    ][stage]);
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
      'The highlighted codebook entry supplies a recurring pattern. The dashed line shows it before local adaptation.');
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
      'Clustering finds the same state. Lower the threshold to avoid repeated false alarms.');
  }
  nav.forEach((b,i)=>b.onclick=()=>{step=i===2?0:step+(i?1:-1);streamView()});
  streamView();

  // Highlight an input without implying that the model can run with missing modalities.
  choices('fusion',[0],focus=>{
    const names=['CBCT','Age','Gender','Vertebrae','Third molar'];
    let svg='';
    names.forEach((name,i)=>{
      const y=17+i*30,active=focus===i;
      svg+=text(8,y+5,name,active?gold:ink,16,'start')+dot(112,y,active?5:3,active?gold:soft);
      svg+=line(`M112 ${y} C160 ${y} 166 77 215 77`,active?gold:'#ffd6cf66',active?2.8:1.5,active?pulse:'');
    });
    svg+=dot(218,77,18,'#ffd18b22')+dot(218,77,7)+text(218,116,'Fusion',gold);
    svg+=line('M236 77H273 M265 71L273 77L265 83',ink,2);
    svg+=line('M296 111Q275 16 342 16Q409 16 388 111 M311 105Q297 35 342 35Q387 35 373 105',ink,2);
    svg+=line('M342 35l-4 11 7 9 -7 9 7 9 -7 10 7 10 -3 12',gold,3);
    svg+=text(342,139,'Suture staging');
    paint('fusion',svg,[
      'Cone-beam CT shows the midpalatal suture. The gold midline marks the structure being assessed.',
      'Age provides chronological context alongside imaging and other maturity indicators.',
      'Gender is a demographic input. The model combines all five inputs to estimate the maturation stage.',
      'Cervical vertebral maturation (CVM) provides a skeletal maturity indicator.',
      'Calcification of the lower third molar provides a dental maturity indicator.'
    ][focus]);
  });

  const views=[...lab.querySelectorAll('[data-view]')];
  views.forEach(button=>button.onclick=()=>{
    views.forEach(b=>{
      b.setAttribute('aria-pressed',String(b===button));
      $('#'+b.dataset.view).hidden=b!==button;
    });
    sync();
  });
  lab.hidden=false;
  sync();
})();
