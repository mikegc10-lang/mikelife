/* Hatchback de cinco puertas modelado por código. Es un diseño propio, sin logos ni piezas de ninguna marca. */
import {Scene,PerspectiveCamera,WebGLRenderer,BufferGeometry,Float32BufferAttribute,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,MeshBasicMaterial,CanvasTexture,SRGBColorSpace,ACESFilmicToneMapping,PMREMGenerator,TorusGeometry,CylinderGeometry,BoxGeometry,SphereGeometry,CircleGeometry,PlaneGeometry,Group,Raycaster,Vector2,Vector3,DirectionalLight,Color,DoubleSide,Shape,ShapeGeometry,LatheGeometry} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const L=2.03,EJ=[-1.21,1.34],RR=.315,AR=.365;
const lin=(p,x)=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return p[p.length-1][1]};
const cur=p=>{const n=p.length,m=p.map((q,i)=>i===0?(p[1][1]-q[1])/(p[1][0]-q[0]):i===n-1?(q[1]-p[i-1][1])/(q[0]-p[i-1][0]):(()=>{const a=(q[1]-p[i-1][1])/(q[0]-p[i-1][0]),b=(p[i+1][1]-q[1])/(p[i+1][0]-q[0]);return a*b<=0?0:2*a*b/(a+b)})());return x=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<n;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i],h=b[0]-a[0],t=(x-a[0])/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*m[i-1]+(-2*t3+3*t2)*b[1]+(t3-t2)*h*m[i]}return p[n-1][1]}};
const techo=cur([[-L,.60],[-1.99,.70],[-1.9,.78],[-1.6,.88],[-1.2,.955],[-.98,1.0],[-.62,1.17],[-.22,1.355],[.1,1.43],[.5,1.45],[1.0,1.43],[1.45,1.375],[1.68,1.315],[1.82,1.10],[1.92,.95],[1.985,.82],[L,.66]]);
const piso=cur([[-L,.30],[-1.9,.215],[-1.5,.19],[1.5,.2],[1.9,.28],[L,.36]]);
const ancho=cur([[-L,.60],[-1.985,.70],[-1.88,.79],[-1.65,.865],[-1.2,.89],[0,.885],[1.2,.893],[1.6,.87],[1.86,.80],[1.97,.71],[L,.62]]);
const cintura=x=>Math.min(lin([[-L,.60],[-1.6,.86],[-1,.93],[0,.955],[1.2,1.0],[1.7,1.03],[L,.9]],x),techo(x)-.045);
const S=[0,.1,.16,.30,.44,.52,.80,.88,1];
function seccion(x){
  const t=techo(x),b=piso(x),w=ancho(x),c=cintura(x),k=Math.max(0,Math.min(1,(t-c-.045)/.40)),wr=w*.985+(.565-w*.985)*k,m=(b+c)/2;
  return[[0,b],[w*.86,b],[w*.965,b+.07],[w*1.0,m-.08],[w*1.005,c-.09],[w*.975,c],[wr+(.0),t-.045-.02*k],[wr*.86,t-.008],[0,t+.012*k]];
}
function punto(x,s){
  const q=seccion(x);let i=1;while(i<S.length-1&&s>S[i])i++;const a=S[i-1],b=S[i],h=b-a,t=(s-a)/h,P=j=>q[Math.max(0,Math.min(q.length-1,j))],r=j=>S[Math.max(0,Math.min(S.length-1,j))];
  const f=d=>{const p0=P(i-1)[d],p1=P(i)[d],m0=i-1===0?(p1-p0)/h:(P(i)[d]-P(i-2)[d])/(r(i)-r(i-2)),m1=i===S.length-1?(p1-p0)/h:(P(i+1)[d]-P(i-1)[d])/(r(i+1)-r(i-1)),t2=t*t,t3=t2*t,z=.75;return(2*t3-3*t2+1)*p0+(t3-2*t2+t)*h*m0*z+(-2*t3+3*t2)*p1+(t3-t2)*h*m1*z};
  return[f(0),f(1)];
}
/* u reparte más detalle en los extremos */
const N=260,M=90,us=[...Array(N+1)].map((_,i)=>i/N),xu=u=>{const v=u*2-1;return L*Math.sign(v)*(1-Math.pow(1-Math.abs(v),1.55))},ux=x=>{const v=x/L;return(1+Math.sign(v)*(1-Math.pow(1-Math.abs(v),1/1.55)))/2};
const sy=(x,y)=>{let a=.1,b=.52;for(let i=0;i<24;i++){const m=(a+b)/2;punto(x,m)[1]<y?a=m:b=m}return(a+b)/2};
function carroceria(){
  const v=[],uv=[],ix=[];
  for(const z of[1,-1]){const o=v.length/3;for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=xu(us[i]),s=j/M,[w,y]=punto(x,s);v.push(x,y,z*w);uv.push(us[i],s)}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=o+i*(M+1)+j,b=a+M+1;z>0?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
const TW=4096,TH=2048;
function pinturas(base){
  const mk=()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;return c},col=mk(),orm=mk(),al=mk(),C=col.getContext('2d'),O=orm.getContext('2d'),Al=al.getContext('2d');
  C.fillStyle=base;C.fillRect(0,0,TW,TH);O.fillStyle='rgb(0,70,70)';O.fillRect(0,0,TW,TH);Al.fillStyle='#fff';Al.fillRect(0,0,TW,TH);
  const X=x=>ux(x)*TW,Y=s=>(1-s)*TH,ruta=(c,p)=>{c.beginPath();p.forEach(([x,s],i)=>i?c.lineTo(X(x),Y(s)):c.moveTo(X(x),Y(s)));c.closePath()};
  const suave=(p,n=10)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
  const parte=(p,color,rug,met)=>{const q=suave(p);ruta(C,q);C.fillStyle=color;C.fill();C.lineJoin='round';C.strokeStyle=color;C.lineWidth=14;C.stroke();ruta(O,q);O.fillStyle=O.strokeStyle=`rgb(0,${rug},${met})`;O.lineWidth=14;O.lineJoin='round';O.fill();O.stroke()};
  const linea=(p,w=5,color='rgba(12,12,18,.62)')=>{C.beginPath();p.forEach(([x,s],i)=>i?C.lineTo(X(x),Y(s)):C.moveTo(X(x),Y(s)));C.strokeStyle=color;C.lineWidth=w;C.lineCap='round';C.lineJoin='round';C.stroke()};
  const V='#0b0f14',NG='#101216',vr=14,vm=40;
  /* estribos y parte baja en negro */
  parte([[-L,0],[-L,.13],[-1.6,.125],[1.6,.125],[L,.13],[L,0]],NG,165,0);
  /* parabrisas, medallón y quemacocos */
  parte([[-.93,.895],[-.93,1],[-.27,1],[-.30,.905],[-.62,.89]],V,vr,vm);parte([[1.69,.90],[1.685,1],[1.865,1],[1.875,.89]],V,vr,vm);parte([[0,.93],[0,1],[.95,1],[.95,.93]],'#12161c',30,30);
  /* ventanas laterales */
  parte([[-.60,.555],[-.50,.63],[-.20,.765],[.02,.775],[.02,.555]],V,vr,vm);parte([[.10,.555],[.10,.778],[.62,.775],[.80,.555]],V,vr,vm);parte([[.89,.56],[.72,.765],[1.02,.745],[1.26,.62],[1.24,.575]],V,vr,vm);parte([[-.78,.55],[-.66,.60],[-.66,.55]],V,vr,vm);
  C.strokeStyle='rgba(225,228,235,.95)';C.lineWidth=9;C.beginPath();[[-.82,.536],[.2,.537],[1.28,.548]].forEach(([x,s],i)=>i?C.lineTo(X(x),Y(s)):C.moveTo(X(x),Y(s)));C.stroke();
  /* puertas, cofre, cajuela */
  linea([[-.74,.53],[-.80,.42],[-.80,.2],[-.74,.145],[.04,.145],[.06,.5],[.06,.78]]);linea([[.06,.145],[.80,.145],[.93,.24],[1.0,.40],[.93,.53]]);linea([[-1.84,.60],[-1.5,.64],[-1.02,.70],[-.96,.88],[-.96,1]]);linea([[1.83,.62],[1.86,.40],[1.9,.33],[1.9,.0]],4);
  linea([[-1.5,.435],[-.6,.43],[.6,.44],[1.55,.465]],7,'rgba(0,0,0,.16)');linea([[-.7,.205],[.9,.215]],10,'rgba(0,0,0,.13)');
  for(const x of[-.12,.66])parte([[x-.10,.478],[x-.10,.488],[x+.09,.488],[x+.09,.478]],'#e9e9ee',60,160);linea([[1.28,.40],[1.42,.40],[1.42,.47],[1.28,.47],[1.28,.40]],4);
  /* faros y calaveras */
  parte([[-1.985,.47],[-1.965,.60],[-1.62,.565],[-1.48,.535],[-1.60,.475],[-1.80,.44]],'#1b2129',18,90);C.strokeStyle='#f6fbff';C.lineWidth=16;C.lineCap='round';C.beginPath();[[-1.965,.56],[-1.88,.49],[-1.70,.49],[-1.55,.525]].forEach(([x,s],i)=>i?C.lineTo(X(x),Y(s)):C.moveTo(X(x),Y(s)));C.stroke();
  for(const[x,s]of[[-1.9,.535],[-1.78,.53]]){C.fillStyle='#dfe9f3';C.beginPath();C.ellipse(X(x),Y(s),34,44,0,0,7);C.fill();C.fillStyle='#7d8b99';C.beginPath();C.ellipse(X(x),Y(s),17,22,0,0,7);C.fill()}
  parte([[1.62,.49],[1.66,.60],[1.955,.63],[1.975,.49],[1.86,.455]],'#a80f18',22,30);C.strokeStyle='#ff5a52';C.lineWidth=13;C.beginPath();[[1.67,.515],[1.80,.50],[1.95,.52]].forEach(([x,s],i)=>i?C.lineTo(X(x),Y(s)):C.moveTo(X(x),Y(s)));C.stroke();
  /* salpicaderas: hueco de las llantas */
  for(const e of EJ){const p=[];for(let a=0;a<=72;a++){const t=a/72*Math.PI*2,x=e+Math.cos(t)*AR,y=RR+Math.sin(t)*AR;p.push([x,y<piso(x)+.005?0:sy(x,y)])}const q=p.filter(([,s],i)=>1);for(const[c,f]of[[Al,'#000']]){ruta(c,q);c.fillStyle=f;c.fill()}
    C.beginPath();p.forEach(([x,s],i)=>i?C.lineTo(X(x),Y(s)):C.moveTo(X(x),Y(s)));C.strokeStyle='rgba(10,10,14,.55)';C.lineWidth=10;C.stroke()}
  const t=(c,srgb)=>{const x=new CanvasTexture(c);if(srgb)x.colorSpace=SRGBColorSpace;x.anisotropy=8;return x};return[t(col,1),t(orm),t(al)];
}
function tapa(frente){ // cara delantera o trasera
  const x=frente?-L:L,p=[];for(let j=0;j<=60;j++)p.push(punto(x,j/60));const sh=new Shape();p.forEach(([w,y],i)=>i?sh.lineTo(w,y):sh.moveTo(w,y));for(let i=p.length-1;i>=0;i--)sh.lineTo(-p[i][0],p[i][1]);
  const g=new ShapeGeometry(sh,1);g.rotateY(frente?-Math.PI/2:Math.PI/2);g.translate(x,0,0);const q=g.attributes.position,n=g.attributes.normal;for(let i=0;i<q.count;i++){const v=new Vector3(frente?-1:1,(q.getY(i)-.45)*1.5,q.getZ(i)*1.0).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g;
}
function rin(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#17181c';g.fillRect(0,0,512,512);g.translate(256,256);
  for(let i=0;i<5;i++){g.save();g.rotate(i*Math.PI*2/5);for(const s of[-1,1]){g.beginPath();g.moveTo(s*10,-30);g.lineTo(s*62,-232);g.lineTo(s*96,-222);g.lineTo(s*44,-28);g.closePath();g.fillStyle='#cfd2d8';g.fill();g.lineWidth=3;g.strokeStyle='#f3f4f7';g.stroke()}g.restore()}
  g.beginPath();g.arc(0,0,238,0,7);g.lineWidth=22;g.strokeStyle='#c4c8cf';g.stroke();g.beginPath();g.arc(0,0,50,0,7);g.fillStyle='#b9bdc5';g.fill();g.beginPath();g.arc(0,0,26,0,7);g.fillStyle='#2a2c31';g.fill();
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t;
}
export function monta(cv,{color='#B9BCC2',toca,quieto=false}={}){
  const r=new WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.toneMapping=ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  const sc=new Scene(),cam=new PerspectiveCamera(27,1,.1,40),pm=new PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.03).texture;sc.environment=env;sc.environmentIntensity=.72;const sol=new DirectionalLight('#fff',1.1);sol.position.set(-3,6,4);sc.add(sol);
  const car=new Group(),[mC,mO,mA]=pinturas(color),pin=new MeshPhysicalMaterial({color:'#fff',map:mC,roughnessMap:mO,metalnessMap:mO,roughness:1,metalness:1,alphaMap:mA,alphaTest:.5,clearcoat:1,clearcoatRoughness:.06,side:DoubleSide});car.add(new Mesh(carroceria(),pin));
  const neg=new MeshStandardMaterial({color:'#0e0f12',roughness:.7,metalness:.1}),pl=new MeshStandardMaterial({color:'#0b0c0f',roughness:.95}),cro=new MeshStandardMaterial({color:'#d5d8dd',roughness:.25,metalness:.9}),cap=new MeshPhysicalMaterial({color:new Color(color),roughness:.3,metalness:.25,clearcoat:1,clearcoatRoughness:.06});
  car.add(new Mesh(tapa(1),cap),new Mesh(tapa(0),cap));
  const caja=(w,h,d,x,y,z,m,ry=0,rz=0)=>{const b=new Mesh(new BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.set(0,ry,rz);car.add(b);return b};
  /* parrilla, toma de aire, placas */
  const tr=(a,b,y0,y1,x,m)=>{const s=new Shape();s.moveTo(-a,y0);s.lineTo(a,y0);s.lineTo(b,y1);s.lineTo(-b,y1);s.closePath();const g=new ShapeGeometry(s);g.rotateY(-Math.PI/2);g.translate(x,0,0);car.add(new Mesh(g,m))};
  const mal=document.createElement('canvas');mal.width=256;mal.height=64;const mg=mal.getContext('2d');mg.fillStyle='#08090b';mg.fillRect(0,0,256,64);mg.strokeStyle='#2b2e34';mg.lineWidth=2;for(let i=-64;i<256;i+=9){mg.beginPath();mg.moveTo(i,64);mg.lineTo(i+64,0);mg.moveTo(i+64,64);mg.lineTo(i,0);mg.stroke()}
  tr(.40,.46,.47,.585,-L-.004,new MeshStandardMaterial({color:'#0a0b0d',roughness:.5}));for(let i=0;i<4;i++)caja(.012,.006,.78+.03*i,-L-.008,.485+i*.026,0,cro);tr(.50,.42,.315,.40,-L-.004,new MeshStandardMaterial({color:'#08090b',roughness:.9}));caja(.014,.075,.31,-L-.012,.425,0,new MeshStandardMaterial({color:'#e9e9ea',roughness:.6}));
  caja(.014,.09,.32,L+.008,.52,0,new MeshStandardMaterial({color:'#e9e9ea',roughness:.6}));caja(.02,.05,.9,L-.005,.385,0,neg);
  /* alerón, espejos, limpiador */
  const al=caja(.20,.022,1.02,1.66,1.335,0,cap,0,-.12);al.scale.z=1;for(const z of[1,-1]){const e=new Mesh(new SphereGeometry(.1,24,16),cap);e.scale.set(.75,.62,.95);e.position.set(-.60,1.0,z*.97);car.add(e);caja(.05,.03,.12,-.60,.955,z*.90,neg)}
  /* llantas */
  const tR=rin(),per=[[RR-.09,-.098],[RR-.03,-.105],[RR-.008,-.09],[RR,-.06],[RR,.06],[RR-.008,.09],[RR-.03,.105],[RR-.09,.098]].map(([a,b])=>new Vector2(a,b)),gL=new LatheGeometry(per,56);gL.rotateX(Math.PI/2);const gr=new CircleGeometry(RR-.075,48),mr=new MeshStandardMaterial({map:tR,roughness:.32,metalness:.75}),ru=[];
  for(const x of EJ)for(const z of[1,-1]){const g=new Group();g.add(new Mesh(gL,pl));const f=new Mesh(gr,mr);f.position.z=z*.088;if(z<0)f.rotation.y=Math.PI;g.add(f);g.position.set(x,RR,z*.775);car.add(g);ru.push(g);const h=new Mesh(new CylinderGeometry(AR+.004,AR+.004,.40,40,1,true,Math.PI*.55,Math.PI*.9),new MeshStandardMaterial({color:'#050506',roughness:1,side:DoubleSide}));h.rotation.x=Math.PI/2;h.position.set(x,RR,z*.655);car.add(h)}
  caja(3.5,.02,1.35,0,.215,0,pl);caja(3.6,.52,.92,0,.50,0,pl);
  /* sombra */
  const sv=document.createElement('canvas');sv.width=512;sv.height=256;const sg=sv.getContext('2d'),gd=sg.createRadialGradient(256,128,20,256,128,250);sg.setTransform(1,0,0,.5,0,64);gd.addColorStop(0,'rgba(10,5,25,.62)');gd.addColorStop(.55,'rgba(10,5,25,.40)');gd.addColorStop(1,'rgba(10,5,25,0)');sg.fillStyle=gd;sg.fillRect(0,-128,512,512);const pis=new Mesh(new PlaneGeometry(5.2,3.2),new MeshBasicMaterial({map:new CanvasTexture(sv),transparent:true,depthWrite:false}));pis.rotation.x=-Math.PI/2;pis.position.y=.004;sc.add(pis);
  /* zonas que se tocan */
  const zn=[];const zona=(k,x,y,z,s)=>{const m=new Mesh(new SphereGeometry(s,10,8),new MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.userData.k=k;car.add(m);zn.push(m)};
  for(const x of EJ)for(const z of[.8,-.8])zona('llantas',x,RR,z,.36);zona('servicio',-1.45,.8,0,.62);zona('gasolina',1.35,.78,.8,.22);zona('gasolina',1.35,.78,-.8,.22);zona('papeles',1.95,.6,0,.5);zona('seguro',0,1.0,0,.85);
  sc.add(car);
  let az=-.72,el=.20,vz=quieto?0:.0035,arr=null,vivo=true,mov=0;const tam=()=>{const w=cv.clientWidth||350,h=cv.clientHeight||230;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  const pon=()=>{const d=Math.max(6.4,10.2/cam.aspect);cam.position.set(Math.sin(az)*Math.cos(el)*d,.62+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(0,.62,0)};
  const dib=()=>{if(!vivo)return;if(!arr)az+=vz;pon();r.render(sc,cam);raf=requestAnimationFrame(dib)};let raf=0;
  const ba=e=>{arr=[e.clientX,e.clientY];mov=0;cv.setPointerCapture?.(e.pointerId)},mu=e=>{if(!arr)return;const dx=e.clientX-arr[0],dy=e.clientY-arr[1];mov+=Math.abs(dx)+Math.abs(dy);az-=dx*.009;el=Math.max(.03,Math.min(.75,el+dy*.005));arr=[e.clientX,e.clientY]},su=e=>{if(arr&&mov<8&&toca){const b=cv.getBoundingClientRect(),q=new Raycaster();q.setFromCamera(new Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=q.intersectObjects(zn,false)[0];if(h)toca(h.object.userData.k)}arr=null};
  cv.addEventListener('pointerdown',ba);cv.addEventListener('pointermove',mu);cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',()=>arr=null);const ob=new ResizeObserver(tam);ob.observe(cv);tam();dib();
  return{color(c){const[a,b,d]=pinturas(c);b.dispose();d.dispose();pin.map.dispose();pin.map=a;cap.color.set(c)},gira(a,e){az=a;el=e??el;vz=0;pon();r.render(sc,cam)},fin(){vivo=false;cancelAnimationFrame(raf);ob.disconnect();sc.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){for(const k in m)m[k]?.isTexture&&m[k].dispose();m.dispose()}});env.dispose();pm.dispose();r.dispose();r.forceContextLoss()}};
}
