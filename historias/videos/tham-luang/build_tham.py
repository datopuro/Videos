import json
com=open('/home/claude/tham_comun.js').read()
cab='<!DOCTYPE html>\n<html><head><meta charset="utf-8"></head><body>\n<script>__CARICATURA__</script><script>__MOD:utileria__</script><script>__MOD:fondos__</script><script>__MOD:voz__</script>\n<script>\n'
par=open('/home/claude/tham_partes.js').read()
open('/home/claude/tham/escena.html','w').write(cab+com+'\n'+par+'\n</script></body></html>\n')
tl=json.load(open('/home/claude/tham/timeline.json')); dm=json.dumps({'bloques':tl['bloques'],'total':tl['total']},ensure_ascii=False)
ex=open('/home/claude/tham_extras.js').read()
for d in ['tham_extras','tham_yt']:
    open('/home/claude/%s/escena.html'%d,'w').write(cab+com+'\nconst DM = '+dm+';\nC.datos(DM);\n'+par+'\n'+ex+'\n</script></body></html>\n')
