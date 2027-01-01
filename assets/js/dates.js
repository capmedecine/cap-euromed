// Pages « Dates importantes » : affiche où en sont les inscriptions de chaque session, à la date du jour (heure slovaque).
(function () {
  var en = document.documentElement.lang === 'en';
  var auj = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  function jours(d) { return Math.round((Date.parse(d) - Date.parse(auj)) / 864e5); }
  function n(j) { return j + (en ? ' day' : ' jour') + (j > 1 ? 's' : ''); }
  document.querySelectorAll('.dates-card').forEach(function (c) {
    var e = c.querySelector('.dates-etat'), reste = jours(c.dataset.limite), avant = c.dataset.ouvre ? jours(c.dataset.ouvre) : 0;
    if (reste < 0) { e.textContent = en ? 'Applications closed' : 'Inscriptions closes'; c.classList.add('est-close'); }
    else if (avant > 0) { e.textContent = en ? 'Opens in ' + n(avant) : 'Ouvre dans ' + n(avant); e.classList.add('a-venir'); }
    else if (reste === 0) { e.textContent = en ? 'Last day to apply' : 'Dernier jour pour s\'inscrire'; }
    else { e.textContent = en ? n(reste) + ' left to apply' : 'Encore ' + n(reste) + ' pour s\'inscrire'; }
    e.hidden = false;
  });
})();
