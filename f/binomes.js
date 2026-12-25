/* Binômes : on fait glisser les fiches, les quartiers s'allument sur le plan. */
(function () {
var d = document, S = d.getElementById('binomes'); if (!S) return;
var g = S.querySelector('.glisse'), F = [].slice.call(g.querySelectorAll('.fiche')), P = [].slice.call(S.querySelectorAll('.plan path[data-q]')), T = S.querySelectorAll('.plan text'), n = S.querySelector('.znav'), B = n.querySelectorAll('button'), ici = -1, doux = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
S.classList.add('pret');
function montre(i) { if (i === ici) return; var f = F[i], z = f.dataset.zones.split(' '), prem = ici < 0; ici = i;
P.forEach(function (p) { p.style.fill = z.indexOf(p.dataset.q) >= 0 ? f.dataset.teinte : ''; });
F.forEach(function (x, k) { x.classList.toggle('actif', k === i); });
n.querySelector('i').style.background = f.dataset.teinte; n.querySelector('b').textContent = f.dataset.nom; n.querySelector('span').textContent = (i + 1) + ' sur ' + F.length;
B[0].disabled = i === 0; B[1].disabled = i === F.length - 1; if (!prem && window.son) son('touche'); }
function lit() { var m = g.scrollLeft + g.clientWidth / 2, best = 0, e = 1e9; F.forEach(function (f, i) { var x = Math.abs(f.offsetLeft - g.offsetLeft + f.offsetWidth / 2 - m); if (x < e) { e = x; best = i; } }); if (g.scrollLeft < 8) best = 0; if (g.scrollLeft > g.scrollWidth - g.clientWidth - 8) best = F.length - 1; montre(best); }
function va(i) { i = Math.max(0, Math.min(F.length - 1, i)); g.scrollTo({ left: F[i].offsetLeft - F[0].offsetLeft, behavior: doux }); }
var t; g.addEventListener('scroll', function () { cancelAnimationFrame(t); t = requestAnimationFrame(lit); }, { passive: true });
[].forEach.call(B, function (b) { b.addEventListener('click', function () { va(ici + +b.dataset.pas); }); });
g.addEventListener('keydown', function (e) { if (e.target !== g) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); va(ici + (e.key === 'ArrowRight' ? 1 : -1)); } });
P.forEach(function (p) { p.addEventListener('click', function () { for (var k = 1; k <= F.length; k++) { var i = (ici + k) % F.length; if (F[i].dataset.zones.split(' ').indexOf(p.dataset.q) >= 0) { va(i); return; } } }); });
montre(0);
})();
