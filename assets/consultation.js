(() => {
  'use strict';
  const dialog = document.getElementById('consult-dialog');
  const form = document.getElementById('consult-form');
  const result = document.getElementById('consult-result');
  const service = document.getElementById('consult-service');
  const day = document.getElementById('consult-day');
  const problem = document.getElementById('consult-problem');
  const labels = {gastro:'Gastroenterology',neuro:'Neurology and neurosurgery',spine:'Spine care'};
  const doctorServices = {'1':'Gastroenterology','2':'Neurology and neurosurgery','3':'Spine care'};
  let previousFocus;
  const localToday = () => {const now = new Date(); return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  function openConsult(source) {
    previousFocus = source || document.activeElement;
    const view = source && source.closest('.view');
    const route = view ? view.id.replace('v-','') : (location.hash.slice(1) || 'home');
    service.value = (source && doctorServices[source.dataset.doctor]) || labels[route] || '';
    problem.value = source && source.dataset.problem || '';
    day.min = localToday();
    form.hidden = false; result.hidden = true;
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href="#book"]');
    if (!link || link.hasAttribute('data-full-book')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const existing = document.getElementById('pop');
    if (existing && existing.open) existing.close();
    const anatomy = document.getElementById('anatomy-dialog');
    if (anatomy && anatomy.open) anatomy.close();
    openConsult(link);
  }, true);
  dialog.querySelector('.consult-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {if (e.target === dialog) dialog.close()});
  dialog.addEventListener('close', () => {if (previousFocus && previousFocus.isConnected) previousFocus.focus()});
  dialog.querySelector('[data-full-book]').addEventListener('click', () => {
    const fullDoctor = document.getElementById('f-doctor');
    const fullProblem = document.getElementById('f-problem');
    const idx = {'Gastroenterology':1,'Neurology and neurosurgery':2,'Spine care':3};
    if (fullDoctor) fullDoctor.selectedIndex = idx[service.value] || 0;
    if (fullProblem) fullProblem.value = problem.value;
    dialog.close();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const [year,month,date] = data.get('day').split('-').map(Number);
    const formatted = new Date(year,month-1,date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const lines = ['Consultation request, GastroNeuroSpine Clinic','Name: '+data.get('name').trim(),'Phone: '+data.get('phone').trim(),'Care needed: '+data.get('service'),'Preferred date: '+formatted];
    if(data.get('time')) lines.push('Preferred time: '+data.get('time'));
    if(data.get('problem').trim()) lines.push('Regarding: '+data.get('problem').trim());
    document.getElementById('consult-send').href = 'https://wa.me/917330936703?text='+encodeURIComponent(lines.join('\n'));
    form.hidden = true; result.hidden = false; document.getElementById('consult-result-title').focus();
  });
  document.getElementById('consult-edit').addEventListener('click', () => {result.hidden=true;form.hidden=false;document.getElementById('consult-name').focus()});
  // Offer the consultation prompt once per browser session, only on the homepage.
  try {if (!sessionStorage.getItem('consultPromptSeen') && (!location.hash || location.hash === '#home')) setTimeout(() => {
    if ((!location.hash || location.hash === '#home') && !document.querySelector('dialog[open]') && !document.querySelector('.chat__panel:not([hidden])')) {sessionStorage.setItem('consultPromptSeen','1');openConsult(null)}
  }, 8000)} catch (_) { /* The booking buttons still work when storage is unavailable. */ }
})();
