(() => {
  const progress = document.querySelector('.reading-progress');
  function updateProgress() {
    const length = document.documentElement.scrollHeight-innerHeight;
    progress.style.transform = 'scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,length)))+')';
  }
  addEventListener('scroll',updateProgress,{passive:true});
  new ResizeObserver(updateProgress).observe(document.body);

})();

// Keep the original linked records as the single source, including advisor tooltips.
document.addEventListener('DOMContentLoaded',()=>{
  const list=document.querySelector('.career-route');
  const steps=[
    ['FZYZ','Fuzhou','China',8,16,'High School'],
    ['UESTC','Chengdu','China',28,16,'B.S.'],
    ['SCU','Chengdu','China',48,16,'M.S.'],
    ['AAU','Aalborg','Denmark',69,16,'Ph.D. & Postdoc'],
    ['NTNU','Gjøvik','Norway',54,66,'Research Assistant','In stillness, I found my resolve.'],
    ['UNSW','Sydney','Australia',85,66,'Junior Visiting Research Fellow','Endless blue skies, lasting affection.'],
    ['FZU','Fuzhou','China',92,16,'Associate Research Professor']
  ];
  const records=[...list.querySelectorAll('.career-entry')];
  const map=document.createElement('div');
  map.className='journey';
  map.innerHTML=`
    <div class="travel-head">
      <button type="button" class="tour" aria-pressed="false">▷ Play journey</button>
      <span class="travel-count"></span>
      <button type="button" aria-label="Previous appointment">←</button>
      <button type="button" aria-label="Next appointment">→</button>
    </div>
    <div class="journey-plot" role="group" aria-label="Choose a school or appointment">
      <svg class="route-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M8 16 H92"/>
        <path d="M69 16 L58 29 V56 L54 66 M69 16 L80 29 V56 L85 66"/>
        <path class="journey-trace" pathLength="1"/>
        <path class="travel-tail" pathLength="1"/>
      </svg>
      <i class="travel-light"></i>
    </div>
    <div class="travel-info" aria-live="polite" aria-atomic="true"></div>`;
  const plot=map.querySelector('.journey-plot'), info=map.querySelector('.travel-info');
  const trace=plot.querySelector('.journey-trace'), dot=plot.querySelector('.travel-light');
  const tail=plot.querySelector('.travel-tail');
  const tour=map.querySelector('.tour');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  // Small, illustrative skyline sketches. Each city shares the same waterline.
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const roof=(x,y,w)=>`<path d="M${x-w} ${y-2} q${w*.6} 3 ${w} -7 q${w*.4} 10 ${w} 7 l-5 4 H${x-w+5} Z"/>`;
  const hills='<path class="horizon" d="M0 69 33 46 46 51 75 33 117 58 151 40 177 51 209 34 260 65 M0 75 29 64 52 67 89 51 148 70 201 51 260 73"/>';
  const cities={
    Fuzhou: hills+ '<path d="M12 81 Q27 72 54 69 H86 L111 81 M69 9V22 M58 68V28 H80V68 M65 68V59H73V68"/>'+
      repeat(5,i=>roof(69,27+i*8,14+i*1.7))+
      '<path d="M103 81V74H241V81 M130 74V35H134V74 M207 74V35H211V74 M103 71L130 41 M134 41Q169 93 207 41 L241 71 M134 41L161 74 M207 41L180 74"/>'+
      '<path class="horizon" d="M145 81V47H155V81 M157 81V31H169V81 M163 31V24 M172 81V52H182V81 M186 81V42H195V81"/>',
    Chengdu: hills+roof(127,30,26)+roof(127,43,37)+roof(63,53,30)+roof(191,53,30)+
      '<path d="M112 33V39 M142 33V39 M99 45V64 M155 45V64 M39 55V64H215V55 M26 81V64H228V81 M29 81 Q59 56 89 81 M91 81 Q127 47 163 81 M165 81 Q195 56 225 81"/>'+
      repeat(17,i=>`<path d="M${47+10*i} 63V${i>=6&&i<=10?46:55}"/>`),
    Aalborg:'<path class="horizon" d="M8 81V59H26V49H39V58H48V81 M161 81V57H197V81 M177 57V27H181V57 M208 81V41H224V81"/>'+
      '<path d="M34 81V67H219V81 M49 67V55 Q75 53 89 30 Q90 50 83 67 M89 67V48 Q118 49 138 18 Q139 51 122 67 M132 67V53 Q161 54 173 33 Q174 54 166 67 M187 67V59L205 55V67 M231 81V49L244 66H232 M229 71H248L243 76H230Z"/>'+
      repeat(14,i=>`<path d="M${42+13*i} 70v10"/>`),
    'Gjøvik': '<path class="horizon" d="M2 38L29 27L79 55L104 42L141 56L194 22L219 39L241 30L260 44 M0 49L43 41L92 62L145 64L186 45L224 52L259 35"/>'+
      '<path d="M5 79L45 62L101 79 M155 68L220 53L255 59 M127 79V35L146 70H127 M123 48L108 70H123Z M104 74H151L145 80H111Z M183 61V50L194 42L205 50V57 M192 59V52H197V58"/>'+
      repeat(8,i=>`<g transform="translate(${12+i*10} ${76-Math.sin(i*.47)*11}) scale(${.6+(i*7%5)/5})"><path d="M0 0V-6 M-7 -6L-3 -13H-6L0 -28L6 -13H3L7 -6Z"/></g>`),
    Sydney: '<path d="M5 65H146 M16 81V42H26V81 M125 81V42H135V81 M26 54 Q74 -16 125 54 M26 60 Q74 0 125 60"/>'+
      repeat(9,i=>`<path d="M${35+i*10} 65V${Math.round(28+Math.pow(i-4,2)*1.15)}"/>`)+
      '<path d="M140 81L151 73H237L244 81 M158 73Q152 57 138 51Q169 49 183 73 M182 73Q169 44 157 30Q198 38 204 73 M204 73Q202 41 232 36Q217 50 215 73 M216 73Q221 55 249 54L232 73"/>'
  };
  const skyline=document.createElementNS('http://www.w3.org/2000/svg','svg');
  skyline.setAttribute('class','city-sketch');
  skyline.setAttribute('viewBox','0 0 260 102');
  skyline.setAttribute('aria-hidden','true');
  skyline.innerHTML='<circle class="horizon" cx="109" cy="28" r="16"/>'+
    Object.entries(cities).map(([name,art])=>`<g data-city="${name}">${art}</g>`).join('')+
    '<path class="water" d="M3 81H257 M14 86H88 M110 86H178 M201 86H244 M31 91H52 M77 91H117 M133 91H151 M162 91H221 M65 96H90 M118 96H137 M178 96H207"/>';
  plot.append(skyline);
  const sketches=skyline.querySelectorAll('[data-city]');
  const recordsData=records.map((record,i)=>{
    const [name,city,country,x,y,role,reflection]=steps[i];
    const detail=record.querySelector(':scope > .career-detail');
    const place=record.closest('.career-stage').querySelector('.career-place');
    const stop=document.createElement('button');
    stop.type='button';
    stop.id='experience-'+name.toLowerCase();
    stop.dataset.searchTerms=[name,role,city,country,city.replace('ø','o')].join(' ');
    stop.style.left=x+'%';
    stop.style.top=y+'%';
    stop.setAttribute('aria-label',name+' · '+role+' · '+city+' · '+detail.querySelector('a').textContent+' · '+detail.querySelector('time').textContent);
    const logo=record.querySelector(':scope > img');
    const caption=document.createElement('span');
    caption.textContent=role;
    if(name==='FZU'){
      caption.className='role-full';
      const short=document.createElement('span');
      short.className='role-short';
      short.textContent='Assoc. Res. Prof.';
      stop.append(logo,document.createTextNode(name),caption,short);
    } else {
      stop.append(logo,document.createTextNode(name),caption);
    }
    stop.addEventListener('click',()=>select(i));
    plot.append(stop);
    const panel=document.createElement('div');
    panel.className='travel-record';
    const location=document.createElement('div');
    location.className='travel-place';
    const flag=detail.querySelector(':scope > .place-flag')||place.querySelector('.place-flag');
    const heading=document.createElement('h3');
    heading.append(city+' ',flag.cloneNode(true));
    const region=document.createElement('span');
    region.textContent=(i>=3&&i<=5?'Overseas · ':'')+country;
    const captionText=place.querySelector('p').cloneNode(true);
    if(reflection) captionText.querySelector('em').textContent=reflection;
    location.append(region,heading,captionText);
    // The location column now owns the flag and its nonbreaking separator.
    const oldFlag=detail.querySelector(':scope > .place-flag');
    if(oldFlag){
      const separator=oldFlag.previousSibling;
      if(separator?.nodeType===Node.TEXT_NODE && !separator.textContent.trim()) separator.remove();
      oldFlag.remove();
    }
    const date=detail.querySelector('time');
    detail.prepend(date);
    panel.append(location,detail);
    info.append(panel);
    return {stop,panel,date};
  });
  list.replaceWith(map);

  let current=-1, frame=0, active=false, segment=null;
  let wantsPlayback=false, inView=false;
  const progress=document.createElement('div');
  progress.className='tour-progress';
  progress.setAttribute('aria-hidden','true');
  plot.after(progress);
  function setPlaying(value){
    active=value;
    tour.textContent=value?'Ⅱ Pause':segment?'▷ Resume':'▷ Play journey';
    tour.setAttribute('aria-pressed',String(value));
    if(!value) cancelAnimationFrame(frame);
  }
  function stopTour(){
    wantsPlayback=false;
    if(active) setPlaying(false);
  }
  function show(i){
    current=i;
    for(const sketch of sketches)sketch.classList.toggle('visible-city',sketch.dataset.city===steps[i][1]);
    map.style.setProperty('--station-x',steps[i][3]+'%');
    recordsData.forEach(({stop,panel},k)=>{
      panel.hidden=k!==i;
      stop.setAttribute('aria-pressed',String(i===k));
    });
    map.querySelector('.travel-count').textContent='0'+(i+1)+' / 07';
    if(!motion.matches) recordsData[i].panel.animate([
      {opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}
    ],{duration:260,easing:'ease-out'});
  }
  // Sample in screen coordinates once per leg. The SVG is wider than its viewBox.
  function pathTo(from,to){
    // Walk the appointment tree via Aalborg for both research visits.
    const parent=[-1,0,1,2,3,3,3];
    const bends={4:[[58,29],[58,56]],5:[[80,29],[80,56]]};
    const xy=i=>steps[i].slice(3,5);
    const path=[xy(from)], onward=[];
    while(from!==to){
      if(to>from){
        onward.unshift(...(bends[to]||[]),xy(to));
        to=parent[to];
      } else {
        path.push(...[...(bends[from]||[])].reverse(),xy(parent[from]));
        from=parent[from];
      }
    }
    trace.setAttribute('d','M'+path.concat(onward).map(point=>point.join(' ')).join(' L'));
    tail.setAttribute('d',trace.getAttribute('d'));
    const length=trace.getTotalLength(), width=plot.clientWidth, height=plot.clientHeight;
    const points=[];
    let distance=0;
    for(let j=0;j<=160;j++){
      const p=trace.getPointAtLength(length*j/160);
      const x=p.x*width/100, y=p.y*height/100;
      if(j) distance+=Math.hypot(x-points[j-1].x,y-points[j-1].y);
      points.push({x,y,distance});
    }
    return {points,distance};
  }
  function begin(to,manual=false){
    // Keep the final appointment readable before restarting without a reverse trip.
    const restart=!manual && to===0;
    const path=restart?{}:pathTo(current,to);
    const hold = manual ? 0 : current === 3 ? 2400 : 1350;
    const duration = restart || motion.matches ? 0 : manual ? 500 : Math.min(1260, 595 + path.distance * 1.12);
    segment={...path,to,manual,hold,duration,elapsed:0,last:0};
    trace.style.strokeDashoffset=1;
    dot.style.opacity=tail.style.opacity=0;
    if(manual) show(to);
    if(!manual)setPlaying(true);
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    const s=segment;
    if(!s || (!active && !s.manual))return;
    if(s.last) s.elapsed+=now-s.last;
    s.last=now;
    const total=s.hold+s.duration;
    const fraction=total?Math.min(1,s.elapsed/total):1;
    if(!s.manual && s.to!==0)progress.style.transform='scaleX('+((current+fraction)/(steps.length-1))+')';
    if(s.elapsed>=s.hold && s.duration){
      const t=Math.min(1,(s.elapsed-s.hold)/s.duration);
      const eased=t*t*(3-2*t);
      const dist=eased*s.distance;
      let j=1;
      while(j<s.points.length-1 && s.points[j].distance<dist) j++;
      const a=s.points[j-1],b=s.points[j];
      const mix=(dist-a.distance)/(b.distance-a.distance||1);
      dot.style.transform='translate3d('+(a.x+(b.x-a.x)*mix)+'px,'+(a.y+(b.y-a.y)*mix)+'px,0)';
      dot.style.opacity=1;
      const position=(j-1+mix)/(s.points.length-1);
      trace.style.strokeDashoffset=1-position;
      tail.style.strokeDashoffset=.14-position;
      tail.style.opacity=Math.sin(Math.PI*t);
    }
    if(fraction<1){frame=requestAnimationFrame(tick);return;}
    segment=null;
    dot.style.opacity=tail.style.opacity=0;
    trace.style.strokeDashoffset=0;
    if(!s.manual)show(s.to);
    if(active) begin(wrap(current+1));
    else setPlaying(false);
  }
  function select(i){
    wantsPlayback=false;
    cancelAnimationFrame(frame);
    segment=null;
    setPlaying(false);
    dot.style.opacity=tail.style.opacity=0;
    progress.style.transform='scaleX('+(i/(steps.length-1))+')';
    if(current<0 || current===i){
      show(i);
      trace.setAttribute('d',plot.querySelector('.route-lines path').getAttribute('d'));
      trace.style.strokeDashoffset=0;
    } else begin(i,true);
  }
  function startTour(){
    if(active)return;
    if(segment && !segment.manual){
      segment.last=0;
      setPlaying(true);
      frame=requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    if(current===steps.length-1)show(0);
    begin(current+1);
  }
  tour.onclick=()=>{
    if(active)return stopTour();
    wantsPlayback=true;
    startTour();
  };
  const wrap=i=>(i+steps.length)%steps.length;
  map.querySelector('[aria-label="Previous appointment"]').onclick=()=>select(wrap(current-1));
  map.querySelector('[aria-label="Next appointment"]').onclick=()=>select(wrap(current+1));
  plot.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(wrap(current+(e.key==='ArrowLeft'?-1:1)));
    recordsData[current].stop.focus();
  };
  info.addEventListener('focusin',stopTour);
  info.addEventListener('pointerdown',stopTour);
  function syncPlayback(){
    if(inView && !document.hidden && wantsPlayback) startTour();
    else if(active) setPlaying(false);
  }
  document.addEventListener('visibilitychange',syncPlayback);
  motion.addEventListener('change',()=>{if(motion.matches)stopTour()});
  function linkedStop(){
    return recordsData.findIndex(({stop})=>'#'+stop.id===location.hash);
  }
  const initial=linkedStop();
  select(initial<0 ? (motion.matches ? steps.length-1 : 0) : initial);
  wantsPlayback=initial<0 && !motion.matches;
  new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio>=0.3) inView=true;
    else if(!entry.isIntersecting || entry.intersectionRatio===0) inView=false;
    syncPlayback();
  },{threshold:[0,0.3],rootMargin:'-56px 0px 0px'}).observe(map);
  window.addEventListener('hashchange',()=>{
    const i=linkedStop();
    if(i>=0)select(i);
  });
});
