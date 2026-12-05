import * as T from './vendor/three.module.min.js';

// World units are metres. Positive game Z points toward the relay spires.
export function createRoof(host) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.06;
  const surface=renderer.domElement;surface.className='ar-world';host.prepend(surface);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.045,170);
  scene.fog=new T.FogExp2(0x526c77,.010);scene.add(camera);
  scene.add(new T.HemisphereLight(0xe8f6ff,0x5f5145,2.45));
  const sun=new T.DirectionalLight(0xffdbad,3.4);sun.position.set(-24,35,-11);scene.add(sun);
  const metal=color=>new T.MeshStandardMaterial({color,metalness:.42,roughness:.56});
  const iron=metal(0x343f43), zinc=metal(0x657477), panel=metal(0x465057), amber=metal(0xa46838);
  const enamel=metal(0xc8beb0),glass=metal(0x18262d);
  const glow=color=>new T.MeshBasicMaterial({color});
  const cold=glow(0x8cf8e4),warm=glow(0xffba66);
  const boxG=new T.BoxGeometry(1,1,1),tubeG=new T.CylinderGeometry(1,1,1,14);
  const batches=new Map();
  function add(geo,mat,x,y,z,w,h,d,parent=scene){
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    if(parent!==scene){parent.add(mesh);return mesh;}
    mesh.updateMatrix();const key=geo.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{geo,mat,matrices:[]});
    batches.get(key).matrices.push(mesh.matrix);
  }
  const box=(...args)=>add(boxG,...args), cylinder=(...args)=>add(tubeG,...args);
  const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=512;
  const c=texCanvas.getContext('2d');let seed=13;
  function noise(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  c.fillStyle='#56636a';c.fillRect(0,0,512,512);
  for(let i=0;i<16000;i++){c.fillStyle=noise()>.5?'#d7d6c816':'#080e121b';c.fillRect(noise()*512,noise()*512,noise()*3+.4,noise()*6+.5);}
  c.fillStyle='#242f33';c.fillRect(20,25,46,240);
  for(let y=32;y<254;y+=12){c.fillStyle='#79878a';c.fillRect(24,y,38,3);c.fillStyle='#131d23';c.fillRect(24,y+4,38,5);}
  c.fillStyle='#cfaa67';for(let k=0;k<5;k++){c.fillRect(397+k*15,450,8,28);}
  c.strokeStyle='#232d34';c.lineWidth=4;c.strokeRect(2,2,508,508);
  for(const x of [9,503])for(const y of [9,503]){c.fillStyle='#a2a6a3';c.beginPath();c.arc(x,y,3,0,7);c.fill();}
  const plating=new T.CanvasTexture(texCanvas);plating.wrapS=plating.wrapT=T.RepeatWrapping;plating.repeat.set(12,14);plating.colorSpace=T.SRGBColorSpace;
  const deck=new T.Mesh(new T.PlaneGeometry(34,44),new T.MeshStandardMaterial({map:plating,roughness:.72,metalness:.25}));
  deck.rotation.x=-Math.PI/2;deck.position.z=-13;scene.add(deck);
  // Perimeter gantries, recessed cooling banks and insulated service pipes.
  for(const side of [-1,1]){
    box(iron,side*16,.4,-13,.48,.8,44);
    for(let z=5;z>=-33;z-=4){
      box(zinc,side*16,1,z,.12,2,.14);
      box(amber,side*16,1.95,z,.2,.13,4.1);
      box(panel,side*13,.68,z,2.8,1.35,2.4);
      box(zinc,side*13,1.39,z,2.96,.12,2.55);
      for(let n=0;n<6;n++)box(iron,side*13,1.49,z-.88+n*.35,2.4,.09,.12);
      box(warm,side*11.55,1,z,.04,.09,.46);
    }
    for(const px of [8.5,8.82])box(amber,side*px,.045,-13,.11,.05,39);
    box(iron,side*15,.21,-13,.48,.4,40);
    for(let z=2;z>-34;z-=7){
      cylinder(zinc,side*8.3,.22,z,.4,.44,.4);
      cylinder(iron,side*8.3,.72,z,.19,.7,.19);
      cylinder(cold,side*8.3,1.14,z,.18,.16,.18);
    }
  }
  // Distant city remains visible when looking back across the roof.
  for(let i=0;i<100;i++){
    const a=noise()*Math.PI*2,r=55+noise()*48,h=3+noise()*9;
    const x=Math.cos(a)*r,z=Math.sin(a)*r-8,w=2+noise()*5;
    box(panel,x,h/2-5,z,w,h,w*.8);
    for(let j=0;j<3;j++)box(j===1?amber:zinc,x,h-6-j*2,z+w*.405,w*.73,.16,.02);
  }
  for(const {geo,mat,matrices} of batches.values()){
    const inst=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((m,i)=>inst.setMatrixAt(i,m));scene.add(inst);
  }
  const skyTex=new T.TextureLoader().load('media/relay/arrival.jpg');skyTex.colorSpace=T.SRGBColorSpace;skyTex.wrapS=T.RepeatWrapping;skyTex.repeat.x=3;
  const sky=new T.Mesh(new T.CylinderGeometry(125,125,94,64,1,true),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,color:0xc6dee4}));
  sky.position.y=24;scene.add(sky);
  const rotorG=new T.TorusGeometry(.32,.045,8,20),coreG=new T.IcosahedronGeometry(1,1);
  const drones=Array.from({length:4},()=>{
    const group=new T.Group();scene.add(group);
    add(coreG,enamel,0,0,0,.53,.24,.44,group);
    box(glass,0,.03,.34,.5,.18,.16,group);box(warm,0,.03,.44,.32,.075,.05,group);
    for(const a of [-1,1])for(const b of [-1,1]){
      box(iron,a*.45,0,b*.24,.62,.075,.09,group);
      const ring=add(rotorG,zinc,a*.67,.03,b*.34,1,1,1,group);ring.rotation.x=Math.PI/2;
      box(amber,a*.67,.06,b*.34,.50,.035,.10,group);
    }
    return group;
  });
  const rig=new T.Group();camera.add(rig);
  box(iron,0,0,0,.22,.17,.48,rig);box(enamel,.015,.065,-.07,.23,.12,.34,rig);
  box(amber,-.092,.05,-.12,.045,.12,.28,rig);box(glass,0,.14,-.02,.13,.045,.15,rig);
  for(let i=0;i<4;i++)box(cold,-.038+i*.024,.165,-.01,.014,.006,.08,rig);
  const muzzle=add(tubeG,iron,0,.04,-.28,.07,.13,.07,rig);muzzle.rotation.x=Math.PI/2;
  const lens=add(tubeG,cold,0,.04,-.36,.046,.012,.046,rig);lens.rotation.x=Math.PI/2;
  let w=0,h=0;
  function draw(state){
    const {width,height,x,z,yaw,pitch,time,shot,targets}=state;
    const focal=state.focal;
    if(w!==width||h!==height){
      w=width;h=height;renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    // Off-axis projection keeps the HUD reticle and hit-test in the same coordinates.
    camera.fov=2*Math.atan(h/(2*focal))*180/Math.PI;
    camera.setViewOffset(w,h,0,-pitch*h,w,h);
    camera.position.set(x,1.8,-z);camera.rotation.y=-yaw;
    rig.position.set(Math.min(.27,.18*w/h),-.19,-.58+shot*.10);rig.rotation.set(.08,.24,-.08);
    drones.forEach((g,i)=>{const t=targets[i];g.visible=!t.tagged;g.position.set(t.x+Math.sin(time*.9+i)*.65,t.h+.22*Math.sin(time*1.6+i),-t.z);g.rotation.set(.08*Math.cos(time+i),Math.sin(time*.5+i)*.4,.09*Math.sin(time+i));});
    renderer.render(scene,camera);
  }
  function dispose(){
    const geometries=new Set(),materials=new Set();
    scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());skyTex.dispose();plating.dispose();renderer.dispose();renderer.forceContextLoss();surface.remove();
  }
  return {draw,dispose};
}
