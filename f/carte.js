(function () {
var d = document, res = d.getElementById('resultat'), q = [].slice.call(d.querySelectorAll('[data-q]')), nom = {}, choisi = '', G = 'infirmiersparamedi15@gmail.com', dest = '';
var I = {"romain": {"nom": "Romain Keryhuel", "mail": "", "tel": "06 65 94 24 20", "q": ["073", "074", "075", "076", "077", "078", "079", "080", "081", "082"]}, "gaelle": {"nom": "Gaelle Gaudron", "mail": "gaellegaudron91@gmail.com", "tel": "06 72 79 62 53", "q": ["074", "075", "078", "079", "081", "082"]}};
function vers(id) { dest = I[id] && I[id].mail ? id : ''; var p = I[dest]; d.getElementById('vers').textContent = p ? 'Votre demande part à ' + p.nom + ', avec le mail de garde du cabinet en copie.' : 'Votre demande part au mail de garde du cabinet infirmier.'; d.getElementById('aqui').textContent = p ? 'à ' + p.nom + ' et au cabinet infirmier' : 'au cabinet infirmier'; d.getElementById('adr').textContent = p ? p.mail + ', ' + G : G; sec.hidden = true; st.textContent = ''; }
d.addEventListener('click', function (e) { var a = e.target.closest('a[href="#message"]'); if (a) vers(a.dataset.a); });
q.forEach(function (e) { if (e.dataset.n) { nom[e.dataset.q] = e.dataset.n; e.setAttribute('aria-pressed', 'false'); } });
q.forEach(function (e) { e.addEventListener('click', function () {
var id = e.dataset.q, s = id > '082'; choisi = nom[id];
q.forEach(function (x) { var on = x.dataset.q === id; if (x.dataset.n) x.setAttribute('aria-pressed', on); else x.classList.toggle('on', on); });
res.innerHTML = '<h2></h2><p></p><div class="btns"><a class="b p" href="tel:+33665942420">Appeler</a><a class="b" href="#message">Envoyer un mail</a></div>';
res.firstChild.textContent = nom[id]; res.classList.remove('vu'); void res.offsetWidth; res.classList.add('vu');
res.children[1].textContent = s ? 'Une partie de l’équipe passe dans le 16e. Appelez l’astreinte ou écrivez-nous, nous vous mettrons en contact avec elle.' : 'Nous passons dans ce quartier 7 jours sur 7. Appelez l’astreinte ou écrivez-nous.';
Object.keys(I).forEach(function (k) { if (I[k].q.indexOf(id) < 0) return; var p = d.createElement('p'); p.innerHTML = '<b></b><br><a></a><br><a href="#message">Envoyer un mail</a>'; p.children[0].textContent = I[k].nom; p.children[2].textContent = I[k].tel; p.children[2].href = 'tel:' + I[k].tel.replace(/ /g, ''); p.lastChild.dataset.a = I[k].mail ? k : ''; res.appendChild(p); });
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
location.href = 'mailto:' + (dest ? I[dest].mail + '?cc=' + G + '&' : G + '?') + 'subject=' + encodeURIComponent('Demande de rappel, cabinet infirmier Paramédi15') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
});
d.getElementById('copier').addEventListener('click', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(function () { b.textContent = 'Texte copié'; son('bravo'); }); });
})();
