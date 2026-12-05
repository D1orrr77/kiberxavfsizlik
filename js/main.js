
(() => {
  const body = document.body;
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.menu');
  if (burger && menu) burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => btn.addEventListener('click', () => {
    body.dataset.lang = btn.dataset.setLang;
    document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  }));
  const bar = document.getElementById('progress');
  const update = () => {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  };
  addEventListener('scroll', update, {passive:true}); update();
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.closest('.prompt')?.querySelector('.prompt__text')?.textContent || '';
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Nusxa olindi ✓'; }
    catch { btn.textContent = 'Nusxa olish imkonsiz'; }
    setTimeout(() => btn.textContent = 'Nusxa olish', 1800);
  }));
  const meter = document.querySelector('[data-checklist]');
  if (meter) {
    const checks = [...meter.querySelectorAll('input[type=checkbox]')];
    const bar = document.querySelector('.meter__bar span');
    const label = document.querySelector('[data-meter-label]');
    const updateMeter = () => {
      const done = checks.filter(c => c.checked).length;
      if (bar) bar.style.width = (checks.length ? done/checks.length*100 : 0) + '%';
      if (label) label.textContent = `${done} / ${checks.length} bajarildi`;
    };
    checks.forEach(c => c.addEventListener('change', updateMeter)); updateMeter();
  }

  document.querySelectorAll('[data-speak]').forEach(btn => btn.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) { btn.textContent = 'Ovozli o‘qish qo‘llab-quvvatlanmaydi'; return; }
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); btn.textContent = 'Matnni eshittirish ▶'; return; }
    const text = [...document.querySelectorAll('.speech__uz')].map(p => p.textContent).join(' ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uz-UZ';
    utterance.onend = () => btn.textContent = 'Matnni eshittirish ▶';
    btn.textContent = 'To‘xtatish ■';
    speechSynthesis.speak(utterance);
  }));

})();
