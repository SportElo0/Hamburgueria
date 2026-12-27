# Monta o Reel 36: python3 monta.py saida.mp4 [final.mp4]. Sem o vídeo do ar quebrando, usa a imagem parada (prévia).
import subprocess,sys,math,wave,array
OUT=sys.argv[1]; FIM=sys.argv[2] if len(sys.argv)>2 else None
Z=lambda z,x,y:f",crop=iw/{z}:ih/{z}:{x}*(iw-iw/{z}):{y}*(ih-ih/{z}),scale=1080:1920"
# arquivo, de, até, velocidade, corte
S=[('a.mp4',0,1.6,.8,''),('visor.mp4',0,1.8,1,''),('a.mp4',1.8,2.5,.5,''),('a.mp4',2.5,3.4,.75,''),('visor.mp4',1.8,3.5,1,''),
('a.mp4',3.6,4.75,.65,''),('a.mp4',.6,1.45,1.7,Z(1.45,.1,.42)),('visor.mp4',3.5,4.4,1,''),('a.mp4',2.75,3.4,1.5,Z(1.45,.9,.42)),('visor.mp4',4.4,5.4,1,''),
('a.mp4',4.9,7.08,.7,''),('b.mp4',0,4.55,1,''),('b.mp4',4.55,7,1.75,''),('b.mp4',7,9,1,'')]
S+=[(FIM,0,None,1,'')] if FIM else [('s5.mp4',0,3,1,'')]
S+=[('cel.mp4',0,13.6,1,'')]
f=[];inp=[];t=0;T=[]
for i,(a,x,y,v,c) in enumerate(S):
    if y is None: y=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=duration','-select_streams','v','-of','csv=p=0',a]))
    inp+=['-i',a]; d=round((y-x)/v*30)/30; T.append((t,d)); t+=d
    f.append(f"[{i}:v]trim={x}:{y},setpts=(PTS-STARTPTS)/{v}{c},setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=1,trim=0:{d:.4f},setpts=PTS-STARTPTS[v{i}]")
n=len(S); f.append(''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[vv]')
# Frase do começo, em cima, só nos primeiros 5 segundos (sai na troca de cena).
f.append(f"[vv][{n+1}:v]overlay=0:0:enable='lt(t,{T[3][0]-.01:.3f})',format=yuv420p[v]")
# Efeitos feitos aqui: bipes do controle, ar morrendo, toque das mensagens.
SR=48000;N=int(t*SR);b=[0.0]*N
def tom(s,fr,d,v,f2=None,k=5):
    i0=int(s*SR);m=int(d*SR);ph=0
    for i in range(m):
        x=i/m;ph+=2*math.pi*(fr+((f2 or fr)-fr)*x)/SR
        if i0+i<N:b[i0+i]+=v*math.sin(ph)*math.exp(-k*x)*min(1,i/150)
for i,ap,ps in((1,.5,.11),(4,.45,.11),(7,.12,.05),(9,.12,.05)):
    for q in range(6):tom(T[i][0]+ap+q*ps,2100 if i in(4,9) else 1750,min(.09,ps*.9),.22,k=2)
tom(T[n-3][0],55,3,.0)
if not FIM: tom(T[n-2][0],240,1.5,.5,35,2)
tom(T[10][0]+.5,60,2.4,.35,62,1)
c=T[n-1][0]
for s in(.8,1.7,5.0,8.4):tom(c+s,520,.14,.35,880)
for s in(3.4,6.9):tom(c+s,880,.16,.35);tom(c+s+.1,1175,.28,.35)
tom(c+9.4,70,1.1,.6,45);tom(c+11.2,660,.35,.18);tom(c+11.2,990,.35,.12)
w=wave.open('fx.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes(array.array('h',[int(max(-1,min(1,x))*30000) for x in b]).tobytes());w.close()
fx=len(S);inp+=['-i','fx.wav','-i','gancho.png'];ms=lambda s:int(s*1000)
A=[f'[{fx}:a]anull[a0]',f"[0:a]atrim=5.4:7,asetpts=PTS-STARTPTS,aloop=loop=20:size={int(1.6*48000)},atrim=0:{T[11][0]:.3f},volume=0.7,aresample=48000[a1]",
 f"[11:a]atrim=0:4.55,asetpts=PTS-STARTPTS,adelay={ms(T[11][0])}:all=1[a2]",f"[12:a]atrim=4.55:7,asetpts=PTS-STARTPTS,atempo=1.75,adelay={ms(T[12][0])}:all=1[a3]",
 f"[13:a]atrim=7:9,asetpts=PTS-STARTPTS,adelay={ms(T[13][0])}:all=1[a4]"]
k=5
if FIM:A.append(f"[14:a]adelay={ms(T[14][0])}:all=1[a5]");k=6
f+=A+[''.join(f'[a{i}]' for i in range(k))+f'amix=inputs={k}:normalize=0:duration=longest,apad,atrim=0:{t:.3f},loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]']
subprocess.check_call(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-crf','18','-preset','fast','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT])
print(round(t,2),[round(x[0],1) for x in T])
