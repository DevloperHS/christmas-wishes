// Shared look: warm light baked from lamps and windows, snow on top of things, sparkle on the ground,
// and anything between the camera and Santa dissolves instead of blocking the view.
import * as THREE from 'three';
export const U = {
  uLit: { value: [0.42, 0.42, 0.42, 0.42, 0.0, 1, 0] as number[] }, uT: { value: 0 }, uSanta: { value: new THREE.Vector3() }, uHalo: { value: 1 },
  uFlash: { value: new THREE.Color(0, 0, 0) }, uPx: { value: 1000 }, uRise: { value: 0 }, uAur: { value: 0 }, uStar: { value: 1 }, uFar: { value: 0 },
};
const HASH = `float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// 1 = solid, 0 = gone. A whole object clears when it stands between the camera and Santa, or right in front of the camera.
const FADE = `uniform vec3 uSanta;float keepOf(vec4 A,float s){if(A.w<=0.)return 1.;float H=floor(A.w)*.1*s,r=fract(A.w)*10.*s;vec3 u=normalize(A.xyz),a=uSanta-cameraPosition;float L=length(a);a/=L;
 float t=dot(A.xyz+u*H*.5-cameraPosition,a);vec3 q=cameraPosition+a*t-A.xyz;float h=dot(q,u);float k=length(q-u*h);
 float side_=smoothstep(r*.8+.4,r*.8+.46,k),over=smoothstep(H+.4,H+.48,h),past=smoothstep(L-.6,L-.52,t);vec3 c=cameraPosition-A.xyz;float ch=dot(c,u);float near_=max(smoothstep(r+.8,r+.9,length(c-u*ch)),smoothstep(H+1.1,H+1.2,ch));
 return min(max(max(side_,over),past),near_);}`;
const CLEAR = `{float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(vKeep<.99&&vKeep<d+.004)discard;}`;
export function worldMat(ground = false) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLit: U.uLit, uSanta: U.uSanta, uFlash: U.uFlash, uHalo: U.uHalo, uAur: U.uAur, uFar: U.uFar });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aWarm;attribute float aZone;${ground ? '' : 'attribute float aGlow;attribute float aSnow;attribute vec4 aAnc;varying float vKeep;' + FADE}
      uniform float uLit[7];varying vec3 vW;varying vec3 vNW;varying vec3 vK;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp=vec4(transformed,1.);vec3 nw=objectNormal;
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;nw=mat3(instanceMatrix)*nw;
      #endif
      vW=(modelMatrix*wp).xyz;vNW=mat3(modelMatrix)*nw;float lit=uLit[int(aZone+.5)];
      vK=vec3(aWarm*lit,${ground ? '0.,1.' : 'aGlow*(aGlow>1.5?1.:lit),aSnow'});
      ${ground ? '' : `#ifdef USE_INSTANCING
      vKeep=keepOf(vec4(instanceMatrix[3].xyz,aAnc.w),length(instanceMatrix[1].xyz));
      #else
      vKeep=keepOf(aAnc,1.);
      #endif`}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW;varying vec3 vNW;varying vec3 vK;${ground ? '' : 'varying float vKeep;'}uniform vec3 uSanta;uniform vec3 uFlash;uniform float uHalo;uniform float uAur;uniform float uFar;${HASH}`)
      .replace('#include <clipping_planes_fragment>', ground ? '' : CLEAR)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 up=normalize(vW),nw=normalize(vNW);vec3 V=normalize(cameraPosition-vW);
      ${ground ? '' : `float cap=vK.z*smoothstep(.5,.72,dot(nw,up)+(vn(vW*5.)-.5)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,1.),cap);`}`)
      .replace('#include <normal_fragment_maps>', ground ? `#include <normal_fragment_maps>
      float far=length(cameraPosition-vW);float bk=1.-smoothstep(9.,24.,far);
      if(bk>0.){vec3 q=vW*2.3;float e=.12,n0=vn(q)+.4*vn(q*3.1);vec3 g=vec3(vn(q+vec3(e,0,0))+.4*vn((q+vec3(e,0,0))*3.1)-n0,vn(q+vec3(0,e,0))+.4*vn((q+vec3(0,e,0))*3.1)-n0,vn(q+vec3(0,0,e))+.4*vn((q+vec3(0,0,e))*3.1)-n0)/e;
      normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.16*bk);}` : '#include <normal_fragment_maps>')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 warm=vec3(1.,.5,.17)*vK.x;
      totalEmissiveRadiance+=diffuseColor.rgb*(warm+uFlash*.1+vec3(.02,.12,.085)*uAur*max(0.,dot(nw,up)))+diffuseColor.rgb*vK.y*1.6;
      float rim=pow(1.-max(0.,dot(nw,V)),3.);totalEmissiveRadiance+=vec3(.1,.17,.42)*rim*${ground ? '.75' : '.4*(1.-min(1.,vK.y))'};
      ${ground ? `float sd=length(vW-uSanta);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*uHalo*exp(-sd*sd/(2.6+7.*max(0.,uHalo-.5)));
      totalEmissiveRadiance+=vec3(1.,.66,.2)*uFar*(1.-uAur)*(exp(-pow((sd-2.1)*4.5,2.))*.9);
      vec3 cell=floor(vW*17.);float h=h13(cell);if(h>.965&&far<26.){vec3 c=(cell+.5+.5*(vec3(h13(cell+7.),h13(cell+13.),h13(cell+19.))-.5))/17.;float tw=pow(max(0.,sin(h*900.+dot(V,vec3(31.,47.,23.)))),12.);
      totalEmissiveRadiance+=vec3(.75,.88,1.)*tw*smoothstep(.02,.004,length(vW-c))*1.5*(1.-smoothstep(14.,26.,far));}` : ''}`);
  };
  mat.customProgramCacheKey = () => (ground ? 'g' : 'w');
  return mat;
}
export interface Glow { p: THREE.Vector3; c: number; s: number; z: number; tree?: number; a?: [number, number, number, number] }
/** every bulb, lamp and window gets one soft halo; all of them are one draw call */
export function halos(list: Glow[]) {
  const n = list.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), a = new Float32Array(n * 4), an = new Float32Array(n * 4), c = new THREE.Color();
  list.forEach((g, i) => { if (g.a) an.set(g.a, i * 4); g.p.toArray(pos, i * 3); c.setHex(g.c).toArray(col, i * 3); a.set([g.s, g.z, (i * 0.618) % 1, g.tree ?? -1], i * 4); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aA', new THREE.BufferAttribute(a, 4)); g.setAttribute('aAnc', new THREE.BufferAttribute(an, 4));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uSanta: U.uSanta, uLit: U.uLit, uT: U.uT, uPx: U.uPx, uRise: U.uRise, uFar: U.uFar }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 color;attribute vec4 aA,aAnc;${FADE}uniform float uLit[7];uniform float uT,uPx,uRise,uFar;varying vec3 vC;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float l=uLit[int(aA.y+.5)];if(aA.w>=0.)l=smoothstep(0.,.08,uRise-aA.w);
      float tw=aA.x<.7?.72+.28*sin(uT*(1.5+aA.z*2.)+aA.z*40.):1.;l*=step(.5,keepOf(aAnc,1.));vC=color*l*tw;vec3 d=normalize(-mv.xyz);mv.xyz+=d*.12;
      gl_Position=projectionMatrix*mv;gl_PointSize=l<.01?0.:clamp(aA.x*(1.+1.1*uFar)*uPx/-mv.z,2.,180.);}`,
    fragmentShader: `varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a=a*a*.55+smoothstep(.24,.0,d)*.8;gl_FragColor=vec4(vC*a,1.);}`,
  }));
  pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}
