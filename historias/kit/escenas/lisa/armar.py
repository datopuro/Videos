import json, subprocess, unicodedata, re, tempfile, os
B='/home/claude/video'; OV='/home/claude/ov'; OUT='/home/claude/salida'; M=f'{B}/master.mp4'
W=json.load(open(f'{B}/alineacion.json'))['words']
nz=lambda s: re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn')).strip()
WN=[nz(w['text']) for w in W]
def tr(fr):
    q=nz(fr).split()
    for i in range(len(WN)-len(q)+1):
        if WN[i:i+len(q)]==q: return W[i]['start'], W[i+len(q)-1]['end']
    raise SystemExit('no: '+fr)
ini=lambda f: tr(f)[0]-0.05; 
def fin(f, m=0.45):
    b=tr(f)[1]+m; nxt=[w['start'] for w in W if w['start']>tr(f)[1]+0.01]
    return min(b, nxt[0]-0.12) if nxt else b
seg={'p1':(0.0,fin('para atraparlo ella misma.')),'p2':(ini('Durante veintiséis horas'),fin('Pero el carro ya no estaba.')),
 'p3':(ini('Lisa llegó a su casa'),fin('en la primera fila.',0.9)),'e2':(ini('Lisa McVey, de diecisiete años'),fin('tiene que arriesgarse más.')),
 'e3':(ini('Lisa McVey escapó de un asesino'),fin('alguien le crea.')),'c1':(ini('Lisa lleva horas encerrada'),fin('de que te deje ir?')),
 'c2':(ini('Lisa está viva y con'),fin('historia así de increíble?',0.6))}
for k,v in seg.items(): print(k, round(v[0],2), round(v[1],2))
V=['-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-r','24','-c:a','pcm_s16le','-ar','44100','-ac','1']
def corte(a,b,f): subprocess.run(['ffmpeg','-y','-v','error','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',M,'-af',f'afade=t=in:d=0.03,afade=t=out:st={max(0,b-a-0.06):.3f}:d=0.06',*V,f],check=True)
def fijo(t,audio,f,dur):
    img=f+'.png'; subprocess.run(['ffmpeg','-y','-v','error','-ss',f'{t:.3f}','-i',M,'-frames:v','1',img],check=True)
    subprocess.run(['ffmpeg','-y','-v','error','-loop','1','-framerate','24','-i',img,'-i',audio,'-t',f'{dur:.2f}','-af','apad',*V,f],check=True)
def armar(nombre,partes,ovs):
    tmp=tempfile.mkdtemp(dir='/home/claude'); L=[]; T=0; marcas={}
    for i,p in enumerate(partes):
        f=f'{tmp}/s{i}.mov'
        if isinstance(p,tuple):
            dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p[1]],capture_output=True,text=True).stdout)+0.5
            fijo(p[0],p[1],f,dur); marcas['sig']=T; T+=dur
        else: corte(*seg[p],f); T+=seg[p][1]-seg[p][0]
        L.append(f)
    open(f'{tmp}/l.txt','w').write(''.join(f"file '{x}'\n" for x in L))
    fc=[]; last='0:v'; ins=[]
    for j,(png,a,b) in enumerate(ovs):
        a=marcas.get(a,a); fc.append(f"[{last}][{j+1}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[o{j}]"); last=f'o{j}'; ins+=['-i',f'{OV}/{png}']
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',f'{tmp}/l.txt',*ins,'-filter_complex',';'.join(fc),'-map',f'[{last}]','-map','0:a','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',f'{OUT}/{nombre}'],check=True)
    subprocess.run(['rm','-rf',tmp]); print(nombre, round(T,1))
S1='/home/claude/kit/audio/sigueme_partes.mp3'; S3='/home/claude/kit/audio/sigueme_nuevas.mp3'
armar('Lisa McVey - video completo.mp4',['p1','p2','p3'],[('real.png',0,3)])
armar('Lisa McVey - reel 1.mp4',['p1','c1',(seg['c1'][1]-0.1,S1)],[('parte1.png',0,9999),('real.png',0,3),('sigueme.png','sig',9999)])
armar('Lisa McVey - reel 2.mp4',['e2','p2','c2',(seg['c2'][1]-0.1,S1)],[('parte2.png',0,9999),('real.png',0,3),('sigueme.png','sig',9999)])
armar('Lisa McVey - reel 3.mp4',['e3','p3',(seg['p3'][1]-0.1,S3)],[('parte3.png',0,9999),('real.png',0,3),('sigueme3.png','sig',9999)])
