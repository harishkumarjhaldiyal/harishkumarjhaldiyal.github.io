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
})();
