"""Met à jour la page Actualités et l'encart de l'accueil à partir de actualites/nouvelles.json.
Usage, depuis la racine du dépôt : python3 outils/actualites.py
Ajouter une nouvelle : un objet EN HAUT de la liste, texte simple sans HTML. Refuse une nouvelle mal formée."""
import json, re, sys, datetime
from html import escape
e=lambda t:re.sub(r' (?=[:;?!»])|(?<=«) ','\u00a0',escape(t)) if not t.startswith('http') else escape(t)
from urllib.parse import urlparse
MOIS='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()
OFFICIEL=('ameli.fr','service-public.fr','service-public.gouv.fr','legifrance.gouv.fr','sante.gouv.fr','has-sante.fr','ars.sante.fr','santepubliquefrance.fr','ordre-infirmiers.fr','info.gouv.fr','vaccination-info-service.fr')
CABINET=('melissadailly.fr','paramedi15.fr','linkedin.com','instagram.com')
fd=lambda d:f'{int(d[8:])} {MOIS[int(d[5:7])-1]} {d[:4]}'
def verifier(L):
    err=[]; ids=set()
    for n in L:
        i=n.get('id','?')
        if not re.fullmatch(r'[a-z0-9-]{3,60}',i) or i in ids: err.append(f'{i} : identifiant invalide ou en double')
        ids.add(i)
        if datetime.date.fromisoformat(n['date'])>datetime.date.today(): err.append(f'{i} : date dans le futur')
        if n['categorie'] not in ('La profession','Au cabinet','Votre santé'): err.append(f'{i} : catégorie inconnue')
        if len(n['titre'])>90 or len(n['resume'])>220 or not 1<=len(n['texte'])<=3 or any(len(p)>450 for p in n['texte']): err.append(f'{i} : texte trop long')
        l=n.get('lien'); h=(urlparse(l['url']).hostname or '') if l else ''
        ok=lambda D:any(h==d or h.endswith('.'+d) for d in D)
        if l and (not l['url'].startswith('https://') or not ok(OFFICIEL+CABINET)): err.append(f'{i} : lien refusé')
        if n['categorie']!='Au cabinet' and not (l and ok(OFFICIEL)): err.append(f'{i} : il faut une source officielle')
    return err
def carte(n): return f'<article class="actu"><p class="cat">{e(n["categorie"])}</p><h3><a href="/actualites/{n["id"]}/">{e(n["titre"])}</a></h3><p>{e(n["resume"])}</p></article>'
def article(n):
    l=n.get('lien'); lien=f'<p><a href="{e(l["url"])}">{e(l["texte"])}</a></p>' if l else ''
    return f'<article id="{n["id"]}" class="article"><p class="cat">{e(n["categorie"])}, <time datetime="{n["date"]}">{fd(n["date"])}</time></p><h2><a href="/actualites/{n["id"]}/">{e(n["titre"])}</a></h2><p><strong>{e(n["resume"])}</strong></p>{"".join(f"<p>{e(p)}</p>" for p in n["texte"])}{lien}</article>'
def cartes(L): return ''.join(map(carte,L[:3]))
def articles(L): return ''.join(map(article,L))
def remplacer(f,html):
    s=open(f,encoding='utf-8').read(); a,b='<!--nouvelles-->','<!--/nouvelles-->'
    if s.count(a)!=1 or s.count(b)!=1: sys.exit(f'{f} : repères introuvables')
    open(f,'w',encoding='utf-8').write(s[:s.index(a)+len(a)]+html+s[s.index(b):])
if __name__=='__main__':
    L=json.load(open('actualites/nouvelles.json',encoding='utf-8')); err=verifier(L)
    if err: sys.exit('\n'.join(err))
    remplacer('index.html',cartes(L)); remplacer('actualites/index.html',articles(L))
    s=open('sitemap.xml').read(); j=datetime.date.today().isoformat()
    s=re.sub(r'(<loc>https://paramedi15\.fr/(?:actualites/)?</loc><lastmod>)[^<]+',lambda m:m[1]+j,s); open('sitemap.xml','w').write(s)
    print(len(L),'nouvelles, pages à jour')
