
/* Real-time coastal world; CC0 VRoid HairSample_Male and Poly Haven Aerial Beach 01. */
const host=document.querySelector('.lighthouse-landscape');
const section=document.getElementById('lighthouse');
if(host&&section) start().catch(err=>{console.warn('Coast 3D unavailable; retaining illustrated fallback.',err);document.documentElement.classList.remove('coast-real-ready','walking-coast-ready');document.querySelector('.walking-coast-world')?.remove()});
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
 const canvas=renderer.domElement;canvas.className='real-coast-canvas';canvas.setAttribute('aria-hidden','true');const world=document.createElement('div');world.className='walking-coast-world';world.setAttribute('aria-hidden','true');world.append(canvas);document.body.append(world);
 const sunDir=new T.Vector3(-.62,.24,-.68).normalize();
 const sun=new T.DirectionalLight(0xffe5b7,2.8);sun.position.copy(sunDir).multiplyScalar(100);sun.castShadow=!mobile;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:190});sun.shadow.bias=-.00025;scene.add(sun);
 scene.add(new T.HemisphereLight(0xc6e8ff,0x9a7953,1.7));
 const noiseGLSL='float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);} float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}';
 const sky=new T.Mesh(new T.SphereGeometry(420,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sunDir},time:{value:0}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vDir;uniform vec3 sun;uniform float time;'+noiseGLSL+'void main(){vec3 d=normalize(vDir);float h=max(d.y,0.);vec3 col=mix(vec3(.74,.81,.79),vec3(.16,.43,.65),pow(h,.55));float s=max(dot(d,sun),0.);col+=vec3(1.,.46,.16)*pow(s,14.)*.65;col+=vec3(1.,.83,.54)*pow(s,550.)*2.5;vec2 uv=d.xz/max(d.y+.32,.13);float c=fbm(uv*3.+vec2(time*.003,0.));float cloud=smoothstep(.49,.72,c)*smoothstep(.02,.18,d.y);col=mix(col,vec3(.94,.92,.83),cloud*.7);gl_FragColor=vec4(col,1.); #include <tonemapping_fragment> \n #include <colorspace_fragment> \n}'.replace(' #include','\n#include')}));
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
 // Photogrammetry-derived sand diffuse and relief, blended with the coastal terrain colors.
 const sandBase='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_beach_01/';
 const texLoader=new T.TextureLoader();texLoader.setCrossOrigin('anonymous');
 const prepareTex=(tex,colour)=>{tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(22,28);tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(colour)tex.colorSpace=T.SRGBColorSpace;return tex};
 texLoader.load(sandBase+'aerial_beach_01_diff_1k.jpg',tex=>{ground.material.map=prepareTex(tex,true);ground.material.color.setRGB(1.6,1.6,1.6);ground.material.needsUpdate=true;document.documentElement.dataset.beachTexture='polyhaven';},undefined,()=>{document.documentElement.dataset.beachTexture='procedural'});
 texLoader.load(sandBase+'aerial_beach_01_nor_gl_1k.jpg',tex=>{ground.material.normalMap=prepareTex(tex,false);ground.material.normalScale.set(.6,.6);ground.material.needsUpdate=true;},undefined,()=>{});

 // Ocean surface: geometric swell, analytic ripple normals, Fresnel reflection and moving shore foam.
 const seaGeo=new T.PlaneGeometry(440,440,mobile?100:150,mobile?100:150);seaGeo.rotateX(-Math.PI/2);
 const seaMat=new T.ShaderMaterial({uniforms:{time:{value:0},sun:{value:sunDir}},vertexShader:'uniform float time;varying vec3 vWorld;varying vec3 vNormal;float wave(vec2 p){return sin(p.x*.36+p.y*.23+time*.9)*.21+sin(p.x*.14-p.y*.41+time*1.23)*.13+sin(p.x*.91+p.y*.58+time*1.6)*.045;}void main(){vec3 p=position;float y=wave(p.xz);p.y+=y;float dx=(wave(p.xz+vec2(.15,0.))-y)/.15;float dz=(wave(p.xz+vec2(0.,.15))-y)/.15;vNormal=normalize(vec3(-dx,1.,-dz));vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}',fragmentShader:'uniform float time;uniform vec3 sun;varying vec3 vWorld;varying vec3 vNormal;'+noiseGLSL+'void main(){vec2 p=vWorld.xz;float shore=1.5+4.*sin(p.y*.065)+2.*sin(p.y*.16);float dist=shore-p.x;vec3 n=normalize(vNormal+vec3((noise2(p*3.+time*.35)-.5)*.22,0.,(noise2(p*2.4-time*.25)-.5)*.22));vec3 v=normalize(cameraPosition-vWorld);float fres=pow(1.-max(dot(n,v),0.),4.);vec3 deep=vec3(.018,.155,.22), shallow=vec3(.075,.46,.43);vec3 col=mix(shallow,deep,smoothstep(2.,36.,dist));col=mix(col,vec3(.48,.68,.72),fres*.8);float spec=pow(max(dot(reflect(-sun,n),v),0.),85.);float shimmer=pow(max(dot(reflect(-sun,n),v),0.),18.);col+=vec3(1.,.83,.5)*(spec*2.4+shimmer*.2);float breaker=1.-smoothstep(.17,.65,abs(sin(dist*1.08-time*1.2+fbm(p*.45)*2.)));float foam=breaker*(1.-smoothstep(.2,8.,dist))*smoothstep(.28,.59,fbm(p*2.5+time*.25));foam=max(foam,(1.-smoothstep(.08,.75,abs(dist-.5*sin(time*.8+p.y*.32))))*.9);col=mix(col,vec3(.82,.95,.89),clamp(foam*1.45,0.,.97));float fog=1.-exp(-length(cameraPosition-vWorld)*.004);col=mix(col,vec3(.60,.73,.75),fog*.75);gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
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
 const routeNodes=[[shore(32)+4.5,32],[shore(19)+4.8,19],[shore(5)+5.2,5],[shore(-8)+7,-8],[11.5,-15],[14,-20.1]];
 const walkCurve=new T.CatmullRomCurve3(routeNodes.map(([x,z])=>new T.Vector3(x,0,z)));
 function walkPoint(p){const v=walkCurve.getPointAt(T.MathUtils.clamp(p,0,1));v.y=height(v.x,v.z);return v}
 function nearWalk(x,z){for(let j=0;j<=20;j++){const v=walkCurve.getPoint(j/20);if((v.x-x)**2+(v.z-z)**2<1.7)return true}return false}
 const stoneGeo=new T.IcosahedronGeometry(1,1);const stone=new T.InstancedMesh(stoneGeo,mat(0x8e8876),mobile?170:370);const dummy=new T.Object3D();const shade=new T.Color();
 for(let i=0;i<stone.count;i++){const z=-85+rand()*125,x=shore(z)+.6+rand()*8,s=.15+Math.pow(rand(),2)*1.2;dummy.position.set(x,nearWalk(x,z)?-20:height(x,z)+s*.22,z);dummy.rotation.set(rand()*2,rand()*6,rand()*2);dummy.scale.set(s*(.8+rand()),s*.6,s*(.8+rand()));dummy.updateMatrix();stone.setMatrixAt(i,dummy.matrix);shade.setRGB(.56+rand()*.15,.53+rand()*.13,.46+rand()*.12);stone.setColorAt(i,shade)}stone.castShadow=!mobile;stone.receiveShadow=true;scene.add(stone);
 const bladeGeo=new T.ConeGeometry(.075,.85,3);bladeGeo.translate(0,.425,0);const grassMesh=new T.InstancedMesh(bladeGeo,mat(0x758c4e),mobile?1400:3500);
 for(let i=0;i<grassMesh.count;i++){const z=-77+rand()*115,x=shore(z)+8+rand()*37,s=.45+rand()*.95;dummy.position.set(x,nearWalk(x,z)?-20:height(x,z),z);dummy.rotation.set((rand()-.5)*.4,rand()*6,(rand()-.5)*.45);dummy.scale.set(s,s,s);dummy.updateMatrix();grassMesh.setMatrixAt(i,dummy.matrix);shade.setRGB(.55+rand()*.25,.65+rand()*.25,.35+rand()*.17);grassMesh.setColorAt(i,shade)}scene.add(grassMesh);

 // A terrain-conforming sandy trail and articulated third-person character.
 const verts=[],inds=[];for(let i=0;i<=160;i++){const t=i/160,v=walkPoint(t),d=walkCurve.getTangentAt(t),side=new T.Vector3(-d.z,0,d.x).normalize();for(const k of [-1,1]){const x=v.x+side.x*k*.57,z=v.z+side.z*k*.57;verts.push(x,height(x,z)+.045,z)}if(i<160){const a=i*2;inds.push(a,a+2,a+1,a+1,a+2,a+3)}}
 const trailGeo=new T.BufferGeometry();trailGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));trailGeo.setIndex(inds);trailGeo.computeVertexNormals();const trail=new T.Mesh(trailGeo,new T.MeshStandardMaterial({color:0xc9ad81,roughness:1,side:T.DoubleSide}));trail.receiveShadow=true;scene.add(trail);
 const walker=new T.Group(),rig=new T.Group();walker.add(rig);scene.add(walker);
 const jacket=mat(0x274c51),pants=mat(0x4a5047),shoes=mat(0x332c25),skin=mat(0xa97852),hair=mat(0x2a211b),bag=mat(0x8a684a),trim=mat(0x2c3330);
 function mesh(parent,geo,m,x,y,z){const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=!mobile;a.receiveShadow=true;parent.add(a);return a}
 function ell(p,m,x,y,z,sx,sy,sz){const a=mesh(p,new T.SphereGeometry(1,16,12),m,x,y,z);a.scale.set(sx,sy,sz);return a}
 function tube(p,m,r1,r2,l,x,y,z){return mesh(p,new T.CylinderGeometry(r1,r2,l,14),m,x,y,z)}
 tube(rig,jacket,.22,.16,.47,0,1.25,0).scale.z=.66;
 ell(rig,jacket,0,1.44,0,.235,.12,.14);ell(rig,pants,0,.99,0,.175,.13,.12);
 tube(rig,skin,.065,.078,.12,0,1.53,0);ell(rig,skin,0,1.69,-.016,.112,.15,.105);ell(rig,hair,0,1.76,.012,.116,.094,.108);
 ell(rig,skin,-.109,1.69,0,.019,.035,.023);ell(rig,skin,.109,1.69,0,.019,.035,.023);
 mesh(rig,new T.BoxGeometry(.28,.34,.16),bag,0,1.25,.17).rotation.x=-.07;ell(rig,bag,0,1.41,.17,.145,.075,.085);mesh(rig,new T.BoxGeometry(.24,.035,.022),trim,0,1.19,.258);
 const limbs=[];for(const sign of [-1,1]){
   const hip=new T.Group();hip.position.set(sign*.09,.96,0);rig.add(hip);tube(hip,pants,.095,.071,.43,0,-.21,0);ell(hip,pants,0,-.423,0,.072,.076,.075);
   const knee=new T.Group();knee.position.y=-.43;hip.add(knee);tube(knee,pants,.067,.044,.40,0,-.20,0);ell(knee,shoes,0,-.43,-.075,.065,.065,.15);
   const shoulder=new T.Group();shoulder.position.set(sign*.218,1.40,0);shoulder.rotation.z=sign*.12;rig.add(shoulder);tube(shoulder,jacket,.075,.05,.28,0,-.14,0);
   const elbow=new T.Group();elbow.position.y=-.28;shoulder.add(elbow);tube(elbow,jacket,.05,.038,.24,0,-.12,0);ell(elbow,skin,0,-.255,0,.043,.068,.046);
   mesh(rig,new T.BoxGeometry(.035,.36,.018),bag,sign*.12,1.30,-.095).rotation.z=sign*.12;limbs.push({sign,hip,knee,shoulder,elbow});
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.42,28),new T.MeshBasicMaterial({color:0x203736,transparent:true,opacity:.19,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const checkpoints=['lighthouse','intro','projects','video-demos','focusflow-case','about','experience','contact'].map(id=>document.getElementById(id)).filter(Boolean);
 function scrollProgress(){const h=innerHeight||800,anchor=h*.38,ys=checkpoints.map(n=>n.getBoundingClientRect().top);if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)return 1;let a=0;while(a<ys.length-1&&ys[a+1]<=anchor)a++;if(a===ys.length-1)return 1;let frac=T.MathUtils.clamp((anchor-ys[a])/Math.max(1,ys[a+1]-ys[a]),0,1);if(a===0)frac=T.MathUtils.clamp(scrollY/Math.max(1,ys[1]+scrollY-anchor),0,1);return (a+frac)/Math.max(1,ys.length-1)}
 let walkP=scrollProgress(),lastP=walkP,stride=0,walkBlend=0;

 // VRoid HairSample_Male (pixiv, CC0), with custom in-place skeletal walk.
 let anime=null,animeBones={},previousTime=0;
 const assetURL='https://raw.githubusercontent.com/madjin/vrm-samples/master/vroid/beta/HairSample_Male.vrm';
 async function loadAnime(){
   const base='https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/';
   const [{GLTFLoader},{VRMLoaderPlugin,VRMUtils}]=await Promise.all([import(base+'loaders/GLTFLoader.js'),import('https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@2.1.2/lib/three-vrm.module.js')]);
   const loader=new GLTFLoader();loader.register(parser=>new VRMLoaderPlugin(parser));
   const gltf=await loader.loadAsync(assetURL),vrm=gltf.userData.vrm;if(!vrm?.humanoid)throw Error('No VRM humanoid');
   VRMUtils.rotateVRM0(vrm);
   const model=vrm.scene;model.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(!Number.isFinite(size.y)||size.y<.1)throw Error('Invalid avatar bounds');
   const scale=1.79/size.y, mount=new T.Group();mount.rotation.y=Math.PI;
   model.scale.multiplyScalar(scale);
   const offset=new T.Group();offset.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);offset.add(model);mount.add(offset);
   model.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=false;o.frustumCulled=false;}});
   for(const name of ['hips','spine','chest','neck','head','leftUpperArm','rightUpperArm','leftLowerArm','rightLowerArm','leftUpperLeg','rightUpperLeg','leftLowerLeg','rightLowerLeg','leftFoot','rightFoot']){const b=vrm.humanoid.getNormalizedBoneNode(name);if(b)animeBones[name]=b;}
   if(!animeBones.leftUpperLeg||!animeBones.rightUpperLeg||!animeBones.leftUpperArm||!animeBones.rightUpperArm)throw Error('Missing leg/arm bones');
   walker.add(mount);anime={vrm,mount};rig.visible=false;document.documentElement.dataset.walkerModel='vrm-anime';dirty=true;
 }
 document.documentElement.dataset.walkerModel='loading';loadAnime().catch(err=>{console.warn('Anime asset unavailable; retaining animated fallback.',err);document.documentElement.dataset.walkerModel='fallback';});
 let pointerX=0,pointerY=0,visible=true,frame=0,dirty=true,last=0;const clock=new T.Clock();
 section.addEventListener('pointermove',e=>{const r=section.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;dirty=true},{passive:true});
 section.addEventListener('pointerleave',()=>{pointerX=pointerY=0;dirty=true});
 function resize(){const w=Math.max(1,world.clientWidth),h=Math.max(1,world.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.9?60:48;camera.updateProjectionMatrix();dirty=true}

 function render(t){
 const target=scrollProgress();walkP=reduce.matches?target:T.MathUtils.lerp(walkP,target,.18);if(Math.abs(walkP-target)<.00005)walkP=target;
 const v=walkPoint(walkP),d=walkCurve.getTangentAt(walkP).normalize(),right=new T.Vector3(-d.z,0,d.x).normalize();
 const delta=(walkP-lastP)*walkCurve.getLength();lastP=walkP;stride+=delta*10.8;walkBlend=reduce.matches?0:T.MathUtils.lerp(walkBlend,Math.min(1,Math.abs(delta)*25),.24);
 walker.position.copy(v);walker.rotation.y=Math.atan2(-d.x,-d.z);rig.position.y=Math.abs(Math.sin(stride))*walkBlend*.038;rig.rotation.z=Math.cos(stride)*walkBlend*.032;
 for(const {sign,hip,knee,shoulder,elbow} of limbs){const phase=stride+(sign===1?Math.PI:0);hip.rotation.x=Math.sin(phase)*.48*walkBlend;knee.rotation.x=Math.max(0,-Math.sin(phase))*.62*walkBlend;shoulder.rotation.x=-Math.sin(phase)*.38*walkBlend;elbow.rotation.x=-.14-.18*walkBlend}

 if(anime){
   const dt=reduce.matches?0:Math.min(.08,Math.max(0,t-previousTime)),p=stride,w=walkBlend;
   const pose=(n,x=0,y=0,z=0)=>{if(animeBones[n])animeBones[n].rotation.set(x,y,z)};
   // Relax the default T pose, then alternate opposing arm and leg swings.
   pose('leftUpperArm',-.40*Math.sin(p)*w,0,-1.37);
   pose('rightUpperArm',.40*Math.sin(p)*w,0,1.37);
   pose('leftLowerArm',-.18-.14*w,0,-.08);
   pose('rightLowerArm',-.18-.14*w,0,.08);
   pose('leftUpperLeg',.48*Math.sin(p)*w,0,.025);
   pose('rightUpperLeg',-.48*Math.sin(p)*w,0,-.025);
   pose('leftLowerLeg',Math.max(0,-Math.sin(p))*.65*w);
   pose('rightLowerLeg',Math.max(0,Math.sin(p))*.65*w);
   pose('leftFoot',-.14*Math.sin(p)*w);pose('rightFoot',.14*Math.sin(p)*w);
   pose('hips',0,.035*Math.cos(p)*w,.025*Math.sin(p)*w);
   pose('spine',.04,-.045*Math.cos(p)*w,-.018*Math.sin(p)*w);
   pose('head',-.025,.02*Math.sin(t*.9),0);
   anime.mount.position.y=Math.abs(Math.sin(p))*w*.034;
   anime.vrm.update(dt);
 }
 previousTime=t;
 shadow.position.set(v.x,v.y+.045,v.z);
 const narrow=camera.aspect<.9,behind=narrow?4.2:4.9,side=narrow?-.65:-2.1;
 camera.position.copy(v).addScaledVector(d,-behind).addScaledVector(right,side+(reduce.matches?0:pointerX*.30));camera.position.y=v.y+(narrow?2.25:2.55)+Math.abs(Math.sin(stride))*walkBlend*.025;
 const look=v.clone().addScaledVector(d,narrow?4.8:6.7).addScaledVector(right,narrow?0:-3.4);look.y=v.y+(narrow?1.85:1.95);camera.lookAt(look);
 sky.position.copy(camera.position);sky.material.uniforms.time.value=t;seaMat.uniforms.time.value=t;beamRig.rotation.y=t*.24+1.2;renderer.render(scene,camera);
 const marker=document.querySelector('.walking-progress-value');if(marker)marker.textContent=Math.round(walkP*100)+'%';document.documentElement.style.setProperty('--walking-progress',walkP.toFixed(4));
 }
 resize();render(0);
 // Keep the original illustration available if the GPU context is lost.
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.documentElement.classList.remove('coast-real-ready','walking-coast-ready');canvas.style.display='none';cancelAnimationFrame(frame)});
 canvas.addEventListener('webglcontextrestored',()=>{canvas.style.display='';document.documentElement.classList.add('coast-real-ready','walking-coast-ready');dirty=true;loop(performance.now())});
 document.documentElement.classList.add('coast-real-ready','walking-coast-ready');
 // Reuse the rendered coastal landscape behind the remaining portfolio without an extra GPU canvas.
 try{const snapshot=canvas.toDataURL('image/webp',.78);if(snapshot.length>5000)document.documentElement.style.setProperty('--coast-real-image','url("'+snapshot+'")')}catch(e){}
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(world);else addEventListener('resize',resize);
 // World persists across all portfolio sections.
 addEventListener('scroll',()=>{dirty=true},{passive:true});
 function loop(now){frame=requestAnimationFrame(loop);if(document.hidden||document.documentElement.classList.contains('entrance-lock'))return;if(reduce.matches&&!dirty)return;if(now-last<1000/(mobile?30:45))return;last=now;dirty=false;render(reduce.matches?0:clock.getElapsedTime())}frame=requestAnimationFrame(loop);
}
