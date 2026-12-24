(function () {
var d = document, res = d.getElementById('resultat'), q = [].slice.call(d.querySelectorAll('[data-q]')), nom = {}, choisi = '', G = 'infirmiersparamedi15@gmail.com', dest = '';
var I = {"romain": {"nom": "Romain et son binôme", "duo": true, "mails": [], "complet": false, "h": "De 6h à 17h, 7j/7", "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"], "gens": [{"nom": "Romain Keryhuel", "tel": "06 65 94 24 20", "sang": false}]}, "gaelle": {"nom": "Gaelle et son binôme", "duo": true, "mails": ["gaellegaudron91@gmail.com"], "complet": false, "h": "De 6h à 14h30, 7j/7", "q": ["074", "075", "078", "079", "081", "082"], "gens": [{"nom": "Gaelle Gaudron", "tel": "06 72 79 62 53", "sang": true}]}};
function copie(p) { return p.mails.slice(1).concat(p.complet && p.mails.length === p.gens.length ? [] : [G]); }
function vers(id) { dest = I[id] && I[id].mails.length ? id : ''; var p = I[dest], n = p && copie(p).indexOf(G) >= 0;
d.getElementById('vers').textContent = p ? 'Votre demande part à ' + p.gens.map(function (x) { return x.nom; }).join(' et ') + (n ? ', avec le mail de garde du cabinet en copie' : '') + (p.duo ? '. L’un des deux infirmiers du binôme vous répondra.' : '.') : 'Votre demande part au mail de garde du cabinet infirmier' + (I[id] && I[id].duo ? ', qui prévient le binôme de ' + I[id].gens[0].nom.split(' ')[0] + '.' : '.');
d.getElementById('aqui').textContent = p ? 'à ' + p.gens.map(function (x) { return x.nom; }).join(' et à ') + (n ? ' et au cabinet infirmier' : '') : 'au cabinet infirmier'; d.getElementById('adr').textContent = p ? [p.mails[0]].concat(copie(p)).join(', ') : G; sec.hidden = true; st.textContent = ''; }
d.addEventListener('click', function (e) { var a = e.target.closest('a[href="#message"]'); if (a) vers(a.dataset.a); });
q.forEach(function (e) { if (e.dataset.n) { nom[e.dataset.q] = e.dataset.n; e.setAttribute('aria-pressed', 'false'); } });
q.forEach(function (e) { e.addEventListener('click', function () {
var id = e.dataset.q, s = id > '082'; choisi = nom[id];
q.forEach(function (x) { var on = x.dataset.q === id; if (x.dataset.n) x.setAttribute('aria-pressed', on); else x.classList.toggle('on', on); });
res.innerHTML = '<h2></h2><p></p><div class="btns"><a class="b p" href="tel:+33665942420">Appeler</a><a class="b" href="#message">Envoyer un mail</a></div>';
res.firstChild.textContent = nom[id]; res.classList.remove('vu'); void res.offsetWidth; res.classList.add('vu');
res.children[1].textContent = s ? 'Une partie de l’équipe passe dans le 16e. Appelez l’astreinte ou écrivez-nous, nous vous mettrons en contact avec elle.' : 'Nous passons dans ce quartier 7 jours sur 7. Appelez l’astreinte ou écrivez-nous.';
Object.keys(I).forEach(function (k) { var b = I[k]; if (b.q.indexOf(id) < 0) return;
var n = d.createElement('div'); n.className = 'mini'; var p = function (t, cl) { var x = d.createElement('p'); x.textContent = t; if (cl) x.className = cl; n.appendChild(x); };
p(b.duo ? 'Binôme d’infirmiers' : 'Infirmier', 'ruban'); p(b.nom, 'qui'); p(b.h);
b.gens.forEach(function (g) { var x = d.createElement('p'), a = d.createElement('a'); x.textContent = g.nom + ' : '; a.textContent = g.tel; a.href = 'tel:' + g.tel.replace(/ /g, ''); x.appendChild(a); if (g.sang) { var s = d.createElement('span'); s.className = 'sang'; s.innerHTML = '<svg class="goutte" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c4 5 7 8.600 7 12.300a7 7 0 0 1-14 0c0-3.700 3-7.300 7-12.300z" fill="#C8321E"/></svg>Prises de sang'; x.appendChild(s); } n.appendChild(x); });
var m = d.createElement('a'); m.href = '#message'; m.dataset.a = k; m.textContent = b.duo ? 'Écrire au binôme' : 'Envoyer un mail'; n.appendChild(m); res.appendChild(n); });
if (!e.dataset.n || innerWidth < 800) res.scrollIntoView({ block: 'nearest' });
}); });
var f = d.getElementById('demande'), st = d.getElementById('statut'), sec = d.getElementById('secours'), txt = d.getElementById('texte');
f.addEventListener('submit', function (e) {
e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); }, m = [], L = function (t, x) { return x ? t + ' : ' + x + '\n' : ''; };
[['nom', 'le nom'], ['prenom', 'le prénom'], ['adresse', 'l’adresse']].forEach(function (x) { if (!v(x[0])) m.push(x); });
if (!v('tel') && !v('mail')) m.push(['tel', 'un téléphone ou un mail']);
sec.hidden = true; [].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
st.classList.toggle('erreur', !!m.length || !f.elements.ok.checked);
function oups(l) { son('oups'); l.forEach(function (n) { var x = f.elements[n]; x.classList.add('manque'); var p = x.closest('label'); p.classList.remove('secoue'); void p.offsetWidth; p.classList.add('secoue'); }); }
if (m.length) { oups(m.map(function (x) { return x[0]; })); st.textContent = 'Il manque : ' + m.map(function (x) { return x[1]; }).join(', ') + '.'; f.elements[m[0][0]].focus(); return; }
if (!f.elements.ok.checked) { oups(['ok']); st.textContent = 'Cochez la case d’accord pour préparer le mail.'; f.elements.ok.focus(); return; }
var t = 'Bonjour,\nJe souhaite être recontacté pour des soins infirmiers.\n\n' + L('Nom', v('nom')) + L('Prénom', v('prenom')) + L('Adresse', v('adresse')) + L('Quartier', choisi) + L('Téléphone', v('tel')) + L('Mail', v('mail')) + L('Proche à prévenir', [v('cnom'), v('ctel')].filter(Boolean).join(', ')) + L('Date et moment souhaités', v('txt')) + '\nMerci.';
txt.textContent = t; sec.hidden = false; son('bravo'); st.textContent = 'Votre messagerie s’ouvre. Relisez le mail, puis envoyez-le.';
location.href = 'mailto:' + (dest ? I[dest].mails[0] + '?' + (copie(I[dest]).length ? 'cc=' + copie(I[dest]).join(',') + '&' : '') : G + '?') + 'subject=' + encodeURIComponent('Demande de rappel, cabinet infirmier Paramédi15') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
d.getElementById('copier').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(function () { b.textContent = 'Texte copié'; son('bravo'); }); });
})();
