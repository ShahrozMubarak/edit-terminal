"""Original 15s, 144 BPM electro score. All triggers share the video's beat clock."""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
from pathlib import Path
import sys

SR = 48000
BPM = 144
BEAT = 60 / BPM
N = SR * 15
rng = np.random.default_rng(20261222)
bus = np.zeros((N, 2), dtype=np.float64)
tau = 2*np.pi
def time(sec): return np.arange(round(sec*SR))/SR
def hz(midi): return 440*2**((midi-69)/12)
def noise(t, filt, band=False):
    return sosfilt(butter(2, filt, btype='bandpass' if band else 'highpass', fs=SR, output='sos'), rng.normal(size=len(t)))
def add(beat, wave, pan=0):
    i = round(beat*BEAT*SR)
    j = min(N, i+len(wave)); k=max(0,i)
    if j>k: bus[k:j] += wave[k-i:j-i,None]*np.sqrt([1-pan,1+pan])
def kick(beat, vel=1):
    t=time(.32)
    p=tau*(48*t+3.0*(1-np.exp(-55*t))+.35*(1-np.exp(-400*t)))
    wave=.65*np.tanh(1.8*np.sin(p))*np.exp(-15*t)+.095*noise(t,5000)*np.exp(-400*t)
    add(beat,wave*vel)
def snare(beat, vel=1):
    t=time(.27)
    wave=.26*noise(t,[850,10200],True)*(np.exp(-19*t)+.7*np.exp(-130*t))
    wave+=.25*np.sin(tau*(174*t+.9*(1-np.exp(-70*t))))*np.exp(-35*t)
    add(beat,vel*wave,.05)
    for o,p in [(0.018,-.45),(.038,.45)]:
        add(beat+o,noise(t,[850,5500],True)*.12*vel*np.exp(-47*t),p)
def hat(beat, vel=.10, dur=.10, pan=0):
    t=time(dur);add(beat,noise(t,[6700,15000],True)*vel*np.exp(-5*t/dur),pan)
def bass(beat,midi,l=0.8,vol=.27):
    t=time(l*BEAT); f=hz(midi); p=tau*f*t
    env=(1-np.exp(-120*t))*np.minimum(1,(t[-1]-t)*45)*np.exp(-2*t)
    # Soft saturated harmonics, with distinct sub and mid register.
    a=np.sin(p)+.24*np.sin(2*p)+.15*np.sin(3*p)+.09*np.sin(5*p)
    add(beat,vol*np.tanh(1.5*a)*env)
def pluck(beat,midi,l=.32,v=.12,pan=0):
    t=time(l);f=hz(midi); p=tau*f*t
    env=(1-np.exp(-220*t))*np.exp(-7*t)*np.minimum(1,(t[-1]-t)*38)
    a=sum(np.sin(j*p+.38*np.sin(2*p)*np.exp(-12*t))*np.exp(-j*t*4)/j**1.25 for j in range(1,6))
    wave=v*a*env
    add(beat,wave,pan);add(beat+.75,wave*.18,-pan);add(beat+1.5,wave*.08,pan)
def pad(beat,chord,dur=4):
    t=time(dur*BEAT); beat_phase=(t/BEAT)%1
    side=.25+.75*(1-np.exp(-5*beat_phase))
    env=np.minimum(1,t*4)*np.minimum(1,(t[-1]-t)*3)*side
    for i,m in enumerate(chord):
        f=hz(m);a=np.sin(tau*f*t)+.32*np.sin(tau*f*1.003*t)+.22*np.sin(tau*2*f*t)
        add(beat,.041*a*env,(i-1.5)*.29)
def sweep(beat,dur=.27,vol=.23):
    t=time(dur);env=(t/dur)**2.1*np.minimum(1,(dur-t)*150)
    w=noise(t,[450,10000],True)*vol*env
    add(beat-dur/BEAT,w,-.24)
    add(beat-dur/BEAT,noise(t,[800,15000],True)*vol*.65*env,.24)
def impact(beat):
    t=time(.24);add(beat,.20*noise(t,[300,5000],True)*np.exp(-19*t)+.12*np.sin(tau*(62*t+1.4*(1-np.exp(-35*t))))*np.exp(-17*t))
# D minor / Bb major / F major / C with varied voicings.
chords=[[62,65,69,76],[58,62,65,69],[60,65,69,72],[60,64,67,74]]
roots=[38,34,41,36]
# Stronger downtown rhythm after the first bar, a quiet beat before the final mark.
for i in range(36):
    if i>=30: break
    if i not in (3,7,11,15,23,27,29): kick(i,1 if i%4==0 else .75)
    if i%4 in [1,3] and i not in (29,): snare(i,.83)
    if i in [3,7,11,15,19,23,27]: kick(i+.5,.7)
    hat(i,.07,.075,-.25);hat(i+.5,.14,.14,.34)
    if i in [7,15,19,23,27,28]:
        hat(i+.25,.07,.055,-.45);hat(i+.75,.08,.055,.45)
    root=roots[(i//4)%4]
    if i%4 in [0,2,3]:bass(i+.04,root+(12 if i%4==3 else 0),.72,.29)
    else:bass(i+.5,root,.39,.24)
    chord=chords[(i//4)%4]
    pluck(i+.5,chord[(i*3+1)%4]+12,.30,.12,(-1)**i*.46)
    if i%4 in (1,3):pluck(i+.75,chord[(i+2)%4]+12,.2,.085,-.31)
for b in range(0,28,4):pad(b,chords[(b//4)%4],4.2)
for b in [2,4,8,12,16,18,20,24,28,30]:
    sweep(b,.17 if b in [2,18,20,28] else .33,.28)
    impact(b)
# The resolved final chord stays under the mark, then fades before end.
kick(30,1);bass(30,38,2.1,.36);pad(30,[62,65,69,74],5.95)
for off,m in [(0,74),(.10,81),(.27,86),(1.25,81),(2.0,74)]:
    pluck(30+off,m,.95,.145,.22)
env=np.ones(N);tail=round(.7*SR);env[-tail:]=np.linspace(1,0,tail)
bus*=env[:,None]
# Gentle compressor, peak headroom for encoder.
bus=np.tanh(bus*1.18);bus*=.88/max(.001,np.max(np.abs(bus)))
path=Path(sys.argv[1]) if len(sys.argv)>1 else Path('out/score.wav')
write(path,SR,(bus*32767).astype(np.int16))
print(f'{path}, {N/SR:.2f}s, {BPM} BPM, deterministic original stereo score')
