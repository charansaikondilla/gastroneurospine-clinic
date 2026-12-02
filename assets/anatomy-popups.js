(() => {
  'use strict';
  const dialog = document.getElementById('anatomy-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const content = document.getElementById('anatomy-content');
  let opener = null;
  const bubbles = Array.from({length:7}, (_, i) => `<i class="acid-bubble" style="--x:${44 + (i * 7 % 25)}%;--y:${63 + (i % 3)*3}%;--size:${5+(i%3)*3}px;--delay:${i*.43}s"></i>`).join('');
  const neurons = `<svg class="art-layer" viewBox="0 0 500 550" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="neuron-lines"><path d="M107 224 L153 186 L210 205 L250 158 L309 196 L351 178 L395 230"/><path d="M135 280 L183 248 L230 273 L275 230 L322 250 L363 218"/><path d="M180 328 L220 291 L267 310 L302 269 L350 294"/><path d="M153 186 L177 145 M210 205 L190 248 M250 158 L259 123 M309 196 L323 145 M351 178 L375 145 M183 248 L162 300 M275 230 L267 310 M322 250 L350 294"/></g><g><circle class="neuron-dot" cx="153" cy="186" r="4"/><circle class="neuron-dot" cx="210" cy="205" r="4"/><circle class="neuron-dot" cx="250" cy="158" r="4"/><circle class="neuron-dot" cx="309" cy="196" r="4"/><circle class="neuron-dot" cx="351" cy="178" r="4"/><circle class="neuron-dot" cx="183" cy="248" r="4"/><circle class="neuron-dot" cx="230" cy="273" r="4"/><circle class="neuron-dot" cx="275" cy="230" r="4"/><circle class="neuron-dot" cx="322" cy="250" r="4"/><circle class="neuron-dot" cx="267" cy="310" r="4"/></g></svg>`;
  const bones = Array.from({length:17}, (_, i) => {
    const y=50+i*24, width=21+Math.min(i,11)*.75, shift=Math.sin(i/16*Math.PI)*25, turn=Math.sin(i/16*Math.PI)*6;
    return `<g style="--shift:${shift.toFixed(1)}px;--turn:${turn.toFixed(1)}deg;--delay:${i*.015}s"><rect class="spine-bone" x="${250-width/2}" y="${y}" rx="7" width="${width}" height="17"/><rect class="spine-disc" x="${250-width/2+2}" y="${y+18}" rx="2" width="${width-4}" height="4"/></g>`;
  }).join('');
  const spine = `<svg class="art-layer" viewBox="0 0 500 550" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="bone-gradient" x2="1" y2="1"><stop stop-color="#fff9e9"/><stop offset="1" stop-color="#afc7c4"/></linearGradient></defs><path class="spine-line" d="M250 47 C250 140 250 270 250 470"/>${bones}</svg>`;
  const items = {
    gastro:{tag:'Digestive health',title:'A closer look at your stomach.',intro:'Your stomach uses acid and movement to help break down food. When acid flows back into the food pipe, it can cause a burning sensation.',facts:['Explore acidity, reflux and other digestive concerns.','Speak with Dr. Naresh Veludandi about your symptoms.'],image:'assets/anatomy-stomach.png',alt:'Illustration of the stomach with a warm glow representing digestive acid',art:'<div class="acid-glow"></div>'+bubbles,caption:'An illustrated view of stomach acid',route:'gastro',doctor:'1'},
    neuro:{tag:'Brain & nerve care',title:'The signals that connect us.',intro:'The brain and nervous system communicate through electrical signals. These connections help us move, feel, think and respond.',facts:['Explore care for headaches, seizures and nerve concerns.','Discuss neurosurgical concerns with Dr. Nikhil Veludandi.'],image:'assets/anatomy-brain.png',alt:'Illustration of a human brain',art:neurons,caption:'An illustrated view of nerve signals',route:'neuro',doctor:'2'},
    spine:{tag:'Spine & movement',title:'A flexible foundation for movement.',intro:'The spine’s bones, discs and nerves work together as the body moves. The animation offers a simplified view of changing position.',facts:['Explore care for neck pain, back pain and sciatica.','Discuss your symptoms with Dr. Nikhil Veludandi.'],image:'assets/skeleton-full.png',alt:'Illustration of the skeleton and spine',art:spine,caption:'A simplified illustration of spine movement',route:'spine',doctor:'3'}
  };
  function open(type, from) {
    const d=items[type]; if (!d) return;
    opener=from;
    content.innerHTML=`<div class="anatomy-layout"><div class="anatomy-art anatomy-art--${type==='neuro'?'brain':type}"><img src="${d.image}" alt="${d.alt}"><span class="anatomy-art__tag">${d.tag}</span>${d.art}<span class="anatomy-art__caption">${d.caption}</span></div><div class="anatomy-copy"><button class="anatomy-close" type="button" aria-label="Close illustration">×</button><p class="anatomy-kicker">Explore your health</p><h2 id="anatomy-title">${d.title}</h2><p>${d.intro}</p><ul class="anatomy-facts">${d.facts.map(f=>`<li>${f}</li>`).join('')}</ul><div class="anatomy-actions"><a class="anatomy-book" href="#book" data-doctor="${d.doctor}">Book a consultation</a><a class="anatomy-page" href="#${d.route}">Explore ${d.tag.toLowerCase()}</a></div><p class="anatomy-note">Illustration for education; not a diagnosis or a prediction of treatment results.</p><button class="motion-toggle" type="button" aria-pressed="false">Pause animation</button></div></div>`;
    dialog.classList.remove('is-paused');
    dialog.showModal();
    content.querySelector('.anatomy-close').focus();
  }
  document.addEventListener('click', e => {const button=e.target.closest('[data-anatomy]'); if(button) open(button.dataset.anatomy,button)});
  dialog.addEventListener('click', e => {
    if(e.target===dialog || e.target.closest('.anatomy-close')) dialog.close();
    const toggle=e.target.closest('.motion-toggle');
    if(toggle){const paused=dialog.classList.toggle('is-paused');toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Play animation':'Pause animation'}
    const page=e.target.closest('.anatomy-page'); if(page) dialog.close();
  });
  dialog.addEventListener('close',()=>{if(opener && opener.isConnected) opener.focus()});
})();
