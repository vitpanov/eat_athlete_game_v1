import {cities} from './engine.js'
const D=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
export function project(lat,lon,phi,lambda){
 const f=lat*D,l=(lon-lambda)*D,u=phi*D
 return [500+500*Math.cos(f)*Math.sin(l),500-500*(Math.cos(u)*Math.sin(f)-Math.sin(u)*Math.cos(f)*Math.cos(l)),Math.sin(u)*Math.sin(f)+Math.cos(u)*Math.cos(f)*Math.cos(l)]
}
let texture
function globeTexture(){
 if(!texture)texture=new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img);img.onerror=reject;img.src='/atlas.webp'
 })
 return texture
}
// Orthographic projection. Keep one GPU surface. The lower-resolution CPU path also
// runs in browsers that disable WebGL. Neither renderer needs an external map service.
function renderer(canvas,img){
 const planetSize=()=>canvas.parentElement.clientWidth
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(gl){
  const prog=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,`#version 300 es
   out vec2 xy;
   void main(){
    xy=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
    gl_Position=vec4(xy,0,1);
   }`],[gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   uniform sampler2D earth;
   uniform vec3 view;
   in vec2 xy;
   out vec4 pixel;
   void main(){
    float z=sqrt(max(0.,1.-dot(xy,xy)));
    float phi=asin(clamp(xy.y*view.x+z*view.y,-1.,1.));
    float lon=atan(xy.x,z*view.x-xy.y*view.y);
    vec2 uv=vec2(.5+view.z+lon/6.2831853,.5-phi/3.14159265);
    vec3 surface=texture(earth,uv).rgb;
    float rim=pow(1.-z,3.)*(.74+.45*xy.y);
    pixel=vec4(surface+vec3(.01,.53,1.3)*rim+vec3(.5,1.,1.)*pow(1.-z,15.),1.);
   }`]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
   gl.attachShader(prog,shader)
  }
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Globe')
  gl.useProgram(prog)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)
  const u=gl.getUniformLocation(prog,'view')
  return (phi,lon,fast,d)=>{
   const n=Math.round(Math.min(1536,Math.max(600,planetSize()*devicePixelRatio)))
   if(n!==canvas.width){canvas.width=canvas.height=n;gl.viewport(0,0,n,n)}
   gl.uniform3f(u,Math.cos(phi*D),Math.sin(phi*D),lon/360)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
 const s=document.createElement('canvas'),w=s.width=img.width,h=s.height=img.height
 const c=s.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0)
 const data=new Uint32Array(c.getImageData(0,0,w,h).data.buffer),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 let frame,pix
 return (phi,lon,fast,d)=>{
  const n=fast?316:Math.round(Math.min(1160,d*devicePixelRatio))
  if(n!==canvas.width||!frame){canvas.width=canvas.height=n;frame=ctx.createImageData(n,n);pix=new Uint32Array(frame.data.buffer)}
  const co=Math.cos(phi*D),si=Math.sin(phi*D)
  for(let y=0;y<n;y++){
   let v=1-(2*y+1)/n,f=1-v*v,half=Math.sqrt(f)*n*.5
   for(let x=Math.floor(n/2-half);x<n/2+half;x++){
    let u=(2*x+1)/n-1,z=Math.sqrt(Math.max(0,f-u*u))
    let tx=Math.floor(w*(1.5+lon/360+Math.atan2(u,z*co-v*si)/(2*Math.PI)))%w
    let ty=Math.floor(h*(.5-Math.asin(clamp(v*co+z*si,-1,1))/Math.PI))
    pix[y*n+x]=data[Math.min(h-1,ty)*w+tx]
   }
  }
  ctx.putImageData(frame,0,0)
 }
}
export function attachGlobe(host,best){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let phi=37,lon=64,zoom=1,selected=0,paint,raf,tween,disposed=false,settle,drag=false
 const links=[[0,1,122],[1,2,47],[2,3,36],[3,4,126],[4,5,109],[5,0,208]]
 host.innerHTML='<div class="planet" id="planet"><div class="sphere"><canvas></canvas></div><svg class="routes" viewBox="0 0 1000 1000" fill="none" aria-hidden="true">'+links.map((_,i)=>`<g><path/><circle fill="white" r="3"><animateMotion dur="${5+i*.7}s" repeatCount="indefinite"/></circle></g>`).join('')+
 '<path class="jet" fill="#ffffff" d="M22 0Q20-3 15-3H5L-9-18H-13L-7-3L-16-2L-21-7H-23L-21 0L-23 7H-21L-16 2L-7 3L-13 18H-9L5 3H15Q20 3 22 0"><animateMotion dur="16s" repeatCount="indefinite" rotate="auto" begin="-6s"/></path></svg>'+
 cities.map(({i,name})=>`<button class="pin p${i} ${best[i]?'won':''}" data-city="${i}" aria-label="${name}"><i></i><span>${name}</span></button>`).join('')+'</div>'
 const planet=host.firstElementChild,canvas=host.querySelector('canvas'),pins=[...host.querySelectorAll('.pin')]
 host.tabIndex=0;host.setAttribute('aria-label','Вращай Землю пальцем, мышью или стрелками. Клавиша Home вернёт общий вид.')
 const lines=host.querySelectorAll('g'),jet=host.querySelector('.jet')
 function draw(fast=false){
  if(disposed)return
  lon=((lon+540)%360+360)%360-180
  phi=clamp(phi,-87,87);zoom=clamp(zoom,.64,2)
  planet.style.transform='scale('+zoom+')'
  planet.style.setProperty('--inv',1/zoom)
  const w=host.clientWidth,h=host.clientHeight
  const diameter=w<=820?Math.min(w*.96,h*1.50,730):Math.min(w*(w<=1080?.59:.61),h*1.19)
  planet.style.setProperty('--size',diameter+'px')
  const size=diameter*zoom
  paint?.(phi,lon,fast,size)
  const pts=cities.map(c=>project(c.lat,c.lon,phi,lon))
  const bounds=planet.getBoundingClientRect(),box=host.getBoundingClientRect()
  const mob=box.width<=820
  let used=[]
  const order=[selected,...cities.map(c=>c.i).filter(i=>i!==selected)]
  for(const i of order){
   const [x,y,z]=pts[i],p=pins[i],label=p.lastElementChild
   const left=bounds.left-box.left+x/1000*size,top=bounds.top-box.top+y/1000*size
   const show=z>.06&&left>(mob?5:box.width*.36)&&left<box.width-5&&top>4&&top<box.height-8
   p.hidden=!show
   p.classList.toggle('active',i===selected)
   if(!show)continue
   p.style.left=x/10+'%';p.style.top=y/10+'%'
   if(fast){label.style.visibility=i===selected?'visible':'hidden';continue}
   label.style.visibility='visible';label.style.marginLeft='';label.style.marginTop=''
   const r=label.getBoundingClientRect()
   // Shift a colliding label within the viewport before reluctantly hiding it.
   let l=clamp(r.left,box.left+5,box.right-r.width-5),t=clamp(r.top,box.top+3,box.bottom-r.height-14)
   function intersects(x,y){return used.some(([L,T,R,B])=>x<R&&x+r.width>L&&y<B&&y+r.height>T)}
   if(intersects(l,t)){
    const pos=[[Math.max(box.left+4,l-12),t],[l-14,t],[l+14,t],[l,t+r.height+13],[l,t-r.height-13],[l-28,t],[l+28,t]]
     .find(([x,y])=>x>=box.left+3&&x+r.width<=box.right-3&&y>=box.top+2&&y+r.height<=box.bottom-10&&!intersects(x,y))
    if(!pos){label.style.visibility='hidden';continue}
    l=pos[0];t=pos[1]
   }
   label.style.marginLeft=l-r.left+'px';label.style.marginTop=t-r.top+'px'
   used.push([l-2,t-2,l+r.width+2,t+r.height+2])
  }
  links.forEach(([a,b,h],i)=>{
   const [x,y,z]=pts[a],[v,w,u]=pts[b],line=lines[i],active=selected===a||selected===b
   const path='M'+x+' '+y+' Q'+((x+v)/2+(i===4?72:0))+' '+(Math.min(y,w)-h)+' '+v+' '+w
   const color=active?'#6cffe1':best[a]?'#7effda':'#ffc058'
   line.style.filter=active?'drop-shadow(0 0 4px #25eacd)':'none'
   line.style.opacity=Math.max(0,Math.min(1,z*5,u*5))*(active?1:.8)
   line.firstElementChild.setAttribute('d',path);line.firstElementChild.setAttribute('stroke',color)
   line.firstElementChild.setAttribute('stroke-width',active?'3.5':'2.1')
   line.querySelector('animateMotion').setAttribute('path',path)
   if(i===5){jet.style.opacity=line.style.opacity;jet.firstElementChild.setAttribute('path','M'+v+' '+w+' Q'+(x+v)/2+' '+(Math.min(y,w)-h)+' '+x+' '+y)}
  })
  clearTimeout(settle)
  if(fast)settle=setTimeout(()=>draw(),90)
 }
 function queue(){if(!raf)raf=requestAnimationFrame(()=>{raf=null;draw(true)})}
 function move(toLat,toLon,toZoom,ms=650){
  cancelAnimationFrame(tween)
  const start=performance.now(),a=phi,b=lon,c=zoom,diff=((toLon-b+540)%360)-180
  function loop(t){
   const f=reduced?1:Math.min(1,(t-start)/ms),k=f*f*(3-2*f)
   lon=b+diff*k;phi=a+(toLat-a)*k;zoom=c+(toZoom-c)*k;draw(f<1)
   if(f<1)tween=requestAnimationFrame(loop)
  }
  tween=requestAnimationFrame(loop)
 }
 function focus(i,fly=true){
  selected=i
  if(!fly){draw();return}
  const c=cities[i]
  move(c.lat-(host.clientWidth<=820?5:10),c.lon,Math.max(1.13,zoom))
 }
 const reset=()=>move(37,64,1)
 const pointers=new Map()
 let x,y,sx,sy,distance=0,velocity=0,last=0
 host.onpointerdown=e=>{
  if(e.button!==0)return
  cancelAnimationFrame(tween)
  pointers.set(e.pointerId,e)
  if(pointers.size===1){sx=x=e.clientX;sy=y=e.clientY;drag=false;velocity=0;last=performance.now()}
  else {distance=gap();drag=true}
 }
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 host.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  if(pointers.size>1){let g=gap();if(distance>0)zoom=clamp(zoom*g/distance,.64,2);distance=g;queue();return}
  if(!drag&&Math.hypot(sx-e.clientX,sy-e.clientY)<5)return
  if(!drag){drag=true;host.setPointerCapture(e.pointerId)}
  const a=148/planet.offsetWidth/zoom,t=performance.now()
  velocity=clamp((x-e.clientX)*a*80/Math.max(8,t-last),-25,25)
  lon+=(x-e.clientX)*a;phi+=(e.clientY-y)*a;x=e.clientX;y=e.clientY;last=t;queue()
 }
 host.onpointerleave=e=>{if(!host.hasPointerCapture(e.pointerId)&&e.pointerType==='mouse')release(e)}
 function release(e){
  if(!pointers.delete(e.pointerId))return
  if(pointers.size){const a=[...pointers.values()][0];x=a.clientX;y=a.clientY;velocity=0;return}
  if(drag&&Math.abs(velocity)>1&&performance.now()-last<60&&!reduced)move(phi,lon+velocity,zoom,350)
  if(drag)setTimeout(()=>{if(!pointers.size)drag=false},40)
 }
 host.onpointerup=host.onpointercancel=release
 host.onclick=e=>{if(drag&&e.detail){e.stopPropagation();e.preventDefault()}}
 host.onkeydown=e=>{
  if(e.key==='Home')reset()
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(phi,lon+(e.key==='ArrowLeft'?-22:22),zoom,230)
  else if(e.key==='ArrowUp'||e.key==='ArrowDown')move(phi+(e.key==='ArrowUp'?15:-15),lon,zoom,230)
  else return
  e.preventDefault()
 }
 const obs=new ResizeObserver(()=>draw());obs.observe(host)
 globeTexture().then(img=>{
  if(disposed)return
  try{paint=renderer(canvas,img)}catch{const c=document.createElement('canvas');canvas.replaceWith(c);c.getContext('2d');paint=renderer(c,img)}
  draw()
 }).catch(()=>{planet.classList.add('still');host.inert=false})
 return {focus,reset,scale:d=>move(phi,lon,clamp(zoom+d,.64,2),260),destroy:()=>{
  disposed=true;cancelAnimationFrame(tween);cancelAnimationFrame(raf);clearTimeout(settle);obs.disconnect()
  canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
 }}
}
