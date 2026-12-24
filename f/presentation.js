(function () {
var d = document, f = d.getElementById('moi'), c = d.getElementById('carte'), st = d.getElementById('statut'), sec = d.getElementById('secours'), txt = d.getElementById('texte'), photo = '';
var $ = function (id) { return d.getElementById(id); }, v = function (n) { var e = f.elements[n]; return e && e.value ? e.value.trim() : ''; };
var coches = function (n) { return [].map.call(f.querySelectorAll('[name=' + n + ']:checked'), function (x) { return x.value; }); };
function met(id, t, vide) { var e = $(id); e.textContent = t || vide || ''; e.classList.toggle('vide', !t); e.hidden = !t && !vide; }
function dessine() {
var inf = v('metier') === 'Infirmier' || v('metier') === 'Infirmière';
$('cote-inf').hidden = !inf; $('cote-pro').hidden = inf || !v('metier');
met('c-nom', v('nom'), 'Votre nom'); met('c-metier', v('metier'), 'Votre métier'); met('c-phrase', v('phrase') && '« ' + v('phrase').replace(/^[«"\s]+|[»"\s]+$/g, '') + ' »', 'Votre phrase');
met('c-aime', v('aime') || v('parcours'), 'Ce que vous aimez dans votre métier'); met('c-parcours', v('aime') ? v('parcours') : ''); met('c-plus', [v('langues') && 'Langues : ' + v('langues'), v('loisir')].filter(Boolean).join('. '));
[].forEach.call(f.querySelectorAll('[maxlength]'), function (e) { var s = e.parentNode.querySelector('.reste'); if (s) s.textContent = e.value.length + ' / ' + e.maxLength; });
try { var o = {}; [].forEach.call(f.elements, function (e) { if (e.name && e.type !== 'file' && e.name !== 'ok') { if (e.type === 'checkbox') { if (e.checked) (o[e.name] = o[e.name] || []).push(e.value); } else o[e.name] = e.value; } }); sessionStorage.setItem('fiche', JSON.stringify(o)); } catch (e) {}
}
try { var o = JSON.parse(sessionStorage.getItem('fiche') || '{}'); [].forEach.call(f.elements, function (e) { if (!e.name || e.type === 'file' || !(e.name in o)) return; if (e.type === 'checkbox') e.checked = o[e.name].indexOf(e.value) >= 0; else e.value = o[e.name]; }); } catch (e) {}
f.addEventListener('input', dessine); f.addEventListener('change', dessine); dessine();
$('photo').addEventListener('change', function () {
var x = this.files[0]; if (!x) return; var r = new FileReader();
r.onload = function () { var i = new Image(); i.onload = function () { $('c-photo').src = r.result; $('c-photo').hidden = false; $('c-avatar').style.display = 'none'; photo = x.name; $('photo-dit').textContent = 'Belle photo ! Pensez à la joindre au mail à la fin.'; son('choix'); }; i.onerror = function () { $('photo-dit').textContent = 'Cette image ne s’affiche pas ici, mais vous pourrez quand même la joindre au mail.'; }; i.src = r.result; }; r.readAsDataURL(x);
});
f.addEventListener('submit', function (e) {
e.preventDefault(); var m = [['nom', 'votre nom'], ['metier', 'votre métier']].filter(function (x) { return !v(x[0]); });
[].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
function oups(n, t) { sec.hidden = true; st.textContent = t; st.classList.add('erreur'); son('oups'); n.forEach(function (k) { var x = f.elements[k], p = x.closest('label'); x.classList.add('manque'); p.classList.remove('secoue'); void p.offsetWidth; p.classList.add('secoue'); }); f.elements[n[0]].focus(); }
if (m.length) return oups(m.map(function (x) { return x[0]; }), 'Il manque : ' + m.map(function (x) { return x[1]; }).join(' et ') + '.');
if (!f.elements.ok.checked) return oups(['ok'], 'Cochez la case d’accord : sans elle, rien ne sera mis sur le site.');
var L = function (t, x) { return x && x.length ? t + ' : ' + (x.join ? x.join(', ') : x) + '\n' : ''; }, inf = !$('cote-inf').hidden;
var t = 'Bonjour Romain,\n\nVoici ma présentation pour paramedi15.fr.\n\n' + L('Nom', v('nom')) + L('Métier', v('metier')) + L('Ma phrase', v('phrase')) + L('Ce que j’aime', v('aime')) + L('Mon parcours', v('parcours')) + L('Langues', v('langues')) + L('En dehors du travail', v('loisir')) + L('Téléphone à afficher', v('tel')) + L('Mail à afficher', v('mail')) + (inf ? L('Horaires et jours', v('horaires')) + L('Quartiers', coches('q')) + L('Soins', coches('s')) : L('Jours de consultation', v('jours')) + L('Pour qui', v('public')) + L('Prise de rendez-vous et réseaux', v('liens'))) + '\nJ’accepte que ces informations' + (photo ? ' et la photo que je joins' : '') + ' soient affichées sur paramedi15.fr.\n';
txt.textContent = t; sec.hidden = false; st.classList.remove('erreur'); st.textContent = photo ? 'Votre messagerie s’ouvre. Joignez votre photo, puis envoyez.' : 'Votre messagerie s’ouvre. Il ne reste qu’à envoyer.'; son('bravo');
location.href = 'mailto:infirmiersparamedi15@gmail.com?subject=' + encodeURIComponent('Ma présentation pour le site, ' + v('nom')) + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
$('copier').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(function () { b.textContent = 'Texte copié'; son('bravo'); }); });
})();
