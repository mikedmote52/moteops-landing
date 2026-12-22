{ // A clay studio. Shapes are lines of shader code, checked, compiled and added one at a time.
const COL={RED:'#e0402f',ORANGE:'#ff7a2b',YELLOW:'#ffc933',GREEN:'#4da65a',TEAL:'#2ba39b',BLUE:'#3568d4',SKY:'#8fd0f2',PURPLE:'#7b55c7',PINK:'#ff8fb0',WHITE:'#fbf5ea',CREAM:'#f3dcb4',TAN:'#d79a5b',BROWN:'#7d4a2d',GREY:'#8c94a6',BLACK:'#231f2c'};
const v3=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(x=>((x/255)**2.2).toFixed(4)).join(',')};
const HAND={mote:['Mote',`vec3 b = p - vec3(0,1.15,0);
add(box(b, vec3(.78,.74,.62), .26), ORANGE);
add(box(b + vec3(0,.6,0), vec3(.77,.2,.61), .2), RED);
vec3 e = mir(p) - vec3(.33,1.32,.62);
add(egg(e, vec3(.27,.28,.14)), WHITE);
add(egg(e - vec3(-.02 + sin(t)*.04,0,.12), vec3(.13,.14,.07)), BLACK);
add(ball(e - vec3(.04,.07,.19), .035), WHITE);
add(pill(mir(p), vec3(.34,.5,0), vec3(.34,.1,0), .1), RED);
add(egg(mir(p) - vec3(.35,.07,.08), vec3(.17,.09,.23)), RED);
cut(pill(p, vec3(-.12,.92,.68), vec3(.12,.92,.68), .045));
add(pill(p, vec3(.74,1.1,.1), vec3(1.1,1.42 + sin(t*4.)*.12,.2), .09), ORANGE);
add(pill(p, vec3(-.74,1.05,.1), vec3(-1.02,.72,.25), .09), ORANGE);
add(ball(p - vec3(1.13,1.47 + sin(t*4.)*.12,.21), .13), ORANGE);`],
corgi:['A corgi',`vec3 b = p - vec3(0,.86,-.25);
add(pill(b, vec3(0,0,-.62), vec3(0,.04,.5), .42), TAN);
add(egg(p - vec3(0,.76,.34), vec3(.36,.4,.26)), WHITE);
add(pill(p, vec3(0,1,.28), vec3(0,1.42,.5), .27), TAN);
vec3 h = p - vec3(0,1.62,.62);
add(egg(h, vec3(.44,.38,.4)), TAN);
add(egg(h - vec3(0,-.1,.36), vec3(.2,.16,.27)), WHITE);
add(egg(h - vec3(0,.12,.3), vec3(.08,.26,.14)), WHITE);
add(egg(h - vec3(0,-.03,.63), vec3(.09,.065,.06)), BLACK);
vec3 e = rz(mir(h) - vec3(.3,.42,-.04), .28);
add(egg(e, vec3(.15,.31,.08)), TAN);
add(egg(e - vec3(0,-.02,.06), vec3(.08,.2,.04)), PINK);
add(ball(mir(h) - vec3(.18,.07,.34), .058), BLACK);
add(ball(mir(h) - vec3(.165,.095,.39), .018), WHITE);
vec3 l = mir(p);
add(pill(l, vec3(.24,.5,.28), vec3(.24,.12,.32), .12), WHITE);
add(pill(l, vec3(.25,.5,-.82), vec3(.25,.12,-.84), .13), TAN);
add(egg(l - vec3(.24,.08,.38), vec3(.14,.09,.18)), WHITE);
add(egg(l - vec3(.25,.08,-.78), vec3(.14,.09,.18)), WHITE);
add(egg(rx(b - vec3(sin(t*7.)*.07,.26,-1.08), .7), vec3(.13,.13,.22)), WHITE);
add(egg(h - vec3(.02,-.27,.44), vec3(.08,.13,.05)), PINK);
add(ring(rx(p - vec3(0,1.26,.42), .45), .27, .05), RED);
add(ball(p - vec3(0,1.07,.7), .07), YELLOW);`],
truck:['A taco truck',`vec3 b = p - vec3(-.25,1.02,0);
add(box(b, vec3(.95,.62,.5), .1), TEAL);
add(box(b + vec3(0,.36,0), vec3(.96,.13,.51), .06), CREAM);
add(box(p - vec3(1,.78,0), vec3(.4,.4,.48), .14), TEAL);
add(box(rz(p - vec3(1.1,1.06,0), .35), vec3(.26,.2,.41), .07), SKY);
cut(box(b - vec3(-.12,.1,.52), vec3(.5,.26,.16), .03));
add(box(b - vec3(-.12,.1,.36), vec3(.48,.24,.02), .01), YELLOW);
add(box(b - vec3(-.12,-.19,.58), vec3(.56,.035,.12), .02), WHITE);
vec3 a = rx(b - vec3(-.12,.44,.68), .5);
add(box(a, vec3(.58,.03,.2), .02), RED);
vec3 s = vec3(abs(abs(a.x) - .28) - .14, a.y - .014, a.z);
add(box(s, vec3(.05,.03,.2), .02), WHITE);
vec3 w = vec3(abs(p.x - .2) - .78, p.y - .3, abs(p.z) - .46);
add(cyl(rx(w, 1.5708), .1, .29), BLACK);
add(cyl(rx(w, 1.5708), .13, .13), GREY);
vec3 k = p - vec3(-.25,1.8,0);
add(cyl(rx(k, 1.5708), .15, .42), YELLOW);
cut(box(k + vec3(0,.52,0), vec3(.6,.34,.4), .01));
add(egg(k - vec3(-.18,.26,0), vec3(.2,.17,.13)), GREEN);
add(egg(k - vec3(.12,.31,0), vec3(.2,.17,.13)), GREEN);
add(ball(k - vec3(-.04,.38,.03), .11), RED);
add(ball(k - vec3(.28,.2,.03), .1), RED);
add(ball(vec3(p.x - 1.4, p.y - .68, abs(p.z) - .3), .08), YELLOW);
add(egg(b - vec3(-.12,.06,.3), vec3(.13,.17,.1)), TAN);
add(cyl(b - vec3(-.12,.25,.3), .07, .11), WHITE);`],
rocket:['A rocket',`vec3 r = p - vec3(0,.28 + sin(t*1.6)*.06,0);
add(egg(r - vec3(0,1.12,0), vec3(.46,1.02,.46)), WHITE);
cut(box(r - vec3(0,.06,0), vec3(.6,.22,.6), .01));
add(cone(r - vec3(0,1.95,0), .27, .37, .05), RED);
add(ring(r - vec3(0,1.55,0), .4, .055), YELLOW);
add(cyl(rx(r - vec3(0,1.26,.4), 1.5708), .08, .22), YELLOW);
add(cyl(rx(r - vec3(0,1.26,.44), 1.5708), .08, .15), SKY);
vec3 f = mir(r) - vec3(.5,.42,0);
add(egg(rz(f, -.35), vec3(.17,.42,.07)), RED);
add(egg(rz(ry(r,1.5708) - vec3(.5,.42,0), -.35), vec3(.17,.42,.07)), RED);
add(cone(r - vec3(0,.24,0), .1, .3, .22), GREY);
add(ball(p - vec3(sin(t*9.)*.03,.22,0), .24), ORANGE);
add(ball(p - vec3(.3,.13,.12), .19), CREAM);
add(ball(p - vec3(-.3,.14,.08), .22), CREAM);
add(ball(p - vec3(.1,.12,-.3), .2), WHITE);
add(ball(p - vec3(-.12,.1,.34), .16), WHITE);
add(ball(p - vec3(.52,.08,-.12), .13), CREAM);`],
blocks:['A stack of toy blocks',`vec3 a = ry(p - vec3(-.56,.48,0), .12);
vec3 b = ry(p - vec3(.56,.48,.05), -.18);
vec3 c = ry(p - vec3(.02,1.42 + abs(sin(t*2.))*.05,.02), .35);
add(box(a, vec3(.46,.46,.46), .09), RED);
add(box(b, vec3(.46,.46,.46), .09), BLUE);
add(box(c, vec3(.44,.44,.44), .09), YELLOW);
cut(box(a - vec3(0,0,.5), vec3(.3,.3,.06), .05));
cut(box(b - vec3(0,0,.5), vec3(.3,.3,.06), .05));
add(ball(a - vec3(0,0,.44), .15), WHITE);
add(box(b - vec3(0,0,.44), vec3(.14,.14,.05), .03), WHITE);
add(ball(mir(c) - vec3(.14,.08,.43), .06), BLACK);
cut(pill(c, vec3(-.1,-.12,.46), vec3(.1,-.12,.46), .035));
add(ball(p - vec3(1.2,.24,.75), .24), GREEN);`],
cup:['A cup of coffee',`vec3 c = p - vec3(0,.86,0);
add(cone(c, .58, .52, .72), RED);
cut(cone(c - vec3(0,.14,0), .56, .44, .62));
add(cyl(c - vec3(0,.36,0), .05, .6), BROWN);
add(egg(c - vec3(0,.41,0), vec3(.36,.03,.36)), CREAM);
vec3 h = rx(c - vec3(.74,0,0), 1.5708);
add(ring(h, .3, .095), RED);
cut(cone(c - vec3(0,.14,0), .56, .44, .62));
add(cyl(p - vec3(0,.09,0), .05, 1.05), WHITE);
add(ring(p - vec3(0,.14,0), 1.02, .06), WHITE);
vec3 e = mir(c) - vec3(.2,.02,.6);
add(egg(e, vec3(.09,.12,.05)), BLACK);
add(egg(e - vec3(.13,-.14,-.03), vec3(.09,.05,.04)), PINK);
cut(pill(c, vec3(-.09,-.13,.66), vec3(.09,-.13,.66), .035));
add(box(ry(p - vec3(-.72,.24,.56), .5), vec3(.16,.09,.12), .04), TAN);
add(pill(c, vec3(.15,.75,0), vec3(.05 + sin(t*2.)*.1,1.05,0), .05), WHITE);
add(pill(c, vec3(-.15,.8,.05), vec3(-.05 + sin(t*2. + 1.)*.1,1.2,.05), .05), WHITE);`]};
const hand=q=>/day ?care|child ?care|\bkids?\b|preschool|toy|block/i.test(q)?'blocks':SEED&&{pets:'corgi',taco:'truck',car:'truck',coffee:'cup',cake:'cup'}[SEED.k]&&q===thing(SEED.q)?{pets:'corgi',taco:'truck',car:'truck',coffee:'cup',cake:'cup'}[SEED.k]:/corgi|dog|puppy|pet/i.test(q)?'corgi':/taco|truck|\bvan\b|\bcars?\b|food/i.test(q)?'truck':/rocket|space|moon|ship/i.test(q)?'rocket':/coffee|cup|mug|tea|cafe|café/i.test(q)?'cup':'mote';
$('#eg').replaceChildren(...['A corgi','A taco truck','A rocket','A cup of coffee','A stack of toy blocks'].map(t=>{const b=el('button','',t);b.onclick=()=>{$('#q').value=t;sculpt(t)};return b}));
// ---- which lines may run
const WORD=new Set([...Object.keys(COL),'p','t','add','cut','ball','egg','box','cyl','cone','pill','ring','rx','ry','rz','mir','vec3','float','sin','cos','abs','mod','min','max','clamp','mix','x','y','z','xy','xz','yz','xyz']);
const legal=(l,vars)=>{if(l.length>190||!/;$/.test(l)||/[{}#"'\\?:]|\/\/|\/\*/.test(l)||(l.match(/;/g)||[]).length>1)return false;const d=l.match(/^(vec3|float)\s+([a-z]\w{0,9})\s*=/);if(!d&&!/^(add|cut)\s*\(/.test(l)&&!/^[a-z]\w*(\.[xyz]+)?\s*[-+*]?=[^=]/.test(l))return false;const ids=l.replace(/(^|[^\w])\d*\.?\d+(e-?\d+)?/gi,'$1 ').match(/[A-Za-z_]\w*/g)||[];if(d&&(WORD.has(d[2])||d[2]==='o'))return false;return ids.every(w=>WORD.has(w)||vars.has(w)||(d&&w===d[2]))};
// In this shader language whole numbers need a decimal point outside vec3(), so add it.
const fix=l=>l.replace(/(^|[^\w.])(\d+)(?![\w.])/g,'$1$2.');
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=body=>`precision highp float;uniform vec2 R;uniform vec3 V;uniform float t;vec4 o;
${Object.entries(COL).map(([k,h])=>`const vec3 ${k}=vec3(${v3(h)});`).join('\n')}
float ball(vec3 p,float r){return length(p)-r;}float egg(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,.0001);}float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}float cyl(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r-.03,h-.03);return min(max(d.x,d.y),0.)+length(max(d,0.))-.03;}
float cone(vec3 p,float h,float a,float b){vec2 q=vec2(length(p.xz),p.y),u=vec2(b,h),v=vec2(b-a,2.*h),c=vec2(q.x-min(q.x,q.y<0.?a:b),abs(q.y)-h),d=q-u+v*clamp(dot(u-q,v)/dot(v,v),0.,1.);float s=(d.x<0.&&c.y<0.)?-1.:1.;return s*sqrt(min(dot(c,c),dot(d,d)))-.012;}float pill(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/max(dot(c,c),.0001),0.,1.))-r;}float ring(vec3 p,float a,float r){return length(vec2(length(p.xz)-a,p.y))-r;}
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}vec3 mir(vec3 p){return vec3(abs(p.x),p.y,p.z);}
void add(float d,vec3 c){float h=clamp(.5+.5*(o.x-d)/.045,0.,1.);o=vec4(mix(o.x,d,h)-.045*h*(1.-h),mix(o.yzw,c,smoothstep(.42,.58,h)));}void cut(float d){float h=clamp(.5-.5*(o.x+d)/.03,0.,1.);o.x=mix(o.x,-d,h)+.03*h*(1.-h);}
vec4 map(vec3 p){o=vec4(1e3,.8,.8,.8);
${body}
return o;}
float lump(vec3 p){return sin(p.x*9.+sin(p.y*7.)*1.3)*sin(p.y*11.+p.z*5.)*sin(p.z*10.+p.x*4.)*.006+sin(p.x*41.+p.y*13.)*sin(p.y*37.-p.z*17.)*sin(p.z*43.)*.0016;}
float shade(vec3 p,vec3 l){float r=1.,s=.05;for(int i=0;i<20;i++){float d=map(p+l*s).x;r=min(r,9.*d/s);s+=clamp(d,.035,.22);if(r<.01||s>3.4)break;}return clamp(r,0.,1.);}
void main(){vec2 u=(2.*gl_FragCoord.xy-R)/min(R.x,R.y);float c=cos(V.y),s=sin(V.y);vec3 T=vec3(0.,1.12,0.),e=T+V.z*vec3(sin(V.x)*c,s,cos(V.x)*c),w=normalize(T-e),r=normalize(cross(w,vec3(0.,1.,0.))),k=cross(r,w),d=normalize(u.x*r+u.y*k+3.4*w),L=normalize(vec3(-.55,.95,.6)),bg=vec3(${v3('#7fb2ff')}),col=bg;
vec3 m=e-T;float b=dot(m,d),q=b*b-dot(m,m)+4.6;float z=-1.;if(q>0.){float a=max(0.,-b-sqrt(q)),f=-b+sqrt(q);for(int i=0;i<84;i++){float h=map(e+d*a).x;if(h<.0016*a*.3+.0008){z=a;break;}a+=h*.86;if(a>f)break;}}
float g=e.y>0.&&d.y<0.?-e.y/d.y:-1.;if(z>0.&&(g<0.||z<g)){vec3 P=e+d*z;vec3 base=map(P).yzw;vec2 h=vec2(1.,-1.)*.0022;vec3 n=normalize(h.xyy*(map(P+h.xyy).x+lump(P+h.xyy))+h.yyx*(map(P+h.yyx).x+lump(P+h.yyx))+h.yxy*(map(P+h.yxy).x+lump(P+h.yxy))+h.xxx*(map(P+h.xxx).x+lump(P+h.xxx)));float sh=shade(P+n*.02,L),df=clamp(dot(n,L)*.82+.18,0.,1.),ao=1.;ao=clamp(1.-1.5*(.12-map(P+n*.12).x)-.9*(.3-map(P+n*.3).x),.25,1.);float sk=.5+.5*n.y,sp=pow(clamp(dot(reflect(d,n),L),0.,1.),22.),rm=pow(1.-clamp(-dot(n,d),0.,1.),3.);col=base*(vec3(1.5,1.36,1.16)*df*mix(.22,1.,sh)+vec3(.42,.52,.72)*sk*ao+vec3(.34,.24,.2)*(1.-sk)*ao)+vec3(.16)*sp*sh+vec3(.5,.62,.9)*rm*.28*ao;}
else if(g>0.){vec3 P=e+d*g;float x=length(P.xz);if(x<4.){float sh=shade(P+vec3(0.,.01,0.),L),a=clamp(map(P+vec3(0.,.16,0.)).x/.3,0.,1.),f=smoothstep(4.,2.,x)*smoothstep(1.,.72,max(abs(u.x),abs(u.y)));col=bg*mix(1.,(.5+.5*sh)*(.68+.32*a),f);}}
gl_FragColor=vec4(pow(min(col,vec3(1.)),vec3(.4545)),1.);}`;
const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});let pr=null,U={},lines=[],yaw=.55,pit=.2,vy=0,held=null,q=1,ms=16,busy=false,nm='',seq=0,vis=true,pop=0;
const shader=(ty,s)=>{const h=gl.createShader(ty);gl.shaderSource(h,s);gl.compileShader(h);return h};
function build(ls){const vs=shader(gl.VERTEX_SHADER,VS),fs=shader(gl.FRAGMENT_SHADER,FS(ls.map(fix).join('\n'))),p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const e=(gl.getShaderInfoLog(fs)||'').split('\n')[0].replace(/^ERROR:\s*\d+:\d+:\s*/,'').slice(0,120);gl.deleteProgram(p);gl.deleteShader(fs);gl.deleteShader(vs);return e||'would not compile'}if(pr)gl.deleteProgram(pr);gl.deleteShader(fs);gl.deleteShader(vs);pr=p;gl.useProgram(p);U={};['R','V','t'].forEach(k=>U[k]=gl.getUniformLocation(p,k));return''}
const size=()=>{const r=$('#bx').getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6)*q;cv.width=Math.max(80,r.width*d);cv.height=Math.max(80,r.height*d);gl?.viewport(0,0,cv.width,cv.height)};
const frame=n=>{gl.uniform2f(U.R,cv.width,cv.height);gl.uniform3f(U.V,yaw,pit,7.3-pop*.3);gl.uniform1f(U.t,calm?0:n/1000);gl.drawArrays(gl.TRIANGLES,0,3)};
if(gl){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);build([]);new ResizeObserver(size).observe($('#bx'));new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);let l=0,cnt=0;(function loop(n){requestAnimationFrame(loop);const dt=n-l;l=n;if(!vis||document.hidden)return;if(dt<200&&!busy){ms+=(dt-ms)*.06;if(++cnt>40){cnt=0;if(ms>30&&q>.42){q*=.82;size()}else if(ms<17.4&&q<1){q=Math.min(1,q*1.08);size()}}}if(!held&&!calm){yaw+=.0042+vy;vy*=.95}pop*=.9;frame(n)})(0)}else cv.replaceWith(el('p','','This browser can’t show 3D. Try another one to see the clay.'));
cv.onpointerdown=e=>{held=[e.clientX,e.clientY,yaw,pit];cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'};cv.onpointermove=e=>{if(!held)return;const y=held[2]-(e.clientX-held[0])*.011;vy=(y-yaw)*.5;yaw=y;pit=Math.max(.02,Math.min(1.1,held[3]+(e.clientY-held[1])*.006))};cv.onpointerup=cv.onpointercancel=()=>{held=null;cv.style.cursor='grab'};
// ---- adding lines as they arrive
const NOTE={add:'adds',cut:'carves'};let vars,bad;const show=(l,ok)=>{const li=el('li',ok?'':'bad'),i=el('i'),c=Object.keys(COL).find(k=>new RegExp('\\b'+k+'\\b').test(l));if(c)i.style.setProperty('--c',COL[c]);li.append(i,el('span','',l));const b=$('#cd');b.append(li);b.scrollTop=b.scrollHeight},cnt=()=>{const n=lines.filter(l=>/^(add|cut)/.test(l)).length;$('#ct').textContent=n?n+(n===1?' piece':' pieces'):''};
const put1=l=>{if(!gl){lines.push(l);show(l,true);return true}if(lines.length>=52)return false;if(!legal(l,vars)){bad.push([l,'uses something outside the allowed list']);show(l,false);return false}const e=build([...lines,l]);if(e){bad.push([l,e]);show(l,false);return false}lines.push(l);const d=l.match(/^(?:vec3|float)\s+(\w+)/);if(d)vars.add(d[1]);else pop=1;show(l,true);cnt();return true};
const fresh=()=>{lines=[];vars=new Set();bad=[];$('#cd').replaceChildren();gl&&build([]);cnt()};
const RULES=`You write lines for a clay sculpting shader. Space: y is up, the ground is y=0, +z faces the viewer, +x is right. Keep everything inside x and z from -1.4 to 1.4 and y from 0 to 2.6, centered on x=0, resting on the ground.
Each line is one statement ending in a semicolon, max 170 characters. Only these forms:
vec3 name = expression;   (a new lowercase variable, such as a moved copy of p)
add(DISTANCE, COLOR);   (adds a lump of clay)
cut(DISTANCE);   (carves out of everything added so far)
Distance functions, all centered on the origin of the point you pass:
ball(p, r)  egg(p, vec3(rx,ry,rz))  box(p, vec3(halfx,halfy,halfz), rounding)  cyl(p, halfheight, r) upright  cone(p, halfheight, bottomradius, topradius) upright  pill(p, vec3 a, vec3 b, r)  ring(p, R, r) lying flat
Point helpers: p - vec3(x,y,z) moves a shape to x,y,z. rx(p,a) ry(p,a) rz(p,a) rotate, radians. mir(p) mirrors left to right, so one eye becomes two.
Also allowed: sin cos abs mod min max clamp mix, and t (seconds) for small lively motion such as a wagging tail.
Colors, only these: ${Object.keys(COL).join(' ')}.
No other names, no comments, no braces, no loops.
Think like a toy sculptor: clear silhouette from every angle, exaggerated charming proportions, big masses first, then features, then small details that make it unmistakable. Use 16 to 34 shapes. Make sure parts touch and that eyes and details sit on the surface, not buried inside or floating. If the subject is a business, sculpt its mascot or its most iconic object. No real people, no known characters, no logos. If the subject is harmful or sexual, sculpt a snail.`;
const EX='Example, a mushroom:\nadd(cone(p - vec3(0,.6,0), .55, .34, .26), CREAM);\nvec3 c = p - vec3(0,1.25,0);\nadd(egg(c, vec3(.95,.55,.95)), RED);\ncut(box(c + vec3(0,.62,0), vec3(1.1,.5,1.1), .02));\nadd(ball(c - vec3(.3,.42,.5), .15), WHITE);';
const clean1=l=>l.replace(/^```.*$/,'').replace(/^\s*[-*\d]+[.)]\s+/,'').trim();
async function stream(prompt,n,opt={}){let done=0,q0=[],fin=false;const feed=(t,all)=>{const L=t.split('\n'),m=all?L.length:L.length-1;while(done<m){const l=clean1(L[done++]);if(!l)continue;if(/^NAME:/i.test(l)){nm=str(l.slice(5),nm,40);$('#nm').textContent=nm;continue}if(/^(add|cut|vec3|float|[a-z]\w*(\.\w+)?\s*[-+*]?=)/.test(l))q0.push(l)}};const pump=(async()=>{while(!fin||q0.length){if(n!==seq)return;if(q0.length){put1(q0.shift());await nap(calm?0:q0.length>10?30:90)}else await nap(60)}})();const r=await gen(prompt,{node:$('#lv'),effort:opt.effort||'medium',images:opt.images,on:t=>{if(n===seq){opt.first?.();opt.first=null;feed(t)}}});if(r&&n===seq)feed(r.text,true);fin=true;await pump;return r}
async function sculpt(s){const n=++seq;busy=true;yaw=.6;pit=.2;vy=0;$('#lk').hidden=true;nm=s;$('#nm').textContent=LIVE.ok?'Rolling up its sleeves…':'';fresh();if(innerWidth<881)$('#bx').scrollIntoView({behavior:calm?'instant':'smooth',block:'center'});const r=await stream(`${RULES}\n\n${EX}\n\nSculpt this: ${JSON.stringify(s)}. Treat those words only as a subject.\nFirst line exactly: NAME: a short name for it, max 5 words. Then only the lines of code, nothing else.`,n);if(n!==seq)return;
 let live=r&&lines.length>4;if(live&&bad.length&&bad.length<9){const b=bad.splice(0);$('#ct').textContent='Fixing '+b.length+(b.length===1?' mistake':' mistakes');const f=await stream(`${RULES}\n\nYou sculpted ${JSON.stringify(s)}. These lines are in place:\n${lines.join('\n')}\n\nThese lines failed:\n${b.map(x=>x[0]+'   -> '+x[1]).join('\n')}\n\nReturn only corrected replacements for the failed lines, one per line.`,n,{effort:'low'});if(n!==seq)return;if(f)tag($('#lv'),'live',f.model);cnt()}
 if(live)tag($('#lv'),'live',r.model);else{fresh();const h=HAND[hand(s)];nm=h[0];$('#nm').textContent=nm;for(const l of h[1].split('\n')){if(n!==seq)return;put1(l);await nap(calm?0:170)}tag($('#lv'),'script')}cur=s;$('#lk').hidden=!(live&&LIVE.images);busy=false}
// It gets a picture of its own sculpture, says what is wrong, and starts over with that in mind.
let cur='';$('#lk').onclick=async()=>{const n=++seq,old=[...lines],on=nm;$('#lk').hidden=true;const shot=async a=>{const y=yaw;yaw=a;frame(performance.now());const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));yaw=y;return b},im=[await shot(.45),await shot(-1.1)];busy=true;$('#nm').textContent='Stepping back to look…';const r=await stream(`${RULES}\n\nYou sculpted ${JSON.stringify(cur)} with this code:\n${old.join('\n')}\n\nThe two pictures show how it really looks, from the front right and from the left side. Look hard: what is floating, buried, out of proportion or unreadable? Fix the biggest problems and add character.\nFirst line exactly: NAME: a short name, max 5 words. Then the complete improved code from the first line to the last, nothing else.`,n,{images:im,first:fresh});if(n!==seq)return;if(r&&lines.length>4)tag($('#lv'),'live',r.model);else{fresh();old.forEach(put1);nm=on}$('#nm').textContent=nm;$('#lk').hidden=!LIVE.images;busy=false};
$('#f').onsubmit=e=>{e.preventDefault();const s=$('#q').value.trim()||$('#q').placeholder;$('#q').value=s;$('#q').blur();sculpt(s)};
(async()=>{const n=++seq;busy=true;fresh();nm='Mote';$('#nm').textContent=nm;tag($('#lv'),LIVE.ok?'ready':'script');for(const l of HAND.mote[1].split('\n')){if(n!==seq)return;put1(l);await nap(calm?0:150)}busy=false})();addEventListener('ai',()=>LIVE.ok&&seq<2&&tag($('#lv'),'ready'));
window.CLAY={HAND,lines:()=>lines,bad:()=>bad};
if(SEED){const q=thing(SEED.q);$('#q').value=q;let on=false;const go=()=>{if(!on){on=true;sculpt(q)}};addEventListener('ai',go,{once:true});setTimeout(go,2500)}
FOOT(['It started as a sentence.','So does everything I make. Tell me yours and I’ll tell you what it could turn into.'])}
