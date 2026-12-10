import subprocess, os, sys
sys.path.insert(0,'/home/claude/kit')
from revisa_audio import revisar
V='/home/claude/violet/violet_jessop.mp4'; X='/home/claude/violet_extras/extras.mp4'; O='/home/claude/salida'; T='/home/claude/tmp_reels'
os.makedirs(T,exist_ok=True)
def run(*a): subprocess.run(a,check=True)
def corte(src,a,b,out):
    d=b-a
    run('ffmpeg','-y','-v','error','-ss',str(a),'-i',src,'-t',str(d),'-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-af','asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.03'%(d-0.03),'-c:a','aac','-b:a','192k','-ar','44100','-ac','1',out)
def sig(png,mp3,out):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp3],capture_output=True,text=True).stdout)
    run('ffmpeg','-y','-v','error','-loop','1','-framerate','24','-i',png,'-i',mp3,'-t',str(d+0.3),'-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-af','apad=pad_dur=0.3','-c:a','aac','-b:a','192k','-ar','44100','-ac','1',out)
S={ 'P1':(V,0,63.30),'P2':(V,63.55,147.04),'P3':(V,147.62,205.44),'P4':(V,205.50,282.40),
 'ent2':(X,0,9.60),'ent3':(X,9.84,19.40),'ent4':(X,19.52,29.40),'ci1':(X,29.50,37.85),'ci2':(X,37.98,43.98),'ci3':(X,44.07,50.15),
 'co2':(X,50.38,54.90),'co3':(X,55.03,58.90),'co4':(X,59.10,63.50)}
for k,(s,a,b) in S.items(): corte(s,a,b,f'{T}/{k}.mp4')
sig('/home/claude/violet_extras/m/m_1000.20.png','/home/claude/kit/audio/sigueme_partes.mp3',f'{T}/sigP.mp4')
sig('/home/claude/violet_extras/m/m_1001.00.png','/home/claude/kit/audio/sigueme_nuevas.mp3',f'{T}/sigN.mp4')
R={'reel1_parte1':['P1','ci1','sigP'],'reel2_parte2':['ent2','P2','ci2','co2','sigP'],'reel3_parte3':['ent3','P3','ci3','co3','sigP'],'reel4_parte4':['ent4','P4','co4','sigN']}
for n,l in R.items():
    open(f'{T}/{n}.txt','w').write(''.join(f"file '{T}/{x}.mp4'\n" for x in l))
    run('ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',f'{T}/{n}.txt','-c','copy','-movflags','+faststart',f'{O}/{n}.mp4')
    p=revisar(f'{O}/{n}.mp4')
    if p: raise SystemExit(f'AUDIO MAL en {n}: {p}')
    print(n,'audio ok')
