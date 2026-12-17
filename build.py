# Rebuilds public/index.html from the game's source files in src/.
# The page (HTML, CSS and the bundled libraries) lives in public/index.html;
# the game code is the last <script> in it, made by joining the files below in order.
#   python3 build.py
import os
here=os.path.dirname(os.path.abspath(__file__))
page=os.path.join(here,'public','index.html')
parts=['p1_core.js','p2_world.js','p3_tex.js','p4_render.js','p4c_three.js','p4b_net.js','p5_host.js','p5b_bots.js','p5c_rite.js','p5d_faces.js','p5e_field.js','p5f_dark.js','p5g_statue.js','p6_client.js','p7_main.js']
s=open(page).read()
a=s.rindex('<script>')+8;b=s.rindex('</script>')
js='\n'.join(open(os.path.join(here,'src',p)).read() for p in parts)
open(page,'w').write(s[:a]+'\n'+js+'\n'+s[b:])
print('built',page)
