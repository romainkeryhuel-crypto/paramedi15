(function () {
var d = document, res = d.getElementById('resultat'), q = [].slice.call(d.querySelectorAll('[data-q]')), nom = {}, I = window.INF;
q.forEach(function (e) { if (e.dataset.n) { nom[e.dataset.q] = e.dataset.n; e.setAttribute('aria-pressed', 'false'); } });
q.forEach(function (e) { e.addEventListener('click', function () {
var id = e.dataset.q, s = id > '082'; window.rappel(id);
q.forEach(function (x) { var on = x.dataset.q === id; if (x.dataset.n) x.setAttribute('aria-pressed', on); else x.classList.toggle('on', on); });
res.innerHTML = '<h2></h2><p></p><div class="btns"><a class="b p" href="tel:+33665942420">Appeler</a><a class="b" href="#message">Être rappelé</a></div>';
res.firstChild.textContent = nom[id]; res.classList.remove('vu'); void res.offsetWidth; res.classList.add('vu');
res.children[1].textContent = s ? 'Une partie de l’équipe passe dans le 16e. Appelez l’astreinte ou écrivez-nous, nous vous mettrons en contact avec elle.' : 'Nous passons dans ce quartier 7 jours sur 7. Appelez l’astreinte ou écrivez-nous.';
Object.keys(I).forEach(function (k) { var b = I[k]; if (b.q.indexOf(id) < 0) return;
var n = d.createElement('div'); n.className = 'mini'; var p = function (t, cl) { var x = d.createElement('p'); x.textContent = t; if (cl) x.className = cl; n.appendChild(x); };
p(b.duo ? 'Binôme d’infirmiers' : 'Infirmier', 'ruban'); p(b.nom, 'qui'); p(b.h);
b.gens.forEach(function (g) { var x = d.createElement('p'), a = d.createElement('a'); x.textContent = g.nom + ' : '; a.textContent = g.tel; a.href = 'tel:' + g.tel.replace(/ /g, ''); x.appendChild(a); if (g.sang) { var s = d.createElement('span'); s.className = 'sang'; s.innerHTML = '<svg class="goutte" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c4 5 7 8.600 7 12.300a7 7 0 0 1-14 0c0-3.700 3-7.300 7-12.300z" fill="#6FBBD8"/></svg>'; s.appendChild(d.createTextNode('Prises de sang' + (g.note ? ', ' + g.note.charAt(0).toLowerCase() + g.note.slice(1) : ''))); x.appendChild(s); } n.appendChild(x); });
var m = d.createElement('a'); m.href = '#message'; m.dataset.a = k; m.textContent = b.duo ? 'Être rappelé par le binôme' : 'Être rappelé'; n.appendChild(m); res.appendChild(n); });
if (!e.dataset.n || innerWidth < 800) res.scrollIntoView({ block: 'nearest' });
}); });
var pq = new URLSearchParams(location.search).get('quartier'), bq = pq && q.filter(function (e) { return e.dataset.n && e.dataset.q === pq; })[0]; if (bq) bq.click();
})();
