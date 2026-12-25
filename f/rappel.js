/* Demande de rappel : le quartier choisit les infirmiers, le mail de garde est toujours en copie. Rien n'est envoyé au site. */
(function () {
var d = document, G = 'infirmiersparamedi15@gmail.com', C = 'cptsparis15@gmail.com', I = window.INF = {"romain": {"nom": "Romain Keryhuel et Arnaud", "duo": true, "mails": [], "complet": false, "h": "De 6h à 17h, 7j/7", "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"], "gens": [{"nom": "Romain Keryhuel", "tel": "06 65 94 24 20", "sang": true, "note": "Pour ses patients chroniques seulement"}]}, "gaelle": {"nom": "Gaëlle Gaudron et Carole", "duo": true, "mails": ["gaellegaudron91@gmail.com"], "complet": false, "h": "De 6h à 14h30, 7j/7", "q": ["074", "075", "078", "079", "081", "082"], "gens": [{"nom": "Gaëlle Gaudron", "tel": "06 72 79 62 53", "sang": true, "note": ""}]}}, f = d.getElementById('demande'); if (!f) return;
var $ = function (id) { return d.getElementById(id); }, st = $('statut'), sec = $('secours'), txt = $('texte'), sel = f.elements.quartier, cible = '', vole = $('rappel');
function qui() { var l = cible ? [I[cible]] : Object.keys(I).map(function (k) { return I[k]; }).filter(function (b) { return sel.value && b.q.indexOf(sel.value) >= 0; }); return l.filter(function (b) { return b.mails.length; }); }
function copie() { return f.elements.mt.value === 'non' && f.elements.cpts.checked && !$('cpts-oui').hidden; }
function medt() { var non = f.elements.mt.value === 'non', s = sel.value > '082' && sel.value < '100'; $('cpts-oui').hidden = !non || s; $('cpts-16').hidden = !non || !s; }
function etat() { medt(); var l = qui(), g = [].concat.apply([], l.map(function (b) { return b.gens; })).map(function (x) { return x.nom; }), n = g.length > 1 ? g.slice(0, -1).join(', ') + ' et ' + g[g.length - 1] : g[0] || '';
$('vers').textContent = n ? 'Votre demande part à ' + n + ', avec le mail de garde du cabinet en copie.' : sel.value ? 'Votre demande part au mail de garde, qui prévient les infirmiers de votre quartier.' : 'Choisissez votre quartier : votre demande part aux infirmiers qui y passent.';
$('aqui').textContent = n ? 'à ' + n + (copie() ? ', au cabinet infirmier et à la CPTS Paris 15' : ' et au cabinet infirmier') : copie() ? 'au cabinet infirmier et à la CPTS Paris 15' : 'au cabinet infirmier'; $('adr').textContent = [].concat.apply([], l.map(function (b) { return b.mails; })).concat(G, copie() ? C : []).join(', '); sec.hidden = true; st.textContent = ''; }
window.rappel = function (id) { cible = ''; sel.value = id; etat(); };
sel.addEventListener('change', function () { cible = ''; etat(); });
[].forEach.call(f.querySelectorAll('[name=mt],[name=cpts]'), function (x) { x.addEventListener('change', etat); });
function role() { var p = f.elements.qui.value === 'proche'; $('proche').hidden = !p; $('letel').textContent = p ? 'Votre téléphone' : 'Téléphone'; }
[].forEach.call(f.querySelectorAll('[name=qui]'), function (x) { x.addEventListener('change', role); }); role();
d.addEventListener('click', function (e) { var a = e.target.closest('a[href$="#message"]'); if (!a) return; if (vole) vole.open = true; if (a.dataset.a !== undefined) { cible = I[a.dataset.a] ? a.dataset.a : ''; etat(); } });
if (vole && location.hash === '#message') vole.open = true;
var pb = new URLSearchParams(location.search).get('binome'); if (pb && I[pb]) { cible = pb; etat(); }
f.addEventListener('submit', function (e) {
e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); }, m = [], p = f.elements.qui.value === 'proche', L = function (t, x) { return x ? t + ' : ' + x + '\n' : ''; };
[['prenom', 'le prénom'], ['nom', 'le nom'], ['tel', 'le téléphone'], ['quartier', 'le quartier'], ['adresse', 'l’adresse']].forEach(function (x) { if (!v(x[0])) m.push(x); }); if (p && !v('cnom')) m.push(['cnom', 'votre nom']);
if (v('tel') && v('tel').replace(/\D/g, '').length < 9) m.push(['tel', 'un téléphone complet']);
sec.hidden = true; [].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
st.classList.toggle('erreur', !!m.length || !f.elements.ok.checked);
function oups(l) { son('oups'); l.forEach(function (n) { var x = f.elements[n]; x.classList.add('manque'); var q = x.closest('label'); q.classList.remove('secoue'); void q.offsetWidth; q.classList.add('secoue'); }); }
if (m.length) { oups(m.map(function (x) { return x[0]; })); st.textContent = 'Il manque : ' + m.map(function (x) { return x[1]; }).join(', ') + '.'; f.elements[m[0][0]].focus(); return; }
if (!f.elements.ok.checked) { oups(['ok']); st.textContent = 'Cochez la case d’accord pour préparer le mail.'; f.elements.ok.focus(); return; }
var l = qui(), a = [].concat.apply([], l.map(function (b) { return b.mails; })), quart = sel.options[sel.selectedIndex].text;
var t = 'Bonjour,\n' + (p ? 'Je vous écris pour un proche qui a besoin d’un infirmier. Pouvez-vous me rappeler ?' : 'J’ai besoin d’un infirmier. Pouvez-vous me rappeler ?') + '\n\n' + L('Patient', v('prenom') + ' ' + v('nom')) + L('Téléphone à rappeler', v('tel')) + (p ? L('Demande faite par', v('cnom')) : '') + L('Quartier', quart) + L('Adresse', v('adresse')) + L('Quand rappeler', v('txt')) + L('Médecin traitant', { oui: 'oui', non: 'non' }[f.elements.mt.value]) + (copie() ? '\nLa CPTS Paris 15 est en copie : ' + (p ? 'pouvez-vous nous aider à trouver un médecin traitant pour ce patient, et me rappeler ?' : 'pouvez-vous m’aider à trouver un médecin traitant, et me rappeler ?') + '\n' : '') + '\nMerci.';
txt.textContent = t; sec.hidden = false; son('bravo'); st.textContent = 'Votre messagerie s’ouvre. Il ne reste qu’à appuyer sur Envoyer.';
location.href = 'mailto:' + (a.length ? a.join(',') + '?cc=' + G + (copie() ? ',' + C : '') + '&' : G + '?' + (copie() ? 'cc=' + C + '&' : '')) + 'subject=' + encodeURIComponent('Demande de rappel, ' + quart) + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
$('copier').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(function () { b.textContent = 'Texte copié'; son('bravo'); }); });
etat();
/* accueil : le métier d'abord */
function voir(k) { var o; [].forEach.call(d.querySelectorAll('.pan'), function (x) { x.hidden = x.dataset.p !== k; if (!x.hidden) o = x; }); if (o) setTimeout(function () { o.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 60); }
[].forEach.call(d.querySelectorAll('[name=metier]'), function (x) { x.checked = false; x.addEventListener('change', function () { voir(x.value); }); });
[].forEach.call(d.querySelectorAll('.pan[data-p]'), function (p) { var s = p.querySelector('.suite'); if (!s) return;
[].forEach.call(p.querySelectorAll('.puces input'), function (x) { x.checked = false; x.addEventListener('change', function () { s.hidden = false; [].forEach.call(s.querySelectorAll('.rep'), function (r) { r.hidden = r.dataset.r !== x.value; }); }); });
var b = p.querySelector('[data-mini]'), m = p.querySelector('.mini'); if (!b) return;
b.addEventListener('click', function () { m.hidden = false; m.elements.nom.focus(); });
m.addEventListener('submit', function (e) { e.preventDefault(); var E = m.elements, t = m.querySelector('[role=status]'), n = E.nom.value.trim(), l = E.tel.value.trim(), q = E.quand.value.trim(), f = !n ? E.nom : l.replace(/\D/g, '').length < 9 ? E.tel : !E.ok.checked ? E.ok : null;
[E.nom, E.tel, E.ok].forEach(function (x) { x.classList.toggle('manque', x === f); }); t.classList.toggle('erreur', !!f);
if (f) { t.textContent = f === E.nom ? 'Indiquez votre prénom et votre nom.' : f === E.tel ? 'Indiquez un téléphone complet.' : 'Cochez la case d’accord pour préparer le mail.'; son('oups'); f.focus(); return; }
t.textContent = 'Votre messagerie s’ouvre. Il ne reste qu’à appuyer sur Envoyer.'; son('bravo');
location.href = 'mailto:' + m.dataset.mail + '?subject=' + encodeURIComponent('Demande de rappel') + '&body=' + encodeURIComponent('Bonjour,\r\n' + (m.dataset.relais === undefined ? 'Pouvez-vous me rappeler' : m.dataset.nom + ' peut-il me rappeler') + ', s’il vous plaît ?\r\n\r\nNom : ' + n + '\r\nTéléphone : ' + l + (q ? '\r\nQuand rappeler : ' + q : '') + '\r\n\r\nMerci.'); });
});
})();
