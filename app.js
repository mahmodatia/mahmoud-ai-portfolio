/* Mahmoud Atia / Systems Not Slides. Dependency-free interactive portfolio. */
(() => {
  'use strict';
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const go = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block:'start'}); };

  // Page-level interactions
  const scrollBar = $('#scroll-progress');
  let scrollPending = false;
  function onScroll() {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollBar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      scrollPending = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  const glow = $('#cursor-glow');
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !reduced.matches) { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; glow.style.opacity = '1'; } }, {passive:true});
  window.addEventListener('pointerleave', () => {glow.style.opacity = '0';});

  const menuBtn = $('#menu-toggle');
  const nav = $('.main-nav');
  menuBtn.addEventListener('click', () => { const open = !nav.classList.contains('open'); nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open?'Close menu':'Open menu'); });
  $$('.main-nav a').forEach(a => a.addEventListener('click', () => {nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}));

  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(e => {if(e.isIntersecting){e.target.classList.add('visible'); observer.unobserve(e.target);}}), {threshold:.05,rootMargin:'0px 0px -25px 0px'});
    $$('.project-card, .proof-stat, .design-feature, .approach-left, .approach-right, .about-head, .about-facts').forEach(el => {el.classList.add('reveal');observer.observe(el);});
  }

  // Custom reactive constellation, driven by canvas and real project nodes.
  const network = $('#network-canvas');
  const visual = $('.hero-visual');
  const ctx = network.getContext('2d');
  let canvasWidth=1, canvasHeight=1, canvasShown=true, frame=0, pointer={x:.5,y:.5,inside:false};
  const positions = [[.74,.27],[.27,.30],[.24,.73],[.76,.77]];
  let dpr=1;
  function resizeCanvas() {
    dpr=Math.min(devicePixelRatio || 1,2); const b=visual.getBoundingClientRect(); canvasWidth=b.width; canvasHeight=b.height;
    network.width=Math.round(canvasWidth*dpr);network.height=Math.round(canvasHeight*dpr);
    network.style.width=canvasWidth+'px';network.style.height=canvasHeight+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);renderNetwork();
  }
  function renderNetwork() {
    const w=canvasWidth,h=canvasHeight,cx=w*.5,cy=h*.51,t=reduced.matches?0:frame*.012;
    ctx.clearRect(0,0,w,h);
    const r=Math.min(w,h)*.285;
    for(let ring=0;ring<3;ring++){
      ctx.beginPath();ctx.ellipse(cx,cy,r*(.58+ring*.33),r*(.58+ring*.33),0,0,Math.PI*2);
      ctx.strokeStyle=ring===2?'rgba(160,221,120,.12)':'rgba(153,211,115,.17)'; ctx.lineWidth=1; ctx.setLineDash(ring===2?[2,10]:[]);ctx.stroke();
    }
    ctx.setLineDash([]);
    for(let j=0;j<positions.length;j++){
      const [px,py]=positions[j],x=px*w,y=py*h;
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo((cx+x)*.5+(j%2?22:-22),(cy+y)*.5+(j<2?-12:12),x,y);
      ctx.strokeStyle='rgba(185,240,145,.30)';ctx.lineWidth=1.2;ctx.stroke();
      const p=.5+.5*Math.sin(t*.72+j*1.4);
      const lineX=cx+(x-cx)*p,lineY=cy+(y-cy)*p;
      ctx.beginPath();ctx.arc(lineX,lineY,2.1,0,7);ctx.fillStyle='#c7f56e';ctx.fill();
      ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.strokeStyle='rgba(194,253,144,.35)';ctx.stroke();
    }
    for(let i=0;i<28;i++){
      const a=(i/28)*Math.PI*2+t*(i%2?-.22:.13);
      const ra=r*(1.1+Math.sin(i*2.8)*.34);
      const x=cx+Math.cos(a)*ra,y=cy+Math.sin(a)*ra;
      ctx.beginPath();ctx.arc(x,y,i%4===0?1.4:.75,0,7);
      ctx.fillStyle=i%3?'rgba(173,228,148,.27)':'rgba(203,249,165,.7)';ctx.fill();
    }
    const halo=ctx.createRadialGradient(cx,cy,8,cx,cy,90);halo.addColorStop(0,'rgba(150,255,101,.13)');halo.addColorStop(1,'rgba(150,255,101,0)');ctx.beginPath();ctx.arc(cx,cy,90,0,7);ctx.fillStyle=halo;ctx.fill();
    const cross=27;
    ctx.strokeStyle='rgba(203,248,177,.35)';ctx.beginPath();ctx.moveTo(cx-cross,cy);ctx.lineTo(cx+cross,cy);ctx.moveTo(cx,cy-cross);ctx.lineTo(cx,cy+cross);ctx.stroke();
  }
  function animateNetwork(){if(!canvasShown)return;frame++;renderNetwork();if(!reduced.matches)requestAnimationFrame(animateNetwork);}
  visual.addEventListener('pointermove', e => { if(e.pointerType==='mouse' && !reduced.matches && innerWidth>940){const b=visual.getBoundingClientRect(); const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;visual.style.transform=`perspective(1300px) rotateY(${(x-.5)*6}deg) rotateX(${(.5-y)*5}deg)`;} });
  visual.addEventListener('pointerleave', () => {visual.style.transform='';});
  if('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(visual); else window.addEventListener('resize',resizeCanvas);
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{const showing=entries[0].isIntersecting;if(showing && !canvasShown){canvasShown=true;animateNetwork();} else if (!showing){canvasShown=false;}},{threshold:.01}).observe(visual);
  resizeCanvas();animateNetwork();
  $$('.network-node').forEach(b => b.addEventListener('click',()=>go(b.dataset.target)));

  // Information-mode switch: editorial outcomes vs architecture.
  $$('[data-view]').forEach(button=>button.addEventListener('click',()=>{
    const mode=button.dataset.view;
    $$('[data-view]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
    $$('.mode-text').forEach(p=>{p.textContent=p.dataset[mode];});
  }));

  // Case studies grounded in user-provided project descriptions and screenshots.
  const cases={
    commerce:{id:'01 / INDEPENDENT PRODUCT',name:'AI E-Commerce',suffix:'Operations',kind:'Functional prototype — tested Gmail & Shopify integrations',lede:'A decision-support and operations workflow for customer support in e-commerce, built to keep the human in charge of sensitive actions.',tags:['Python','FastAPI','PostgreSQL','Redis','Celery','Docker','Gmail API','Shopify API'],image:'assets/ecommerce-dashboard.jpg',note:'Actual project dashboard screenshot provided from Upwork portfolio. Visible dashboard figures refer to an example/test environment and are not presented as commercial KPIs.',challenge:'Support teams juggle customer messages, order data, policies, and actions that may affect real orders and refunds.',approach:'Built a backend-driven flow that links email to store information, proposes the next step, and places sensitive decisions behind an approval gate. Tracks decisions with audit history and editable drafts.',engineering:['FastAPI services and external API integrations for Gmail and Shopify.','PostgreSQL, Redis, Celery and Docker are documented in the project architecture.','Rules-based mode used in development; LLM integration is supported but paid operation is currently disabled.','Human-in-the-loop review and audit logging support oversight.'],evidence:['Gmail + Shopify connections tested','Functional development prototype','Independent, owned project'],boundary:'Not launched as a commercial SaaS. The LLM API is not currently active in the cost-controlled demonstration mode.',links:[{label:'OPEN GITHUB REPOSITORY ↗',href:'https://github.com/mahmodatia/ai-ecommerce-ops'}]},
    madari:{id:'04 / LAUNCHED PRODUCT',name:'Madari',suffix:'Education OS',kind:'Live educational SaaS — independent product',lede:'A practical system for organizing the day-to-day work of teachers: students, groups, classes, attendance, payments and follow-up.',tags:['Node.js','Express 5','MariaDB','Nunjucks','Hostinger','Product Development'],image:null,note:'Conceptual system illustration. Not a screenshot from the deployed application.',challenge:'Teachers and learning centers often manage groups, lessons, attendance, money, and parent communications in disconnected processes.',approach:'Prioritized essential management workflows over novelty features and launched the product as a working web platform. Approximately 20 teachers had registered at the time described; active usage is not established.',engineering:['Production backend built with Node.js and Express 5.','MariaDB database hosted on Hostinger; repository documentation also notes PostgreSQL support.','Nunjucks powers server-rendered frontend templates.','Chose Node.js to reuse existing paid hosting shared with other sites, avoiding unnecessary infrastructure cost.'],evidence:['Live site on madaredu.me','Approximately 20 registered teachers','Founder-led end-to-end development'],boundary:'Madari does not currently have AI features. Future ideas are not listed as implemented capabilities.',links:[{label:'OPEN LIVE PRODUCT ↗',href:'https://madaredu.me'}]},
    student:{id:'03 / FREELANCE CLIENT PROJECT',name:'Student',suffix:'Early Warning',kind:'Machine learning + API + decision support',lede:'A student-absenteeism risk prototype that connects predictive models with a dashboard and an intervention tracking workflow.',tags:['Python','FastAPI','Scikit-learn','XGBoost','Pandas','Railway'],image:'assets/student-ews.jpg',note:'Project visual supplied from the freelance portfolio.',challenge:'A prediction alone is not useful to school staff unless it can become an understandable signal and an actionable follow-up.',approach:'Combined individual and CSV batch risk predictions (High, Medium and Low) with monitoring, suggested follow-up actions, intervention logs and administrator-facing workflows.',engineering:['Compared Logistic Regression, Random Forest and XGBoost.','Built REST API functionality using FastAPI and Python.','Delivered a dashboard and intervention tracking workflow.','Deployed a trial demo to Railway and handed over the complete source code to the client.'],evidence:['Delivered freelance client project','Demo hosted on Railway','Full source code handed over'],boundary:'Developed using a publicly available dataset; no verified school deployment or educational outcome is claimed.',links:[]},
    cosmetic:{id:'02 / FREELANCE CLIENT PROJECT',name:'Cosmetic',suffix:'Screening',kind:'Deep learning + computer vision + explainability',lede:'An explainable image-screening prototype using transfer learning, input validation, and visual interpretation rather than a binary claim of authenticity.',tags:['Python','TensorFlow','ResNet50','CLIP','Grad-CAM','Gradio'],image:'assets/cosmetic-cv.jpg',note:'Project visual from the freelance portfolio; evaluation figures below come from the supplied final-results slide.',challenge:'Detect visual indicators associated with original and potentially counterfeit cosmetics, while rejecting unsupported images and showing why the model makes a prediction.',approach:'Independently gathered online product images, organized data before training, fine-tuned a ResNet50 model and built an interactive Gradio interface with CLIP-based input validation and Grad-CAM visualizations.',engineering:['ResNet50 transfer learning with an initial frozen-backbone phase and subsequent fine-tuning.','Train, validation and held-out test split before training; class weighting and validation-based threshold selection.','CLIP input validation, Grad-CAM explanatory overlays and Gradio interface.','Reported 97.81% accuracy and 97.70% macro F1 on 137 held-out test images.'],evidence:['97.81% held-out test accuracy','97.70% macro F1-score','137 test images'],boundary:'Images were collected and labeled manually from online sources. These metrics apply to the project test set, not independent certification of product authenticity or guaranteed field performance.',links:[]}
  };
  const modal=$('#case-modal'),caseContent=$('#case-content'),closeCase=$('#close-case');
  const esc=(s)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function caseMarkup(data){
    const pic=data.image?`<div class="case-visual"><img src="${data.image}" alt="Project illustration: ${esc(data.name+' '+data.suffix)}"></div>`:`<div class="case-visual madari-modal-visual">MADARI<span>.</span></div>`;
    const links=data.links.map(l=>`<a href="${l.href}" rel="noopener noreferrer" target="_blank">${esc(l.label)}</a>`).join(' ');
    const extra=data===cases.cosmetic?`<div class="case-story"><h3>Evaluation slide ↘</h3><div><img src="assets/cosmetic-metrics.jpg" alt="Final test slide reporting 97.81 percent accuracy and macro F1 of 97.70 percent on 137 images" loading="lazy"><p class="case-image-note">Source: supplied presentation screenshot. Scores are limited to this held-out sample.</p></div></div>`:'';
    return `<div class="case-hero"><span class="case-eyebrow">${esc(data.id)} / ENGINEERING NOTES</span><h2>${esc(data.name)}<br><span>${esc(data.suffix)}.</span></h2><p class="case-lede">${esc(data.lede)}</p><div class="case-tags">${data.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>${pic}<p class="case-image-note">${esc(data.note)}</p><div class="case-story"><h3>01 / The problem.</h3><p>${esc(data.challenge)}</p></div><div class="case-story"><h3>02 / The approach.</h3><p>${esc(data.approach)}</p></div><div class="case-story"><h3>03 / Under the hood.</h3><ul>${data.engineering.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div><div class="case-story"><h3>04 / What can be verified.</h3><div class="case-evidence">${data.evidence.map(e=>`<span>${esc(e)}</span>`).join('')}</div></div>${extra}<div class="case-story"><h3>05 / Honest boundaries.</h3><p>${esc(data.boundary)}</p></div><div class="case-end"><div>${links}</div><button type="button" id="case-back">CLOSE CASE STUDY ↑</button></div>`;
  }
  let opener=null;
  function openCase(key){const data=cases[key];if(!data)return;opener=document.activeElement;caseContent.innerHTML=caseMarkup(data);modal.showModal();modal.scrollTop=0;$('#case-back',modal).addEventListener('click',()=>modal.close());closeCase.focus();document.body.style.overflow='hidden';}
  $$('.open-case').forEach(b=>b.addEventListener('click',()=>openCase(b.dataset.case)));
  closeCase.addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.addEventListener('close',()=>{document.body.style.overflow='';if(opener)opener.focus();});

  // Workflow simulation: illustrative and strictly no external requests.
  const workflow=$$('#workflow li'),consoleLines=$('#console-lines'),labStatus=$('#lab-status'),labPill=$('#lab-pill'),labCount=$('#lab-step-count'),runBtn=$('#run-lab'),resetBtn=$('#reset-lab');
  const messages=[
    {t:'[INBOX] New customer request: “I would like a refund for my order.”',cls:''},
    {t:'[CONTEXT] Simulated order found. Order data available for policy review.',cls:''},
    {t:'[POLICY] Rules-mode recommendation: gather facts, do not issue a refund automatically.',cls:'warn'},
    {t:'[SAFETY] Approval required. Sensitive action remains blocked pending human review.',cls:'warn'},
    {t:'[DRAFT] Prepared editable response for the operator. No real email was sent.',cls:'success'}
  ];
  let labTimer=null, labStep=-1;
  const setWorkflow=(idx)=>workflow.forEach((li,i)=>{li.classList.toggle('done',i<idx);li.classList.toggle('current',i===idx);li.querySelector('b').textContent=i<idx?'✓':i===idx?'●':'○';});
  const resetLab=()=>{if(labTimer)clearTimeout(labTimer);labStep=-1;setWorkflow(0);consoleLines.innerHTML='<p class="console-empty">&gt; Awaiting simulation input<span class="cursor-blink">_</span></p>';labStatus.textContent='READY FOR INPUT';labPill.textContent='IDLE';labCount.textContent='00 / 05';runBtn.disabled=false;runBtn.innerHTML='RUN THE SIMULATION <span>▶</span>';resetBtn.disabled=true;};
  const stepLab=()=>{
    labStep++;if(labStep>=messages.length){labStatus.textContent='SAFE DEMO COMPLETED';labPill.textContent='COMPLETE';labPill.style.color='#c7f56e';runBtn.disabled=false;runBtn.innerHTML='RUN AGAIN <span>↻</span>';resetBtn.disabled=false;setWorkflow(messages.length);return;}
    const line=document.createElement('p');line.textContent=messages[labStep].t;line.className=messages[labStep].cls;consoleLines.appendChild(line);setWorkflow(labStep);labCount.textContent=String(labStep+1).padStart(2,'0')+' / 05';labStatus.textContent='SIMULATION RUNNING';labPill.textContent='RUNNING';labTimer=setTimeout(stepLab,900);
  };
  runBtn.addEventListener('click',()=>{resetLab();runBtn.disabled=true;consoleLines.innerHTML='';stepLab();});resetBtn.addEventListener('click',resetLab);

  // Engineering process tabs.
  const steps=[
    {title:'Start with the user’s problem.',copy:'Madari began with the practical needs of teachers: managing classes, attendance, payments and follow-up, rather than adding AI for the sake of AI.',context:'PROJECT REFERENCE — MADARI'},
    {title:'Make the trade-offs explicit.',copy:'For Madari, Node.js reused an existing paid hosting environment. For AI E-Commerce Ops, sensitive operations require a human approval stage. Different constraints demand different systems.',context:'PROJECTS — MADARI / AI E-COMMERCE OPS'},
    {title:'Test the entire workflow.',copy:'The student-risk application joined ML model comparison with FastAPI predictions, an interactive dashboard, and a client-accessible Railway demo. A working feature is more than a model metric.',context:'PROJECT REFERENCE — STUDENT EARLY WARNING'},
    {title:'Deliver what can be used.',copy:'Client projects were delivered with source code and demonstrable workflows. Madari was launched as a product. Work that ships creates new feedback and better decisions.',context:'PROJECTS — CLIENT DELIVERY / MADARI'}
  ];
  const tabButtons=$$('[data-step]');
  function selectTab(i,focus=false){const data=steps[i];tabButtons.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;});$('#process-title').textContent=data.title;$('#process-copy').textContent=data.copy;$('#process-context').textContent=data.context;$('#approach-panel').setAttribute('aria-labelledby',`approach-tab-${i}`);if(focus)tabButtons[i].focus();}
  tabButtons.forEach((b,i)=>{b.addEventListener('click',()=>selectTab(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();selectTab((i+1)%tabButtons.length,true);}if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();selectTab((i-1+tabButtons.length)%tabButtons.length,true);}});});selectTab(0);

  // Cmd/Ctrl+K command palette for rapid navigation.
  const command=$('#command-overlay'),input=$('#command-input'),opts=$('#command-options');
  const commands=[
    {name:'Selected work',hint:'All featured projects',action:()=>go('work')},
    {name:'AI E-Commerce Ops',hint:'Python / FastAPI',action:()=>go('project-commerce')},
    {name:'Madari — live SaaS',hint:'Node.js / MariaDB',action:()=>go('project-madari')},
    {name:'Student Early Warning',hint:'ML / FastAPI',action:()=>go('project-student')},
    {name:'Cosmetic Screening',hint:'ResNet50 / Computer Vision',action:()=>go('project-cosmetic')},
    {name:'Engineering decisions',hint:'The decision console',action:()=>go('decisions')},
    {name:'Interactive lab',hint:'Workflow simulation',action:()=>go('lab')},
    {name:'Engineering process',hint:'How I build',action:()=>go('approach')},
    {name:'About Mahmoud',hint:'Profile & experience',action:()=>go('about')},
    {name:'Contact Mahmoud',hint:'Email',action:()=>{location.href='mailto:mahmodatia108@gmail.com';}},
    {name:'Open GitHub',hint:'External site',action:()=>window.open('https://github.com/mahmodatia','_blank','noopener')}
  ];
  let listed=[],selected=0,lastFocus=null;
  function renderCommands(){const q=input.value.trim().toLowerCase();listed=commands.filter(c=>`${c.name} ${c.hint}`.toLowerCase().includes(q));selected=0;renderList();}
  function renderList(){opts.replaceChildren();listed.forEach((c,i)=>{const b=document.createElement('button');b.className='command-option'+(i===selected?' active':'');b.type='button';b.innerHTML=`${esc(c.name)}<span>${esc(c.hint)} ↗</span>`;b.addEventListener('click',()=>choose(i));b.addEventListener('mouseenter',()=>{selected=i;$$('.command-option',opts).forEach((x,j)=>x.classList.toggle('active',j===i));});opts.appendChild(b);});if(listed.length===0){const p=document.createElement('p');p.textContent='No matching sections or projects.';p.style.padding='15px 24px';opts.appendChild(p);}}
  function openCommand(){lastFocus=document.activeElement;command.hidden=false;input.value='';renderCommands();input.focus();}
  function closeCommand(){command.hidden=true;if(lastFocus)lastFocus.focus();}
  function choose(i){if(!listed[i])return;closeCommand();listed[i].action();}
  $('#command-trigger').addEventListener('click',openCommand);$('#command-close').addEventListener('click',closeCommand);$('[data-close-command]').addEventListener('click',closeCommand);input.addEventListener('input',renderCommands);
  input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();selected=Math.min(selected+1,listed.length-1);renderList();}if(e.key==='ArrowUp'){e.preventDefault();selected=Math.max(selected-1,0);renderList();}if(e.key==='Enter'){e.preventDefault();choose(selected);}});
  document.addEventListener('keydown',e=>{const el=document.activeElement;const typing=el && (el.matches('input,textarea')||el.isContentEditable);if((e.key==='k'||e.key==='K') && ((e.ctrlKey||e.metaKey)||!typing)&&!modal.open){e.preventDefault();if(command.hidden)openCommand();else closeCommand();}if(e.key==='Escape'&&!command.hidden){e.preventDefault();closeCommand();}});

  // Engineering Decision Console: grounded in actual project choices.
  const decisionFacts=[
    {num:'01',glyph:'N',category:'CONSTRAINT → CHOICE',title:'Use the infrastructure that already exists.',body:'For Madari, an existing paid Node.js hosting setup was already running other sites. Using Node.js and Express 5 avoided paying for a second hosting environment just to use Python.',stack:'NODE.JS / EXPRESS 5 / HOSTINGER',url:'projects/madari-saas.html'},
    {num:'02',glyph:'H',category:'RISK → CONTROL',title:'Do not automate irreversible decisions blindly.',body:'AI E-Commerce Ops routes sensitive e-commerce requests through human approval, editable drafts and audit history. The LLM layer is supported in the design but the active cost-controlled demo uses rules.',stack:'FASTAPI / APPROVALS / AUDIT TRAIL',url:'projects/ai-ecommerce-ops.html'},
    {num:'03',glyph:'M',category:'MODEL → ACTION',title:'A prediction matters only if someone can act on it.',body:'The student early warning system connects High, Medium and Low risk classification with an intervention log, a responsible follow-up owner and next follow-up dates. The project used public data and was delivered as a client prototype.',stack:'SCIKIT-LEARN / FASTAPI / DASHBOARD',url:'projects/student-early-warning.html'},
    {num:'04',glyph:'V',category:'UNCERTAINTY → BOUNDARY',title:'Know when a model should say “unsupported.”',body:'The cosmetic-screening prototype uses CLIP-based input checks before ResNet50 inference, then applies a selected threshold and displays Grad-CAM explanations. The model is a visual screening prototype, not official authenticity certification.',stack:'CLIP / RESNET50 / GRAD-CAM',url:'projects/cosmetic-screening.html'}
  ];
  const decisionBtns=$$('[data-decision]');
  function updateDecision(i, focus=false){
    const d=decisionFacts[i]; if(!d)return;
    decisionBtns.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;});
    $('#decision-num').textContent=d.num;
    $('#decision-glyph').innerHTML=d.glyph+'<span>.</span>';
    $('#decision-category').textContent=d.category;
    $('#decision-heading').textContent=d.title;
    $('#decision-body').textContent=d.body;
    $('#decision-stack').textContent=d.stack;
    $('#decision-case-link').setAttribute('href',d.url);
    if(focus)decisionBtns[i].focus();
  }
  decisionBtns.forEach((b,i)=>{
    b.addEventListener('click',()=>updateDecision(i));
    b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();updateDecision((i+1)%decisionBtns.length,true);}if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();updateDecision((i-1+decisionBtns.length)%decisionBtns.length,true);}});
  });
  updateDecision(0);
})();
