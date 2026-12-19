async function loadFile(file){
 const r=await fetch(file)
 if(!r.ok)throw Error(file+' '+r.status)
 return file.endsWith('.json')?r.json():r.arrayBuffer()
}
async function init(){
 const [DATA,DEM,BLOCK]=await Promise.all(['city.json','ground.bin','blocks.bin'].map(loadFile))
 const TILES=['all.webp','core.webp']
const $=id=>document.getElementById(id),T=THREE,{grid:[gx,gz],pts,dists}=DATA, PI=Math.PI, clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),mix=(a,b,r)=>a+(b-a)*r
function unpack(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const elev=new Uint16Array(DEM),nx=gx.length,nz=gz.length
function cell(arr,x){let i=0,j=arr.length-1;while(j-i>1){let m=(i+j)>>1;if(arr[m]>x)j=m;else i=m}return [i,clamp((x-arr[i])/(arr[j]-arr[i]),0,1)]}
function alt(x,z){const [i,u]=cell(gx,x),[j,v]=cell(gz,z),k=j*nx+i;return mix(mix(elev[k],elev[k+1],u),mix(elev[k+nx],elev[k+nx+1],u),v)/10000}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.025,400),ray=new T.Raycaster(),map=$('view'),overlay=$('marks'),ctx=overlay.getContext('2d')
let R=null
try{R=new T.WebGLRenderer({canvas:map,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})}catch(e){document.body.classList.add('fallback')}
let mobile=matchMedia('(max-width:820px)').matches
let W,H,dpr,dirty=1,flight=null,mode='poi',selected=null,night=true,exag=3.4,build=true,unknown=true,water=true,road=true,places=true,food=true,strict=false,border=false,annotations=true,zone='',hover=null,rotate=false,auto=false,stops=[],hits=[],pointer=[],rAF,focusNow='',clusters=[],points=[],curves=[],range=.5,ready=false,white=0
const view={x:-.35,z:-.68,dist:mobile?23:14.6,angle:-.245,pitch:.485}
const v3=new T.Vector3()
const U={gain:{value:exag},sun:{value:0},tm:{value:0},wet:{value:1},roads:{value:1},far:{value:view.dist},showLow:{value:1},allMap:{value:null},coreMap:{value:null},density:{value:0}}
const header=`uniform float sun,tm,wet,roads,gain,far,showLow,density;
 varying vec3 wp;
 float noise2(vec2 q){vec3 r=fract(q.xyx*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
 vec3 haze(vec3 c){
 float depth=distance(cameraPosition,wp)/far;
 float mist=.72*smoothstep(.95,1.8,depth)+.32*smoothstep(1.15,2.15,depth);
 vec3 fog=mix(vec3(.083,.196,.245),vec3(.88,.91,.863),sun);
 vec3 shade=mix(c*(1.-density*.27),fog,clamp(mist,0.,1.));
 float edge=smoothstep(0.,12.,min(60.-abs(wp.x),min(96.-wp.z,wp.z+80.)));
 return mix(mix(vec3(.08,.19,.24),vec3(.87,.902,.86),sun),shade,edge);
 }`
