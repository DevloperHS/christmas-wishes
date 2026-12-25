// Gift messages written in smoke: they rise and gather into words, hang in the air, then blow away. No box, one draw call.
import * as THREE from 'three';
import { U } from './shade';
export const FONT = '"SF Pro Rounded",ui-rounded,Nunito,"Arial Rounded MT Bold",Roboto,"Noto Sans Devanagari",system-ui,sans-serif';
const letters = (s: string): string[] => { const S = (Intl as any).Segmenter; return S ? Array.from(new S(undefined, { granularity: 'grapheme' }).segment(s), (x: any) => x.segment) : Array.from(s); };
/** Turns a picture of words into words made of smoke. The letters only say where smoke is; what you see is drifting, torn, see-through smoke in the letters' own colours. */
export function smokeMat(calm: boolean, o: { soft: number; wisp: number; shade: number; pad?: [number, number, number] }) {
  const u = { map: { value: null as THREE.Texture | null }, uT: U.uT, uSolid: { value: 0 }, uIn: { value: 0 }, uOut: { value: 0 }, uA: { value: 2 }, uE: { value: 4 }, uO: { value: new THREE.Vector4(o.soft, o.wisp, o.shade, calm ? 1 : 0) }, uPad: { value: new THREE.Vector3(...(o.pad ?? [1, 1, 0])) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D map;uniform float uT,uIn,uOut,uA,uE,uSolid;uniform vec4 uO;uniform vec3 uPad;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
      void main(){
        vec2 q=vec2((v.x-.5)*uPad.x+.5,v.y*uPad.y-uPad.z);float t=uT*(1.-uO.w);
        vec2 em=1./(vec2(uA,1.)*uE),e=q/em; // e is measured in letter heights
        if(uSolid>.5){ // same hand-cut letters, but solid and still: no threads, no see-through, no drifting
          vec2 a=vec2(fb(e*1.1),fb(e*1.1+vec2(5.2,1.3)))-.5,b=vec2(fb(e*2.3+a*1.6+1.7),fb(e*2.3+a*1.6+8.3))-.5,o=(a*.10+b*.09)*em;
          vec4 c=texture2D(map,q-o);float k=smoothstep(.30,.70,c.a),sh=texture2D(map,q-o+vec2(0.,.05)*em,2.6).a*.5;vec3 col=c.rgb/max(c.a,.001)*(.93+.14*fb(e*1.6+4.));
          gl_FragColor=(vec4(min(col,1.)*k,k)+vec4(.02,.03,.12,1.)*sh*(1.-k))*smoothstep(0.,.45,uIn)*(1.-smoothstep(0.,.5,uOut));return;}
        // slow big swirl, and small swirls carried by it
        vec2 w=vec2(fb(e*1.1+vec2(0.,-t*.42)),fb(e*1.1+vec2(5.2,1.3-t*.36)))-.5;
        vec2 w2=vec2(fb(e*2.3+w*1.6+vec2(1.7,-t*.7)),fb(e*2.3+w*1.6+vec2(8.3,2.8-t*.62)))-.5;
        float f=smoothstep(.22,.78,fb(vec2(e.x*2.1,e.y*1.05)+w*2.2+w2*.9+vec2(0.,-t*.62)));
        // each part gathers and leaves at its own moment, left to right
        float I=1.-smoothstep(0.,1.,uIn*2.2-q.x*.75-(w.x+.5)*.45),O=smoothstep(0.,1.,uOut*2.2-q.x*.75-(w.y+.5)*.45),s=max(I,O)*(1.-uO.w);
        vec2 bend=w*(.20*uO.x+3.*s)+w2*(.16*uO.x+1.2*s),up=vec2(0.,O*1.5-I*1.1);
        // the body: several soft copies smeared along the flow
        vec4 c=vec4(0.);float g=0.;for(int i=0;i<6;i++){float k=float(i)/5.,m=1.-k*.6;c+=texture2D(map,q-(bend*(.55+k*(.6+.9*s))+up*(.35+k)*s+vec2(w.x*.16+w2.x*.08,.15)*k*uO.x)*em,.6*uO.x+k*2.*uO.x+s*(1.5+k*2.8))*m;g+=m;}c/=g;
        float d=smoothstep(.05,.74,c.a+(f-.5)*(.40*uO.x+.8*s)*smoothstep(0.,.3,c.a));
        d*=mix(1.,mix(.66,.42,s)+.5*f,min(1.,.8*uO.x+s))*(1.-smoothstep(.25,.95,s));
        vec3 col=c.rgb/max(c.a,.001)*(1.-uO.z*(1.-f*1.25));
        // threads curling up off every letter; they thicken while the words form and fade
        vec4 th=vec4(0.);for(int i=1;i<7;i++){float k=float(i)/6.;th+=texture2D(map,q-(vec2(w.x*2.4*k+w2.x*.7*k,k*1.05)+up*s*.8+bend*s*.5)*em,2.2+k*2.4)*(1.-k*.8);}th/=3.2;
        float ta=min(.6,th.a*f*f*(uO.y+2.6*s*(1.1-s)));vec3 tc=mix(th.rgb/max(th.a,.001),vec3(.90,.93,1.),.35);
        vec2 ed=smoothstep(vec2(0.),vec2(.03,.05),v)*smoothstep(vec2(0.),vec2(.03,.14),1.-v);
        float life=uO.w>.5?uIn*(1.-uOut):smoothstep(0.,.12,uIn)*(1.-smoothstep(.86,1.,uOut));
        float hush=texture2D(map,q,4.2).a*.85*uO.x*(1.-s);  // a faint dark breath behind, only for reading over snow
        vec4 r=vec4(tc*ta,ta);r=vec4(col*d,d)+r*(1.-d);r+=vec4(.02,.03,.13,1.)*hush*(1.-r.a);
        gl_FragColor=r*ed.x*ed.y*life;
      }`,
  });
  return { mat, u };
}
export function smokeMap(cv: HTMLCanvasElement) { const m = new THREE.CanvasTexture(cv); m.premultiplyAlpha = true; m.generateMipmaps = true; m.minFilter = THREE.LinearMipmapLinearFilter; m.colorSpace = THREE.NoColorSpace; return m; }
export function createSmoke(cam: THREE.PerspectiveCamera, calm: boolean) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d')!;
  const { mat, u } = smokeMat(calm, { soft: 0.8, wisp: 0.8, shade: 0.3 }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 22; mesh.frustumCulled = false; mesh.visible = false; cam.add(mesh);
  let text = '', t = 0, hold = 4, H = 1, y0 = 0;
  const IN = calm ? 0.6 : 2.4, OUT = calm ? 0.6 : 3.4;
  function draw() {
    const latin = !/[\u0300-\u1fff\u2e80-\ud7ff]/.test(text); u.uO.value.x = latin ? 0.8 : 0.55; // joined scripts such as Hindi stay joined, and a little crisper
    const w = innerWidth, h = innerHeight, tall = h > w, W = Math.min(w - 4, tall ? 470 : 660), k = 1024 / W, px = (w < 380 ? 28 : w < 700 && tall ? 31 : h < 520 ? 29 : 42) * k, max = 1024 - 56 * k;
    x.font = `${latin ? 600 : 700} ${px}px ${FONT}`; try { (x as any).letterSpacing = `${latin ? px * 0.06 : 0}px`; } catch { /* older browsers */ }
    const wrap = (m: number) => { const o: string[] = []; let l = ''; for (const word of text.split(' ')) { const j = l ? l + ' ' + word : word; if (x.measureText(j).width <= m) { l = j; continue; } if (l) o.push(l); l = ''; for (const c of letters(word)) { if (l && x.measureText(l + c).width > m) { o.push(l); l = ''; } l += c; } } if (l) o.push(l); return o; };
    // same number of lines, but as even as possible, so no word is left alone
    let lines = wrap(max); for (let m = max; m > max * 0.4; m -= 8 * k) { const o = wrap(m); if (o.length > lines.length) break; lines = o; }
    const lh = px * 1.28, pad = px * 1.3, top = px * 3.6; cv.width = 1024; cv.height = Math.ceil(lines.length * lh + pad + top); x.font = `${latin ? 600 : 700} ${px}px ${FONT}`; try { (x as any).letterSpacing = `${latin ? px * 0.06 : 0}px`; } catch { /* older browsers */ } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.fillStyle = '#fbf8f4'; x.strokeStyle = '#fbf8f4'; x.lineWidth = px * 0.01; lines.forEach((s, i) => { const y = top + lh * (i + 0.5); x.strokeText(s, 512, y); x.fillText(s, 512, y); });
    u.map.value?.dispose(); u.map.value = smokeMap(cv); u.uA.value = 1024 / cv.height; u.uE.value = cv.height / px;
    const vh = 2 * 10 * Math.tan((cam.fov * Math.PI) / 360), unit = vh / h; H = (W * unit * cv.height) / 1024; mesh.scale.set(W * unit, H, 1); y0 = vh / 2 - (h < 520 ? 34 : 62) * unit + (top / k) * unit * 0.86 - H / 2; mesh.position.set(0, y0, -10);
  }
  return {
    mesh,
    /** `quick` clears sooner, for the last gift */
    say(s: string, quick = false) { text = s; t = 0; hold = quick ? 1.6 : Math.max(3.8, letters(s).length * 0.09); draw(); mesh.visible = true; },
    resize() { if (mesh.visible) draw(); }, clear() { mesh.visible = false; }, warm(on: boolean) { if (on) { text = 'A'; draw(); } mesh.visible = on; }, busy: () => mesh.visible,
    update(dt: number) { if (!mesh.visible) return; t += dt; u.uIn.value = Math.min(1, t / IN); u.uOut.value = Math.max(0, Math.min(1, (t - IN - hold) / OUT)); if (t > IN + hold + OUT) mesh.visible = false; else if (!calm) mesh.position.y = y0 - H * 0.16 * (1 - u.uIn.value) ** 2 + H * 0.1 * u.uOut.value; },
  };
}
