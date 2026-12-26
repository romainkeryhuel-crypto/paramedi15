/* Demande de rappel : elle part au mail de garde, avec tous les infirmiers du quartier en copie, sans ordre de priorité. Rien n'est envoyé au site. */
(function () {
var d = document, G = 'infirmiersparamedi15@gmail.com', C = 'cptsparis15@gmail.com', DA = 'contact.parisouest@m2a-dac.com', I = window.INF = {"romain": {"nom": ["Romain Keryhuel", "Arnaud Ambruz"], "mails": ["arnaud.ambruz@gmail.com"], "q": ["074", "080", "081", "082"]}, "alan": {"nom": ["Alan Héritier", "Lucile Dano"], "mails": ["alanheritier@outlook.fr", "lucile.dano.ide@gmail.com"], "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"]}, "saida": {"nom": ["Saïda Dolis", "Malika Benmansour"], "mails": ["dolis.idel@yahoo.com", "melissapour@hotmail.fr"], "q": ["074", "075", "078", "080", "081", "082"]}, "timothee": {"nom": ["Timothée de Béarn", "Lydia Gangapal"], "mails": ["t.debearn@gmail.com", "lydia.gangapal@wanadoo.fr"], "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082", "083", "084", "085", "086", "087", "088"]}, "emilie": {"nom": ["Emilie Arancio", "Nora El Haouzi"], "mails": ["emilie.arancio.idel@gmail.com", "n.liberal20@gmail.com"], "q": ["073", "074", "075", "076"]}, "gaelle": {"nom": ["Carole Lebrun", "Gaëlle Gaudron"], "mails": ["clg.lebrun@gmail.com", "gaellegaudron91@gmail.com"], "q": ["074", "075", "078", "079", "081", "082"]}, "ilyes": {"nom": ["Ilyes Mor", "Nicolas Cozema"], "mails": ["ilyesmor@outlook.fr", "nchypnosepro@gmail.com"], "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"]}, "ingrid": {"nom": ["Ingrid Ndemen"], "mails": ["ninandems@yahoo.fr"], "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"]}}, f = d.getElementById('demande'); if (!f) return;
var $ = function (id) { return d.getElementById(id); }, st = $('statut'), sec = $('secours'), txt = $('texte'), sel = f.elements.quartier, cible = '', vole = $('rappel');
function qui() { var l = cible ? [I[cible]] : Object.keys(I).map(function (k) { return I[k]; }).filter(function (b) { return sel.value && b.q.indexOf(sel.value) >= 0; }); return { noms: [].concat.apply([], l.map(function (b) { return b.nom; })), mails: [].concat.apply([], l.map(function (b) { return b.mails; })).filter(function (m, i, t) { return t.indexOf(m) === i; }).sort() }; }
function cc() { return qui().mails.concat(copie() ? C : [], dac() ? DA : []); }
function copie() { return f.elements.mt.value === 'non' && f.elements.cpts.checked && !$('cpts-oui').hidden; }
/* dans le mail aux infirmiers, le nom de famille est réduit à ses 3 premières lettres (une seule si le nom est très court) */
var court2 = '', tel2 = ''; function E0() { return f.elements.ordo; }
/* photo de l'ordonnance : second mail, au cabinet seul (ni collègues, ni CPTS, ni DAC en copie) ; rien ne passe par le site */
$('envordo').addEventListener('click', function () { location.href = 'mailto:' + G + '?subject=' + encodeURIComponent('Ordonnance de ' + court2) + '&body=' + encodeURIComponent('Bonjour,\r\n\r\nVoici la photo de l’ordonnance pour ma demande de rappel.\r\n\r\nPatient : ' + court2 + '\r\nTéléphone : ' + tel2 + '\r\n\r\nMerci.\r\n\r\n'); });
/* un seul mail (cabinet + infirmiers du quartier) ; deux seulement si la CPTS ou le DAC est en copie, pour qu'ils ne reçoivent pas l'ordonnance */
function deux() { return E0().checked && (copie() || dac()); }
function un() { return E0().checked && !deux(); }
function ordo() { $('ordo1').hidden = $('aordo').hidden = !un(); $('ordo3').hidden = !deux(); $('ordo0').hidden = deux(); if (!deux()) $('ordo2').hidden = true; }
E0().addEventListener('change', ordo);
function trois(x) { var l = (x.normalize('NFC').match(/[A-Za-z\u00C0-\u024F]/g) || []).join('').toUpperCase(); return l ? l.slice(0, l.length > 3 ? 3 : 1) + '.' : ''; }
function court(x) { var m = x.split(/\s+/); return m.length > 1 ? m[0] + ' ' + trois(m.slice(1).join('')) : trois(x); }
function dac() { var x = f.elements.vdac; return !!x && x.checked && !$('v-auto').hidden && !$('v-dac').hidden; }
function medt() { var non = f.elements.mt.value === 'non', s = sel.value > '082' && sel.value < '100'; $('cpts-oui').hidden = !non || s; $('cpts-16').hidden = !non || !s; }
function etat() { medt(); var w = qui(), n = w.noms.length, p = w.noms.join(' et '), x = copie() && dac() ? ', à la communauté professionnelle territoriale de santé et au dispositif d’appui à la coordination' : copie() ? ' et à la communauté professionnelle territoriale de santé' : dac() ? ' et au dispositif d’appui à la coordination' : '';
$('vers').textContent = cible ? 'Votre demande part au cabinet, avec ' + p + ' en copie.' : n ? 'Votre demande part au cabinet, avec les ' + n + ' infirmiers de votre quartier en copie. Un infirmier disponible vous rappelle.' : sel.value ? 'Votre demande part au cabinet, qui prévient les infirmiers de votre quartier.' : 'Écrivez l’adresse : votre demande part au cabinet et à tous les infirmiers du quartier.';
$('aqui').textContent = cible ? 'au cabinet infirmier, à ' + p + x : n ? 'au cabinet infirmier, aux ' + n + ' infirmiers de mon quartier' + x : 'au cabinet infirmier' + x; $('adr').textContent = G + (cc().length ? ', avec en copie ' + cc().join(', ') : ''); sec.hidden = true; st.textContent = ''; ordo(); }
window.rappel = function (id) { cible = ''; sel.value = id; etat(); };
sel.addEventListener('change', function () { cible = ''; etat(); });
/* adresse : proposée pendant la frappe, à partir d'une liste de rues gardée sur le site ; le quartier suit */
(function () {
var A = f.elements.adresse, U = $('rues'), H = $('adr-aide'), D = null, charge = null, R = [], k = -1, auto = false;
var net = function (t) { return t.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
var AB = { r: 'rue', av: 'avenue', ave: 'avenue', bd: 'boulevard', bld: 'boulevard', blvd: 'boulevard', boul: 'boulevard', pl: 'place', sq: 'square', imp: 'impasse', all: 'allee', st: 'saint', ste: 'sainte', dr: 'docteur', gal: 'general', mal: 'marechal' }, VIDE = /^(de|du|des|la|le|les|l|d|a|au|aux|et)$/;
function lire() { return charge = charge || fetch('/f/adresses.json?v=131fe552').then(function (x) { if (!x.ok) throw 0; return x.json(); }).then(function (l) { D = l.map(function (x) { var n = net(x[0]); return { v: x[0], a: x[1], c: x[2], n: n, m: n.split(' ') }; }); }).catch(function () { charge = null; }); }
function couper(t) { var m = t.replace(/,?\s*(75\s?\d{3}\b.*|paris\b.*)$/i, '').match(/^\s*(\d{1,4})\s*(bis|ter|quater|[a-d](?=[\s,]))?[\s,]*(.*)$/i); return m ? { n: +m[1], s: (m[2] || '').toLowerCase(), r: m[3] } : { n: 0, s: '', r: t.replace(/,?\s*(75\s?\d{3}\b.*|paris\b.*)$/i, '') }; }
function quart(o, n) { if (o.c.indexOf('=') < 0) return o.c; if (!n) return ''; var g = o.c.split('|')[n % 2 ? 0 : 1] || o.c.split('|')[n % 2 ? 1 : 0], q = ''; g.split(',').forEach(function (x, i) { x = x.split('='); if (!i || +x[0] <= n) q = x[1]; }); return q; }
function chercher(t) { var w = net(t).split(' ').map(function (x, i) { return i < 2 && AB[x] || x; }), W = w.filter(function (x, i) { return x && (!VIDE.test(x) || i === w.length - 1 && w.length < 2); }); if (!W.length || W.join('').length < 2) return []; var z = w.join(' ');
return D.map(function (o) { var p = 0, ok = W.every(function (x) { var i = o.m.findIndex(function (y) { return y.indexOf(x) === 0; }); if (i < 0) return false; p += i + (o.m[i] === x ? 0 : .5); return true; }); return ok ? { o: o, p: o.n === z ? -9 : p + o.m.length / 9 } : null; }).filter(Boolean).sort(function (a, b) { return a.p - b.p; }).slice(0, 6).map(function (x) { return x.o; }); }
function texte(o, c) { return (c.n ? c.n + (c.s ? ' ' + c.s : '') + ' ' : '') + o.v + ', ' + (o.a === 15 ? '75015' : '75016') + ' Paris'; }
function fermer() { U.hidden = true; k = -1; A.setAttribute('aria-expanded', 'false'); A.removeAttribute('aria-activedescendant'); }
function poser(q) { if (q) { sel.value = q; auto = true; sel.classList.remove('manque', 'trouve'); void sel.offsetWidth; sel.classList.add('trouve'); etat(); } else if (auto) { sel.value = ''; auto = false; sel.classList.remove('trouve'); etat(); } }
function dire(t) { if (H.textContent !== t) H.textContent = t; }
function choisir(o) { var c = couper(A.value), q = quart(o, c.n); A.value = texte(o, c); fermer(); A.classList.remove('manque'); poser(q);
if (!c.n) { dire('Ajoutez le numéro devant la rue.'); A.focus(); try { A.setSelectionRange(0, 0); } catch (e) {} } else { dire('Quartier trouvé : ' + sel.options[sel.selectedIndex].text + '.'); if (window.son) son('bravo'); } }
function peindre() { U.textContent = ''; var c = couper(A.value); R.forEach(function (o, i) { var l = d.createElement('li'), b = d.createElement('b'), s = d.createElement('span'); l.id = 'rue' + i; l.setAttribute('role', 'option'); l.setAttribute('aria-selected', i === k); b.textContent = (c.n ? c.n + (c.s ? ' ' + c.s : '') + ' ' : '') + o.v; s.textContent = 'Paris ' + o.a + 'e'; l.appendChild(b); l.appendChild(s); l.addEventListener('mousedown', function (e) { e.preventDefault(); }); l.addEventListener('click', function () { choisir(o); }); U.appendChild(l); }); U.hidden = !R.length; A.setAttribute('aria-expanded', String(!!R.length)); if (k >= 0) A.setAttribute('aria-activedescendant', 'rue' + k); else A.removeAttribute('aria-activedescendant'); }
function exact() { var c = couper(A.value), z = net(c.r).split(' ').map(function (x, i) { return !i && AB[x] || x; }).join(' '), g = /75[01]16\b/.test(A.value) ? 16 : /75015\b/.test(A.value) ? 15 : 0, l = D ? D.filter(function (o) { return o.n === z && (!g || o.a === g); }) : []; return l.length === 1 ? { o: l[0], c: c } : null; }
function suivre() { if (!D) return; var e = exact(), c = couper(A.value); k = -1; R = c.r.length > 1 ? chercher(c.r) : [];
if (e && e.c.n) { poser(quart(e.o, e.c.n)); if (/750?1/.test(A.value)) R = []; dire(sel.value && auto ? 'Quartier trouvé : ' + sel.options[sel.selectedIndex].text + '.' : ''); } else { poser(''); dire(c.r.length > 3 && !R.length ? 'Nous ne trouvons pas cette rue dans le 15e ni dans le 16e. Vérifiez-la, ou choisissez le quartier.' : !c.n && e ? 'Ajoutez le numéro devant la rue.' : ''); }
peindre(); }
A.addEventListener('focus', function () { lire().then(function () { if (A.value && d.activeElement === A) suivre(); }); });
A.addEventListener('input', function () { lire().then(suivre); });
A.addEventListener('blur', function () { setTimeout(fermer, 150); });
A.addEventListener('change', function () { lire().then(function () { var e = D && exact(); if (e && e.c.n) { poser(quart(e.o, e.c.n)); } }); });
A.addEventListener('keydown', function (e) { if (U.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + R.length + (k < 0 && e.key === 'ArrowUp' ? 1 : 0)) % R.length; peindre(); } else if (e.key === 'Enter') { e.preventDefault(); choisir(R[Math.max(k, 0)]); } else if (e.key === 'Escape') fermer(); });
sel.addEventListener('change', function () { auto = false; sel.classList.remove('trouve'); });
})();
[].forEach.call(f.querySelectorAll('[name=mt],[name=cpts]'), function (x) { x.addEventListener('change', etat); });
function role() { var p = f.elements.qui.value === 'proche'; $('proche').hidden = !p; $('letel').textContent = p ? 'Votre téléphone' : 'Téléphone'; }
[].forEach.call(f.querySelectorAll('[name=qui]'), function (x) { x.addEventListener('change', role); }); role();
d.addEventListener('click', function (e) { var a = e.target.closest('a[href$="#message"]'); if (!a) return; if (vole) vole.open = true; if (a.dataset.a !== undefined) { cible = I[a.dataset.a] ? a.dataset.a : ''; etat(); } });
if (vole && location.hash === '#message') vole.open = true;
var pb = new URLSearchParams(location.search).get('binome'); if (pb && I[pb]) { cible = pb; etat(); }
f.addEventListener('submit', function (e) {
e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); }, m = [], p = f.elements.qui.value === 'proche', L = function (t, x) { return x ? t + ' : ' + x + '\n' : ''; };
[['prenom', 'le prénom'], ['nom', 'le nom'], ['tel', 'le téléphone'], ['adresse', 'l’adresse'], ['quartier', 'le quartier']].forEach(function (x) { if (!v(x[0])) m.push(x); }); if (p && !v('cnom')) m.push(['cnom', 'votre nom']);
if (v('adresse') && !/^\D{0,12}\d/.test(v('adresse'))) m.push(['adresse', 'le numéro de la rue']);
if (v('tel') && v('tel').replace(/\D/g, '').length < 9) m.push(['tel', 'un téléphone complet']);
sec.hidden = true; [].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
st.classList.toggle('erreur', !!m.length || !f.elements.ok.checked);
function oups(l) { son('oups'); l.forEach(function (n) { var x = f.elements[n]; x.classList.add('manque'); var q = x.closest('label,.adr'); q.classList.remove('secoue'); void q.offsetWidth; q.classList.add('secoue'); }); }
if (m.length) { oups(m.map(function (x) { return x[0]; })); st.textContent = 'Il manque : ' + m.map(function (x) { return x[1]; }).join(', ') + '.'; f.elements[m[0][0]].focus(); return; }
if (!f.elements.ok.checked) { oups(['ok']); st.textContent = 'Cochez la case d’accord pour préparer le mail.'; f.elements.ok.focus(); return; }
var a = cc(), quart = sel.options[sel.selectedIndex].text;
var t = 'Bonjour,\n' + (p ? 'Je vous écris pour un proche qui a besoin d’un infirmier. Pouvez-vous me rappeler ?' : 'J’ai besoin d’un infirmier. Pouvez-vous me rappeler ?') + '\n\n' + L('Patient', v('prenom') + ' ' + trois(v('nom'))) + L('Téléphone à rappeler', v('tel')) + (p ? L('Demande faite par', court(v('cnom'))) : '') + L('Quartier', quart) + L('Adresse', v('adresse')) + L('Quand rappeler', v('txt')) + L('Médecin traitant', { oui: 'oui', non: 'non' }[f.elements.mt.value]) + (copie() ? '\nLa communauté professionnelle territoriale de santé (CPTS Paris 15) est en copie : ' + (p ? 'pouvez-vous nous aider à trouver un médecin traitant pour ce patient, et me rappeler ?' : 'pouvez-vous m’aider à trouver un médecin traitant, et me rappeler ?') + '\n' : '') + (dac() ? '\nLe dispositif d’appui à la coordination (DAC Paris Ouest) est en copie : ' + (p ? 'pouvez-vous me rappeler pour faire le point sur la situation de ce patient ?' : 'pouvez-vous me rappeler pour faire le point sur ma situation ?') + '\n' : '') + (deux() ? '\nJ’ai une ordonnance : j’envoie la photo au cabinet dans un mail à part.\n' : '') + (window.recap && window.recap() ? '\nJ’ai préparé un récapitulatif pour notre appel.\n' : '') + '\nMerci.' + (un() ? '\n\nPhoto de l’ordonnance :\n\n' : '');
txt.textContent = t; sec.hidden = false; son('bravo'); $('ordo2').hidden = !deux(); court2 = v('prenom') + ' ' + trois(v('nom')); tel2 = v('tel'); st.textContent = un() ? 'Votre messagerie s’ouvre. Ajoutez la photo à la fin du mail, puis appuyez sur Envoyer.' : 'Votre messagerie s’ouvre. Il ne reste qu’à appuyer sur Envoyer.';
location.href = 'mailto:' + G + '?' + (a.length ? 'cc=' + a.join(',') + '&' : '') + 'subject=' + encodeURIComponent('Demande de rappel, ' + quart) + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
/* la guide : elle suit le patient champ par champ, et l'infirmier à vélo avance vers la maison */
(function () {
var g = $('guide'); if (!g) return; var mot = g.querySelector('.g-mot'), b = d.body, E = f.elements, avant = -1, quart0 = '', sort, petit = matchMedia('(max-width:899px)');
function dire(t, h) { if (h) g.dataset.h = h; if (mot.textContent === t) return; mot.textContent = t; g.classList.remove('parle'); void g.offsetWidth; g.classList.add('parle'); }
function plein(n) { return !!E[n].value.trim(); }
function faits() { var p = E.qui.value === 'proche', l = [plein('prenom'), plein('nom'), E.tel.value.replace(/\D/g, '').length > 8, /\d/.test(E.adresse.value) && !!sel.value, !!E.mt.value, E.ok.checked]; if (p) l.push(plein('cnom')); return l.filter(Boolean).length / l.length; }
var P = function () { return E.qui.value === 'proche'; }, DIT = { prenom: function () { return P() ? 'Commençons par le prénom de votre proche.' : 'Commençons par votre prénom.'; }, nom: function () { return P() ? 'Et son nom de famille ?' : 'Enchantée ! Et votre nom ?'; }, cnom: function () { return 'Et vous, comment vous appelez-vous ?'; }, tel: function () { return 'Un numéro pour vous rappeler, et rien d’autre.'; }, adresse: function () { return 'Le numéro puis la rue : je trouve le quartier.'; }, quartier: function () { return 'Pas sûr ? L’adresse suffit, je m’en occupe.'; }, txt: function () { return 'Un moment vous arrange ? Dites-le ici.'; }, ok: function () { return 'Une case à cocher, et c’est fini.'; } };
function maj(e) { var p = faits(), n = e && e.target && e.target.name; g.style.setProperty('--p', p); if (p !== avant) { if (p > avant && avant >= 0) { g.classList.add('roule'); clearTimeout(sort); sort = setTimeout(function () { g.classList.remove('roule'); }, 900); } avant = p; } g.classList.toggle('arrive', p === 1);
if (sel.value && sel.value !== quart0 && sel.classList.contains('trouve')) dire('Trouvé ! Quartier ' + sel.options[sel.selectedIndex].text.split(' - ')[0] + '.', 'top'); quart0 = sel.value;
if (e && e.type === 'change') { if (n === 'mt') dire(E.mt.value === 'non' ? 'Pas de médecin traitant ? On peut vous aider.' : 'Merci, c’est noté.', 'ok'); if (n === 'qui') dire(P() ? 'C’est gentil de l’aider. On y va ?' : 'Très bien, on y va ?', 'top'); }
if (p === 1 && st.classList.contains('erreur')) { st.textContent = ''; st.classList.remove('erreur'); }
if (p === 1 && e && e.type !== 'focusin' && !b.classList.contains('parti')) dire('Tout est prêt ! Appuyez sur « Envoyer ».', 'top'); }
f.addEventListener('focusin', function (e) { var n = e.target.name; if (petit.matches && /^(INPUT|SELECT)$/.test(e.target.tagName) && !/radio|checkbox/.test(e.target.type)) b.classList.add('saisie'); if (DIT[n] && faits() < 1) dire(DIT[n](), 'ok'); });
f.addEventListener('focusout', function () { setTimeout(function () { var a = d.activeElement; if (!f.contains(a) || /radio|checkbox|submit|button/.test(a.type)) b.classList.remove('saisie'); }, 180); });
['input', 'change', 'click'].forEach(function (t) { f.addEventListener(t, function (e) { setTimeout(function () { maj(e); }, 90); }); });
f.addEventListener('submit', function () { setTimeout(function () { if (st.classList.contains('erreur')) dire('Il manque un petit quelque chose, regardez juste là.', 'oups'); else { b.classList.add('parti'); dire('C’est parti ! Appuyez sur Envoyer dans votre mail.', 'top'); } }, 30); });
g.dataset.h = 'ok'; maj();
})();
/* préparer la visite : rien ne quitte le téléphone, sauf si le patient partage lui-même */
(function () {
var V = $('visite'); if (!V) return; var R = $('v-recap'), T = $('v-txt'), S = $('v-st'), av = false;
function coches(n) { return [].map.call(V.querySelectorAll('[name=' + n + ']:checked'), function (x) { return x.value; }); }
function faire() { var s = coches('vsoin'), u = !!V.querySelector('[data-auto]:checked'), g = u ? coches('vfrag') : [], a = [], n = 0, c = 0, bsi = false; $('v-auto').hidden = !u; $('v-dac').hidden = !g.length;
if (u) [].forEach.call(V.querySelectorAll('.vl'), function (l, i) { var x = l.querySelector(':checked'); if (!x) return; if (x.value > 0) { n++; if (i < 3) bsi = true; } if (x.value > 1) c++; a.push('- ' + l.querySelector('p').textContent + ' : ' + x.parentNode.textContent.toLowerCase()); });
if (s.indexOf('Aide à la toilette') >= 0) bsi = true;
var ok = g.length && V.querySelector('[name=vdac]').checked, o = []; if (!s.length && !a.length && !g.length) return '';
if (s.length) o.push('SOINS\n' + s.map(function (x) { return '- ' + x; }).join('\n')); if (a.length) o.push('AU QUOTIDIEN\n' + a.join('\n')); if (g.length) o.push('EN CE MOMENT\n' + g.map(function (x) { return '- ' + x; }).join('\n'));
var p = []; if (a.length) p.push('- Aide utile sur ' + n + ' point' + (n > 1 ? 's' : '') + ' sur ' + a.length + (c ? ', dont ' + c + ' en totalité' : '')); if (bsi) p.push('- Bilan de soins infirmiers (BSI) à évaluer'); if (g.length) p.push('- Fragilités : ' + g.length + '. Penser au médecin traitant et au dispositif d’appui à la coordination (DAC)'); if (ok) p.push('- DAC en copie de la demande. Fiche FAMO à compléter si besoin : paramedi15.fr/famo'); if (p.length) o.push('POUR L’INFIRMIER\n' + p.join('\n'));
return o.join('\n\n'); }
window.recap = faire;
V.addEventListener('change', function () { var t = faire(); T.textContent = t; R.hidden = !t; S.textContent = ''; if (t && !av) son('bravo'); av = !!t; etat(); });
function dit(t) { S.textContent = t; }
$('v-part').addEventListener('click', function () { var t = 'Récapitulatif pour l’infirmier\n\n' + T.textContent; if (navigator.share) navigator.share({ text: t }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { dit('Texte copié.'); }, function () { dit('Copiez le texte à la main.'); }); else dit('Copiez le texte à la main.'); });
$('v-eff').addEventListener('click', function () { [].forEach.call(V.querySelectorAll('input'), function (x) { x.checked = false; }); V.dispatchEvent(new Event('change')); dit(''); V.querySelector('summary').focus(); });
[].forEach.call(V.querySelectorAll('input'), function (x) { x.checked = false; });
})();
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
