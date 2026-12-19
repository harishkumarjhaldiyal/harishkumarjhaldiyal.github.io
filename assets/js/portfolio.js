(() => {
  const lines = document.querySelector('#curves');
  for (let i = 0; i < 36; i++) {
    const curve = document.createElementNS('http://www.w3.org/2000/svg','path');
    curve.setAttribute('d', 'M-105 '+(600+i*4)+' C135 '+(650-i*9)+' 184 '+(280+i*9)+' 395 '+(422+i*3)+' S680 '+(420-i*5)+' 1010 '+(140+i*15));
    curve.setAttribute('opacity', .2+.012*i);
    curve.setAttribute('stroke-width', i===35 ? 2 : .95);
    lines.append(curve);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const point=document.querySelector('#contact-point');
  const tangent=document.querySelector('#tangent');
  function place(x) {
    // The Bézier is y = 232 - 96((x - 147) / 77)^2 in screen coordinates.
    const y=232-96*((x-147)/77)**2;
    const slope=-192*(x-147)/(77*77);
    const d=72/Math.hypot(1,slope);
    point.setAttribute('cx',x);
    point.setAttribute('cy',y);
    tangent.setAttribute('d','M'+(x-d)+' '+(y-d*slope)+' L'+(x+d)+' '+(y+d*slope));
  }
  if(!reduced.matches) {
    const start=performance.now();
    let animation;
    const sweep=t=>{
      const progress=Math.max(0,Math.min((t-start)/3150,1));
      place(147-55*Math.cos(progress*Math.PI));
      if(progress<1&&!reduced.matches)animation=requestAnimationFrame(sweep);
    };
    sweep(start);
    const hero=document.querySelector('.hero');
    hero.addEventListener('pointermove',e=>{
      if (reduced.matches || e.pointerType!=='mouse') return;
      cancelAnimationFrame(animation);
      place(87+120*e.clientX/hero.clientWidth);
    });
    hero.addEventListener('pointerleave',()=>place(202));
  }
  const parts = [
    ['A student wants to investigate basketball.',
      'I’m interested in shooting. I wonder whether the angle of release changes how much room the ball has to clear the rim.',
      'Which part of the shot would you like to understand? Sketch it. What could you measure, and what would you have to assume?',
      'I help the student find an appropriate supervisor and check that they can explain the mathematics they want to explore.'],
    ['What can a mathematical model explain?',
      'For a fixed shooting distance and release height, how does the launch angle affect the speed needed to reach the centre of the hoop?',
      'I ask the student what it would mean for two shots to count as comparable. Which quantities will they hold constant?',
      'I check that the student and supervisor have agreed on a focused question and a feasible way to investigate it.'],
    ['A plan for testing the model.',
      'I’ll model the path as a parabola, vary the angle and compare the speeds. I’ll start by ignoring air resistance.',
      'Show me one trajectory you can calculate by hand. What would you expect to see if your model is working?',
      'I agree a first checkpoint with the supervisor. Here, one annotated graph would tell us more about progress than a word count.'],
    ['The first set of results is overdue.',
      'Some of my curves reach the hoop while the ball is still rising. I wasn’t sure whether to discard them. I’ll bring one of those graphs to our meeting.',
      'I ask the student to show me the slope as the ball reaches the hoop. What would have to be true of the slope for the ball to enter from above?',
      'I check with the supervisor first. Has the student missed a meeting, or is there a problem with the data? We agree who will check in, what the student can bring and when we’ll follow up.'],
    ['A surprising result changes the investigation.',
      'Reaching the hoop’s centre isn’t enough. I need the ball to be descending. Now I can explain why I changed the range of angles I tested.',
      'How did the unexpected graph change your reasoning? Show me where that decision appears in your calculations.',
      'I ask supervisors to help students capture decisions like this in their own words while the thinking is still fresh.'],
    ['Can the student explain the work?',
      'I can show which model came from my reading, how I adapted it and where I checked the result by hand.',
      'I ask the student to talk through a step in their derivation and show the source behind an assumption. We check that their own contribution is clear.',
      'I make the school’s expectations clear to students and supervisors. If a question arises, I review the evidence with colleagues and give the student an opportunity to explain.'],
    ['Is the argument ready to share?',
      'I check that my conclusion answers the question. My model describes a point travelling through the centre of the hoop. A real basketball has a radius.',
      'I invite the student to explain the biggest limitation of the model and what they would change with more time.',
      'I check that final reflection, documentation and submission steps are complete, then follow up with supervisors on anything outstanding.']
  ];
  function choices(selector, callback, start) {
    const buttons = [...document.querySelectorAll(selector+' button')];
    function select(i) {
      buttons.forEach((b,n) => b.setAttribute('aria-pressed',String(n===i)));
      callback(i);
    }
    buttons.forEach((b,i) => b.addEventListener('click',()=>select(i)));
    select(start);
  }
  let step = 3, role = 2;
  const update = () => {
    document.querySelector('#ee-situation').textContent = parts[step][0];
    document.querySelector('#ee-copy').textContent = parts[step][role+1];
  };
  choices('.steps', i => {step=i;update()}, step);
  choices('.perspectives', i => {role=i;update()}, role);
  const cases = document.querySelectorAll('.case-study');
  choices('.feature-choice', i => cases.forEach((c,j)=>c.hidden=i!==j),0);

  // An opt-in, captioned introduction. No video player, cookies or autoplay.
  const tour=document.querySelector('#tour');
  const stage=tour.querySelector('.stage');
  const caption=tour.querySelector('.caption');
  const seek=tour.querySelector('input');
  const play=tour.querySelector('#playback');
  const time=tour.querySelector('#time');
  const button=document.querySelector('#watch');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[
    [0,'me','I’m Harish Kumar. I teach mathematics in Hong Kong and coordinate the IB Diploma Extended Essay.'],
    [7,'model','Why do eight pieces give us just four terms? I like to start a lesson with a question students can see.'],
    [15,'match','Turn the cube. These three pieces look different, but they have the same volume. That’s where the three in 3a²b comes from.'],
    [24,'binomial-workbook','I built a workbook so students can try an idea, ask for a hint and show me where their thinking changed.'],
    [32,'maths-dashboard','Our maths department uses the shared gradebook and dashboard I built. A pattern in the marks tells us which student work to look at together.'],
    [41,'ee-platform','As Extended Essay Coordinator, I work with 23 supervisors. Behind every milestone is a student learning to make their own research decisions.']
  ];
  let current=-1,position=0,from=0,frame=0,playing=false,draw;
  const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
  function display() {
    let i=scenes.length-1;
    while (i>0 && scenes[i][0]>position) i--;
    const [start,kind,words]=scenes[i],width=(scenes[i+1]?.[0]||50)-start;
    const progress=reduce.matches ? .45 : (position-start)/width;
    const isCube=kind==='model'||kind==='match';
    if (i!==current) {
      current=i;
      caption.textContent=words;
      stage.replaceChildren();
      if (isCube) {
        const model=document.createElementNS('http://www.w3.org/2000/svg','svg');
        model.setAttribute('viewBox','0 0 480 352');
        model.setAttribute('aria-hidden','true');
        model.id='tour-model';
        stage.append(model);
        draw=window.makePortfolioCube(model);
      } else {
        const image=new Image();
        image.alt='';
        if(kind==='me') image.className='me';
        image.src=kind==='me'?'/assets/img/harish-560.webp':'/assets/img/projects/'+kind+'.jpg';
        stage.append(image);
      }
      if(!reduce.matches && stage.animate) stage.animate([{opacity:.3},{opacity:1}],{duration:350});
    }
    if(isCube){
      const t=kind==='match'?progress+1:progress;
      draw(-.44-1.95*t,.46+.18*Math.sin(t*4),.62,.27*Math.min(1,progress*2+(kind==='match'?1:0)),kind==='match'?'1':'all');
    } else {
      stage.firstChild.style.transform='scale('+(reduce.matches?1:1+progress*.075)+')';
    }
    seek.value=position;
    time.textContent=clock(position)+' / 0:50';
  }
  function stop(){
    cancelAnimationFrame(frame);
    playing=false;
    play.textContent=position>=50?'Replay':'Play';
  }
  function tick(t) {
    position=Math.min(50,Math.max(0,(t-from)/1000));
    display();
    if(position>=50)stop();
    else frame=requestAnimationFrame(tick);
  }
  function start() {
    if(position>=50)position=0;
    playing=true;
    play.textContent='Pause';
    from=performance.now()-1000*position;
    tick(performance.now());
  }
  seek.addEventListener('input',()=>{
    position=Number(seek.value);
    from=performance.now()-1000*position;
    if(!playing)stop();
    display();
  });
  play.addEventListener('click',()=>playing?stop():start());
  button.addEventListener('click',()=>{
    position=0;
    tour.showModal();
    start();
  });
  tour.querySelector('#close-tour').addEventListener('click',()=>tour.close());
  tour.addEventListener('close',()=>{stop();stage.replaceChildren();current=-1;button.focus({preventScroll:true})});
  document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)stop()});
  if(tour.showModal && window.makePortfolioCube)button.hidden=false;
})();
