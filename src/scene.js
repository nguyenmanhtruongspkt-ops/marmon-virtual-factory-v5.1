import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {STAGES} from './simulation.js';
export function createScene(canvas,onSelect){const scene=new THREE.Scene();scene.background=new THREE.Color('#b7d6e4');scene.fog=new THREE.Fog('#b7d6e4',95,200);
 const camera=new THREE.PerspectiveCamera(46,1,.1,300);camera.position.set(48,46,56);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;orbit.maxPolarAngle=Math.PI/2.05;orbit.minDistance=15;orbit.maxDistance=110;orbit.target.set(0,0,0);
 scene.add(new THREE.HemisphereLight('#ffffff','#7895a0',2.2));const sun=new THREE.DirectionalLight('#ffffff',2.1);sun.position.set(30,50,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
 const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness:.65,metalness});
 function box(x,y,z,w,h,d,color,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
 box(0,-.4,0,86,.7,72,'#8b9d9b',false);box(0,.03,0,60,.12,44,'#dbe5e5',false);box(0,.02,29,84,.12,8,'#556879',false);
 for(let x=-36;x<40;x+=7)box(x,.09,29,3,.03,.18,'#f9d96a',false);
 const walls=[box(-30,2,0,.45,4,44,'#dce8ee'),box(30,2,0,.45,4,44,'#dce8ee'),box(0,2,-22,60,4,.45,'#dce8ee'),box(0,2,22,60,4,.45,'#dce8ee')];
 for(let x=-24;x<=24;x+=8)box(x,2.8,-21.7,5,1.6,.1,'#86b6cb',false);
 const zones=[],tokens=[];const palette=['#1e8395','#2d687f','#3a7393','#9b7850','#7e6399','#2f8e7d','#4f7896','#63876b'];
 STAGES.forEach((name,i)=>{const col=i%4,row=Math.floor(i/4),x=-21+col*14,z=-11+row*21;box(x,.12,z,12,.22,15,'#b9cbd2',false);const body=box(x,1.3,z,8.5,2.2,8.2,palette[i]);body.userData.zone=i;zones.push(body);box(x,2.65,z,7.8,.45,7.3,'#e0e8ef');for(let j=-1;j<=1;j++)box(x+j*2,2.95,z-1.1,1.3,.45,2,'#4e6170');box(x,.8,z+5,9,.35,1.1,'#516e79');const token=box(x-3,1.2,z+5,.7,.65,.7,'#f2b34e');tokens.push({obj:token,x,z:z+5});});
 box(-35,1.8,-7,8,3.5,13,'#e6eef1');box(-35,3.8,-7,8.5,.4,13.5,'#356079');
 for(let j=0;j<6;j++){const z=-17+j*7;box(35,.9,z,.8,1.8,.8,'#795b40');const tree=new THREE.Mesh(new THREE.IcosahedronGeometry(2,1),mat('#3e9168'));tree.position.set(35,3,z);scene.add(tree);}
 for(let j=0;j<4;j++){const x=-23+j*15;box(x,1,35,6,2.1,3.2,'#cbd9df');box(x,2,36,3,1.2,2,'#607f9d');}
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;canvas.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY});canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(zones);if(hit.length)onSelect(hit[0].object.userData.zone);});
 function view(type){const p=type==='top'?[0,78,.01]:type==='front'?[0,23,70]:[48,46,56];camera.position.set(...p);orbit.target.set(0,0,0);orbit.update();}
 let motion=true,wallVisible=true;function toggleWalls(){wallVisible=!wallVisible;walls.forEach(w=>w.visible=wallVisible);}
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(canvas);resize();
 let frame=0;function render(){requestAnimationFrame(render);frame++;orbit.update();if(motion)tokens.forEach((t,i)=>t.obj.position.x=t.x-3+((frame*.018+i*.7)%6));renderer.render(scene,camera);}render();
 function update(s){zones.forEach((mesh,i)=>{const m=s.machines[i],wip=s.queues[i].length;mesh.material.color.set(m.down?'#c8464c':wip>35?'#d9a43f':palette[i]);});}
 return {update,view,toggleWalls,toggleMotion:()=>motion=!motion};}
