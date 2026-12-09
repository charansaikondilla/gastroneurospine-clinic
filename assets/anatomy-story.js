(function () {
  'use strict';
  const scenes = {
    body: {count:4, kicker:'The whole body', images:['assets/skeleton-full.png','assets/anatomy-brain.png','assets/anatomy-stomach.png','assets/skeleton-full.png'], names:['One connected body','Brain & nerves','Digestive health','Spine & movement'], positions:['50% 46%','50% 50%','50% 50%','50% 30%'], scales:[1,1.08,1.06,1.55]},
    gastro: {count:6, kicker:'The digestive system', images:['assets/gastro-hero.png','assets/anatomy-stomach.png','assets/gastro-hero.png','assets/gastro-hero.png','assets/gastro-hero.png','assets/gastro-hero.png'], names:['Food pipe','Stomach','Liver & gallbladder','Pancreas','Small intestine','Large intestine'], positions:['74% 14%','50% 45%','74% 45%','74% 45%','74% 66%','74% 66%'], scales:[1.18,1.08,1,1,1.12,1.05]},
    neuro: {count:6, kicker:'The brain', images:Array(6).fill('assets/anatomy-brain.png'), names:['Brain & nerve signals','Frontal lobe','Parietal lobe','Temporal lobe','Occipital lobe','Cerebellum & brainstem'], positions:['50% 50%','30% 42%','53% 28%','53% 60%','76% 46%','69% 76%'], scales:[1,1.18,1.18,1.15,1.18,1.2]},
    spine: {count:5, kicker:'The spine', images:Array(5).fill('assets/skeleton-full.png'), names:['The whole column','Cervical spine','Thoracic spine','Lumbar spine','Nerves to the legs'], positions:['50% 38%','50% 13%','50% 29%','50% 40%','50% 52%'], scales:[1.05,2.05,1.65,2,1.5]}
  };
  window.createAnatomyStory = function (stage, type) {
    const data=scenes[type]; if (!stage || !data) return null;
    stage.classList.add('anatomy-scene','anatomy-scene--'+type);
    const previous = stage.querySelector('.anatomy-scene__panel'); if (previous) previous.remove();
    const panel=document.createElement('div'); panel.className='anatomy-scene__panel';
    const image=document.createElement('img'); image.className='anatomy-scene__image'; image.alt=''; image.decoding='async';
    const shade=document.createElement('div'); shade.className='anatomy-scene__shade';
    const top=document.createElement('div'); top.className='anatomy-scene__top'; top.textContent=data.kicker;
    const bottom=document.createElement('div'); bottom.className='anatomy-scene__bottom';
    const label=document.createElement('strong'); const caption=document.createElement('span'); caption.textContent='Anatomical illustration · scroll to explore'; bottom.append(label,caption);
    panel.append(image,shade,top,bottom); stage.append(panel);
    let last=-1;
    function update(_progress,index) {
      index=Math.max(0,Math.min(data.count-1,index)); if(index===last)return; last=index;
      if(image.getAttribute('src')!==data.images[index]) image.src=data.images[index];
      image.style.setProperty('--focus',data.positions[index]); image.style.setProperty('--zoom',data.scales[index]);
      label.textContent=data.names[index]; caption.textContent = type === 'gastro' && (index === 2 || index === 3) ? 'Digestive system overview · scroll to explore' : 'Anatomical illustration · scroll to explore'; stage.dataset.anatomyStep=String(index);
    }
    update(0,0); return {n:data.count,rest:.01,update:update};
  };
})();
