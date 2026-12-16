(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.reading-progress');
  function updateProgress() {
    const length = document.documentElement.scrollHeight-innerHeight;
    progress.style.transform = 'scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,length)))+')';
  }
  addEventListener('scroll',updateProgress,{passive:true});
  new ResizeObserver(updateProgress).observe(document.body);
  document.querySelector('.publication-filters').addEventListener('click',event=>{
    if (reduced.matches || !event.target.closest('button')) return;
    requestAnimationFrame(()=>{
      const cards = document.querySelectorAll('#publication-list .pub-card:not([hidden])');
      Array.from(cards).slice(0,6).forEach((card,i)=>card.animate(
        [{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:260,delay:i*40,easing:'ease-out',fill:'backwards'}
      ));
    });
  });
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
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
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
    if(i===4||i===5){
      const context=document.createElement('p');
      context.textContent='During my Ph.D. at Aalborg University';
      context.className='visit-context';
      detail.append(context);
    }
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
    segment={...path,origin:current,to,manual,hold,duration,elapsed:0,last:0};
    trace.style.strokeDashoffset=restart?0:1;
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
      if(!s.launched){
        s.launched=true;
        recordsData[s.origin].stop.querySelector('img').animate([
          {scale:1},{scale:.83,boxShadow:'0 0 28px 8px #ffb657'},{scale:1}
        ],{duration:420,easing:'ease-out'});
      }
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
      trace.setAttribute('d',plot.querySelector('path').getAttribute('d'));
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
