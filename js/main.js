{
  // Reemplazar por el número real: código de país + DDD + número, solo dígitos
  const WA_NUMBER = '5511999999999';
  const base = 'https://wa.me/' + WA_NUMBER + '?text=';
  const greet = 'Hola, quisiera solicitar un presupuesto sin costo para una obra.';
  for (const a of document.querySelectorAll('.js-wa')) {
    a.href = base + encodeURIComponent(greet);
    a.target = '_blank';
    a.rel = 'noopener';
  }
  const send = document.getElementById('send');
  const ids = ['fn', 'fc', 'fs', 'fm'];
  const build = () => {
    const v = Object.fromEntries(ids.map(i => [i, document.getElementById(i).value.trim()]));
    const msg = 'Hola, quisiera un presupuesto sin costo.' +
      (v.fn ? '\nNombre: ' + v.fn : '') +
      '\nCiudad: ' + v.fc +
      '\nServicio: ' + v.fs +
      (v.fm ? '\nDetalle: ' + v.fm : '');
    send.href = base + encodeURIComponent(msg);
  };
  send.target = '_blank';
  send.rel = 'noopener';
  for (const i of ids) document.getElementById(i).addEventListener('input', build);
  document.getElementById('f').addEventListener('submit', e => e.preventDefault());
  build();
  document.getElementById('yr').textContent = new Date().getFullYear();
}
