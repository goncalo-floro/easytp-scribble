import jax,jax.numpy as jnp,numpy as np,optax,time,glob,os,sys,pickle
CH=" abcdefghijklmnopqrstuvwxyz0123456789-.,:!?'/+=%()#&áàâãäåçéèêëíìîïñóòôõöúùûüœß"; C=len(CH)+1
rng=np.random.default_rng(0)
CONV=[(3,3,1,20),(3,3,20,40),(3,3,40,64),(3,3,64,64),(4,1,64,88),(1,5,88,88),(1,5,88,88),(1,5,88,88)]
def init():
    P={};S={}
    for i,(h,w,a,b) in enumerate(CONV):
        P[f'w{i}']=jnp.asarray(rng.normal(size=(h,w,a,b))*np.sqrt(2/(h*w*a)),jnp.float32); P[f'g{i}']=jnp.ones(b); P[f'b{i}']=jnp.zeros(b); S[f'm{i}']=jnp.zeros(b); S[f'v{i}']=jnp.ones(b)
    P['o']=jnp.asarray(rng.normal(size=(88,C))*.05,jnp.float32); P['ob']=jnp.zeros(C); return P,S
def layer(P,S,i,x,train,pad='SAME',dil=1):
    y=jax.lax.conv_general_dilated(x,P[f'w{i}'],(1,1),pad,rhs_dilation=(1,dil),dimension_numbers=('NHWC','HWIO','NHWC'))
    if train: m=y.mean((0,1,2)); v=y.var((0,1,2)); N={f'm{i}':S[f'm{i}']*.98+m*.02,f'v{i}':S[f'v{i}']*.98+v*.02}
    else: m,v,N=S[f'm{i}'],S[f'v{i}'],{}
    return jax.nn.relu((y-m)/jnp.sqrt(v+1e-5)*P[f'g{i}']+P[f'b{i}']),N
def pool(x,h,w): return jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,h,w,1),(1,h,w,1),'VALID')
def fwd(P,S,x,train):
    N={}
    def L(i,x,**k):
        y,n=layer(P,S,i,x,train,**k); N.update(n); return y
    x=pool(L(0,x),2,2); x=pool(L(1,x),2,2); x=pool(L(2,x),2,1); x=L(3,x); x=L(4,x,pad='VALID')
    x=x+L(5,x); x=x+L(6,x,dil=2); x=x+L(7,x,dil=3)
    return x[:,0]@P['o']+P['ob'],N
def loss(P,S,x,y,l):
    z,N=fwd(P,S,x,True); T=z.shape[1]; lp=(jnp.arange(T)[None]>=l[:,None]).astype(jnp.float32)
    return optax.ctc_loss(z,lp,y,(y==0).astype(jnp.float32)).mean(),N
steps=int(sys.argv[1]); B=64
sched=optax.warmup_cosine_decay_schedule(1e-4,2.2e-3,400,steps,2e-5); opt=optax.chain(optax.clip_by_global_norm(1.),optax.adamw(sched,weight_decay=1e-4))
@jax.jit
def step(P,S,O,x,y,l):
    (v,N),g=jax.value_and_grad(loss,has_aux=True)(P,S,x,y,l); u,O=opt.update(g,O,P); return optax.apply_updates(P,u),N,O,v
infer=jax.jit(lambda P,S,x: fwd(P,S,x,False)[0].argmax(-1))
def text(a): 
    o='';p=0
    for c in a:
        if c!=p and c: o+=CH[c-1]
        p=c
    return o.strip()
if __name__=='__main__':
    P,S=init()
    if os.path.exists('m.pkl'): P,S=[{k:jnp.asarray(v) for k,v in d.items()} for d in pickle.load(open('m.pkl','rb'))]
    O=opt.init(P); print(sum(v.size for v in P.values()),flush=True)
    V=np.load('d99.npz'); vx=jnp.asarray(V['X'][:1024,...,None],jnp.float32)/255; vy=V['Y'][:1024]; D=None;t=time.time();ls=[]
    for n in range(steps):
        if n%700==0:
            fs=[f for f in glob.glob('d[1-9].npz') if os.path.getsize(f)>1e6]
            f=fs[(n//700)%len(fs)]
            try: D=dict(np.load(f))
            except Exception: pass
        i=rng.integers(0,len(D['X']),B); x=D['X'][i].astype('f4')/255
        P,S,O,v=step(P,S,O,x[...,None],D['Y'][i].astype('i4'),D['L'][i].astype('i4')); ls.append(v)
        if n%500==499:
            g=np.concatenate([np.asarray(infer(P,S,vx[k:k+128])) for k in range(0,1024,128)]); T=[''.join(CH[c-1] for c in r if c) for r in vy]; G=[text(r) for r in g]
            import difflib; ok=sum(a==b for a,b in zip(T,G))/1024; sim=np.mean([difflib.SequenceMatcher(None,a,b).ratio() for a,b in zip(T,G)])
            print(n+1,f'{float(np.mean([float(q) for q in ls])):.3f} palavras {ok:.3f} letras {sim:.3f} {time.time()-t:.0f}s',list(zip(T,G))[:3],flush=True); ls=[]
            pickle.dump(({k:np.asarray(a) for k,a in P.items()},{k:np.asarray(a) for k,a in S.items()}),open('m.pkl','wb'))
