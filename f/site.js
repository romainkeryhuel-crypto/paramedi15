/* Sons et retours tactiles. Les sons sont fabriqués par le navigateur, aucun fichier à charger. */
(function () {
var d = document, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, ctx, sortie, actif = true, b = d.querySelector('.son');
try { actif = localStorage.getItem('son') !== 'non'; } catch (e) {}
function note(f, t, dur, vol, type, f2) {
var o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t;
o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + dur);
g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(vol, n + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
o.connect(g); g.connect(sortie); o.start(n); o.stop(n + dur + 0.02);
}
var S = {
touche: function () { note(415, 0, 0.13, 0.07, 'sine', 650); },
choix: function () { note(587, 0, 0.09, 0.08); note(880, 0.055, 0.13, 0.07); },
ouvre: function () { note(392, 0, 0.13, 0.07, 'sine', 620); },
bulle1: function () { note(440, 0, 0.13, 0.07, 'sine', 700); },
bulle2: function () { note(494, 0, 0.13, 0.07, 'sine', 785); },
ferme: function () { note(560, 0, 0.12, 0.06, 'sine', 350); },
recu: function () { note(740, 0, 0.09, 0.045); note(988, 0.06, 0.12, 0.04); },
bravo: function () { note(523, 0, 0.16, 0.07); note(659, 0.09, 0.16, 0.07); note(784, 0.18, 0.32, 0.08); },
oups: function () { note(262, 0, 0.12, 0.08, 'triangle'); note(220, 0.1, 0.18, 0.08, 'triangle'); }
};
window.son = function (n) {
if (!actif) return;
try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); var fort = ctx.createGain(), mur = ctx.createDynamicsCompressor(); fort.gain.value = 5.5; mur.threshold.value = -10; mur.ratio.value = 8; mur.attack.value = 0.002; mur.release.value = 0.08; fort.connect(mur); mur.connect(ctx.destination); sortie = fort; } if (ctx.state === 'suspended') ctx.resume(); S[n](); if (n !== 'recu' && navigator.vibrate) navigator.vibrate(n === 'oups' ? [12, 50, 12] : 8); } catch (e) {}
window.dernierSon = n;
};
function etat() { b.setAttribute('aria-pressed', actif); b.setAttribute('aria-label', actif ? 'Couper les sons' : 'Activer les sons'); b.title = b.getAttribute('aria-label'); }
if (b) { etat(); b.addEventListener('click', function () { if (actif) son('ferme'); actif = !actif; if (actif) son('choix'); etat(); try { localStorage.setItem('son', actif ? 'oui' : 'non'); } catch (e) {} }); }
function quel(e) {
var c = e.closest && e.closest('a,button,summary,select,.plan path[data-q],.accord,.puces label,.liste label'); if (!c || c.disabled) return '';
if (c.matches('.son,.aide,[data-question],[type=submit],[data-muet]')) return '';
if (c.matches('.a-sous>a') && doigt) return c.parentNode.classList.contains('ouvert') ? 'ferme' : 'ouvre';
if (c.matches('.tete>a')) return 'bulle1';
if (c.matches('.tete nav>a')) return c.hash ? 'bulle2' : 'bulle1';
if (c.matches('select')) return 'ouvre';
if (c.matches('summary')) return c.parentNode.open ? 'ferme' : 'ouvre';
if (c.matches('[data-q],label')) return 'choix';
return 'touche';
}
/* au relâchement du doigt, et seulement s'il n'a pas glissé : pas de son en faisant défiler la page */
var x, y, vu = 0, doigt = false;
d.addEventListener('pointerdown', function (e) { doigt = e.pointerType !== 'mouse'; x = e.clientX; y = e.clientY; }, true);
d.addEventListener('pointerup', function (e) { if (e.button || Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 12) return; var n = quel(e.target); if (n) { vu = Date.now(); son(n); } }, true);
d.addEventListener('click', function (e) { if (Date.now() - vu < 600 || e.target.matches('input')) return; var n = quel(e.target); if (n) son(n); }, true);
d.addEventListener('change', function (e) { if (e.target.matches('select')) son('choix'); }, true);
/* liens : le son a le temps de sortir avant le changement de page (le téléphone met un instant à démarrer l'audio) */
d.addEventListener('click', function (e) {
var a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || !/^https?:$/.test(a.protocol)) return;
var ici = a.origin === location.origin && a.pathname === location.pathname; if (ici && a.hash) return;
if (ici) { e.preventDefault(); scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); return; }
if (!actif || !ctx) return;
e.preventDefault(); var t0 = Date.now(), parti = 0;
(function attend() { var t = Date.now(); if (!parti && ctx.state === 'running') parti = t; if (parti && t - parti >= 130 || t - t0 >= 330) location.href = a.href; else setTimeout(attend, 15); })();
});
/* sous-menu Infirmiers : la souris l'ouvre en passant dessus (CSS), le doigt ou le clavier en appuyant */
[].forEach.call(d.querySelectorAll('.a-sous'), function (li) {
var a = li.firstElementChild, m = li.closest('details'), met = function (o) { li.classList.toggle('ouvert', o); a.setAttribute('aria-expanded', o); };
a.addEventListener('click', function (e) { if (!doigt && e.detail) return; e.preventDefault(); e.stopPropagation(); met(!li.classList.contains('ouvert')); if (li.classList.contains('ouvert')) setTimeout(function () { li.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' }); }, 230); });
m.addEventListener('toggle', function () { if (!m.open) met(false); });
});
/* bouton pour remonter : il apparaît après un écran et demi */
var haut = d.createElement('button'); haut.type = 'button'; haut.className = 'haut-page'; haut.setAttribute('aria-label', 'Remonter en haut de la page'); haut.title = 'Remonter en haut';
haut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.500l6-6 6 6"/></svg>'; d.body.appendChild(haut);
function voirHaut() { haut.classList.toggle('la', scrollY > innerHeight * 1.5); } addEventListener('scroll', voirHaut, { passive: true }); voirHaut();
haut.addEventListener('click', function () { scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); var l = d.querySelector('.tete>a'); if (l) l.focus({ preventScroll: true }); });
/* chiffres qui comptent, titres soulignés, mascotte */
if ('IntersectionObserver' in window && !calme) {
var v = new IntersectionObserver(function (r) { r.forEach(function (i) { if (!i.isIntersecting) return; v.unobserve(i.target); i.target.classList.add('vue');
[].forEach.call(i.target.querySelectorAll('[data-compte]'), function (s) { var n = +s.dataset.compte, t0 = 0; requestAnimationFrame(function pas(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 900); s.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); }); });
if (i.target.classList.contains('bulles') && innerWidth < 700) setTimeout(function () { i.target.scrollTo({ left: 90, behavior: 'smooth' }); setTimeout(function () { if (i.target.scrollLeft < 140) i.target.scrollTo({ left: 0, behavior: 'smooth' }); }, 700); }, 500); }); }, { threshold: 0.35 });
[].forEach.call(d.querySelectorAll('.zone-m,.bulles,h2 mark'), function (e) { e.classList.add('anime'); v.observe(e); });
var m = d.querySelector('.mascotte'); if (m) { var mots = ['Bonjour !', 'On se relaie, vous nous connaissez tous les deux.', 'Pensez à votre carte Vitale !', 'À domicile, 7 jours sur 7.', 'Une question ? Touchez une bulle plus bas.'], tour = 0, fin, bu = d.querySelector('.bulle');
m.addEventListener('click', function () { m.classList.remove('coucou'); void m.getBoundingClientRect(); m.classList.add('coucou'); bu.hidden = false; bu.textContent = mots[tour++ % mots.length]; bu.style.animation = 'none'; void bu.offsetWidth; bu.style.animation = ''; clearTimeout(fin); fin = setTimeout(function () { bu.hidden = true; }, 3200); son('recu'); }); }
}
/* personnages : ils s'animent quand on les voit, et répondent quand on les touche */
if ('IntersectionObserver' in window) { var pv = new IntersectionObserver(function (r) { r.forEach(function (i) { i.target.classList.toggle('la', i.isIntersecting); if (i.isIntersecting && i.target.classList.contains('titre-perso')) { clearTimeout(i.target.t); i.target.t = setTimeout(function () { i.target.classList.add('idee'); }, 3200); } }); }, { threshold: 0.3 }); [].forEach.call(d.querySelectorAll('.coin,.titre-perso,.scenes li,.coucou-haut'), function (e) { pv.observe(e); }); }
function relief(e) { if (calme) return; e.classList.remove('tour'); void e.getBoundingClientRect(); e.classList.add('tour'); clearTimeout(e.v3); e.v3 = setTimeout(function () { e.classList.remove('tour'); }, 2100); }
if ('IntersectionObserver' in window && !calme) { var mil = new IntersectionObserver(function (r) { r.forEach(function (i) { var e = i.target; clearTimeout(e.v2); if (i.isIntersecting) e.v2 = setTimeout(function () { relief(e); }, e.tagName === 'SPAN' ? 60 : 850); }); }, { rootMargin: '-38% 0px -38% 0px' }); [].forEach.call(d.querySelectorAll('.coin.pro .perso-s,.metiers .avt'), function (e) { mil.observe(e); }); }
[].forEach.call(d.querySelectorAll('.metiers a,.parcours label'), function (a) { var g = a.querySelector('.avt'); if (g) ['pointerenter', 'click'].forEach(function (t) { a.addEventListener(t, function () { if (!g.classList.contains('tour')) relief(g); }); }); });
[].forEach.call(d.querySelectorAll('.coin .perso-s,.titre-perso .perso-s'), function (e) { e.addEventListener('click', function () { var t = e.closest('.titre-perso'); if (t) { clearTimeout(t.t); t.classList.toggle('idee'); } var c = e.closest('.pro'); if (c) { var L = JSON.parse(c.dataset.dits), n = c.n = ((c.n || 0) + 1) % L.length; c.querySelector('.dit').textContent = L[n]; } if (c) relief(e); else { e.classList.remove('hop'); void e.getBoundingClientRect(); e.classList.add('hop'); } son('recu'); }); });
/* apparition douce des blocs au défilement */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
var l = [].slice.call(d.querySelectorAll('.actu,.carte,.fiche,.besoins li,.photo,.article,.faits div')).filter(function (e) { return e.getBoundingClientRect().top > innerHeight; });
var o = new IntersectionObserver(function (r) { r.forEach(function (i) { if (i.isIntersecting) { i.target.classList.remove('attend'); o.unobserve(i.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
l.forEach(function (e) { e.classList.add('attend'); o.observe(e); });
addEventListener('beforeprint', function () { l.forEach(function (e) { e.classList.remove('attend'); }); });
}
})();
/* anciennes adresses : /infirmiers/#tarifs et compagnie */
(function () { var v = { quartiers: 'trouver-un-infirmier/', message: 'trouver-un-infirmier/#message', equipe: 'notre-equipe/', soins: 'soins/', tarifs: 'tarifs/', questions: 'questions-frequentes/' }[location.hash.slice(1)]; if (v && location.pathname === '/infirmiers/') location.replace('/infirmiers/' + v); })();
(function () {
var TEL = '06 65 94 24 20', d = document, $ = function (t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
var menus = [].slice.call(d.querySelectorAll('.menu'));
d.addEventListener('click', function (e) { menus.forEach(function (m) { if (m.open && (!m.contains(e.target) || e.target.closest('li a'))) m.open = false; }); });
d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = menus.filter(function (x) { return x.open; })[0]; if (m) { m.open = false; m.firstElementChild.focus(); } else if (box && !box.hidden) fermer(); } });
var infi = ['Un soin infirmier', 'soin'], pro = ['Un autre professionnel', 'metiers'], debut = ['Autre question', 'debut'];
var tel = ['Appeler le ' + TEL, 'tel:+33665942420'], mail = ['Demander à être rappelé', '/infirmiers/trouver-un-infirmier/#message'];
var N = {
debut: ['Bonjour, que cherchez-vous ?', [], [infi, pro, ['Vos horaires', 'horaires'], ['Faut-il une ordonnance ?', 'ordo'], ['Combien ça coûte ?', 'prix'], ['Quoi préparer ?', 'prep'], ['Venir au cabinet', 'venir']]],
soin: ['Où habitez-vous ?', [], [['Dans le 15e', 'q15'], ['Dans le 16e', 'q16'], ['Ailleurs', 'loin']]],
q15: ['Nos infirmiers passent dans tout le 15e, 7 jours sur 7. Appelez-nous, ou laissez vos coordonnées par mail pour être rappelé.', [tel, mail], [['Faut-il une ordonnance ?', 'ordo'], debut]],
q16: ['Nous passons dans une partie du 16e. Appelez-nous ou écrivez-nous avec votre adresse : nous vous dirons si nous pouvons venir.', [tel, mail], [debut]],
loin: ['Nous nous déplaçons seulement dans le 15e et dans une partie du 16e. L’annuaire de l’Assurance maladie vous aidera à trouver un infirmier près de chez vous.', [['Ouvrir l’annuaire santé', 'https://annuairesante.ameli.fr/']], [debut]],
horaires: ['Les infirmiers passent 7 jours sur 7, à domicile ou au cabinet sur rendez-vous. Pour les autres professionnels, tout est sur leur page.', [], [infi, pro, debut]],
ordo: ['Oui, pour que la plupart des soins infirmiers soient remboursés. À partir du 1er janvier 2027, le pansement d’une plaie non chirurgicale sera remboursé sans ordonnance.', [], [infi, ['Combien ça coûte ?', 'prix'], debut]],
prix: ['Une prise de sang coûte 5,03 €, une injection 3,35 € et un pansement courant 6,77 €. À domicile, le déplacement ajoute 2,75 €. Une prise de sang seule chez vous, en semaine, revient à 9,13 €.', [['Voir tous les tarifs', '/infirmiers/tarifs/']], [['Est-ce remboursé ?', 'remb'], infi, debut]],
remb: ['Oui, sur ordonnance. L’Assurance maladie rembourse 60 % du tarif et votre mutuelle peut compléter. C’est 100 % pour les soins liés à une affection de longue durée. Le tiers payant est pratiqué, mutuelles comprises.', [], [['Combien ça coûte ?', 'prix'], infi, debut]],
prep: ['L’ordonnance, la carte Vitale, l’attestation de mutuelle et, si vous en avez un, le compte rendu d’hospitalisation.', [], [infi, debut]],
sang: ['Oui, mais pas tous les infirmiers : une petite goutte bleue indique ceux qui en font, parfois seulement pour leurs patients chroniques. Nous travaillons surtout avec les laboratoires Biogroup, et parfois avec Cerballiance. Si vous avez un autre laboratoire, dites-le-nous en appelant.', [tel, ['Tout savoir', '/infirmiers/soins/prise-de-sang/']], [['Quoi préparer ?', 'prep'], debut]],
venir: ['10-12 villa Thoreton, 75015 Paris, au rez-de-chaussée avec une rampe. Métro Lourmel, ligne 8, à 4 minutes à pied.', [['Ouvrir l’itinéraire', 'https://www.google.com/maps/dir/?api=1&destination=12+villa+Thoreton+75015+Paris']], [debut]],
metiers: ['Qui souhaitez-vous voir ?', [], [infi, ['Neuropsychologue', 'neuro'], ['Orthophoniste', 'ortho'], ['Ostéopathe', 'osteo'], ['Sage-femme', 'sage'], ['Groupes d’habiletés sociales', 'groupe'], ['Praticien en hypnose', 'hypno']]],
neuro: ['Mélissa Dailly, psychologue TCC et neuropsychologue, reçoit à partir de 8 ans.', [['Voir sa page', '/neuropsychologue/']], [debut]],
sage: ['Lorinda Tann, sage-femme conventionnée, assure le suivi de grossesse et le suivi gynécologique.', [['Voir sa page', '/sage-femme/']], [debut]],
osteo: ['Yanis Hannouche, ostéopathe, reçoit du nourrisson à la personne âgée.', [['Voir sa page', '/osteopathe/']], [debut]],
hypno: ['Nicolas Cozema, praticien en hypnose, reçoit le soir, sur rendez-vous.', [['Voir la page', '/hypnose/']], [debut]],
groupe: ['Les groupes d’habiletés sociales sont le projet commun de Mélissa Dailly, neuropsychologue, et Amandine Camon, orthophoniste. Ils ont lieu le lundi soir. Ils s’adressent aux personnes autistes sans déficience intellectuelle.', [['Voir la page', '/habiletes-sociales/']], [debut]],
ortho: ['Romane Soria, orthophoniste, s’installe au cabinet en février 2027. Vous pouvez déjà lui demander un rendez-vous.', [['Voir la page', '/orthophoniste/']], [debut]],
medecin: ['Dans le 15e, la communauté professionnelle territoriale de santé aide les habitants à trouver un médecin traitant. Décrivez votre situation, le mail se prépare tout seul. Téléphone : 07 65 81 12 57.', [['Décrire ma situation', '/medecin-traitant/'], ['Les appeler', 'tel:+33765811257']], [['Un maintien à domicile compliqué', 'dac'], debut]],
dac: ['Quand la situation devient complexe à la maison, le dispositif d’appui à la coordination aide gratuitement les habitants des 7e, 15e et 16e et leurs proches. Téléphone : 01 44 19 61 60.', [['Les appeler', 'tel:+33144196160'], ['Qui contacter selon la situation', '/coordination/']], [infi, debut]],
garde: ['Le soir ou le week-end, SOS Médecins répond au 01 47 07 77 77 et Urgences Médicales de Paris au 01 53 94 94 94. Vous pouvez aussi appeler le 15, qui vous oriente vers un médecin de garde.', [['Appeler SOS Médecins', 'tel:+33147077777'], ['Tous les contacts utiles', '/coordination/']], [debut]],
psy: ['Le CPOA, à l’hôpital Sainte-Anne, reçoit les urgences psychiatriques jour et nuit, sans rendez-vous, à partir de 16 ans : 01 45 65 81 09. En danger immédiat, appelez le 15. Pour parler d’idées suicidaires, le 3114 répond jour et nuit.', [['Appeler le CPOA', 'tel:+33145658109'], ['Appeler le 15', 'tel:15'], ['Appeler le 3114', 'tel:3114']], [debut]],
famo: ['Les professionnels peuvent remplir en ligne la fiche FAMO, le formulaire d’analyse multidimensionnelle et d’orientation, puis l’envoyer au dispositif d’appui à la coordination par messagerie sécurisée.', [['Remplir la fiche', '/famo/']], [debut]],
pharma: ['Pour trouver la pharmacie de garde la plus proche, le plus simple est monpharmacien-idf.fr.', [['Trouver une pharmacie', 'https://monpharmacien-idf.fr'], ['Tous les contacts utiles', '/coordination/']], [debut]],
deces: ['Un médecin, ou un infirmier formé, doit venir constater le décès. Au moindre doute, ou si personne ne peut venir, appelez le 15.', [['Appeler le 15', 'tel:15'], ['Qui appeler, que faire', '/coordination/en-cas-de-deces/']], [debut]],
certif: ['La certification concerne 7 professions, dont les infirmiers et les sages-femmes : 8 actions à réaliser, en quatre axes. Nous avons réuni des idées, des organismes et des sorties à Paris.', [['Voir Ma certif', '/coordination/ma-certif/']], [debut]],
materiel: ['Pour un lit, un matelas, une perfusion, des poches ou de l’oxygène, des prestataires livrent chez vous, sur ordonnance. Vous choisissez le vôtre.', [['Voir les prestataires', '/coordination/materiel-medical/']], [infi, debut]],
actu: ['Les événements sont dans l’agenda, et les nouvelles dans la newsletter.', [['Voir l’agenda', '/agenda-paris-15/'], ['Lire la newsletter', '/actualites/']], [debut]],
urgence: ['Si c’est une urgence, n’attendez pas de réponse ici : appelez le 15, ou le 112. Par SMS, pour les personnes sourdes ou malentendantes : 114.', [['Appeler le 15', 'tel:15']], [debut]],
crise: ['Vous comptez, et vous pouvez en parler maintenant. Le 3114 répond jour et nuit, gratuitement. En danger immédiat, appelez le 15.', [['Appeler le 3114', 'tel:3114'], ['Appeler le 15', 'tel:15']], [debut]],
rien: ['Je ne connais pas la réponse, mais un infirmier peut vous la donner. Appelez-nous, ou écrivez au mail de garde.', [tel, mail], [pro, debut]]
};
var R = [[/suicid|me tuer|en finir|envie de mourir|plus envie de vivre/, 'crise'], [/\bdeces\b|\bdeced|(est|soit) mort|vient de mourir|pompes funebres/, 'deces'], [/cpoa|urgence.{0,6}psy|crise.{0,12}(psy|angoisse)|sainte.?anne/, 'psy'], [/famo/, 'famo'], [/urgen|malaise|respire|etouff|poitrine|inconscient|hemorrag|saigne beaucoup|avc|paralys/, 'urgence'], [/hypno/, 'hypno'], [/habilet|habilite|groupe/, 'groupe'], [/psychiatre/, 'rien'], [/sos medecin|medecin de garde|medecin.{0,20}(soir|nuit|week|dimanche)/, 'garde'], [/pharmacie/, 'pharma'], [/medecin traitant|trouver un medecin|cherche.{0,12}medecin|cpts|generaliste/, 'medecin'], [/\bdac\b|aidant|autonomie|sortie d.?hopital|retour a (la maison|domicile)|maintien a domicile|aide a domicile|personne agee/, 'dac'], [/certif|formation continue|\bdpc\b|fif ?pl/, 'certif'], [/materiel|lit medicalise|matelas|escarre|fauteuil roulant|deambulateur|stomie|poches?\b|oxygene|apnee|pompe a insuline|prestataire/, 'materiel'], [/prises? de sang|bilan sanguin|prelevement|laboratoire|labo\b|biogroup|cerballiance/, 'sang'], [/ordonnance|prescription/, 'ordo'], [/rembours|tiers.?payant|mutuelle|prise en charge/, 'remb'], [/prix|tarif|cout|combien|payer|paiement|especes/, 'prix'], [/preparer|apporter|premier (soin|passage)|vitale|mutuelle/, 'prep'], [/sage.?femme|grossesse|enceinte|gyneco|accouch|maternite|allait/, 'sage'], [/psy(?!chiatr)|tdah|anxi|depress|autis/, 'neuro'], [/osteo|mal (au|de) dos|lombalg/, 'osteo'], [/orthophon|langage|begai|dyslex/, 'ortho'], [/actualit|news|nouvelle|evenement/, 'actu'], [/sang|pansement|plaie|escarre|cicatri|injection|piqure|perf|vaccin|pilulier|medicament|diabet|insulin|toilette|sonde|stomie|palliati|psychiatr/, 'soin'], [/heure|horaire|ouvert|dimanche|week|ferie/, 'horaires'], [/adresse|metro|venir|bus|parking|fauteuil|situe/, 'venir'], [/soin|infirm|domicile/, 'soin'], [/bonjour|bonsoir|salut/, 'debut']];
var btn = $('button', 'aide', 'Une question ?'), box, fil, minute;
btn.type = 'button'; btn.insertAdjacentHTML('afterbegin', '<svg class="perso-s tete-elle " viewBox="136 -2 108 146" aria-hidden="true" focusable="false"><g class="perso elle"><path d="M136 196c0-40 18-55 54-55s54 15 54 55z" fill="#fff"/><path d="M136 196c0-40 18-55 54-55l0 55z" fill="#F3F8FA"/><path d="M177 136h26v13c0 9-26 9-26 0z" fill="#7F4C30"/><path d="M172 142l18 24 18-24 8 3-26 36-26-36z" fill="#F0C94F"/><path d="M176 144l14 19 14-19c-4 6-24 6-28 0z" fill="#9C6240"/><path d="M212 172h22v20h-22z" fill="none" stroke="#C6D8E0" stroke-width="2.500"/><path d="M217 164v14M224 162v16" stroke="#236889" stroke-width="3.500" stroke-linecap="round"/><path d="M224 162v5" stroke="#6FBBD8" stroke-width="3.500" stroke-linecap="round"/><path d="M153 176c-7-7 3-15 7-7 4-8 14 0 7 7l-7 7z" fill="#6FBBD8"/><g fill="#2A1A14"><circle cx="190" cy="27" r="19"/><circle cx="176" cy="20" r="9"/><circle cx="204" cy="20" r="9"/><circle cx="190" cy="11" r="9"/><circle cx="158" cy="64" r="14"/><circle cx="222" cy="64" r="14"/><circle cx="165" cy="50" r="15"/><circle cx="215" cy="50" r="15"/><circle cx="154" cy="80" r="11"/><circle cx="226" cy="80" r="11"/></g><path d="M159 86c0-27 12-41 31-41s31 14 31 41c0 34-13 54-31 54s-31-20-31-54z" fill="#9C6240"/><path d="M156 80c0-26 14-42 34-42s34 16 34 42c-6-16-17-24-34-24s-28 8-34 24z" fill="#2A1A14"/><path d="M160 60c16-13 44-13 60 0" fill="none" stroke="#F0C94F" stroke-width="7" stroke-linecap="round"/><path d="M168 79c4-3 9-3 13 0M199 79c4-3 9-3 13 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/><g class="yeux"><ellipse cx="176" cy="91" rx="5" ry="6" fill="#fff"/><ellipse cx="204" cy="91" rx="5" ry="6" fill="#fff"/><circle cx="175" cy="92" r="3.800" fill="#1C0F0A"/><circle cx="203" cy="92" r="3.800" fill="#1C0F0A"/><circle cx="176.500" cy="90" r="1.300" fill="#fff"/><circle cx="204.500" cy="90" r="1.300" fill="#fff"/></g><g fill="none" stroke="#236889" stroke-width="3"><circle cx="176" cy="91" r="11.500"/><circle cx="204" cy="91" r="11.500"/><path d="M187.500 90h5M164.500 89l-5-2M215.500 89l5-2"/></g><path d="M190 94c-3 6-3 9 1 10" fill="none" stroke="#7F4C30" stroke-width="2.600" stroke-linecap="round"/><path d="M178 113c5 9 19 9 24 0" fill="none" stroke="#6B2A24" stroke-width="3.200" stroke-linecap="round"/><g fill="#D9694F" opacity=".5"><circle cx="169" cy="107" r="5"/><circle cx="211" cy="107" r="5"/></g><g fill="#F0C94F"><circle cx="157" cy="104" r="3.500"/><circle cx="223" cy="104" r="3.500"/></g></g></svg>'); d.body.appendChild(btn);
function fermer() { son('ferme'); box.hidden = true; btn.hidden = false; btn.focus(); }
function va(n, moi) {
if (box) box.classList.toggle('grave', /^(crise|urgence|psy|deces)$/.test(n)); /* pas de dessin souriant dans les moments graves */
var c = fil.querySelector('.choix'); if (c) c.remove();
if (moi) fil.appendChild($('p', 'moi', moi));
var at = $('div', 'lui points'); at.setAttribute('aria-hidden', 'true'); at.innerHTML = '<i></i><i></i><i></i>'; if (moi) { fil.appendChild(at); fil.scrollTop = fil.scrollHeight; }
clearTimeout(minute); minute = setTimeout(function () { var vieux = fil.querySelectorAll('.points'); for (var i = 0; i < vieux.length; i++) vieux[i].remove(); if (moi && n !== 'crise' && n !== 'urgence') son('recu');
var r = $('div', 'lui', N[n][0]); N[n][1].forEach(function (l) { var a = $('a', '', l[0]); a.href = l[1]; if (l[1].indexOf('/infirmiers/') === 0) a.addEventListener('click', fermer); r.appendChild(a); }); fil.appendChild(r);
c = $('div', 'choix'); N[n][2].forEach(function (x) { var b = $('button', '', x[0]); b.type = 'button'; b.onclick = function () { va(x[1], x[0]); }; c.appendChild(b); }); fil.appendChild(c);
fil.scrollTop = r.offsetTop - fil.offsetTop - 60;
}, moi ? 420 : 0);
}
btn.onclick = function (ev) { son('ouvre');
if (!box) {
box = $('section', 'bot'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Assistant Paramédi15');
var h = $('header'), x = $('button', '', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer l’assistant'); x.dataset.muet = ''; x.onclick = fermer; h.innerHTML = '<svg class="perso-s tete-elle " viewBox="136 -2 108 146" aria-hidden="true" focusable="false"><g class="perso elle"><path d="M136 196c0-40 18-55 54-55s54 15 54 55z" fill="#fff"/><path d="M136 196c0-40 18-55 54-55l0 55z" fill="#F3F8FA"/><path d="M177 136h26v13c0 9-26 9-26 0z" fill="#7F4C30"/><path d="M172 142l18 24 18-24 8 3-26 36-26-36z" fill="#F0C94F"/><path d="M176 144l14 19 14-19c-4 6-24 6-28 0z" fill="#9C6240"/><path d="M212 172h22v20h-22z" fill="none" stroke="#C6D8E0" stroke-width="2.500"/><path d="M217 164v14M224 162v16" stroke="#236889" stroke-width="3.500" stroke-linecap="round"/><path d="M224 162v5" stroke="#6FBBD8" stroke-width="3.500" stroke-linecap="round"/><path d="M153 176c-7-7 3-15 7-7 4-8 14 0 7 7l-7 7z" fill="#6FBBD8"/><g fill="#2A1A14"><circle cx="190" cy="27" r="19"/><circle cx="176" cy="20" r="9"/><circle cx="204" cy="20" r="9"/><circle cx="190" cy="11" r="9"/><circle cx="158" cy="64" r="14"/><circle cx="222" cy="64" r="14"/><circle cx="165" cy="50" r="15"/><circle cx="215" cy="50" r="15"/><circle cx="154" cy="80" r="11"/><circle cx="226" cy="80" r="11"/></g><path d="M159 86c0-27 12-41 31-41s31 14 31 41c0 34-13 54-31 54s-31-20-31-54z" fill="#9C6240"/><path d="M156 80c0-26 14-42 34-42s34 16 34 42c-6-16-17-24-34-24s-28 8-34 24z" fill="#2A1A14"/><path d="M160 60c16-13 44-13 60 0" fill="none" stroke="#F0C94F" stroke-width="7" stroke-linecap="round"/><path d="M168 79c4-3 9-3 13 0M199 79c4-3 9-3 13 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/><g class="yeux"><ellipse cx="176" cy="91" rx="5" ry="6" fill="#fff"/><ellipse cx="204" cy="91" rx="5" ry="6" fill="#fff"/><circle cx="175" cy="92" r="3.800" fill="#1C0F0A"/><circle cx="203" cy="92" r="3.800" fill="#1C0F0A"/><circle cx="176.500" cy="90" r="1.300" fill="#fff"/><circle cx="204.500" cy="90" r="1.300" fill="#fff"/></g><g fill="none" stroke="#236889" stroke-width="3"><circle cx="176" cy="91" r="11.500"/><circle cx="204" cy="91" r="11.500"/><path d="M187.500 90h5M164.500 89l-5-2M215.500 89l5-2"/></g><path d="M190 94c-3 6-3 9 1 10" fill="none" stroke="#7F4C30" stroke-width="2.600" stroke-linecap="round"/><path d="M178 113c5 9 19 9 24 0" fill="none" stroke="#6B2A24" stroke-width="3.200" stroke-linecap="round"/><g fill="#D9694F" opacity=".5"><circle cx="169" cy="107" r="5"/><circle cx="211" cy="107" r="5"/></g><g fill="#F0C94F"><circle cx="157" cy="104" r="3.500"/><circle cx="223" cy="104" r="3.500"/></g></g></svg>'; h.appendChild($('h2', '', 'Une question ?')); h.appendChild(x);
fil = $('div', 'fil'); fil.setAttribute('aria-live', 'polite');
var f = $('form'), i = $('input'), s = $('button', '', 'Envoyer'); i.setAttribute('aria-label', 'Votre question'); i.placeholder = 'Votre question'; i.maxLength = 160; f.appendChild(i); f.appendChild(s);
f.onsubmit = function (e) { e.preventDefault(); var t = i.value.trim(); if (!t) return son('oups'); son('touche'); i.value = ''; var k = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), m = R.filter(function (r) { return r[0].test(k); })[0]; va(m ? m[1] : 'rien', t); };
[h, $('p', '', 'Réponses automatiques. N’écrivez rien de médical ici. En cas d’urgence, appelez le 15.'), fil, f].forEach(function (e) { box.appendChild(e); }); d.body.appendChild(box); va('debut');
}
box.hidden = false; btn.hidden = true; if (ev === 'bulle') return; box.querySelector('input').focus({ preventScroll: true });
};
d.addEventListener('click', function (e) { var b = e.target.closest('[data-question]'); if (!b) return; btn.onclick('bulle'); va(b.dataset.question, b.textContent.trim()); box.querySelector('header button').focus({ preventScroll: true }); });
})();
