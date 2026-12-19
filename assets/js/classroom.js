(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(ns,tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    parent.appendChild(node);
    return node;
  }

  // Orthographic projection. Rotate the eight actual cuboids as a single model.
  function cube(target) {
    const defs = svg('defs',{},target);
    const palette = [
      ['#92caff','#497dff','#2f58db'],
      ['#7ef6e3','#1bc8be','#119697'],
      ['#ffe8a9','#ffbc5b','#ed9336'],
      ['#ffd1ff','#df83e5','#ac54c6']
    ];
    for (const [k,colours] of palette.entries()) {
      for (let face=0;face<3;face++) {
        const gradient=svg('linearGradient',{id:target.id+'-fill-'+k+face,x1:0,y1:0,x2:.75,y2:1},defs);
        svg('stop',{'stop-color':colours[face],offset:'0'},gradient);
        svg('stop',{'stop-color':colours[face],'stop-opacity':.82,offset:'1'},gradient);
      }
    }
    const pieces=Array.from({length:8},(_,i)=>{
      const sides=[i&1,(i>>1)&1,i>>2];
      const kind = sides.reduce((sum,j)=>sum+j,0);
      const group=svg('g',{'stroke-linejoin':'round','stroke-width':'1.4'},target);
      const faces=[0,1,2].map(()=>svg('polygon',{},group));
      return {sides,kind,group,faces};
    });
    const guide=svg('g',{'font-style':'italic','font-size':'20','font-family':'Georgia,serif',fill:'#e6f3ff'},target);
    const letters=['a','b'].map(l=>{const t=svg('text',{'text-anchor':'middle'},guide); t.textContent=l;return t});
    let sortKey='';
    return (yaw,pitch,ratio,gap,term) => {
      const c=Math.cos(yaw),s=Math.sin(yaw),h=Math.sin(pitch),v=Math.cos(pitch);
      const xAxis=[c,0,s], yAxis=[-s*h,v,c*h], depth=[-s*v,-h,c*v];
      const size=303/Math.max(1.5,yAxis.reduce((a,b)=>a+Math.abs(b),0));
      const dot=(p,axis)=>p[0]*axis[0]+p[1]*axis[1]+p[2]*axis[2];
      const project=p=>[240+size*dot(p,xAxis),179+size*dot(p,yAxis)];
      const coords=[[-.5,-.5+ratio*(1-gap)],[.5-(1-ratio)*(1-gap),.5]];
      const sorted=pieces.slice().sort((a,b)=>dot(a.sides,depth)-dot(b.sides,depth));
      const key=sorted.map(p=>p.sides.join('')).join('');
      if (sortKey!==key) {
        sorted.forEach(p=>target.appendChild(p.group));
        target.appendChild(guide);
        sortKey=key;
      }
      for (const {kind,sides,group,faces} of sorted) {
        const muted=term!=='all' && kind!==Number(term);
        group.setAttribute('opacity', muted ? .095 : 1);
        group.setAttribute('stroke',muted?'#dbf3ff':'#e2f7ff');
        group.setAttribute('stroke-opacity',muted?1:.75);
        for (let d=0;d<3;d++) {
          const pts=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>{
            const p=[0,0,0], e=(d+1)%3, f=(d+2)%3;
            p[d]=coords[sides[d]][depth[d]>0?1:0];
            p[e]=coords[sides[e]][a];
            p[f]=coords[sides[f]][b];
            return project(p).map(t=>t.toFixed(2)).join(',');
          });
          const face=d===1?0:((xAxis[d]*depth[d]>0)?2:1);
          faces[d].setAttribute('points',pts.join(' '));
          faces[d].setAttribute('fill',muted?'none':'url(#'+target.id+'-fill-'+kind+face+')');
        }
      }
      // Put both dimension labels outside the silhouette, along the same split edge.
      const dim = Math.abs(c) >= Math.abs(s)?0:2;
      const other=2-dim;
      letters.forEach((t,i)=>{
        const point=[0,-.5,0];
        point[other]=yAxis[other]>0?-.5:.5;
        point[dim]=(coords[i][0]+coords[i][1])/2;
        const [x,y]=project(point);
        const shift=Math.sign(xAxis[dim])*yAxis[dim];
        t.setAttribute('x',x+20*shift);
        t.setAttribute('y',y-11);
      });
    };
  }
  const render = cube($('solid'));
  let yaw=-.61,pitch=.47,term='all';
  function draw() {render(yaw,pitch,Number($('side').value)/100,Number($('gap').value)*.0035,term)}
  const explanations=[
    'There’s just one way to choose a on all three edges. That gives us the large blue cube when a is longer than b.',
    'Choose b for the width, height or depth. The three turquoise pieces have the same volume, a²b, even though they face different directions.',
    'Choose a just once. There are three possible directions for that edge. Each gold piece has volume ab².',
    'Choose b in all three directions. Only one piece has volume b³. What happens to it as you increase a while keeping the total edge length fixed?'
  ];
  const intro=$('explanation').textContent;
  function selectTerm(k) {
    term=k;
    all('[data-term]').forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.term)));
    all('#coeff b').forEach((b,i)=>b.classList.toggle('lit',String(i)===k));
    $('explanation').textContent=k==='all'?intro:explanations[k];
    $('solid').setAttribute('aria-label', 'Drag or use arrow keys to rotate the cube. '+$('explanation').textContent);
    draw();
  }
  all('[data-term]').forEach(b=>b.addEventListener('click',()=>selectTerm(b.dataset.term)));
  for(const id of ['gap','side']) $(id).addEventListener('input',draw);
  $('reset-cube').addEventListener('click',()=>{
    yaw=-.61; pitch=.47; $('side').value=62; $('gap').value=55; selectTerm('all');
  });
  let drag;
  function rotate(dx,dy) {
    yaw+=dx;
    pitch=Math.min(1.35,Math.max(.08,pitch+dy));
    draw();
  }
  $('solid').addEventListener('pointerdown',e=>{
    if (!e.isPrimary) return;
    $('solid').setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  });
  $('solid').addEventListener('pointermove',e=>{
    if (!drag || !e.isPrimary) return;
    rotate((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.008);
    drag=[e.clientX,e.clientY];
  });
  $('solid').addEventListener('lostpointercapture',()=>drag=null);
  $('solid').addEventListener('keydown',e=>{
    const deltas={ArrowUp:[0,.13],ArrowDown:[0,-.13],ArrowLeft:[-.15,0],ArrowRight:[.15,0]};
    if(deltas[e.key]) {e.preventDefault();rotate(...deltas[e.key])}
  });
  draw();

  // Attempts are temporary and private to this page. The workbook has its own demo data.
  const bank=[
    {
      q:'For a²b, one edge has length b. It could be the width or the height. What other direction is possible? Count all the choices, including that last one.',
      answer:3, hints:['Think about a box. It has width, height and depth.', 'Select 3a²b on the model. Count the turquoise pieces.'],
      why:'Width, height or depth. Each choice produces one piece with volume a²b.',
      ask:'I’d ask the student to point to the b edge of each turquoise piece. Can they explain why the volumes match?'
    },
    {
      q:'In (a + 2b)³, what is the coefficient of a²b? Think about how one length changes in each turquoise piece.',
      answer:6,hints:['There are three ways to choose a single 2b from the three brackets.', 'Each of the three pieces now contributes 2a²b. Add their coefficients.'],
      why:'Three choices for the 2b edge, with a factor of two each time. That gives 6a²b.',
      ask:'I’d ask the student to draw one piece and label the length that doubled. Then I’d ask how many such pieces there are.'
    },
    {
      q:'Extend the idea to four brackets. What is the coefficient of a²b² in (a + 2b)⁴? How could you justify it without expanding everything?',
      answer:24, hints:['Choose two of the four brackets to supply 2b. How many different pairs can you choose?', 'There are six pairs. Each contributes a factor of two twice.'],
      why:'The six pairs each give 4a²b². Six lots of four give a coefficient of 24.',
      ask:'I’d ask for a list of the pairs, then ask how they know it is complete. Can they generalise to any number of brackets?'
    }
  ];
  const records=bank.map(()=>({guesses:[],hints:0,feedback:''}));
  let level=1;
  function showRecord(){
    const r=records[level],sample=!r.guesses.length&&!r.hints;
    const guesses=sample?[3,6]:r.guesses;
    const task=sample?1:level;
    const correct=guesses.at(-1)===bank[task].answer;
    $('source').textContent=sample?'Example from a fictional learner on the core question. Try a question to see your own attempts here.':'Your '+['Build confidence','Core','Go deeper'][task]+' activity. This record clears when you reload the page.';
    $('attempts').replaceChildren();
    for (const text of ['Answers · '+(guesses.join(' → ')||'None yet'),'Hints · '+(sample?1:r.hints),correct?'Correct':'In progress']){
      const badge=document.createElement('span');badge.textContent=text;$('attempts').append(badge);
    }
    let response=bank[task].ask;
    if(task===1 && guesses.includes(3)) response='A first answer of 3 suggests they may have counted the pieces. I’d ask which edge doubled and how that affects the volume.'+(correct?' Then I’d change 2b to 3b and ask them to explain their prediction.':'');
    else if (correct && !r.hints && guesses.length===1) response=['I’d ask what happens if the b edge doubles. Can they predict the new coefficient?','I’d ask which coefficient changes by a factor of four when b doubles. Can they justify it using the gold pieces?','I’d ask how the number of pairs changes if we use five brackets. Can they find a general rule?'][task];
    $('response').textContent=response;
  }
  function refresh(){
    const r=records[level];
    $('question').textContent=bank[level].q;
    $('feedback').textContent=r.feedback;
    $('hint').textContent=r.hints===2?'Review hints':'Hint';
    $('hint').hidden=r.guesses.at(-1)===bank[level].answer;
    $('answer').value='';
  }
  function lesson(id,move){
    all('[data-lesson]').forEach(b=>{
      const selected=b.dataset.lesson===id;
      b.setAttribute('aria-pressed',String(selected));
      $(b.dataset.lesson).hidden=!selected;
      if(selected && move) b.focus({preventScroll:true});
    });
    if (id==='teacher') showRecord();
    if (move) document.querySelector('.lesson-content').scrollIntoView({block:'nearest'});
  }
  all('[data-lesson]').forEach(b=>b.addEventListener('click',()=>lesson(b.dataset.lesson,false)));
  all('[data-go]').forEach(b=>b.addEventListener('click',()=>lesson(b.dataset.go,true)));
  all('[data-level]').forEach(b=>b.addEventListener('click',()=>{
    level=Number(b.dataset.level);
    all('[data-level]').forEach(other=>other.setAttribute('aria-pressed', String(other===b)));
    refresh();
  }));
  $('exercise').addEventListener('submit',e=>{
    e.preventDefault();
    const n=Number($('answer').value),task=bank[level],r=records[level];
    r.guesses.push(n);
    r.feedback=n===task.answer?'Yes. '+task.why:
      (level===1 && n===3?'You’ve counted the pieces. What happens to each volume when b doubles?':level===2 && n===6?'Six pairs is right. What factor comes from each pair?':'Try again. Count the possible positions first, then consider what each one contributes.');
    refresh();
    if(n!==task.answer) $('answer').focus({preventScroll:true});
  });
  $('hint').addEventListener('click',()=>{
    const r=records[level];
    r.feedback = r.hints===2 ? bank[level].hints.join(' ') : bank[level].hints[r.hints++];
    $('feedback').textContent=r.feedback;
    $('hint').textContent=r.hints===2?'Review hints':'Next hint';
  });
  refresh();

  const words={
    en:[['Turning point','The point where this curve stops falling and starts rising.'],['Gradient','The slope of the tangent shows how steep the curve is at that point.'],['Roots','The x-values where the curve meets the horizontal axis.']],
    'zh-Hant':[['頂點','這條拋物線由下降轉為上升的點。'],['斜率','切線的斜率表示曲線在該點的傾斜程度。'],['根','曲線與橫軸相交時的 x 值。']],
    'zh-Hans':[['顶点','这条抛物线由下降转为上升的点。'],['斜率','切线的斜率表示曲线在该点的倾斜程度。'],['根','曲线与横轴相交时的 x 值。']],
    ko:[['꼭짓점','이 포물선이 내려가다가 다시 올라가기 시작하는 점입니다.'],['기울기','접선의 기울기는 곡선이 그 점에서 얼마나 기울어져 있는지를 나타냅니다.'],['근','곡선이 가로축과 만나는 점의 x값입니다.']],
    ja:[['頂点','この放物線が下降から上昇に転じる点です。'],['傾き','接線の傾きは、その点での曲線の傾きです。'],['解','曲線が横軸と交わる点の x 座標です。']]
  };
  let running=0, concept=0, lang='en';
  const concepts=all('.concepts button');
  function translate(){
    $('translation').lang=lang;
    $('translation').querySelector('strong').textContent=words[lang][concept][0];
    $('translation').querySelector('p').textContent=words[lang][concept][1];
  }
  all('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
    all('[data-lang]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
    lang=b.dataset.lang;
    translate();
  }));
  function mark(t){
    const x=16+168*t,y=15+360*t*(1-t);
    $('dot').style.transform='translate('+x+'px,'+y+'px)';
    if(concept===1){
      const slope=360*(1-2*t)/168, dx=40/Math.hypot(1,slope);
      $('slope').setAttribute('d','M'+(x-dx)+' '+(y-dx*slope)+'L'+(x+dx)+' '+(y+dx*slope));
    }
  }
  function rest(){
    mark([.5,.74,5/6][concept]);
    $('dot').style.visibility=concept===2?'hidden':'visible';
  }
  concepts.forEach((btn,i)=>btn.addEventListener('click',()=>{
    cancelAnimationFrame(running);
    concept=i;
    concepts.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    $('trace-steps').style.visibility='hidden';
    $('word-axes').setAttribute('d',i===2?'M8 65H192M100 142V8':'M8 116H192M100 142V8');
    $('roots').setAttribute('visibility',i===2?'visible':'hidden');
    $('slope').setAttribute('visibility',i===1?'visible':'hidden');
    rest(); translate();
  }));
  $('replay').addEventListener('click',()=>{
    cancelAnimationFrame(running);
    const start=performance.now();
    function trace(t) {
      const f=Math.max(0,Math.min(1,(t-start)/2600));
      const end=[.5,.74,5/6][concept];
      const x=f<.36 ? f/.72 : f<.46 ? .5 : f<.76 ? .5+(f-.46)/.6 : 1-(1-end)*(f-.76)/.24;
      mark(x);
      if(f<1) running=requestAnimationFrame(trace);
      else rest();
    }
    if(reduce.matches){
      const dots=$('trace-steps');
      dots.style.visibility=dots.style.visibility==='visible'?'hidden':'visible';
    } else {
      $('dot').style.visibility='visible';
      trace(start);
    }
  });
  // Reuse the same geometry in the opt-in introduction.
  window.makePortfolioCube=cube;
})();
