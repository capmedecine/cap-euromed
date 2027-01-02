/* Page /avis/ : copie le texte de l'élève au moment où Google s'ouvre. Rien n'est envoyé ni enregistré. */
(function () {
  const texte = document.getElementById('avis-texte'), lien = document.getElementById('avis-ouvrir'), etat = document.getElementById('avis-etat');
  if (!texte || !lien || !etat) return;
  const libelle = lien.querySelector('span');
  const maj = () => { libelle.textContent = texte.value.trim() ? 'Copier mon texte et ouvrir Google' : 'Ouvrir Google'; };
  const ancienne = () => { texte.select(); try { return document.execCommand('copy'); } catch (e) { return false; } };
  const dire = (ok) => { etat.textContent = ok ? 'Ton texte est copié. Il ne reste plus qu’à choisir tes étoiles et à le coller sur Google.' : 'La copie n’a pas marché. Sélectionne ton texte, copie-le, puis colle-le sur Google.'; };
  texte.addEventListener('input', () => { maj(); etat.textContent = ''; });
  lien.addEventListener('click', () => {
    if (!texte.value.trim()) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte.value.trim()).then(() => dire(true), () => dire(ancienne()));
    else dire(ancienne());
  });
  maj();
})();
