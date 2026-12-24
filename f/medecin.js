/* Demande de médecin traitant : le mail s'ouvre dans la messagerie de la personne et part à la CPTS. Rien n'est envoyé au site ni enregistré. */
(function () {
var d = document, f = d.getElementById('medecin'), A = f.dataset.mail, $ = function (id) { return d.getElementById(id); }, st = $('statut'), sec = $('secours'), txt = $('texte'), E = f.elements;
var v = function (n) { return E[n].value.trim(); };
function role() { var p = E.qui.value === 'proche'; $('proche').hidden = !p; $('letel').textContent = p ? 'Votre téléphone' : 'Téléphone'; }
[].forEach.call(f.querySelectorAll('[name=qui]'), function (x) { x.addEventListener('change', role); }); role();
E.mots.addEventListener('input', function () { f.querySelector('.reste').textContent = E.mots.value.length + ' / ' + E.mots.maxLength; });
f.addEventListener('input', function () { sec.hidden = true; });
f.addEventListener('submit', function (e) {
e.preventDefault(); sec.hidden = true;
var p = E.qui.value === 'proche', m = [], s = [].map.call(f.querySelectorAll('[name=s]:checked'), function (x) { return x.value; }), L = function (t, x) { return x ? t + ' : ' + x + '\n' : ''; };
[].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
if (!s.length && !v('mots')) m.push(['mots', 'votre situation']);
[['nom', 'le prénom et le nom'], ['adresse', 'l’adresse']].forEach(function (x) { if (!v(x[0])) m.push(x); });
if (p && !v('cnom')) m.push(['cnom', 'votre nom']);
if (v('tel').replace(/\D/g, '').length < 9) m.push(['tel', 'un téléphone complet']);
if (!m.length && !E.ok.checked) m.push(['ok', '']);
st.classList.toggle('erreur', !!m.length);
if (m.length) { son('oups'); m.forEach(function (x) { var c = E[x[0]], q = c.closest('label'); c.classList.add('manque'); q.classList.remove('secoue'); void q.offsetWidth; q.classList.add('secoue'); });
st.textContent = m[0][0] === 'ok' ? 'Cochez la case d’accord pour préparer le mail.' : 'Il manque : ' + m.map(function (x) { return x[1]; }).join(', ') + '.'; E[m[0][0]].focus(); return; }
var t = 'Bonjour,\n' + (p ? 'J’aide un proche qui habite le 15e et qui cherche un médecin traitant.' : 'J’habite le 15e et je cherche un médecin traitant.') + ' Pouvez-vous ' + (p ? 'nous' : 'm’') + (p ? ' aider ?' : 'aider ?') + '\n\n' + (s.length ? 'Situation :\n' + s.map(function (x) { return '- ' + x; }).join('\n') + '\n' : '') + (v('mots') ? (s.length ? '' : 'Situation :\n') + v('mots') + '\n' : '') + '\n' + L(p ? 'Personne concernée' : 'Nom', v('nom')) + L('Âge', v('age')) + L('Adresse', v('adresse')) + (p ? L('Demande faite par', v('cnom')) : '') + L('Téléphone à rappeler', v('tel')) + L('Quand rappeler', v('quand')) + '\nMerci.';
txt.textContent = t; sec.hidden = false; son('bravo'); st.textContent = 'Votre messagerie s’ouvre. Il ne reste qu’à appuyer sur Envoyer.';
location.href = 'mailto:' + A + '?subject=' + encodeURIComponent('Recherche d’un médecin traitant, Paris 15e') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
$('copier').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText('À : ' + A + '\n\n' + txt.textContent).then(function () { b.textContent = 'Texte copié'; son('bravo'); }); });
})();
