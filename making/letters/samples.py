import glob,json,random,sys,os,re,unicodedata
import numpy as np, cv2
from PIL import Image,ImageDraw,ImageFont
seed=int(sys.argv[1]); N=int(sys.argv[2]); random.seed(seed); np.random.seed(seed)
CH=" abcdefghijklmnopqrstuvwxyz0123456789-.,:!?'/+=%()#&áàâãäåçéèêëíìîïñóòôõöúùûüœß"
ID={c:i+1 for i,c in enumerate(CH)}
fonts=sorted(glob.glob('node_modules/@fontsource/*/files/*-latin-400-normal.woff2'))+sorted(glob.glob('node_modules/@fontsource/*/files/*-latin-700-normal.woff2'))
ok=[]; HAS={}
from fontTools.ttLib import TTFont
for f in fonts:
    try:
        t=ImageFont.truetype(f,40); 
        HAS[f]=set(TTFont(f).getBestCmap())
        if t.getlength('ab')>0: ok.append(f)
    except Exception as e: pass
hand=[f for f in ok if not re.search(r'roboto|open-sans|noto-serif|courier|press-start|vt323|pixelify|silkscreen|figtree|archivo|/inter|oswald',f)]
W=[]
for l in('english','spanish','french','german','portuguese'):
    w=json.load(open(glob.glob(f'node_modules/an-array-of-{l}-words/*.json')[0] if not os.path.exists(f'node_modules/an-array-of-{l}-words/index.json') else f'node_modules/an-array-of-{l}-words/index.json')) if l!='portuguese' else None
    if w is None:
        c=[p for p in glob.glob('node_modules/an-array-of-portuguese-words/*.json') if 'package' not in p]; w=json.load(open(c[0])) if c else []
    w=[x.lower() for x in w if 2<=len(x)<=13 and all(c in ID for c in x.lower())]; random.shuffle(w); W.append(w[:60000])
G='''chão moeda moedas inimigo inimigos jogador herói início fim saída entrada porta bandeira espinhos picos lava água gelo plataforma prancha caixa chefe boss elevador nível tocha árvore casa sol nuvem pássaro planta morcego fantasma besouro serra lama armadilha chave tesouro parede bloco ponte escada mola canhão vida coração estrela meta botão título texto imagem logótipo menu contacto cartões galeria rodapé cabeçalho sobre
ground floor coin coins enemy enemies player hero start end exit door flag spikes water ice platform plank crate box lift level torch tree house sun cloud bird plant bat ghost beetle saw mud trap key chest wall block bridge ladder spring cannon life heart star goal button title text image logo menu contact cards gallery footer header about
suelo enemigo jugador héroe salida puerta pinchos agua hielo caja jefe nivel árbol nube pájaro sol joueur ennemi pièce sortie porte pics eau glace caisse niveau arbre nuage oiseau boden münze gegner spieler ausgang tür stacheln wasser eis kiste stufe baum wolke vogel'''.split()
print(len(ok),len(hand),[len(w) for w in W],file=sys.stderr)
cache={}
def font(f,s):
    if (f,s) not in cache:
        if len(cache)>600: cache.clear()
        cache[f,s]=ImageFont.truetype(f,s)
    return cache[f,s]
def word():
    r=random.random()
    if r<.42: w=random.choice(random.choice(W))
    elif r<.70: w=random.choice(G)
    elif r<.80: w=random.choice(G)+' '+(str(random.randint(1,20)) if random.random()<.6 else random.choice(G))
    elif r<.86: w=random.choice(random.choice(W))[:8]+' '+random.choice(random.choice(W))[:7]
    elif r<.91: w=str(random.randint(0,9999))
    else: w=''.join(random.choice(CH[1:] if random.random()<.4 else CH[1:37]) for _ in range(random.randint(1,8)))
    r=random.random(); W2=w
    if r<.33: W2=w.upper().replace('SS','ß' if 'ß' in w else 'SS')
    elif r<.6: W2=w[:1].upper()+w[1:]
    if len(W2)!=len(w): W2=w
    return w,W2
