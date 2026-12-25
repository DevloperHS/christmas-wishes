// Night sky: soft gradient, milky band, twinkling stars, falling snow, thin glowing air, northern lights.
import * as THREE from 'three';
import { R } from './planet';
import { U } from './shade';
export function createSky(scene: THREE.Scene, cam: THREE.PerspectiveCamera, calm: boolean) {
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), v = new THREE.Vector3();
  const uUp = { value: new THREE.Vector3(0, 1, 0) }, uE = { value: 0 };
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(300, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uUp, uE, uAur: U.uAur },
    vertexShader: `varying vec3 vD;varying float vM;void main(){vD=normalize(position);vec3 p=vD;float b=dot(p,normalize(vec3(.5,.6,-.4)));float w=sin(p.x*7.+sin(p.y*9.))*sin(p.z*8.+p.x*4.);vM=exp(-b*b*14.)*(.65+.35*w);vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q;}`,
    fragmentShader: `varying vec3 vD;varying float vM;uniform vec3 uUp;uniform float uE,uAur;void main(){float h=dot(normalize(vD),uUp);
      vec3 c=mix(vec3(.016,.036,.135),vec3(.0032,.0075,.034),smoothstep(-.2,.62,h));c+=vec3(.034,.022,.062)*exp(-max(0.,h+.05)*6.)*(1.-uE);c=mix(c,vec3(.0045,.0105,.045),uE*.8);
      c+=vM*vec3(.012,.013,.036);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);gl_FragColor=vec4(c+(n-.5)/255.,1.);
      #include <colorspace_fragment>
      }` }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const N = 1500, p = new Float32Array(N * 3), a = new Float32Array(N * 4), band = new THREE.Vector3(0.5, 0.6, -0.4).normalize();
  for (let i = 0; i < N; i++) { do v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); while (i % 2 && Math.abs(v.dot(band)) > 0.3); v.toArray(p, i * 3); const big = i % 42 === 0; a.set([big ? 13 + rnd() * 9 : 2 + rnd() ** 3 * 4.5, 0.6 + rnd() * 2.6, rnd() * 6.3, big ? 1 : 0], i * 4); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3)); sg.setAttribute('aA', new THREE.BufferAttribute(a, 4));
  const uD = { value: 1 }, uTw = { value: calm ? 0 : 1 };
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uD, uTw, uStar: U.uStar },
    vertexShader: `attribute vec4 aA;uniform float uT,uD,uTw,uStar;varying float vB;varying float vX;varying float vH;void main(){float t=sin(uT*aA.y+aA.z)*.6+sin(uT*aA.y*1.7+aA.z*3.)*.4;vB=(.62+.38*t*uTw)*uStar;vX=aA.w;vH=fract(aA.z);gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*200.,1.);gl_Position.z=gl_Position.w*.99995;gl_PointSize=aA.x*uD*(aA.w>.5?.75+.25*t*uTw:1.);}`,
    fragmentShader: `varying float vB;varying float vX;varying float vH;void main(){vec2 c=(gl_PointCoord-.5)*2.;float d=length(c);float s=smoothstep(1.,.1,d);if(vX>.5){vec2 k=abs(c);s=smoothstep(.2,0.,d)+max(0.,1.-d)*(.05/(.05+k.x*k.x*28.)*.5+.05/(.05+k.y*k.y*28.)*.5)*.7;}gl_FragColor=vec4(mix(vec3(.72,.83,1.),vec3(1.,.9,.76),vH)*s*vB,1.);}` }));
  stars.frustumCulled = false; stars.renderOrder = -9; scene.add(stars);
  // thin air around the planet
  const air = new THREE.Mesh(new THREE.SphereGeometry(R * 1.2, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uE, uAur: U.uAur }, vertexShader: 'varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);k=dot(normalize(normalMatrix*normal),normalize(p.xyz));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float k;uniform float uE,uAur;void main(){float a=pow(clamp(k*1.75,0.,1.),2.6);gl_FragColor=vec4(mix(vec3(.16,.3,.85),vec3(.14,.6,.6),uAur*.6)*a*(.1+.5*uE),1.);}' }));
  air.renderOrder = -7; scene.add(air);
  // snowfall in a box that travels with the camera
  const M = 420, f = new Float32Array(M * 4); for (let i = 0; i < f.length; i++) f[i] = rnd();
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 3), 3)); fg.setAttribute('aF', new THREE.BufferAttribute(f, 4));
  const uC = { value: new THREE.Vector3() }, uO = { value: new THREE.Vector3() }, uB = { value: 14 };
  const snow = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC, uO, uB, uT: U.uT, uPx: U.uPx }, vertexShader: `attribute vec4 aF;uniform vec3 uC,uO;uniform float uB,uT,uPx;varying float vA;void main(){vec3 q=aF.xyz*uB+uO*(.7+aF.w*.6)+vec3(sin(uT*.8+aF.w*40.),cos(uT*.6+aF.x*40.),sin(uT*.7+aF.y*40.))*.3;vec3 p=mod(q-uC,uB)-uB*.5+uC;vec4 mv=viewMatrix*vec4(p,1.);float d=length(mv.xyz);vA=smoothstep(uB*.52,uB*.3,length(p-uC))*smoothstep(.8,2.5,d)*(length(p)>${R.toFixed(1)}?.85:0.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((.045+aF.w*.055)*uB/14.*uPx/-mv.z,1.5,14.);}`, fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.9,.94,1.,vA*smoothstep(1.,.3,d));}' }));
  snow.frustumCulled = false; snow.renderOrder = 4; scene.add(snow);
  // northern lights: one curved sheet behind the planet, only drawn at the end
  const ag = new THREE.PlaneGeometry(1, 1, 24, 1);
  const aur = new THREE.Mesh(ag, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uAur: U.uAur }, vertexShader: 'varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z-=p.x*p.x*.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.9999;}',
    fragmentShader: `varying vec2 vU;uniform float uT,uAur;float h(float n){return fract(sin(n*127.1)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
      vec3 sheet(vec2 u,float s,float y0,vec3 lo,vec3 hi){float t=uT*.07;float w=y0+.10*sin(u.x*4.2+s*2.+t*3.)+.055*sin(u.x*9.7-t*4.+s)+.02*sin(u.x*23.+t*7.);float d=u.y-w;float ray=.35+.65*n1(u.x*46.+sin(u.x*8.+t*5.)*3.+s*9.+t*4.);ray*=.55+.45*n1(u.x*9.-t*6.+s*5.);float a=smoothstep(-.025,.015,d)*exp(-max(0.,d)*(5.2+3.*n1(u.x*12.+s)));return mix(lo,hi,smoothstep(.0,.36,d))*a*ray;}
      void main(){vec2 u=vU;u.x+=(1.-uAur)*.0;vec3 c=sheet(u,0.,.40,vec3(.10,.95,.52),vec3(.42,.20,.85))+sheet(u,1.7,.56,vec3(.08,.80,.62),vec3(.85,.22,.62))*.75+sheet(u,3.1,.27,vec3(.16,.85,.40),vec3(.10,.42,.80))*.6;
      float open=smoothstep(0.,.35,uAur*1.35-abs(u.x-.5)*1.4);float ed=smoothstep(0.,.1,u.x)*smoothstep(1.,.9,u.x)*smoothstep(1.,.78,u.y);gl_FragColor=vec4(c*open*ed*.62*min(1.,uAur*1.5),1.);}` }));
  aur.frustumCulled = false; aur.renderOrder = -8; cam.add(aur); scene.add(cam);
  const fall = new THREE.Vector3();
  return {
    aur, dome, uD,
    update(dt: number, n: THREE.Vector3, e: number, focus: THREE.Vector3) {
      uUp.value.copy(n); uE.value = e; fall.addScaledVector(n, -dt * (1.3 + 1.5 * e)); const b = uB.value; uO.value.copy(fall); uB.value = 14 + 40 * e; if (b !== uB.value) { /* box grows with zoom */ }
      uC.value.copy(focus); aur.visible = U.uAur.value > 0.003;
      if (aur.visible) { const z = 260, h = 2 * z * Math.tan((cam.fov * Math.PI) / 360); aur.position.set(0, h * 0.2, -z); aur.scale.set(h * cam.aspect * 1.25, h * 0.85, h * cam.aspect * 0.5); }
    },
  };
}
