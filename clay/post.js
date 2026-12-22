// Finishes each frame: the far background goes softly out of focus, then a gentle grade and vignette. No screen-space shadows.
window.POST=R=>{const q=new T.PlaneGeometry(2,2),S=new T.Scene(),C=new T.Camera();let rt;const U={tC:{value:null},tD:{value:null},zf:{value:8},am:{value:1},asp:{value:1},nf:{value:new T.Vector2(.02,80)}};
const M=new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D tC,tD;uniform vec2 nf;uniform float zf,am,asp;
float Z(vec2 v){float d=texture2D(tD,v).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
float coc(float z){return clamp((z-zf)/max(z,.1)-.2,0.,.45)*.019*am*(1.-smoothstep(24.,30.,z));}
void main(){vec3 col=texture2D(tC,u).rgb;float c0=coc(Z(u));if(c0>.0007){float wt=1.;for(int i=0;i<16;i++){float a=float(i)*2.39996;vec2 b=u+vec2(cos(a),sin(a)*asp)*sqrt((float(i)+.5)/16.)*c0;float g=smoothstep(0.,c0*.6,coc(Z(b)));col+=texture2D(tC,b).rgb*g;wt+=g;}col/=wt;}
float L=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(L),col,1.1);col=col*(1.+col*.16)/(1.+col*.2);vec2 e=(u-.5)*vec2(1.,.92);col*=1.-dot(e,e)*.5;
col=mix(col*12.92,1.055*pow(max(col,0.),vec3(.41666))-.055,step(.0031308,col));gl_FragColor=vec4(col+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)*.005,1.);}`});S.add(new T.Mesh(q,M));
return{size(w,h){rt?.dispose();rt?.depthTexture?.dispose();const d=new T.DepthTexture(w,h,T.UnsignedIntType);rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:d});U.tC.value=rt.texture;U.tD.value=d;U.asp.value=w/h},draw(s,c,zf,am){R.setRenderTarget(rt);R.render(s,c);R.setRenderTarget(null);U.zf.value=zf;U.am.value=am;R.render(S,C)}}};
