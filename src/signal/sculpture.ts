import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function sculpture(canvas: HTMLCanvasElement, reduced:boolean) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(36,1,.1,80)
  camera.position.z = 10
  const geometry = new RoundedBoxGeometry(1.7,.092,1.18,3,.045)
  const material = new T.ShaderMaterial({
    vertexShader:`
      varying vec3 v,n,p;
      void main(){
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
        n=normalMatrix*mat3(instanceMatrix)*normal;
        p=position;
        v=mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 v,n,p;
      float strip(float x,float width){return exp(-abs(x)/width);}
      void main(){
        vec3 N=normalize(n), V=normalize(-v);
        vec3 R=reflect(-V,N);
        float h=R.y+.28*R.x+.09*v.x;
        float edge=pow(1.-abs(dot(N,V)),3.);
        float slope=clamp(.5+.51*h+.18*p.x+.17*p.z,0.,1.);
        vec3 c=mix(vec3(.006,.026,.13),vec3(.014,.22,1.),smoothstep(.06,.68,slope));
        c=mix(c,vec3(.22,.65,1.),smoothstep(.72,1.,slope));
        c*=.64+.36*smoothstep(-.8,.65,p.x);
        c+=vec3(.4,.68,1.)*(strip(h-.52,.11)+.85*strip(h+.68,.09));
        c+=vec3(.87,.96,1.)*(strip(h-.57,.022)+strip(R.x+.72+.17*R.y,.042)+.72*strip(h+.71,.018));
        c+=edge*vec3(.35,.68,.94);
        gl_FragColor=vec4(c,1.);
      }`
  })
  const count=64
  const fins=new T.InstancedMesh(geometry,material,count)
  fins.frustumCulled=false
  scene.add(fins)
  const node=new T.Object3D()
  const group=new T.Group()
  group.add(fins)
  scene.add(group)
  let target=0,x=0,y=0,px=0,py=0,frame=0,active=false,t=0,last=0
  const mix=T.MathUtils.lerp
  function draw(now:number){
    frame=0
    if(!active)return
    if(!reduced && now-last < 15){frame=requestAnimationFrame(draw);return}
    t+=reduced?0:Math.min(50,now-last)*.001
    last=now
    x+=.075*(px-x)
    y+=.075*(py-y)
    const k=T.MathUtils.smoothstep(target,.13,.8)
    const mobile=camera.aspect<.82
    const unit=Math.min(1,camera.aspect/(mobile?1:1.55))
    const spin=.24*t+target*3.4
    group.rotation.set((-.38+y*.21+.08*Math.sin(t*.7))*(1-k),(-.52+x*.35+target*2.7)*(1-k),-.34*(1-k))
    group.position.set(mix(mobile?0:camera.aspect*1.43,0,k),mix(mobile?-1.27:-.25,-1.97,k),0)
    const scale=unit*(mix(mobile?Math.min(.94,.44/unit):.86,1,k)+.32*Math.sin(k*Math.PI))
    group.scale.setScalar(scale)
    for(let i=0;i<count;i++){
      const u=i/count,a=u*Math.PI*2+spin
      const r=1.69+.11*Math.sin(3*a-spin)
      const wave=Math.sin(9*u-t*.63+target*4)+.43*Math.sin(21*u+t*.62)
      node.position.set(mix(r*Math.cos(a),(u-.5)*camera.aspect*6.6/unit,k),
        mix(r*Math.sin(a),wave*.31,k),mix(.33*Math.sin(a*2+spin),.26*Math.cos(u*11+t),k))
      node.rotation.set(mix(a*1.5+spin*.42,.32*wave,k),0,mix(a,Math.PI/2,k),'ZXY')
      node.scale.set(mix(1,.64+wave*.19,k),mix(1,Math.min(1,camera.aspect*.72),k),1)
      node.updateMatrix()
      fins.setMatrixAt(i,node.matrix)
    }
    fins.instanceMatrix.needsUpdate=true
    renderer.render(scene,camera)
    canvas.style.opacity='1'
    if(!reduced)frame=requestAnimationFrame(draw)
  }
  function resize(){
    camera.aspect=canvas.clientWidth/canvas.clientHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6))
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    if(reduced)draw(0)
  }
  function move(e:PointerEvent){px=e.clientX/window.innerWidth-.5;py=e.clientY/window.innerHeight-.5}
  const ro=new ResizeObserver(resize)
  const io=new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting
    if(active && !frame)frame=requestAnimationFrame(draw)
  })
  resize()
  ro.observe(canvas)
  io.observe(canvas)
  window.addEventListener('pointermove',move)
  return {seek:(progress:number)=>{target=progress},dispose(){
    window.removeEventListener('pointermove',move)
    cancelAnimationFrame(frame)
    ro.disconnect()
    io.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }}
}

