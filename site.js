// Guida di Brick Studio: clip e segnalazioni.

// Le clip partono quando si vedono e si fermano quando escono; un tocco le mette in pausa.
// Con "riduci movimento" restano ferme sulla copertina e partono solo col tocco.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clips = document.querySelectorAll('video[data-clip]');
const seen = new IntersectionObserver(list => list.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !still && !v.dataset.off) v.play().catch(() => {});
  else if (!e.isIntersecting) v.pause();
}), { threshold: .45 });
clips.forEach(v => {
  seen.observe(v);
  v.tabIndex = 0;
  v.setAttribute('role', 'button');
  const flip = () => { if (v.paused) { delete v.dataset.off; v.play().catch(() => {}); } else { v.dataset.off = 1; v.pause(); } };
  v.addEventListener('click', flip);
  v.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
});

// Segnalazioni: per ora il messaggio si apre nell'app di posta di chi scrive.
const form = document.getElementById('report');
if (form) {
  const el = id => document.getElementById(id);
  const ua = navigator.userAgent;
  const dev = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad'
    : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '';
  const m = ua.match(/(Edg|OPR|CriOS|FxiOS|Firefox|Chrome)\/(\d+)/) || ua.match(/(Version)\/([\d.]+)/);
  const names = { Edg: 'Edge', OPR: 'Opera', CriOS: 'Chrome', FxiOS: 'Firefox', Version: 'Safari' };
  el('device').value = [dev, m && (names[m[1]] || m[1]) + ' ' + m[2]].filter(Boolean).join(', ');

  let text = '';
  const bad = on => { el('what-err').hidden = !on; el('what').setAttribute('aria-invalid', on); };
  el('what').addEventListener('input', () => { if (el('what').value.trim().length > 4) bad(false); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const what = el('what').value.trim();
    if (what.length < 5) { bad(true); el('what').focus(); return; }
    const kind = form.elements.kind.value;
    text = what + '\n\n' + kind + '\n' + el('device').value.trim();
    location.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent('Brick Studio: ' + kind) + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
    form.hidden = true; el('sent').hidden = false;
    el('sent').focus({ preventScroll: true }); el('sent').scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  el('again').addEventListener('click', () => { el('sent').hidden = true; form.hidden = false; el('what').focus(); });
  el('copy').addEventListener('click', async e => {
    const b = e.currentTarget, was = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = b.dataset.done; } catch { b.textContent = b.dataset.fail; }
    setTimeout(() => { b.textContent = was; }, 2000);
  });
}
