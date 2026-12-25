s=open('/root/w/r/main.js').read()
a=s.index('// ---- Sol');b=s.index('// ---- portals');c=s.index('const DUR=15;')
head=s[:a].replace("import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';\nimport * as SK from 'three/addons/utils/SkeletonUtils.js';","import {W as CFG} from './worlds.js';\nimport {makeSol} from './dog.js';\nimport {makeIntro} from './intro.js';\nimport {makePortal,PRE} from './portal.js';\nimport {makeHand} from './hand.js';")
assert 'CFG' in head
head=head.replace("const L=15,Z0=3.5;","const Z0=1.2;").replace("(wt)","(wt)")
port=s[s.index('const RT='):c]
mid="const PX={value:new THREE.Vector2(W,H)};\n"
head=head.replace("uniform float sq,sx;","uniform float sq,sx,ed;").replace("sx:{value:o.sx||0}","sx:{value:o.sx||0},ed:{value:o.ed||0}")
head=head.replace(" if(sq>0.&&u.y<sq)"," if(ed>0.){float d=max(u.x-.8,.2-u.x);if(d>0.){float e=d*.58+.42*.0573*(1.-exp(-d/.0573));u.x=u.x>.5?.8+e:.2-e;}}\n if(sq>0.&&u.y<sq)");assert 'ed>0.' in head
body=open('/root/w/filmbody.js').read()
open('/root/w/r/film.js','w').write(head+mid+port+body)
h=open('/root/w/r/index.html').read();open('/root/w/r/film.html','w').write(h.replace('main.js','film.js'))
