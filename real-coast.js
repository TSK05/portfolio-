
/* A real-time, procedural coastal world. No stock images or downloaded models. */
const host=document.querySelector('.lighthouse-landscape');
const section=document.getElementById('lighthouse');
if(host&&section) start().catch(err=>{console.warn('Coast 3D unavailable; retaining illustrated fallback.',err);document.documentElement.classList.remove('coast-real-ready');host.querySelector('.real-coast-canvas')?.remove()});
async function start(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 760px)').matches;
 const renderer=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.6));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.fog=new T.FogExp2(0x9ac6cf,.0065);
 const camera=new T.PerspectiveCamera(48,1,.1,650);
 const canvas=renderer.domElement;canvas.className='real-coast-canvas';canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const sunDir=new T.Vector3(-.62,.31,-.68).normalize();
 const sun=new T.DirectionalLight(0xffe5b7,2.8);sun.position.copy(sunDir).multiplyScalar(100);sun.castShadow=!mobile;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:190});sun.shadow.bias=-.00025;scene.add(sun);
 scene.add(new T.HemisphereLight(0xc6e8ff,0x9a7953,1.7));
 const noiseGLSL='float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);} float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}';
 const sky=new T.Mesh(new T.SphereGeometry(420,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sunDir},time:{value:0}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vDir;uniform vec3 sun;uniform float time;'+noiseGLSL+'void main(){vec3 d=normalize(vDir);float h=max(d.y,0.);vec3 col=mix(vec3(.74,.81,.79),vec3(.16,.43,.65),pow(h,.55));float s=max(dot(d,sun),0.);col+=vec3(.95,.55,.21)*pow(s,18.)*.48;col+=vec3(1.,.83,.54)*pow(s,550.)*2.5;vec2 uv=d.xz/max(d.y+.32,.13);float c=fbm(uv*3.+vec2(time*.003,0.));float cloud=smoothstep(.49,.72,c)*smoothstep(.02,.18,d.y);col=mix(col,vec3(.94,.92,.83),cloud*.7);gl_FragColor=vec4(col,1.); #include <tonemapping_fragment> \n #include <colorspace_fragment> \n}'.replace(' #include','\n#include')}));
 scene.add(sky);
 let seed=9281;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function noise(x,z){return Math.sin(x*.19+Math.cos(z*.15))*Math.cos(z*.14)+.45*Math.sin(x*.67+z*.37)+.18*Math.cos(x*1.7-z*.91)}
 function shore(z){return 1.5+4*Math.sin(z*.065)+2*Math.sin(z*.16)}
 function height(x,z){const d=x-shore(z);if(d<0)return Math.max(-4,d*.24);const rise=7.2*(1-Math.exp(-d/10));return rise+(1-Math.exp(-d/3))*noise(x,z)*1.35}
 const groundGeo=new T.PlaneGeometry(145,180,mobile?110:170,mobile?120:185);groundGeo.rotateX(-Math.PI/2);groundGeo.translate(32,0,-25);
 const pos=groundGeo.attributes.position,colors=[];const sand=new T.Color(0xd5b588),grass=new T.Color(0x647a48),rock=new T.Color(0x8c8070),wet=new T.Color(0x887c61),c=new T.Color();
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=height(x,z),d=x-shore(z);pos.setY(i,y);c.copy(d<1?wet:sand);c.lerp(grass,T.MathUtils.smoothstep(d,5,13));const cliff=Math.max(0,Math.sin(x*.43+z*.22)*.27+.13)*T.MathUtils.smoothstep(d,3,7);c.lerp(rock,cliff);c.multiplyScalar(.87+rand()*.22);colors.push(c.r,c.g,c.b)}
 groundGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));groundGeo.computeVertexNormals();
 const ground=new T.Mesh(groundGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.receiveShadow=true;scene.add(ground);
 // Ocean surface: geometric swell, analytic ripple normals, Fresnel reflection and moving shore foam.
 const seaGeo=new T.PlaneGeometry(440,440,mobile?100:150,mobile?100:150);seaGeo.rotateX(-Math.PI/2);
 const seaMat=new T.ShaderMaterial({uniforms:{time:{value:0},sun:{value:sunDir}},vertexShader:'uniform float time;varying vec3 vWorld;varying vec3 vNormal;float wave(vec2 p){return sin(p.x*.36+p.y*.23+time*.9)*.21+sin(p.x*.14-p.y*.41+time*1.23)*.13+sin(p.x*.91+p.y*.58+time*1.6)*.045;}void main(){vec3 p=position;float y=wave(p.xz);p.y+=y;float dx=(wave(p.xz+vec2(.15,0.))-y)/.15;float dz=(wave(p.xz+vec2(0.,.15))-y)/.15;vNormal=normalize(vec3(-dx,1.,-dz));vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}',fragmentShader:'uniform float time;uniform vec3 sun;varying vec3 vWorld;varying vec3 vNormal;'+noiseGLSL+'void main(){vec2 p=vWorld.xz;float shore=1.5+4.*sin(p.y*.065)+2.*sin(p.y*.16);float dist=shore-p.x;vec3 n=normalize(vNormal+vec3((noise2(p*3.+time*.35)-.5)*.22,0.,(noise2(p*2.4-time*.25)-.5)*.22));vec3 v=normalize(cameraPosition-vWorld);float fres=pow(1.-max(dot(n,v),0.),4.);vec3 deep=vec3(.018,.155,.22), shallow=vec3(.075,.46,.43);vec3 col=mix(shallow,deep,smoothstep(2.,36.,dist));col=mix(col,vec3(.48,.68,.72),fres*.8);float spec=pow(max(dot(reflect(-sun,n),v),0.),115.);col+=vec3(1.,.83,.5)*spec*1.6;float breaker=1.-smoothstep(.17,.65,abs(sin(dist*1.08-time*1.2+fbm(p*.45)*2.)));float foam=breaker*(1.-smoothstep(.2,8.,dist))*smoothstep(.34,.68,fbm(p*1.7+time*.2));col=mix(col,vec3(.82,.95,.89),clamp(foam*1.45,0.,.97));float fog=1.-exp(-length(cameraPosition-vWorld)*.004);col=mix(col,vec3(.60,.73,.75),fog*.75);gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const water=new T.Mesh(seaGeo,seaMat);water.position.y=.04;scene.add(water);
 function mat(color,roughness=.9,metalness=0){return new T.MeshStandardMaterial({color,roughness,metalness})}
 const white=mat(0xe9e1c8),red=mat(0xa84335),metal=mat(0x24414a,.45,.55),glass=new T.MeshStandardMaterial({color:0xfce2a2,emissive:0xffb85c,emissiveIntensity:1.4,roughness:.2});
 const lighthouse=new T.Group();const lx=14,lz=-24;lighthouse.position.set(lx,height(lx,lz),lz);scene.add(lighthouse);
 function cylinder(rt,rb,h,y,m,segments=48){const a=new T.Mesh(new T.CylinderGeometry(rt,rb,h,segments),m);a.position.y=y;a.castShadow=true;a.receiveShadow=true;lighthouse.add(a);return a}
 cylinder(2.5,2.65,.55,.28,metal);const towerH=12;
 for(let i=0;i<6;i++){const a=2.1-(i+1)*.13,b=2.1-i*.13;cylinder(a,b,2,i*2+1.35,i%2===0?white:red)}
 cylinder(1.92,1.52,.42,12.48,metal);cylinder(1.83,1.83,.18,12.77,white);cylinder(1.25,1.25,2,13.85,glass,32);
 for(let i=0;i<10;i++){let a=i*Math.PI*2/10;const pole=new T.Mesh(new T.CylinderGeometry(.055,.055,2.13,8),metal);pole.position.set(Math.cos(a)*1.28,13.85,Math.sin(a)*1.28);lighthouse.add(pole);const rail=new T.Mesh(new T.CylinderGeometry(.045,.045,.9,6),metal);rail.position.set(Math.cos(a)*1.83,13.25,Math.sin(a)*1.83);lighthouse.add(rail)}
 const railing=new T.Mesh(new T.TorusGeometry(1.83,.045,6,64),metal);railing.rotation.x=Math.PI/2;railing.position.y=13.7;lighthouse.add(railing);
 cylinder(0,1.75,1.35,15.53,metal);cylinder(.09,.09,.5,16.45,metal,12);
 const door=new T.Mesh(new T.BoxGeometry(.85,1.9,.16),metal);door.position.set(0,1.24,2.04);lighthouse.add(door);
 for(let i=0;i<3;i++){const w=new T.Mesh(new T.BoxGeometry(.42,.84,.14),metal);w.position.set(0,4+i*2.6,1.98-i*.17);lighthouse.add(w)}
 const lamp=new T.PointLight(0xffd995,10,14,2);lamp.position.y=13.9;lighthouse.add(lamp);
 const beam=new T.Mesh(new T.ConeGeometry(11,100,40,1,true),new T.MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.rotation.z=-Math.PI/2;beam.position.x=-50;const beamRig=new T.Group();beamRig.position.y=13.9;beamRig.add(beam);lighthouse.add(beamRig);
 // Weathered granite and coastal grass are instanced for efficient rendering.
 const stoneGeo=new T.IcosahedronGeometry(1,1);const stone=new T.InstancedMesh(stoneGeo,mat(0x8e8876),mobile?170:370);const dummy=new T.Object3D();const shade=new T.Color();
 for(let i=0;i<stone.count;i++){const z=-85+rand()*125,x=shore(z)+.6+rand()*8,s=.15+Math.pow(rand(),2)*1.2;dummy.position.set(x,height(x,z)+s*.22,z);dummy.rotation.set(rand()*2,rand()*6,rand()*2);dummy.scale.set(s*(.8+rand()),s*.6,s*(.8+rand()));dummy.updateMatrix();stone.setMatrixAt(i,dummy.matrix);shade.setRGB(.56+rand()*.15,.53+rand()*.13,.46+rand()*.12);stone.setColorAt(i,shade)}stone.castShadow=!mobile;stone.receiveShadow=true;scene.add(stone);
 const bladeGeo=new T.ConeGeometry(.075,.85,3);bladeGeo.translate(0,.425,0);const grassMesh=new T.InstancedMesh(bladeGeo,mat(0x758c4e),mobile?1400:3500);
 for(let i=0;i<grassMesh.count;i++){const z=-77+rand()*115,x=shore(z)+8+rand()*37,s=.45+rand()*.95;dummy.position.set(x,height(x,z),z);dummy.rotation.set((rand()-.5)*.4,rand()*6,(rand()-.5)*.45);dummy.scale.set(s,s,s);dummy.updateMatrix();grassMesh.setMatrixAt(i,dummy.matrix);shade.setRGB(.55+rand()*.25,.65+rand()*.25,.35+rand()*.17);grassMesh.setColorAt(i,shade)}scene.add(grassMesh);
 // A sand path winds from foreground to the lighthouse.
 const points=[];for(let i=0;i<=60;i++){const t=i/60,z=28+(lz-28)*t,x=17+Math.sin(t*5)*3+(lx-17)*t;points.push(new T.Vector3(x,height(x,z)+.045,z))}
 const path=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),60,.42,8,false),mat(0xd4b78d));path.scale.y=1;path.receiveShadow=true;scene.add(path);
 let pointerX=0,pointerY=0,visible=true,frame=0,dirty=true,last=0;const clock=new T.Clock();
 section.addEventListener('pointermove',e=>{const r=section.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;dirty=true},{passive:true});
 section.addEventListener('pointerleave',()=>{pointerX=pointerY=0;dirty=true});
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.9?60:48;camera.updateProjectionMatrix();dirty=true}
 function render(t){const r=section.getBoundingClientRect(),p=T.MathUtils.clamp(-r.top/Math.max(r.height,1),0,1);const isNarrow=camera.aspect<.9;
 const cx=isNarrow?6.5:0, targetX=isNarrow?10.5:1.0;
 camera.position.set(cx+pointerX*(reduce.matches?0:1.6)+p*1.3,9.3+pointerY*(reduce.matches?0:.6)+p*1.9,38-p*5);
 camera.lookAt(targetX,8.8,-24);sky.position.copy(camera.position);sky.material.uniforms.time.value=t;seaMat.uniforms.time.value=t;beamRig.rotation.y=t*.24+1.2;
 renderer.render(scene,camera)}
 resize();render(0);
 // Keep the original illustration available if the GPU context is lost.
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.documentElement.classList.remove('coast-real-ready');canvas.style.display='none';cancelAnimationFrame(frame)});
 canvas.addEventListener('webglcontextrestored',()=>{canvas.style.display='';document.documentElement.classList.add('coast-real-ready');dirty=true;loop(performance.now())});
 document.documentElement.classList.add('coast-real-ready');
 // Reuse the rendered coastal landscape behind the remaining portfolio without an extra GPU canvas.
 try{const snapshot=canvas.toDataURL('image/webp',.78);if(snapshot.length>5000)document.documentElement.style.setProperty('--coast-real-image','url("'+snapshot+'")')}catch(e){}
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(host);else addEventListener('resize',resize);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;dirty=true},{rootMargin:'120px'}).observe(section);
 addEventListener('scroll',()=>{dirty=true},{passive:true});
 function loop(now){frame=requestAnimationFrame(loop);if(document.hidden||!visible)return;if(reduce.matches&&!dirty)return;if(now-last<1000/(mobile?30:45))return;last=now;dirty=false;render(reduce.matches?0:clock.getElapsedTime())}frame=requestAnimationFrame(loop);
}
