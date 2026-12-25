/* Plan et fiches des binômes : on fait glisser les fiches, les quartiers s'allument. On touche un quartier, seuls ses binômes restent. */
(function () {
var d = document, S = d.getElementById('binomes'); if (!S) return;
var g = S.querySelector('.glisse'), T = [].slice.call(g.querySelectorAll('.fiche')), F = T, P = [].slice.call(S.querySelectorAll('.plan path[data-q]')), n = S.querySelector('.znav'), B = n.querySelectorAll('button'), zp = S.querySelector('.zplan'), cadre = S.querySelector('.cadre'), fil = S.querySelector('.filtre'), ici = -1, choix = '', doux = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
function zones(f) { return f.dataset.zones.split(' '); }
function montre(i, muet) { if (i === ici) return; var f = F[i], z = zones(f); ici = i;
P.forEach(function (p) { p.style.fill = z.indexOf(p.dataset.q) >= 0 ? f.dataset.teinte : ''; });
n.querySelector('i').style.background = f.dataset.teinte; n.querySelector('b').textContent = f.dataset.nom; n.querySelector('span').textContent = (i + 1) + ' sur ' + F.length;
B[0].disabled = i === 0; B[1].disabled = i === F.length - 1; if (!muet && window.son) son('touche'); }
function lit() { var m = g.scrollLeft + g.clientWidth / 2, best = 0, e = 1e9; F.forEach(function (f, i) { var x = Math.abs(f.offsetLeft - g.offsetLeft + f.offsetWidth / 2 - m); if (x < e) { e = x; best = i; } }); if (g.scrollLeft < 8) best = 0; else if (g.scrollLeft > g.scrollWidth - g.clientWidth - 8) best = F.length - 1; montre(best); }
function va(i) { i = Math.max(0, Math.min(F.length - 1, i)); g.scrollTo({ left: F[i].offsetLeft - F[0].offsetLeft, behavior: doux }); }
function choisir(q) {
choix = q === choix ? '' : q; var p = P.filter(function (x) { return x.dataset.q === choix; })[0];
P.forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); }); cadre.setAttribute('d', p ? p.getAttribute('d') : '');
F = T.filter(function (f) { var ok = !p || zones(f).indexOf(choix) >= 0; f.hidden = !ok; return ok; });
fil.hidden = !p; if (p) fil.firstElementChild.textContent = p.dataset.n; if (p && window.rappel) rappel(choix);
g.scrollLeft = 0; ici = -1; montre(0, 1); F.forEach(function (f) { f.classList.remove('arrive'); void f.offsetWidth; f.classList.add('arrive'); }); }
var t; g.addEventListener('scroll', function () { cancelAnimationFrame(t); t = requestAnimationFrame(lit); }, { passive: true });
[].forEach.call(B, function (b) { b.addEventListener('click', function () { va(ici + +b.dataset.pas); }); });
g.addEventListener('keydown', function (e) { if (e.target !== g) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); va(ici + (e.key === 'ArrowRight' ? 1 : -1)); } });
P.forEach(function (p) { p.addEventListener('click', function () { choisir(p.dataset.q); if (window.son) son(choix ? 'ouvre' : 'ferme'); }); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(p.dataset.q); } }); });
fil.querySelector('button').addEventListener('click', function () { choisir(choix); });
/* glisser aussi sur le plan */
var x0 = null, y0;
zp.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
zp.addEventListener('touchend', function (e) { if (x0 === null) return; var c = e.changedTouches[0], x = c.clientX - x0, y = c.clientY - y0; x0 = null; if (Math.abs(x) > 40 && Math.abs(x) > 1.4 * Math.abs(y)) { if (e.cancelable) e.preventDefault(); va(ici + (x < 0 ? 1 : -1)); } });
montre(0, 1);
var pq = new URLSearchParams(location.search).get('quartier'); if (pq && P.some(function (p) { return p.dataset.q === pq; })) choisir(pq);
/* sur téléphone, le bouton « Une question ? » s'efface pendant qu'on choisit */
if ('IntersectionObserver' in window) new IntersectionObserver(function (r) { d.body.classList.toggle('sans-aide', r[0].isIntersecting); }, { rootMargin: '-45% 0px -10% 0px' }).observe(S.querySelector('.zones'));
/* petit mouvement d'invitation, une seule fois, quand les fiches arrivent à l'écran */
if (doux === 'smooth' && 'IntersectionObserver' in window && matchMedia('(max-width:899px)').matches) { var o = new IntersectionObserver(function (r) { if (!r[0].isIntersecting) return; o.disconnect(); if (g.scrollLeft < 4) T.forEach(function (f) { f.classList.add('invite'); }); }, { threshold: .15 }); o.observe(g); }
})();
