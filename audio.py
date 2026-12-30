import numpy as np, subprocess, wave
SR=48000
raw=subprocess.run("ffmpeg -v error -i voice.mp3 -ac 1 -ar 48000 -f f32le -".split(),capture_output=True).stdout
voice=np.frombuffer(raw,np.float32); N=len(voice); D=N/SR
rng=np.random.default_rng(7); music=np.zeros(N); sfx=np.zeros(N)
T=lambda d:np.arange(int(d*SR))/SR
def place(b,s,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(s))
    if j>i: b[i:j]+=s[:j-i]*g
def lp(x,c):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/c)**4),len(x))
midi=lambda m:440*2**((m-69)/12)
def note(m,d,dec): t=T(d); f=midi(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.minimum(1,t/.008)*np.exp(-t/dec)
def pad(ms,d): t=T(d); return sum(np.sin(2*np.pi*midi(m)*t) for m in ms)*np.sin(np.pi*t/d)**.5/len(ms)
prog=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]]
beat=60/92; k=0; t=0
while t<D:
    ch=prog[k%4]; tense=21.5<=t<37.5
    place(music,pad(ch,beat*4),t,.16)
    for b in range(8 if tense else 4):
        tb=t+b*beat*(.5 if tense else 1)
        if tense: place(music,note(ch[0]-24,.25,.08),tb,.35)
        else: place(music,note(ch[b%3]+12,.6,.18),tb,.14)
    k+=1; t+=beat*4
def noise(d): return rng.standard_normal(int(d*SR))
def moo():
    t=T(1.1); f=150-45*t/1.1+4*np.sin(30*t); ph=2*np.pi*np.cumsum(f)/SR
    return lp(sum(np.sin(h*ph)/h for h in range(1,9)),900)*np.sin(np.pi*t/1.1)**.6
def whoosh(d=.5): return lp(noise(d),1500)*np.sin(np.pi*T(d)/d)**2
def hit(): t=T(.9); return np.sin(2*np.pi*48*t)*np.exp(-t*5)+lp(noise(.9),700)*np.exp(-t*12)
def chop(d): t=T(d); return lp(noise(d),600)*(np.maximum(0,np.sin(2*np.pi*11*t))**3)*np.sin(np.pi*t/d)*3
for c in [3.3,10.3,14.4,21.5,30.5,42.3,47,53.5]: place(sfx,whoosh(),c-.25,.35)
for s,g in [(8.0,.5),(17.1,.4),(20.4,.3),(29.9,.35),(57.0,.45)]: place(sfx,moo(),min(s,D-1.1),g*.6)
for s in [3.5,23.3,28.5]: place(sfx,hit(),s,.6)
for i in range(8): place(sfx,note(96,.08,.015),24.0+i*.25,.25)
place(sfx,chop(2.6),0.3,.15); place(sfx,chop(2.4),35.4,.45)
duck=1-.55*np.clip(np.convolve(np.abs(voice),np.ones(2400)/2400,'same')/.08,0,1)
mix=voice+music*duck*.6+sfx*.45
f=int(.6*SR); music_tail=np.linspace(1,0,f); mix[-f//6:]*=np.linspace(1,0,len(mix[-f//6:]))
pcm=(np.clip(np.tanh(mix*.95)/np.tanh(.95),-1,1)*32767).astype(np.int16)
w=wave.open('mix_raw.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); print(D)
