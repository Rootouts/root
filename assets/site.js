'use strict';
(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const header = one('.header');
  const menu = one('.menu-toggle');
  function setMenu(open) {
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', e => {
    const open=!header.classList.contains('open');
    setMenu(open);
    if (open && e.detail===0) one('.navigation a').focus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) setMenu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });
  window.matchMedia('(max-width:56rem)').addEventListener('change', () => setMenu(false));

  // Keep links, keyboard focus and short-screen menus clear of the sticky header.
  function measureMast() {
    const height=header.querySelector('.mast').getBoundingClientRect().height;
    document.documentElement.style.setProperty('--mast-offset',height+'px');
  }
  measureMast();
  if ('ResizeObserver' in window) new ResizeObserver(measureMast).observe(header);
  else window.addEventListener('resize',measureMast);

  if (document.body.dataset.page==='index' && !document.body.hasAttribute('data-single')) {
    function currentSection() {
      const services=location.hash==='#services';
      const home=one('.navigation [data-nav="index"]');
      const link=one('.navigation [data-nav="services"]');
      (services ? home : link).removeAttribute('aria-current');
      (services ? link : home).setAttribute('aria-current',services ? 'location' : 'page');
    }
    currentSection();
    window.addEventListener('hashchange',currentSection);
  }

  const hero = one('.hero');
  if (hero) {
    const slides = all('.slide');
    const indicators = all('[data-slide]');
    let active = 0;
    function change(n) {
      active = (n + slides.length) % slides.length;
      slides.forEach((slide,i) => {
        slide.hidden = i !== active;
        indicators[i].setAttribute('aria-pressed', String(i === active));
      });
    }
    indicators.forEach((node,i) => node.addEventListener('click', () => change(i)));
    all('[data-step]').forEach(node => node.addEventListener('click', () => change(active + Number(node.dataset.step))));
    hero.addEventListener('keydown', event => {
      if (!event.target.closest('.hero-controls') || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
        event.preventDefault();
        change(active+(event.key==='ArrowLeft' ? -1 : 1));
        if (event.target.hasAttribute('data-slide')) indicators[active].focus();
      }
    });
    let start;
    hero.addEventListener('touchstart',e => { start=e.touches.length===1 ? e.touches[0] : null; },{passive:true});
    hero.addEventListener('touchend',e => {
      if (!start || e.touches.length) return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.7) change(active+(dx<0?1:-1));
      start=null;
    },{passive:true});
  }

  const form=one('#enquiry');
  function chooseTopic(query) {
    if (!form) return;
    const topic=new URLSearchParams(query).get('topic');
    const select=one('#topic');
    if (topic && [...select.options].some(option => option.value === topic)) select.value=topic;
  }
  if (form) {
    chooseTopic(location.search);
    const feedback=one('#feedback');
    const manual=one('#manual');
    const text=form.elements.namedItem('message');
    const to='root.out@rootouts.com';
    function buildEnquiry() {
      text.setCustomValidity(text.value.trim() ? '' : 'Please describe your enquiry.');
      if (!form.reportValidity()) return;
      const info=new FormData(form);
      const subject='ROOTOUTS | '+one('#topic').selectedOptions[0].textContent;
      const body=info.get('message').trim()+'\r\n\r\n'+info.get('name').trim()+'\r\n'+info.get('email').trim();
      return {subject,body};
    }
    form.addEventListener('input',() => {
      text.setCustomValidity('');
      feedback.textContent='';
      manual.hidden=true;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const draft=buildEnquiry();
      if (!draft) return;
      const url='mailto:'+to+'?subject='+encodeURIComponent(draft.subject)+'&body='+encodeURIComponent(draft.body);
      feedback.textContent='Send the draft from your email app. If it didn’t open, copy your enquiry and email it to '+to+'.';
      window.location.href=url;
    });
    one('#copy').addEventListener('click',async () => {
      const draft=buildEnquiry();
      if (!draft) return;
      const message=draft.subject+'\r\n\r\n'+draft.body;
      try {
        await navigator.clipboard.writeText(message);
        manual.hidden=true;
        feedback.textContent='Enquiry copied. Paste it into an email to '+to+'.';
      } catch {
        feedback.textContent='';
        manual.hidden=false;
        const fallback=manual.querySelector('textarea');
        fallback.value=message;
        fallback.focus();
        fallback.select();
      }
    });
  }
  // Keep older homepage links useful when this version replaces the original.
  const oldLinks={'#contact':'contact.html','#pillars':'index.html#services','#expertise':'index.html#services','#spotlight':'engineering.html'};
  if (document.body.dataset.page==='index' && oldLinks[location.hash] && !document.body.hasAttribute('data-single')) {
    location.replace(oldLinks[location.hash]);
  }
  /* STANDALONE_ROUTER */
})();