def render():
    w,s=word(); f=random.choice(hand if random.random()<.82 else ok); S=random.choice((36,44,52)); t=font(f,S)
    if any(ord(c) not in HAS[f] for c in s): return None
    im=Image.new('L',(int(t.getlength(s)*1.5)+80+len(s)*8,S*3),0); d=ImageDraw.Draw(im)
    if random.random()<.55: # letra a letra, com a mão a tremer
        x=30; gap=random.uniform(-.02,.16)*S; j=random.uniform(0,.07)*S
        for c in s:
            d.text((x,S*.8+random.gauss(0,j)),c,font=t if random.random()<.8 else font(f,int(S*random.uniform(.88,1.12))),fill=255); x+=t.getlength(c)+gap*random.uniform(.4,1.3)
    else: d.text((30,S*.8),s,font=t,fill=255)
    a=np.asarray(im); h,wd=a.shape
    if random.random()<.75:
        sh=random.gauss(0,.13); an=random.gauss(0,2.4); M=cv2.getRotationMatrix2D((wd/2,h/2),an,1); M=M@np.array([[1,sh,-sh*h/2],[0,1,0],[0,0,1]]); a=cv2.warpAffine(a,M,(wd,h))
    if random.random()<.5: # treme
        g=random.uniform(5,14); amp=random.uniform(.5,2.6); dx=cv2.resize(np.random.randn(max(2,int(h/g)),max(2,int(wd/g))).astype('f4'),(wd,h),interpolation=cv2.INTER_CUBIC)*amp; dy=cv2.resize(np.random.randn(max(2,int(h/g)),max(2,int(wd/g))).astype('f4'),(wd,h),interpolation=cv2.INTER_CUBIC)*amp
        X,Y=np.meshgrid(np.arange(wd,dtype='f4'),np.arange(h,dtype='f4')); a=cv2.remap(a,X+dx,Y+dy,cv2.INTER_LINEAR)
    r=random.random()
    if r<.35: k=random.choice((2,3,3,4,5)); a=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
    elif r<.42:
        b=cv2.erode(a,np.ones((2,2),np.uint8)); a=b if (b>90).sum()>.6*(a>90).sum() else a
    m=a>90; ys=np.flatnonzero(m.any(1)); xs=np.flatnonzero(m.any(0))
    if len(ys)<3 or len(xs)<2: return None
    a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; H=random.randint(24,29); z=H/a.shape[0]; st=random.uniform(.85,1.2); nw=max(2,int(a.shape[1]*z*st))
    if nw>184: 
        if nw>240: return None
        nw=184
    if z<.6 and random.random()<.3: a=cv2.resize(a,None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA) # desenho pequeno
    a=cv2.resize(a,(nw,H),interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_LINEAR).astype('f4')/255
    if random.random()<.3: a=cv2.GaussianBlur(a,(3,3),random.uniform(.3,.9))
    if random.random()<.35: a=np.clip((a-.5)*random.uniform(2,6)+.5,0,1)
    a=a/max(a.max(),.2)
    o=np.zeros((32,192),'f4'); y=random.randint(1,31-H); x=random.randint(2,6); o[y:y+H,x:x+nw]=a[:,:192-x]
    if random.random()<.4: o+=np.random.randn(32,192)*random.uniform(.01,.07)
    if random.random()<.12: cv2.line(o,(random.randint(0,190),random.randint(0,31)),(random.randint(0,190),random.randint(0,31)),random.uniform(.3,.9),1)
    lab=[ID[c] for c in w]
    if len(lab)>16 or nw/4<len(lab)*1.15: return None
    return (np.clip(o,0,1)*255).astype('u1'),lab+[0]*(16-len(lab)),min(48,(x+nw)//4+2)
X=np.zeros((N,32,192),'u1');Y=np.zeros((N,16),'u1');L=np.zeros(N,'u1');i=0
while i<N:
    r=render()
    if r: X[i],Y[i],L[i]=r; i+=1
np.savez(f'd{seed}.npz',X=X,Y=Y,L=L)