function initLand(){
 const p=new Float32Array(nx*nz*3),idx=new Uint32Array((nx-1)*(nz-1)*6)
 let j=0
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
  let k=z*nx+x;p[3*k]=gx[x];p[3*k+1]=elev[k]/10000;p[3*k+2]=gz[z]
  if(x>0&&z>0){idx[j++]=k-nx-1;idx[j++]=k-1;idx[j++]=k;idx[j++]=k;idx[j++]=k-nx;idx[j++]=k-nx-1}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(p,3));geom.setIndex(new T.BufferAttribute(idx,1))
 const mat=new T.ShaderMaterial({uniforms:U,vertexShader:header+`
 varying float h;
 void main(){h=position.y;wp=position;wp.y*=gain;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:header+`
 varying float h;
 uniform sampler2D coreMap,allMap;
 void main(){
 vec2 uv=wp.xz;
 vec4 a=texture2D(allMap,(uv+vec2(60.,80.))/vec2(120.,180.));
 vec4 b=texture2D(coreMap,uv/32.+.5);
 vec4 data=mix(b,a,smoothstep(15.1,16.,max(abs(uv.x),abs(uv.y))));
 float slope=(data.r-.46)*1.85,green=1.-smoothstep(.26,.56,data.a),blocks=smoothstep(.6,.95,data.a);
 float hill=smoothstep(.017,.24,h),mount=smoothstep(.06,.45,h);
 float tree=clamp(green*.76+hill,0.,1.);
 float grain=noise2(floor(uv*85.))-.5;
 float band=1.-smoothstep(.0,.07,abs(fract(h*25.)-.5));
 vec3 jade=mix(vec3(.053,.122,.162),vec3(.08,.304,.291),tree)+vec3(.19,.18,.105)*mount;
 vec3 ink=mix(vec3(.72,.74,.68),vec3(.265,.49,.393),tree)+vec3(.14,.155,.085)*mount;
 vec3 c=mix(jade,ink,sun);
 c+=slope*mix(vec3(.13,.23,.22),vec3(.29,.31,.30),sun)+grain*(.028+.052*tree)+vec3(.08,.13,.12)*hill*band;
 c+=blocks*mix(vec3(.105,.113,.14),vec3(-.13,-.126,-.096),sun);
 float w=wet*smoothstep(.18,.69,data.g);
 float rim=wet*max(0.,1.-abs(data.g-.57)*2.1);
 float waves=.5+.5*sin(uv.x*36.+uv.y*210.+2.*sin(uv.x*19.+uv.y*31.)+tm*1.45);
 vec3 river=mix(vec3(.027,.286,.37),vec3(.13,.48,.564),sun);
 river+=vec3(.12,.22,.22)*(1.-smoothstep(.7,1.05,data.g));
 river+=vec3(.024,.062,.07)*(waves*.64+grain+sin(uv.y*4.8+uv.x*1.6)*.27);
 c=mix(c,river,w);c+=rim*vec3(.104,.252,.246);
 float r=data.b*roads*.78;
 c=mix(c, mix(vec3(1.,.71,.34),vec3(.995,.944,.784),sun),smoothstep(.05,.98,r)*(.74-.27*w));
 c+=r*mix(vec3(.215,.122,.032),vec3(.06,.052,.028),sun);
 gl_FragColor=vec4(haze(max(vec3(.01),c)),1.);
 }`})
 const tile=new T.Mesh(geom,mat);tile.frustumCulled=false;scene.add(tile)
}
const buildingMat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:header+`
attribute vec4 facade; varying vec4 f;varying float amt;
void main(){ f=facade;wp=position;float base=f.x;
 amt=clamp((38.-far)/16.,0.,1.)*(f.w<0.?showLow:1.);
 wp.y=base*gain+(wp.y-base)*amt*min(3.25,.23+.77*gain);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`,fragmentShader:header+`
 varying vec4 f;varying float amt;
 void main(){
 if(amt<.05)discard;
 float seed=abs(f.w),roof=step(1.1,f.y),side=clamp(f.y,0.,1.);
 vec3 cold=mix(vec3(.086,.162,.205),vec3(.27,.419,.478),side)*(.79+.27*seed);
 vec3 warm=mix(vec3(.31,.37,.40),vec3(.875,.82,.706),side);
 vec3 c=mix(cold,warm,sun)*(.58+.52*f.z);
 if(roof>.5){c=mix(vec3(.305,.452,.487)+.085*seed,vec3(.925,.893,.775)+seed*.055,sun);}
 else if(far<28.){
 vec2 uv=vec2((wp.x+wp.z)*232.+seed*357.,(wp.y-gain*f.x)*151.);
 float v=noise2(floor(uv));
 float rect=smoothstep(.10,.22,fract(uv.x))*(1.-smoothstep(.79,.9,fract(uv.x)))*smoothstep(.12,.34,fract(uv.y))*(1.-smoothstep(.63,.87,fract(uv.y)));
 float light=step(.78+seed*.105,v)*rect;
 c+=mix(vec3(1.,.57,.21)*light,-vec3(.15)*rect,sun);
 c+=vec3(.05,.11,.14)*smoothstep(.96,1.,f.z);
 }
 gl_FragColor=vec4(haze(c),1.);}`})
const blocks=[]
function collect(){
 const a=new Uint8Array(BLOCK),r=new DataView(a.buffer),bins=new Map()
 for(let i=0;i<a.length;){
 let n=a[i],x=r.getInt32(i+2,true)*.001,z=r.getInt32(i+6,true)*.001,key=Math.floor(x/2)+','+Math.floor(z/2)
 if(!bins.has(key))bins.set(key,{x:Math.floor(x/2)*2+1,z:Math.floor(z/2)*2+1,items:[]})
 bins.get(key).items.push(i);i+=14+(n-1)*4}
 blocks.push(...bins.values())
 return function(batch){
 let pos=[],attrs=[],ix=[]
 for(const i of batch.items){
 let n=a[i],type=a[i+1],x=r.getInt32(i+2,true),z=r.getInt32(i+6,true),h=r.getUint16(i+10,true)*.0001,base=r.getUint16(i+12,true)*.0001
 let seed=(.01+((i*13)%211)/220)*(type?1:-1),ring=[new T.Vector2(x*.001,z*.001)]
 for(let j=0;j<n-1;j++)ring.push(new T.Vector2((x+r.getInt16(i+14+4*j,true))*.001,(z+r.getInt16(i+16+4*j,true))*.001))
 let idx=pos.length/3,roof=base+h,bot=base-.009
 for(let p of ring){pos.push(p.x,roof,p.y);attrs.push(base,1.5,1,seed)}
 for(let face of T.ShapeUtils.triangulateShape(ring,[]))ix.push(idx+face[0],idx+face[1],idx+face[2])
 let sign=T.ShapeUtils.isClockWise(ring)?1:-1
 for(let j=0;j<ring.length;j++){
 let p=ring[j],q=ring[(j+1)%ring.length],dx=q.x-p.x,dz=q.y-p.y
 let br=.49+.47*sign*(.85*dz-.5*dx)/(Math.hypot(dx,dz)||1)
 let m=pos.length/3;pos.push(p.x,bot,p.y,q.x,bot,q.y,q.x,roof,q.y,p.x,roof,p.y)
 attrs.push(base,br,0,seed,base,br,0,seed,base,br,1,seed,base,br,1,seed)
 ix.push(m,m+1,m+2,m,m+2,m+3)
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('facade',new T.Float32BufferAttribute(attrs,4));geo.setIndex(ix)
 let model=new T.Mesh(geo,buildingMat);batch.mesh=model;scene.add(model);dirty=1
 }}
let construct,loading=false
function visibility(){
 if(!R||!construct)return
 let next=null,near=1e5
 for(let b of blocks){
 let d=Math.hypot(b.x-view.x,b.z-view.z),show=build&&view.dist<37&&d<view.dist*.94+1.85
 if(b.mesh)b.mesh.visible=show
 else if(show&&d<near){near=d;next=b}}
 if(next&&!loading){
 loading=true;setTimeout(()=>{construct(next);loading=false;visibility()},12)
 }}
function project(x,z,y=0){
 let q=v3.set(x,alt(x,z)*exag+y,z).project(cam)
 return q.z<1&&q.z>-1?[(q.x+1)*W/2,(1-q.y)*H/2]:[-1e5,-1e5]
}
function setup(){
 const {angle:a,dist:d,pitch:b,x,z}=view,h=alt(x,z)*exag
 cam.position.set(x+d*Math.sin(a)*Math.cos(b),h+d*Math.sin(b),z+d*Math.cos(a)*Math.cos(b))
 if(R&&W<=820&&panel==='detail')cam.setViewOffset(W,H,0,H*.121,W,H);
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.near=Math.max(d*.002,.0008);cam.far=Math.max(d*3,65);cam.updateProjectionMatrix()
 cam.lookAt(x,h,z);cam.updateMatrixWorld()
 U.far.value=d;U.gain.value=exag;U.roads.value=+road;U.wet.value=+water;U.showLow.value=+unknown;U.density.value=mode==='hex'?1:0
 $('north').style.transform='rotate('+(-a)+'rad)'
}
function resize(){W=innerWidth;H=innerHeight;mobile=W<=820;dpr=Math.min(devicePixelRatio,1.65);cam.aspect=W/H
 if(R){R.setPixelRatio(Math.min(devicePixelRatio,1.4));R.setSize(W,H,false)}
 overlay.width=W*dpr;overlay.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=1}
const icons={
 map:'M3 8 12 3 21 8 12 13Z M3 12l9 5 9-5 M3 16l9 5 9-5',
 hex:'M12 2 21 7v10l-9 5-9-5V7Z M3 7l9 5 9-5M12 12v10',
 link:'M6 7a3 3 0 1 0 0 .01M21 6a3 3 0 1 0 0 .01M15 19a3 3 0 1 0 0 .01M6 7l9-1M5 9l5 7M17 9l-4 7',
 search:'M17 10a7 7 0 1 0 0 .1M15 15l6 6',sun:'M17 12a5 5 0 1 0 0 .1M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M19.5 14A9 9 0 0 1 10 4a9 9 0 1 0 9.5 10Z',full:'M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6',
 info:'M22 12a10 10 0 1 0 0 .1M12 11v6m0-10v.5',
 settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9M12 6a2 2 0 1 0 0 .01M18 12a2 2 0 1 0 0 .01M12 18a2 2 0 1 0 0 .01',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',home:'M3 11l9-8 9 8m-16-1v10h14V10M10 20v-6h4v6',tilt:'M3 16l6-9h9l3 9H3Z M7 20h10',orbit:'M7 6A9 7 0 1 1 4 16M7 2v5H2',fly:'M5 4l15 8-15 8z',stop:'M6 5v14m12 0V5'}
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'}
const btn=(i,n,t)=>'<button id="'+i+'" class="icon glass" aria-label="'+t+'" title="'+t+'">'+icon(n)+'</button>'
const modes=[['poi','城市沙盘','map'],['hex','资源集聚','hex'],['pair','景食关联','link']]
const views=[
 ['全市',0,8,225,0,1.49,'M4 23l7-15 10 3 10-7 11 4-5 16-11-3-11 5zM21 11l-6 15m16-22-5 17'],
 ['主城',view.x,view.z,view.dist,view.angle,view.pitch,'M2 25h44M6 25V13h7v12m2 0V6l7-3v22m2 0V10h8v15m2 0V15h8v10M18 9v4m10 1v4'],
 ['长江',-5.1,-6.9,10,.65,.43,'M2 17h44M9 24V4h4v20M34 24V4h4v20M2 15l7-9m4 0q10 17 21 0m4 0 8 9M2 25q6-3 12 0t12 0 12 0 8 0'],
 ['新街口',0,-1.03,3.8,.38,.43,'M2 25h44M7 25V11h7v14m3 0V9h5V5h5v4h4v16M25 5V1m9 24V14h7v11M21 14h6m-6 4h6'],
 ['钟山',5.8,-2.2,7.5,-.48,.5,'M2 24 15 8l6 7L29 3l17 21H2ZM22 24 33 9m-22 4 5 1 2-2M11 5a3 3 0 1 0 0 .1'],
 ['秦淮',.46,2.19,3.1,.68,.65,'M1 21h10q12-16 25 0h11M7 19v-7h32v7M3 9q15 0 21-7 6 7 21 7L40 12H8ZM2 26q6-3 12 0t12 0 12 0 8 0'],
 ['报恩寺',-.2063,3.1928,2.8,-.52,.54,'M24 1v4m-12 5 12-5 12 5H12Zm5 1v3l-7 3h28l-7-3v-3M16 18v3l-8 3h32l-8-3v-3M15 25v2h18v-2']]
const isF=p=>p.i[0]==='F',byId=Object.fromEntries(pts.map(p=>[p.i,p])),dist=(a,b)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])
const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
$('switch').innerHTML=modes.map(([k,t,i])=>'<button data-mode="'+k+'">'+icon(i)+t+'</button>').join('')
$('tools').innerHTML='<button class="glass caps" id="find" title="查找地点" aria-label="查找地点">'+icon('search')+'<span>查找地点</span></button>'+btn('day','sun','切换昼夜')+btn('full','full','全屏')+btn('help','info','操作与数据说明')
$('right').innerHTML='<button id="compass" class="glass icon" aria-label="朝北" title="朝北"><div id="north">N<svg viewBox="0 0 24 24"><path d="M12 1 5 21l7-5 7 5z"/><path fill="currentColor" d="M12 1 5 21l7-5z"/></svg></div></button><div class="glass stack">'+btn('plus','plus','放大')+btn('minus','minus','缩小')+'</div><div class="glass stack">'+btn('tilt','tilt','切换俯视与倾斜')+btn('orbit','orbit','环绕观察')+btn('home','home','回到主城并重置筛选')+'</div>'
$('right').querySelectorAll('.stack .icon').forEach(a=>a.classList.remove('glass'))
$('filterMore').innerHTML=icon('settings')+'<span>图层与高度</span><span>›</span>'
$('scenes').innerHTML=views.map(([name,,,,,,path],i)=>'<button data-v="'+i+'"><svg viewBox="0 0 48 29"><path d="'+path+'"/></svg>'+name+'</button>').join('')
Object.keys(dists).forEach(d=>$('areas').add(new Option(d,d)))
let panel='',timer,seq=0,slot=1,tipTimer,animUntil=0,last=0,prevSearch='',panelPts=[],hexSize=.55,mesh=null,flat=false,flightClock=0
const box=$('box'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function tip(t,d=3400){clearTimeout(tipTimer);$('hint').textContent=t;$('hint').hidden=false;tipTimer=setTimeout(()=>$('hint').hidden=true,d)}
function close(){box.hidden=true;panel='';hover=null;$('hover').hidden=true;dirty=1}
function panelHTML(id,t,body){
 panel=id;box.hidden=false;box.scrollTop=0;box.innerHTML='<div class="row between"><span class="over">'+t+'</span><button class="x" aria-label="关闭">×</button></div>'+body;box.querySelector('.x').onclick=()=>{if(panel==='detail')selected=null;close()};dirty=1
}
function list(q,withDist=false){return q.map(p=>'<button class="item" data-id="'+p.i+'"><i class="pin '+(isF(p)?'eat':'')+'"></i><span class="name">'+esc(p.n)+'</span><small>'+(withDist?Math.round(dist(selected,p)*1000)+' m':p.d)+'</small></button>').join('')||'<p>没有匹配的样本</p>'}
box.onclick=e=>{let p=e.target.closest('[data-id]');if(p)choose(byId[p.dataset.id])}
function search(){
 stop();panelHTML('find','按名称或编号查找','<input id="search" aria-label="输入地点名称或编号" placeholder="夫子庙、汤包、P010…"><div id="total" class="muted"></div><div id="result"></div>')
 let s=$('search');s.value=prevSearch;s.oninput=()=>{prevSearch=s.value.trim().toLowerCase();let v=points.filter(p=>(p.n+p.i+p.a+p.typ+p.cat).toLowerCase().includes(prevSearch));$('total').textContent='当前筛选中有 '+v.length+' 条结果';$('result').innerHTML=list(v)}
 s.onkeydown=e=>{if(e.key==='Enter')$('result').querySelector('button')?.click()};s.oninput();s.focus();s.select()
}
function nearby(r){return points.filter(p=>isF(p)!==isF(selected)&&dist(p,selected)<=r).sort((p,q)=>dist(selected,p)-dist(selected,q))}
function detail(){
 if(!selected)return
 let p=selected,items=nearby(range),f=isF(p)
 panelHTML('detail',p.i+'　'+p.d+' · '+(f?'美食门店':'景点代表点'),'<h2>'+esc(p.n)+'</h2><p>'+esc([p.typ,p.a].filter(Boolean).join(' · '))+'</p><div class="muted">'+p.s+'　<a href="'+esc(p.u)+'" target="_blank" rel="noopener">坐标来源 ↗</a><br>WGS84　'+p.lng.toFixed(5)+'，'+p.lat.toFixed(5)+'</div>'+(p.low?'<p style="color:var(--gold)">仅作街区参考，门牌或分店仍待核实。</p>':'')+(p.i==='P010'?'<button id="enter" class="action">进入「一塔三时」 · 3D 漫游 ↗</button>':'')+'<h3>附近'+(f?'景点':'门店')+'　'+items.length+'</h3><div class="chips"><button data-r=".5">500 米</button><button data-r="1">1 公里</button></div><p>按当前筛选估算直线距离，步行需另查路线。</p>'+list(items,true))
 box.querySelectorAll('[data-r]').forEach(b=>{b.classList.toggle('on',+b.dataset.r===range);b.onclick=()=>{range=+b.dataset.r;detail();if(view.dist<range*3.8)go({dist:range*4});dirty=1}})
 if($('enter'))$('enter').onclick=()=>{stop();$('temple').hidden=false;$('inside').src='./temple.html'}
}
$('leave').onclick=()=>{$('temple').hidden=true;$('inside').src='about:blank';dirty=1}
function choose(p){
 stop();if(!points.includes(p)){zone='';strict=false;food=places=true;update()}
 if(mode==='hex')mode='poi'
 selected=p;slot=p.i==='P010'?6:-1;update();detail()
 go({x:p.p[0],z:p.p[1],pitch:.76,dist:(mobile?5.7:4.3)*Math.max(.74,range),angle:view.angle},930)
}
function settings(){
 panelHTML('layers','图层与高度','<h2>山水与街巷</h2>'+[['build','建筑轮廓',build],['unknown','显示地表差值估高建筑',unknown],['water','水系',water],['road','路网',road],['border','区县边界',border],['labels','地标文字',annotations],['strict','排除街区参考点',strict]].map(([k,t,v])=>'<label>'+t+'<input type="checkbox" data-layer="'+k+'" '+(v?'checked':'')+'></label>').join('')+'<label>纵向倍率 <span id="ratio">'+exag+'×</span><input type="range" min="1" max="5" step=".1" id="factor" value="'+exag+'"></label><p>1× 还原等比地形和建筑。默认地形放大 3.4 倍，建筑约 2.85 倍。远景自动隐藏建筑体块。原始高度与按层估算建筑在关闭地表估高后保留。</p>')
 box.querySelectorAll('input[data-layer]').forEach(el=>el.onchange=()=>{let c=el.checked;switch(el.dataset.layer){case'build':build=c;break;case'unknown':unknown=c;break;case'water':water=c;break;case'road':road=c;break;case'border':border=c;break;case'labels':annotations=c;break;case'strict':strict=c;break}update()})
 $('factor').oninput=e=>{exag=+e.target.value;$('ratio').textContent=exag+'×';if(mode==='hex')makeHex();dirty=1}
}
function info(){panelHTML('info','金陵四景　 /　南京专题','<h2>如何读这张图</h2><p>拖动平移，滚轮缩放。右键或按住 Shift 拖动可旋转和改变俯角。双指缩放、转动或同向上下滑动。双击空白处放大，按 Esc 收起面板。</p><h3>397 个文旅样本</h3><p>195 个景点代表点，202 家去重门店，含 7 个街区参考点。来自高德、点评与携程，核查于 2026 年 12 月。计数随筛选变化，不代表南京全部商户或客流。坐标统一至近似 WGS84，按南京局部平面投影展示。</p><p>沙盘按屏幕距离合并密集点，点击可展开。资源集聚以固定六边形统计样本。景食关联围绕选中地点显示异类样本，连线表示直线邻近，不表示步行可达。</p><h3>地形、水系与建筑</h3><p>Copernicus GLO-30 地表模型经平滑去峰，仍包含地物。OSM 江苏快照提供水面、河线和桥梁，河线宽度示意。道路及建筑来自 Overture Maps 2026-12-16.0。场景选取主城及样本附近的 99,862 个轮廓，随视距加载。其中 10,095 个有高度字段，1,970 个按每层 3.2 米估算，87,797 个用地表与局部低值差近似。灯光、窗格与配色为视觉设计。</p><p>三维作品　闫石　·　课堂展示版</p><details><summary>数据署名与许可</summary>'+$('license').innerHTML+'</details>')}
function setScene(i,manual=true){
 $('hint').hidden=true;if(manual)stop();slot=i;close();selected=null;zone='';$('areas').value='';mode='poi';let [,x,z,dist,angle,pitch]=views[i]
 if(i===0){dist=Math.max(316,147*H/W);z=mobile?1:18;pitch=1.565}
 else if(i!==1&&mobile)dist*=1.42
 if(i===6){selected=byId.P010;mode='pair';places=food=true;range=1}
 update();go({x,z,dist,angle,pitch},manual?1050:2400)
 if(selected&&manual)detail()
}
function stop(){auto=rotate=false;clearTimeout(timer);$('orbit').classList.remove('active');$('fly').innerHTML=icon('fly')+'<span>城市巡航</span>';$('fly').title='城市巡航';$('fly').setAttribute('aria-label','城市巡航')}
function go(next,ms=620){
 let to={...view,...next},v={...view}
 to.dist=clamp(to.dist,.95,450);to.x=clamp(to.x,-49,48);to.z=clamp(to.z,-61,85);to.pitch=clamp(to.pitch,.31,1.567)
 to.angle=v.angle+Math.atan2(Math.sin(to.angle-v.angle),Math.cos(to.angle-v.angle))
 flight={v,to,ms:reduce?1:ms,t:performance.now(),rise:Math.hypot(to.x-v.x,to.z-v.z)*.32};dirty=1
}
const compare=$('compare')
compare.onclick=e=>{let b=e.target.closest('[data-zone]');if(b){$('areas').value=b.dataset.zone;$('areas').dispatchEvent(new Event('change'))}}
function rankDistricts(){
 const rows=Object.keys(dists).map(d=>{let a=points.filter(p=>p.d===d),m=a.filter(isF).length;return {d,n:a.length,f:m,s:a.length-m}}).sort((a,b)=>b.n-a.n)
 const k=100/Math.max(1,rows[0].n)
 compare.innerHTML='<div class="row between"><span class="over">区县样本分布</span><span>'+points.length+' 条</span></div><div class="parts"><span><i class="pin"></i>景点</span><span><i class="pin eat"></i>门店</span></div>'+rows.map(({d,n,f,s})=>'<button data-zone="'+d+'" title="'+d+' · 景点 '+s+' · 门店 '+f+'">'+d+'<span><i style="width:'+s*k+'%;background:var(--teal)"></i><i style="width:'+f*k+'%;background:var(--peach)"></i></span><b>'+n+'</b></button>').join('')+'<small>选择区县，查看区内样本分布 ↗</small>'
}
function update(){
 points=pts.filter(p=>(!zone||zone===p.d)&&(isF(p)?food:places)&&(!strict||!p.low));if(selected&&!points.includes(selected)){selected=null;if(panel==='detail')close()}
 let n=points.filter(isF).length
 $('np').textContent=points.length-n;$('nf').textContent=n;$('number').textContent=points.length
 $('areas').value=zone;$('playF').classList.toggle('off',!food);$('playP').classList.toggle('off',!places)
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',mode===b.dataset.mode))
 document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',+b.dataset.v===slot))
 if(panel==='group')close();if(panel==='detail'&&selected)detail();if(panel==='find')search()
 $('legend').hidden=mode!=='hex'
 if(slot===0)rankDistricts();makeHex();dirty=1
}
$('switch').onclick=e=>{
 let k=e.target.closest('[data-mode]')?.dataset.mode;if(!k)return
 stop();close();mode=k
 if(k==='pair'){
  places=food=true;update();if(!points.length){zone='';update()}range=1;choose(selected||points.find(p=>p.i==='P010')||points[0]);tip('点击景点或门店，切换周边关联')
 }else{selected=null;update();if(k==='hex'){if(view.pitch<.84)go({pitch:.88,dist:Math.max(9,view.dist)});tip('点选六边形，查看格内样本')}}
}
$('scenes').onclick=e=>{let b=e.target.closest('button');if(b)setScene(+b.dataset.v)}
$('playP').onclick=()=>{places=!places;if(!places)food=true;update()}
$('playF').onclick=()=>{food=!food;if(!food)places=true;update()}
$('areas').onchange=e=>{
 stop();close();zone=e.target.value;selected=null;slot=-1;update()
 if(!zone){setScene(0);return}
 let a=dists[zone].flat(),x=a.map(p=>p[0]),z=a.map(p=>p[1]),m=Math.min,M=Math.max
 go({x:(m(...x)+M(...x))/2,z:(m(...z)+M(...z))/2,dist:M((M(...x)-m(...x))*1.86*H/W,(M(...z)-m(...z))*1.76),angle:0,pitch:1.36},1050)
}
$('day').onclick=()=>{night=!night;$('day').innerHTML=icon(night?'sun':'moon');dirty=1}
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>tip('请使用浏览器全屏模式'))}
$('plus').onclick=()=>{stop();go({dist:view.dist*.62})};$('minus').onclick=()=>{stop();go({dist:view.dist*1.62})}
$('tilt').onclick=()=>{stop();go({pitch:view.pitch>1.26?.55:1.565})}
$('compass').onclick=()=>{stop();go({angle:0})}
$('orbit').onclick=()=>{if(rotate){stop();return}stop();rotate=true;$('orbit').classList.add('active')}
$('home').onclick=()=>{places=food=annotations=build=water=unknown=road=true;border=strict=false;exag=3.4;setScene(1)}
$('find').onclick=()=>panel==='find'?close():search()
$('filterMore').onclick=()=>panel==='layers'?close():settings()
$('info').onclick=$('help').onclick=()=>panel==='info'?close():info()
$('fly').onclick=()=>{
 if(auto){stop();return}
 stop();auto=true;seq=0;$('fly').innerHTML=icon('stop')+'<span>暂停巡航</span>';$('fly').setAttribute('aria-label','暂停巡航');$('fly').title='暂停巡航'
 function next(){if(!auto)return;let i=[2,3,4,5,6,1][seq++];if(!i){stop();return}setScene(i,false);timer=setTimeout(next,7100)}
 next()
}
function makeHex(){
 if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
 clusters=[];if(mode!=='hex')return
 let groups=new Map(),s=hexSize
 for(let p of points){
  let [x,y]=p.p,q=x*2/3/s,r=(-x/3+Math.sqrt(3)/3*y)/s,t=-q-r
  let a=Math.round(q),b=Math.round(r),c=Math.round(t)
  if(Math.abs(a-q)>Math.abs(b-r)&&Math.abs(a-q)>Math.abs(c-t))a=-b-c
  else if(Math.abs(b-r)>Math.abs(c-t))b=-a-c
  let id=a+':'+b
  if(!groups.has(id))groups.set(id,{x:1.5*s*a,z:Math.sqrt(3)*s*(b+.5*a),arr:[]})
  groups.get(id).arr.push(p)
 }
 clusters=[...groups.values()];let max=Math.max(1,...clusters.map(g=>g.arr.length))
 $('legend').innerHTML='六边形边长 550 m<br><div style="width:118px;background:linear-gradient(90deg,#269dc0,#76e1d2,#ffc974,#e56b38);height:6px;border-radius:4px;margin:7px 0"></div>1 <span style="float:right">'+max+' 条</span>'
 if(clusters.length){
  $('legend').innerHTML+='<button id="hottest" style="display:block;border-top:1px solid var(--edge);margin-top:8px;padding-top:7px;width:100%;color:var(--gold)">查看最高值网格 ↗</button>'
  $('hottest').onclick=()=>{let g=clusters.find(g=>g.arr.length===max);if(max>1){go({x:g.x,z:g.z,dist:9,pitch:1.02});openGroup(g)}else choose(g.arr[0])}
 }else $('legend').textContent='当前区域无样本'
 let v=[],col=[],ix=[]
 for(let g of clusters){
  let a=Math.sqrt(g.arr.length/max),q=clamp((a-.12)*3.41,0,2.999),j=Math.floor(q)
  let colors=[[.065,.52,.68],[.28,.875,.77],[1,.76,.42],[1,.36,.16]]
  let rgb=colors[j].map((r,i)=>mix(r,colors[j+1][i],q-j)),n=v.length/3
  g.h=.14+1.65*a;g.y=alt(g.x,g.z)*exag+g.h
  for(let k=0;k<6;k++){
   let x=g.x+s*.91*Math.cos(PI*k/3),z=g.z+s*.91*Math.sin(PI*k/3)
   v.push(x,-.12,z,x,g.y,z);col.push(...rgb.map(c=>c*.26),...rgb.map(c=>c*.84))
   let i=n+k*2,l=n+(k+1)%6*2;ix.push(i,i+1,l+1,l+1,l,i)
  }
  for(let k=0;k<6;k++){v.push(v[(n+2*k+1)*3],g.y,v[(n+2*k+1)*3+2]);col.push(...rgb)}
  for(let k=1;k<5;k++)ix.push(n+12,n+12+k,n+13+k)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix)
 mesh=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec3 color; varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));scene.add(mesh)
}
const C=ctx,priority=['P010','P011','P009','P020','P025','P007','P006','P004','P001','P012','P024','P015','P013','P028']
function path(coords,color,width,fill){
 C.beginPath();coords.forEach(([x,y],i)=>C[i?'lineTo':'moveTo'](x,y));C.strokeStyle=color;C.lineWidth=width;if(fill){C.fillStyle=fill;C.fill()}C.stroke()
}
function dot(x,y,r,col){C.fillStyle=col;C.beginPath();C.arc(x,y,r,0,7);C.fill()}
function lit(x,y,s,c,back=false){
 C.font='600 '+s+'px -apple-system,"PingFang SC",sans-serif'
 C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';C.strokeStyle='rgba(2,21,33,.82)';C.lineWidth=3.4
 return (t)=>{if(back)C.strokeText(t,x,y);C.fillStyle=c;C.fillText(t,x,y)}
}
function panelOpen(){return !box.hidden}
function pointAt(p){return project(...p.p,clamp(view.dist*.012,.026,.145))}
function overlayDraw(){
 compare.hidden=!(slot===0&&mode==='poi'&&!panelOpen()&&W>=1050&&H>=615&&view.dist>112);hits=[];C.clearRect(0,0,W,H)
 let far=view.dist>56,pad=mobile?11:19
 if(border||zone||far){
  for(let [d,polys]of Object.entries(dists))for(let poly of polys){
   let active=d===zone
   path(poly.map(p=>project(...p,.006)),active?'#ffdd95':night?'#95d9d688':'#19404aa1',active?2:.7,active?'#ffde870c':null)
  }
 }
 const ratio=H/(2*Math.tan(37*PI/360)*view.dist)
 let km=[.05,.1,.2,.5,1,2,5,10,20,50].find(x=>x*ratio>(mobile?36:53))||50
 $('unit').textContent=km<1?km*1000+' m':km+' km';$('bar').style.width=km*ratio+'px'
 if(water&&annotations&&view.dist<31&&view.dist>7&&!selected){
  let [x,y]=project(-6.85,-3.65)
  C.save();C.translate(x,y);C.rotate(-.87-view.angle*.5);C.font='italic 19px "Songti SC",serif';C.fillStyle='#c8faf7d9';C.shadowColor='#032030';C.shadowBlur=5;C.fillText('长　江',0,0);C.restore()
 }
 if(water&&annotations&&!selected&&view.dist<6.5&&mode==='poi'){
  for(let [n,a,b] of [['内秦淮河',[.3,2.10],[.58,1.92]],['外秦淮河',[-.46,2.88],[-.1,2.72]]]){
   let [x,y]=project(...a),[u,v]=project(...b)
   if(x<40||y<125||x>W-40||y>H-90)continue
   C.save();C.translate(x,y);C.rotate(Math.atan((v-y)/(u-x||.001)));lit(0,0,13,'#a1edff',true)(n);C.restore()
  }
 }
 let avail=(x,y)=>x>-6&&y>-6&&x<W+6&&y<H+6
 if(mode==='hex'){
  for(let g of [...clusters].sort((a,b)=>b.arr.length-a.arr.length)){
   if(((view.x-g.x)*Math.sin(view.angle)+(view.z-g.z)*Math.cos(view.angle))*Math.cos(view.pitch)>view.dist*.88)continue
   let [x,y]=project(g.x,g.z,g.h)
   if(!avail(x,y))continue
   let rad=clamp(ratio*.48,7,55)
   if(!R||rad<10)dot(x,y,6,g.arr.length>=5?'#ffae63':'#56e6cf')
   if((rad>=13||g.arr.length>=6)&&(!R||rad<10||hexUnder(x,y)===g)&&!hits.some(a=>Math.abs(a.x-x)<21&&Math.abs(a.y-y)<15))lit(x,y,13,'#fff',true)(g.arr.length)
   hits.push({x,y,rad,arr:g.arr,label:g.arr.length+' 条样本 · 点击查看'})
  }return
 }
 const col=p=>isF(p)?'#ffb069':'#81f3eb'
 let related=selected?nearby(range):[],pairs=new Set(related),lim=selected&&mode==='pair'
 if(selected){
  let [x,y]=pointAt(selected)
  let ring=Array.from({length:85},(_,i)=>project(selected.p[0]+range*Math.cos(i*PI/42),selected.p[1]+range*Math.sin(i*PI/42),.011))
  C.setLineDash([5,4]);path(ring,'#ffe0a0c9',1.6,'#57dbda12');C.setLineDash([])
  for(let p of related){
   let [a,b]=pointAt(p)
   C.beginPath();C.moveTo(x,y);C.quadraticCurveTo((a+x)/2,Math.min(y,b)-Math.hypot(x-a,y-b)*.27,a,b)
   C.strokeStyle='#05203290';C.lineWidth=4;C.stroke()
   C.strokeStyle=col(p);C.globalAlpha=.92;C.lineWidth=2;C.stroke();C.globalAlpha=1
  }
 }
 let groups=[],labelBlocks=[],limit=mobile?4:9
 for(let p of points){
  let [x,y]=pointAt(p)
  if(!avail(x,y)||p===selected)continue
  let depth=(view.x-p.p[0])*Math.sin(view.angle)+(view.z-p.p[1])*Math.cos(view.angle)
  if(depth*Math.cos(view.pitch)>view.dist*.77&&!pairs.has(p))continue
  if(lim&&!pairs.has(p)){dot(x,y,2,col(p)+'69');continue}
  let min=mobile?36:clamp(20+view.dist*1.16,20,51)
  let g=groups.find(a=>Math.hypot(x-a.x,y-a.y)<(selected||view.dist<4?13:min))
  if(!g){g={arr:[],x,y};groups.push(g)}
  g.arr.push(p)
 }
 for(let g of groups){
  let {x,y,arr}=g,n=arr.length,m=arr.filter(isF).length,c=col(arr[0])
  if(n>1){
   let rad=clamp(7+Math.log2(n)*1.78,10,20);dot(x,y,rad+3,'#061b2890');dot(x,y,rad,'#0a2734')
   function arc(k,l,c){C.beginPath();C.arc(x,y,rad,-PI/2+k*2*PI,-PI/2+l*2*PI);C.strokeStyle=c;C.lineWidth=2.25;C.stroke()}
   if(m)arc(0,m/n,'#ffae70');if(m<n)arc(m/n,1,'#7ff2ec')
   lit(x,y,11,'#f7f6ec')(n)
   hits.push({...g,rad:rad+5,label:(n-m)+' 个景点 · '+m+' 家门店'})
  }else{
   let p=arr[0],b=project(...p.p)
   path([b,[x,y]],c+'cc',1.25);dot(x,y,7,'#042231bb');C.save();C.shadowColor=c;C.shadowBlur=9
   if(isF(p))dot(x,y,4.2,c);else{C.translate(x,y);C.rotate(.785);C.fillStyle=c;C.fillRect(-3.9,-3.9,7.8,7.8)}
   C.restore();hits.push({...g,rad:12,label:p.n})
  }
 }
 function tag(x,y,p,cur=false){
  let t=({'P013':'侵华日军南京大屠杀遇难同胞纪念馆','P010':'大报恩寺','P024':'老门东','P003':'钟山'})[p.i]||p.n.replace(/景区$|历史街区$/,'').split(/[（(]/)[0],w=14*t.length+12
  if(!cur&&t.length>10)return
  if(cur&&t.length>17)t=t.slice(0,16)+'…'
  if(!cur&&(limit<=0||x<w/2||x>W-w/2||y<(mobile?183:114)||y>H-75||!mobile&&x<213&&y<355))return
  let oy=y
  if(!cur){
   let dest=[-27,27,-40,40].find(o=>!hits.some(g=>Math.abs(g.x-x)<w/2+g.rad*.7&&Math.abs(g.y-y-o)<g.rad*.82+7)&&!labelBlocks.some(([u,v,a])=>Math.abs(v-y-o)<25&&Math.abs(u-x)<(w+a)/2))
   if(!dest)return
   y+=dest
  }else y-=31
  lit(x,y,cur?15:13,cur?'#ffe6a6':'#f7fcfa',true)(t)
  labelBlocks.push([x,y,w]);limit--
 }
 if(selected){
  let [x,y]=pointAt(selected);dot(x,y,17,'#ffe4a33f');dot(x,y,10,'#ffc36d');dot(x,y,5,'#fff3d0')
  tag(x,y,selected,true);hits.push({x,y,rad:16,arr:[selected],label:selected.n})
 }
 if(annotations){
  const ids=[...priority,...hits.filter(g=>g.arr.length===1).map(g=>g.arr[0].i)]
  for(let k of new Set(ids)){
   let it=hits.find(g=>g.arr.some(p=>p.i===k))
   if(it&&k!==selected?.i&&(!selected||pairs.has(byId[k]))&&(it.arr.length===1||priority.includes(k))&&(priority.includes(k)||view.dist<7))tag(it.x,it.y,byId[k])
  }
 }
 if(!points.length)lit(W/2,H/2,17,'#fff',true)('该筛选条件下暂无样本')
}
function hexUnder(x,y){
 ray.setFromCamera({x:x*2/W-1,y:1-y*2/H},cam)
 let h=ray.intersectObject(mesh,false)[0]
 return h?clusters[Math.floor(h.faceIndex/16)]:null
}
function lookup(x,y){
 if(mode==='hex'&&R&&mesh){
  let g=hexUnder(x,y)
  if(g)return {arr:g.arr,label:g.arr.length+' 条样本 · 点击查看'}
  if(view.dist<45)return null
 }
 let pick=null,best=1e6;for(let g of hits){let d=Math.hypot(x-g.x,y-g.y);if(d<g.rad&&d<best){best=d;pick=g}}return pick}
function openGroup(g){
 if(g.arr.length===1)return choose(g.arr[0])
 stop();let n=g.arr.filter(isF).length
 panelHTML('group',mode==='hex'?'六边形 · 边长 550 米':'附近样本','<h2>'+g.arr.length+' 个位置记录</h2><p>'+(g.arr.length-n)+' 个景点 · '+n+' 家门店</p><button class="action" id="expand">放大这一带</button>'+list(g.arr))
 $('expand').onclick=()=>{close();mode='poi';selected=null;slot=-1;update();go({x:g.arr[0].p[0],z:g.arr[0].p[1],dist:Math.max(1.1,view.dist*.34),pitch:.91})}
}
const pointers=new Map()
let drag=false,origin=null
function finger(){let [a,b]=[...pointers.values()];return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y),Math.atan2(b.y-a.y,b.x-a.x)]:[a.x,a.y]}
overlay.oncontextmenu=e=>e.preventDefault()
overlay.onpointerdown=e=>{stop();flight=null;$('hover').hidden=true;overlay.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});origin=finger();drag=pointers.size>1}
overlay.onpointermove=e=>{
 let x=e.clientX,y=e.clientY
 if(!pointers.has(e.pointerId)){
  let g=lookup(x,y),v=$('hover')
  overlay.style.cursor=g?'pointer':'grab';v.hidden=!g
  if(g){v.textContent=g.label;v.style.left=clamp(x+14,4,W-250)+'px';v.style.top=(y-48)+'px'}return
 }
 pointers.set(e.pointerId,{x,y});let a=finger(),dx=a[0]-origin[0],dy=a[1]-origin[1]
 if(!drag&&Math.hypot(dx,dy)<3)return
 drag=true
 if(pointers.size>1){view.dist=clamp(view.dist*origin[2]/Math.max(1,a[2]),.95,450);view.angle+=origin[3]-a[3];view.pitch=clamp(view.pitch+dy*.006,.31,1.566)}
 else if(e.buttons===2||e.shiftKey){view.angle-=dx*.006;view.pitch=clamp(view.pitch+dy*.006,.31,1.566)}
 else{let r=view.dist*.67/H,s=Math.sin(view.angle),c=Math.cos(view.angle);dy/=Math.sin(view.pitch);view.x=clamp(view.x-r*(c*dx+s*dy),-49,49);view.z=clamp(view.z-r*(c*dy-s*dx),-61,85)}
 origin=a;dirty=1
}
overlay.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(pointers.size){origin=finger();drag=true;return}
 if(!drag&&e.button===0){
  let g=lookup(e.clientX,e.clientY);if(g)openGroup(g);else{close();selected=null;if(mode==='pair'){mode='poi';update()}}
 }
}
overlay.onpointercancel=()=>{pointers.clear();drag=false}
overlay.ondblclick=e=>{if(!lookup(e.clientX,e.clientY))go({dist:view.dist*.58})}
overlay.onwheel=e=>{e.preventDefault();stop();flight=null;let old=view.dist;view.dist=clamp(old*Math.exp(clamp(e.deltaY,-160,160)*.0016),.95,450)
 let dx=(e.clientX-W/2)*(old-view.dist)*.67/H,dy=(e.clientY-H/2)*(old-view.dist)*.67/(H*Math.sin(view.pitch)),c=Math.cos(view.angle),s=Math.sin(view.angle)
 view.x=clamp(view.x+c*dx+s*dy,-49,49);view.z=clamp(view.z+c*dy-s*dx,-61,85);dirty=1}
window.onkeydown=e=>{if(e.key==='Escape'){stop();if(!$('temple').hidden)$('leave').click();else{close();selected=null;dirty=1}}if(e.target.tagName==='INPUT')return
 if(e.key==='/'){e.preventDefault();search()}
 if(e.key==='+'||e.key==='=')$('plus').click();if(e.key==='-')$('minus').click()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')go({angle:view.angle+(e.key==='ArrowLeft'?.35:-.35)})
}
function texture(url){return new Promise((resolve,reject)=>new T.TextureLoader().load(url,t=>{t.flipY=false;t.anisotropy=2;resolve(t)},undefined,reject))}
let altmaps=[]
function flatMap(t){
 let o=document.createElement('canvas');o.width=1280;o.height=Math.round(1280*t.image.height/t.image.width);let c=o.getContext('2d');c.drawImage(t.image,0,0,o.width,o.height);let image=c.getImageData(0,0,o.width,o.height),d=image.data
 for(let i=0;i<d.length;i+=4){let [r,g,b,a]=[d[i],d[i+1],d[i+2],d[i+3]],f=(r-113)*.42+(a-145)*.23
 d[i]=21+b*.67+f;d[i+1]=53+g*.25+b*.46+f;d[i+2]=66+g*.36+b*.15+f;d[i+3]=255}
 c.putImageData(image,0,0);return o
}
async function start(){
 resize();window.addEventListener('resize',resize)
 const [a,b]=await Promise.all(TILES.map(texture))
 U.allMap.value=a;U.coreMap.value=b
 if(R){initLand();construct=collect();scene.background=new T.Color(0x143440)}
 else{altmaps=[a,b].map(flatMap);tip('WebGL 不可用，已切换至俯视图',7000);$('filterMore').disabled=true;for(let k of ['day','orbit','tilt'])$(k).disabled=true}
 update();stop();ready=true;dirty=1;loop()
 $('start').style.opacity='0';setTimeout(()=>$('start').hidden=true,450)
 if(R)tip(mobile?'单指平移 · 双指缩放与旋转':'拖动平移　·　右键旋转　·　滚轮缩放　·　点选查看',4500)
}
function loop(t=0){
 requestAnimationFrame(loop)
 if(document.hidden||!$('temple').hidden)return
 let dt=Math.min(60,t-last);last=t
 if(flight){
  let {v,to,t:start,ms,rise}=flight,u=clamp((t-start)/ms,0,1),s=u*u*(3-2*u)
  for(let k of Object.keys(view))view[k]=mix(v[k],to[k],s)
  view.dist+=rise*Math.sin(PI*s)
  if(u>=1)flight=null
  dirty=1
 }else if(rotate||auto){view.angle+=dt*(auto?.000053:.000117);dirty=1}
 if(white!==+!night){white=clamp(white+(night?-1:1)*dt*.002,0,1);U.sun.value=white;dirty=1}
 if(!dirty&&(!R||t-flightClock<175||reduce||!water||view.dist>48))return
 let changed=dirty;dirty=0;flightClock=t
 if(!R){view.pitch=PI*.5-.000001;view.angle=0;exag=0}
 setup()
 if(R){visibility();U.tm.value=t*.001;scene.background.setRGB(.08+.79*white,.19+.712*white,.24+.62*white,T.SRGBColorSpace);R.render(scene,cam)}
 else{
  if(!flat){let b=document.createElement('canvas');b.id='alt';b.className='screen';map.after(b);flat=b}
  flat.width=W;flat.height=H;let q=flat.getContext('2d'),r=H/(view.dist*.66919)
  q.translate(W/2-view.x*r,H/2-view.z*r);q.drawImage(altmaps[0],-60*r,-80*r,120*r,180*r);q.drawImage(altmaps[1],-16*r,-16*r,32*r,32*r)
 }
 if(changed)overlayDraw()
}
start().catch(e=>{$('loading').textContent='场景加载失败，请检查网络后刷新';console.error(e)})

}
init().catch(e=>{document.getElementById('loading').textContent='地图下载失败，请检查网络后刷新';console.error(e)})
