/* Fiche FAMO : le PDF officiel est complété dans le navigateur. Aucune donnée ne part vers le site, aucune n'est enregistrée. */
(function () {
var d = document, f = d.getElementById('famo'), st = d.getElementById('statut'), pret = d.getElementById('pret'), tele = d.getElementById('telecharge'), fichier = null, url = '';
var j = new Date(), jj = [('0' + j.getDate()).slice(-2), ('0' + (j.getMonth() + 1)).slice(-2), j.getFullYear()];
function date() { f.querySelector('[data-t="70"]').value = jj.join('/'); } date();
function outil() { return window.PDFLib ? Promise.resolve() : new Promise(function (ok, non) { var s = d.createElement('script'); s.src = '/f/pdf-lib.min.js'; s.onload = ok; s.onerror = non; d.head.appendChild(s); }); }
/* la police du PDF ne connaît que l'alphabet latin courant */
function net(t) { return t.replace(/[\u202f\u2009]/g, ' ').replace(/[^\n\x20-\x7e\xa0-\xff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u20ac\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/g, '?'); }
function perime() { fichier = null; pret.hidden = true; if (url) { URL.revokeObjectURL(url); url = ''; tele.removeAttribute('href'); } }
f.addEventListener('input', perime);
f.addEventListener('submit', function (e) {
e.preventDefault(); perime(); [].forEach.call(f.querySelectorAll('.manque'), function (x) { x.classList.remove('manque'); });
var m = [].filter.call(f.querySelectorAll('[data-req]'), function (x) { return x.matches('.grp') ? !x.querySelector(':checked') : !x.value.trim(); });
if (m.length) { m.forEach(function (x) { x.classList.add('manque'); x.closest('details').open = true; }); st.className = 'erreur'; st.textContent = m.length === 1 ? 'Il manque une réponse obligatoire, entourée en rouge.' : 'Il manque ' + m.length + ' réponses obligatoires, entourées en rouge.'; son('oups'); var p = m[0]; (p.matches('.grp') ? p.querySelector('input') : p).focus({ preventScroll: true }); p.scrollIntoView({ block: 'center' }); return; }
st.className = ''; st.textContent = 'La fiche se prépare…';
var L = window.PDFLib;
outil().then(function () { L = window.PDFLib; return fetch('/f/famo.pdf'); }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return L.PDFDocument.load(b); }).then(function (doc) {
return doc.embedFont(L.StandardFonts.Helvetica).then(function (po) {
var F = doc.getForm();
F.getFields().forEach(function (c) { if (c instanceof L.PDFTextField) c.setText(''); });
[].forEach.call(f.querySelectorAll('[data-t]'), function (x) {
var t = net(x.value.trim()); if (!t) return; var c = F.getTextField('Champ de texte ' + x.dataset.t), r = c.acroField.getWidgets()[0].getRectangle(), long = x.tagName === 'TEXTAREA', haut = r.height > 15, s = 7;
if (c.getMaxLength() !== undefined) c.setMaxLength(undefined);
if (long || haut) { c.enableMultiline(); if (haut && !long) s = t.length > 45 ? 6 : 7; } else while (s > 4.5 && po.widthOfTextAtSize(t.replace(/\n/g, ' '), s) > r.width - 5) s -= 0.25;
c.setText(long || haut ? t : t.replace(/\n/g, ' ')); c.setFontSize(long ? 8.5 : s);
});
[].forEach.call(f.querySelectorAll('[data-c]:checked'), function (x) { F.getCheckBox('Case à cocher ' + x.dataset.c).check(); });
F.updateFieldAppearances(po); doc.setTitle('Fiche FAMO'); return doc.save();
}); }).then(function (o) {
var nom = 'FAMO ' + jj.slice().reverse().join('-') + '.pdf'; fichier = new File([o], nom, { type: 'application/pdf' });
url = URL.createObjectURL(fichier); tele.href = url; tele.download = nom;
var peut = false; try { peut = navigator.canShare && navigator.canShare({ files: [fichier] }); } catch (x) {}
d.getElementById('partage').hidden = !peut; tele.classList.toggle('p', !peut); st.textContent = ''; pret.hidden = false; son('bravo'); pret.focus({ preventScroll: true }); pret.scrollIntoView({ block: 'center' });
}).catch(function () { st.className = 'erreur'; st.textContent = 'La fiche n’a pas pu être préparée. Vérifiez votre connexion et réessayez.'; son('oups'); });
});
d.getElementById('partage').addEventListener('click', function () { if (fichier) navigator.share({ files: [fichier] }).catch(function () {}); });
d.getElementById('copie').addEventListener('click', function () { var b = this, dit = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copier l’adresse'; }, 2500); }; if (!navigator.clipboard) return dit('Copiez-la à la main'); navigator.clipboard.writeText(b.dataset.a).then(function () { dit('Adresse copiée'); }, function () { dit('Copiez-la à la main'); }); });
d.getElementById('efface').addEventListener('click', function () { if (!confirm('Effacer toute la fiche ?')) return; f.reset(); date(); perime(); st.textContent = 'Tout est effacé.'; f.scrollIntoView(); });
})();
