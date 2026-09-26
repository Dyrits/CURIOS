b='/tmp/v9/build/'
head=open(b+'head.html').read()
if '#overlay.bow{' not in head:
    head=head.replace("#overlay.band{", "#overlay.bow{top:276px;left:250px;right:250px;height:296px;background:rgba(236,227,203,.55)}\n#overlay.bow .sheet{padding:0}\n#overlay.band{")
    open(b+'head.html','w').write(head)
F='/Volumes/APFS-G-DRIVE/Codelab/Dyrits/CURIOS/prototypes/curios/curios.v9.prototype.html'
import os
src=b+'model.src'
if not os.path.exists(src):
    lines=open(F).read().split('\n'); open(src,'w').write('\n'.join(lines[354:1580]))
model=open(src).read()
page=''.join(open(b+f).read().rstrip('\n')+'\n' for f in ['page1.js','audio.js','solids.js','dice.js','render.js','flow.js','flow2.js'])
nb=open(b+'notebook.html').read()
open(b+'curios.v9.prototype.html','w').write(head+model+'\n<script>\n'+page+'</script>\n'+nb)
import re
s=open(b+'curios.v9.prototype.html').read()
for i,sc in enumerate(re.findall(r'<script>(.*?)</script>', s, re.S)): open(b+f's{i}.js','w').write(sc)
