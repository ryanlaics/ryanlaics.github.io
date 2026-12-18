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
    ['SCU','Chengdu','China',48,16,'M.S.','Chengdu stayed with me long after I left.'],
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
  // Campus motifs, indexed by institution so stops in the same city stay distinct.
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const pen=d=>'<path d="'+d+'"/>';
  const panes=(x,y,n,w,h)=>repeat(n,i=>pen('M'+(x+i*w)+' '+y+'v'+h));
  const mirror=art=>art+'<g transform="translate(260 0) scale(-1 1)">'+art+'</g>';
  const tree='<path d="M0 0V-31m0 12-8-9m8 14 9-11M0-11C-26-13-22-35-15-39Q0-70 15-39C22-30 24-13 0-11Z"/>';
  const grove=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+tree+'</g>';
  const detail=art=>'<g stroke-width="1.15" opacity=".72">'+art+'</g>';
  const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-8M-13-8H13L5-21H10L3-32H7L0-48L-7-32H-3L-10-21H-5Z"/></g>`;
  const campuses={
    // Fuzhou No. 1, University Town: library, observatory and lakeside hills.
    FZYZ: detail(pen('M4 49Q26 31 45 35L72 16L105 35M164 40L194 24L209 32L222 28L256 51M12 88H52M208 88H248M38 94H73M183 94H222'))+
      mirror(grove(17,81,.57)+pen('M32 81V45H96M29 45V40H96M32 57H96M32 69H96M96 81V35H130M96 54H130M102 54V77H130M112 77V61H130')+
        detail(panes(40,48,7,8,6)+panes(40,60,7,8,6)+panes(40,72,7,8,6)+panes(118,61,2,6,16)))+
      pen('M108 35V29H152V35M111 29A19 19 0 0 1 149 29M126 29Q126 16 131 10M134 29Q134 16 131 10M106 29H154M130 61V77M163 13V21M159 17H167')+
      detail(panes(106,36,7,8,17)),
    // UESTC: Qingshuihe main building, broad facade and central portico.
    UESTC: mirror(pen('M8 81V45H85M5 45V41H85M12 49H82V81M12 63H82M12 74H82M34 41V36H54V41M34 45V81M54 45V81M85 81V32M95 50V75M79 32V27H130M79 32H130M95 50H130M95 55H130M95 75H130M90 78H130')+
      detail(panes(16,52,2,9,8)+panes(16,66,2,9,5)+panes(39,49,2,9,25)+
        panes(61,52,3,8,8)+panes(61,66,3,8,5)+panes(101,55,3,11,20)))+
      pen('M74 27H186V22H74ZM130 55V75M130 22V4L147 9L130 14')+
      detail(panes(94,33,9,9,16)),
    // SCU: Wangjiang north gate, four pillars and three upturned roofs.
    SCU: mirror(grove(17,81,.62)+pen('M29 36Q42 41 52 28H84L91 38H99L92 44H38ZM38 44V50H94M43 50V73H51V50M91 30V73H101V30M39 81V76Q47 67 55 76V81M86 81V76Q96 66 106 76V81M53 50L62 57H81L90 50'))+
      pen('M73 17Q89 24 103 7H157Q171 24 187 17L176 25H84ZM84 25L91 30H169L176 25M101 30V47H159V30M101 47L111 55H149L159 47')+
      detail(pen('M108 34H152V43H108ZM126 38.5H134')),
    // AAU Computer Science: Cassiopeia, echoed in the five-star W above the entrance.
    AAU: detail(pen('M97 8L113 22L131 12L146 24L162 6'))+
      [[97,8],[113,22],[131,12],[146,24],[162,6]].map(([x,y])=>
        `<circle cx="${x}" cy="${y}" r="2.3" fill="#ffe0a7" stroke="none"/>`).join('')+
      pen('M19 81V45L94 34H166L241 45V81M94 34V81M166 34V81M19 50L94 40H166L241 50M19 65L94 59H166L241 65M88 59H172V63H88ZM104 81V63M156 81V63M118 81V67H142V81M130 67V81')+
      mirror(grove(9,81,.4)+detail(repeat(6,i=>pen(`M${26+i*11} ${50-i*1.45}V81`))+
        pen('M19 69L88 64M109 81V63')))+
      detail(panes(103,41,7,9,17)),
    // Gjøvik: forested ridge and glazed entrance of Building G.
    NTNU: detail(pen('M1 46L50 20L72 30L115 8L152 27L190 16L259 47M63 39L114 20L133 29M172 34L195 24L241 48'))+
      mirror(pine(18,81,1.06)+pine(34,81,.64))+
      pen('M46 81V41H137V81M46 47H137M46 61H137M46 66H137M137 81V28H193V81M132 28V23H198V28ZM143 81V34H187V81M143 53H187M143 61H187M152 81V65H178V81M165 65V81M193 46H216V81M193 61H216')+
      detail(panes(52,50,9,10,8)+panes(52,69,9,10,9)+panes(149,53,5,8,8)+panes(199,49,2,10,30))+
      detail(panes(150,35,5,8,17)+panes(199,62,3,6,18)),
    // UNSW: Scientia and the University Mall steps.
    UNSW: mirror(grove(26,81,1.04)+pen('M42 81L101 55M51 69L98 49M52 69V35H98M48 35L62 26H98M98 55V17L130 6M105 55V21L130 13M105 40H130M115 55V44H130')+
      detail(panes(60,39,5,8,12)+pen('M52 54H86M66 54V62M75 59V66M86 54V61M111 22H130')))+
      repeat(6,i=>pen(`M${101-i*9} ${55+i*5}h${58+i*18}`))+pen('M130 44V55')+detail(panes(114,23,5,8,16)),
    // FZU: Qishan library with a recessed, glazed central entrance.
    FZU: mirror(grove(14,81,.56)+pen('M29 81V29H93V81M24 29V24H93M37 81V36H86V81M93 81V20H101V73M101 39H130M101 59H130M111 73V64H130M83 20L95 13H130M82 20H130')+
      repeat(4,i=>pen(`M37 ${44+i*9}H86`))+
      detail(panes(44,36,5,9,44)+panes(108,40,3,9,19)+pen('M101 49H130M33 33V76M101 74H130M97 78H130')))+
      pen('M130 64V74M130 8V13')+detail(panes(109,21,5,10,17))
  };
  const skyline=document.createElementNS('http://www.w3.org/2000/svg','svg');
  skyline.setAttribute('class','city-sketch');
  skyline.setAttribute('viewBox','0 0 260 102');
  skyline.setAttribute('aria-hidden','true');
  skyline.innerHTML=Object.entries(campuses).map(([name,art])=>
    `<g data-campus="${name}">${art}</g>`).join('')+
    '<path class="water" d="M3 81H257 M61 86H199 M94 91H166"/>';
  plot.append(skyline);
  const sketches=skyline.querySelectorAll('[data-campus]');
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
    stop.setAttribute('aria-label',name+' · '+role+' · '+city+' · '+detail.querySelector('a').textContent+' · '+detail.querySelector('.career-period').textContent);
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
    heading.textContent=city;
    const region=document.createElement('span');
    region.append(country+' ',flag.cloneNode(true));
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
    const date=detail.querySelector('.career-period');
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
    for(const sketch of sketches)sketch.classList.toggle('visible-city',sketch.dataset.campus===steps[i][0]);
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
    return samplePath();
  }
  function samplePath(){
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
    // Return above the schools so the loop does not retrace the academic route.
    const restart=!manual && to===0;
    if(restart) trace.setAttribute('d','M92 16 C92 -3 8 -3 8 16');
    const path=restart?samplePath():pathTo(current,to);
    trace.style.opacity=1;
    const hold = manual ? 0 : current === 3 ? 2400 : 1350;
    const duration = motion.matches ? 0 : restart ? 1450 : manual ? 500 : Math.min(1260, 595 + path.distance * 1.12);
    segment={...path,to,manual,restart,hold,duration,elapsed:0,last:0};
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
      if(s.restart){
        progress.style.transform='scaleX('+(1-eased)+')';
        trace.style.opacity=1-eased;
      }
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
    if(s.restart)progress.style.transform="scaleX(0)";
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
    trace.style.opacity=1;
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
    begin(wrap(current+1));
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
