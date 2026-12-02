(() => {
  'use strict';
  const dialog = document.getElementById('consult-dialog');
  const form = document.getElementById('consult-form');
  if (!dialog || !form) return;
  const result = document.getElementById('consult-result');
  const doctor = document.getElementById('consult-doctor');
  const day = document.getElementById('consult-day');
  const visual = document.getElementById('consult-visual');
  const data = {
    '': {view:'overview', label:'PERSONALISED SPECIALIST CARE', kicker:'CARE THAT STARTS WITH YOU', title:'A little closer to feeling better.', description:'Choose your doctor and take the first step toward your consultation.', name:'Your care, your choice', detail:'Select a doctor to see their specialty.'},
    '1': {view:'gastro', label:'DIGESTIVE HEALTH', kicker:'GASTROENTEROLOGY', title:'Care for your digestive health.', description:'Thoughtful care for the stomach and digestive system.', name:'Dr. Naresh Veludandi', detail:'Surgical gastroenterology · General and laparoscopic surgery', request:'Dr. Naresh Veludandi, gastroenterology'},
    '2': {view:'neuro', label:'BRAIN & NERVE CARE', kicker:'NEUROSURGERY', title:'Care for your brain and nerves.', description:'A closer look at the connections that help you move and feel.', name:'Dr. Nikhil Veludandi', detail:'Consultant endoscopic brain and spine surgeon', request:'Dr. Nikhil Veludandi, brain and neurosurgery'},
    '3': {view:'spine', label:'SPINE & MOVEMENT', kicker:'SPINE CARE', title:'Helping you move with confidence.', description:'Specialist care for the spine, neck, back and nerves.', name:'Dr. Nikhil Veludandi', detail:'Consultant endoscopic brain and spine surgeon', request:'Dr. Nikhil Veludandi, spine care'},
    'unsure': {view:'overview', label:'PERSONALISED SPECIALIST CARE', kicker:'WE ARE HERE TO HELP', title:'Let’s find the right care for you.', description:'Our team can help you choose the right specialist.', name:'Help choosing a doctor', detail:'The clinic will guide you to the appropriate specialist.', request:'Please help me choose a doctor'}
  };
  const spine = document.getElementById('consult-spine');
  spine.innerHTML = '<defs><linearGradient id="consult-bone" x2="1" y2="1"><stop stop-color="#fff8e7"/><stop offset="1" stop-color="#b1d4d0"/></linearGradient></defs><path class="consult-spine-line" d="M250 36 C250 145 250 270 250 458"/>' + Array.from({length:17}, (_,i) => {const y=40+i*24,w=22+Math.min(i,11)*.8,shift=Math.sin(i/16*Math.PI)*24,turn=Math.sin(i/16*Math.PI)*6;return `<g style="--shift:${shift.toFixed(1)}px;--turn:${turn.toFixed(1)}deg;--delay:${i*.015}s"><rect class="consult-bone" x="${250-w/2}" y="${y}" width="${w}" height="17" rx="7"/><rect class="consult-disc" x="${252-w/2}" y="${y+18}" width="${w-4}" height="4" rx="2"/></g>`}).join('');
  let previousFocus;
  const today = () => {const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  function updateDoctor() {const d=data[doctor.value] || data[''];visual.dataset.view=d.view;document.getElementById('consult-visual-label').textContent=d.label;document.getElementById('consult-art-kicker').textContent=d.kicker;document.getElementById('consult-title').textContent=d.title;document.getElementById('consult-art-description').textContent=d.description;document.getElementById('consult-doctor-name').textContent=d.name;document.getElementById('consult-doctor-detail').textContent=d.detail}
  function openConsult(source) {
    previousFocus = source || document.activeElement;
    const view=source && source.closest('.view');const route=view ? view.id.replace('v-','') : (location.hash.slice(1)||'home');
    doctor.value=source && ['1','2','3'].includes(source.dataset.doctor) ? source.dataset.doctor : ({gastro:'1',neuro:'2',spine:'3',naresh:'1',nikhil:'2'}[route] || '');
    day.min=today();form.hidden=false;result.hidden=true;updateDoctor();
    if (!dialog.open && typeof dialog.showModal === 'function') {dialog.showModal();doctor.focus();}
  }
  doctor.addEventListener('change', updateDoctor);
  document.addEventListener('click', e => {
    const link=e.target.closest('a[href="#book"]');if (!link || link.hasAttribute('data-full-book')) return;
    if(typeof dialog.showModal !== 'function') return;
    e.preventDefault();e.stopImmediatePropagation();
    const existing=document.getElementById('pop');if(existing && existing.open) existing.close();
    const anatomy=document.getElementById('anatomy-dialog');if(anatomy && anatomy.open) anatomy.close();
    openConsult(link);
  },true);
  dialog.querySelector('.consult-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
  dialog.addEventListener('close',()=>{if(previousFocus && previousFocus.isConnected) previousFocus.focus()});
  const motion=document.getElementById('consult-motion');motion.addEventListener('click',()=>{const paused=dialog.classList.toggle('is-paused');motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Play animation':'Pause animation'});
  dialog.querySelector('[data-full-book]').addEventListener('click',()=>{
    const fullDoctor=document.getElementById('f-doctor');if(fullDoctor) fullDoctor.selectedIndex=({1:1,2:2,3:3,unsure:4}[doctor.value] || 0);
    for(const [sourceId,targetId] of [['consult-name','f-name'],['consult-phone','f-phone'],['consult-day','f-day']]) {const source=document.getElementById(sourceId),target=document.getElementById(targetId);if(source && target && source.value) target.value=source.value}
    dialog.close();
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!form.reportValidity()) return;
    const fields=new FormData(form), selected=data[fields.get('doctor')];if(!selected || !selected.request) return;
    const [year,month,date]=fields.get('day').split('-').map(Number);const formatted=new Date(year,month-1,date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const lines=['Consultation request, GastroNeuroSpine Clinic','Name: '+fields.get('name').trim(),'Phone: '+fields.get('phone').trim(),'Doctor: '+selected.request,'Preferred date: '+formatted];
    document.getElementById('consult-send').href='https://wa.me/917330936703?text='+encodeURIComponent(lines.join('\n'));
    form.hidden=true;result.hidden=false;document.getElementById('consult-result-title').focus();
  });
  document.getElementById('consult-edit').addEventListener('click',()=>{result.hidden=true;form.hidden=false;document.getElementById('consult-name').focus()});
  try {if(!sessionStorage.getItem('consultPromptSeen') && (!location.hash || location.hash==='#home')) setTimeout(()=>{if((!location.hash || location.hash==='#home') && !document.querySelector('dialog[open]') && !document.querySelector('.chat__panel:not([hidden])')) {sessionStorage.setItem('consultPromptSeen','1');openConsult(null)}},8000)} catch (_) { /* Booking links remain available without storage. */ }
})();
