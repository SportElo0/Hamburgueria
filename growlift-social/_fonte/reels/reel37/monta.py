# Monta o Reel 37: python3 monta.py <pasta das partes> saida.mp4
import subprocess,sys,math,wave,array,os
P,OUT=sys.argv[1:3];H=os.path.dirname(os.path.abspath(__file__))
# arquivo, de, até
S=[('q1',0,2.2),('v1',0,3.1),('q2',0,1.9),('v2',0,4.2),('q3',0,1.8),('v3',0,4.2),('q4',0,1.7),('v4',0,3.9),('cel',0,13.2)]
f=[];inp=[];t=0;T=[]
for i,(a,x,y) in enumerate(S):
    inp+=['-i',f'{H if a[0]=="v" else P}/{a}.mp4'];d=y-x;T.append(t);t+=d
    f.append(f"[{i}:v]fps=30,trim={x}:{y},setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,tpad=stop_mode=clone:stop_duration=1,trim=0:{d:.4f}[v{i}]")
n=len(S);f.append(''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[vv]')
f.append(f"[vv][{n+1}:v]overlay=0:0:enable='lt(t,{T[2]-.02:.3f})',format=yuv420p[v]")
SR=48000;N=int(t*SR);b=[0.0]*N
def tom(s,fr,d,v,f2=None,k=5):
    i0=int(s*SR);m=int(d*SR);ph=0
    for i in range(m):
        x=i/m;ph+=2*math.pi*(fr+((f2 or fr)-fr)*x)/SR
        if i0+i<N:b[i0+i]+=v*math.sin(ph)*math.exp(-k*x)*min(1,i/150)
def chega(s): tom(s,880,.16,.3);tom(s+.1,1175,.28,.3)
for i,a in((0,.25),(2,.2),(4,.2),(6,.2)):chega(T[i]+a)
for s in(3.0,3.3):tom(T[7]+s,150,.2,.3,k=1)   # celular vibrando no fim da última cena
c=T[8]
for s in(.5,4.0,7.3):chega(c+s)
for s in(2.4,5.8):tom(c+s,520,.14,.3,880)
tom(c+9,70,1.1,.5,45);tom(c+10.6,660,.35,.16);tom(c+10.6,990,.35,.1)
w=wave.open(P+'/fx.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes(array.array('h',[int(max(-1,min(1,x))*30000) for x in b]).tobytes());w.close()
inp+=['-i',P+'/fx.wav','-i',H+'/gancho.png']
# Som de ambiente bem baixo, para as telas do celular não ficarem mudas.
A=[f'[{n}:a]aresample=48000[a0]',f'anoisesrc=c=brown:a=0.05:r=48000:d={t:.3f}[a1]'];k=2
for i,(a,x,y) in enumerate(S):
    if a[0]!='v':continue
    d=y-x;A.append(f"[{i}:a]atrim={x}:{y},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.02,afade=t=out:st={d-.12:.3f}:d=0.12,adelay={int(T[i]*1000)}:all=1[a{k}]");k+=1
f+=A+[''.join(f'[a{i}]' for i in range(k))+f'amix=inputs={k}:normalize=0:duration=longest,apad,atrim=0:{t:.3f},loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]']
subprocess.check_call(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-crf','19','-preset','fast','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT])
print(round(t,2),[round(x,1) for x in T])
