// The people: what they are made of and how they are put together for drawing.
import * as T from './three.js'; import { Body, B, BONES } from './anim.js'; import { Cloth } from './cloth.js';
const TEX = {}; const tl = new T.TextureLoader();
export async function fabrics(base = './data/') { await Promise.all(['linen', 'hemp', 'leather'].map(async n => { const t = TEX[n] = await tl.loadAsync(base + n + '.webp'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; })); }
export const COMMON = { uRim: { value: new T.Color(.35, .62, 1) }, uRimK: { value: 1 }, uTime: { value: 0 } };
// colour (linear), roughness, metal, weave, threads per metre, height of the thread, folds, wetness
const KIND = {
  skin: { c: [.36, .215, .15], r: .62, skin: 1, wet: .3 }, blue: { c: [.030, .047, .078], r: .84, t: 'linen', s: 3.2, b: .9, f: 1, wet: .5 }, vest: { c: [.12, .15, .18], r: .8, t: 'hemp', s: 4, b: .8, f: .6, wet: .4 }, dark: { c: [.045, .041, .040], r: .88, t: 'hemp', s: 3.6, b: .9, f: 1, wet: .5 }, coat: { c: [.046, .050, .058], r: .82, t: 'hemp', s: 3.4, b: 1, f: 1.2, wet: .6 }, pale: { c: [.21, .19, .16], r: .88, t: 'linen', s: 4, b: 1, f: .8, wet: .35 }, scarf: { c: [.20, .195, .18], r: .9, t: 'linen', s: 3.6, b: 1.1, f: .9, wet: .35 }, sash: { c: [.11, .020, .016], r: .84, t: 'linen', s: 4, b: .8, f: .8, wet: .45 }, red: { c: [.10, .018, .014], r: .84, t: 'hemp', s: 3.6, b: .9, f: 1, wet: .5 }, tabard: { c: [.040, .050, .085], r: .86, t: 'linen', s: 3, b: 1, f: 1.1, wet: .5 },
  leather: { c: [.060, .038, .024], r: .55, t: 'leather', s: 3, b: .7, f: .35, wet: .6 }, straw: { c: [.115, .082, .045], r: .72, t: 'hemp', s: 5, b: .6, f: .1, wet: .5 }, white: { c: [.42, .40, .37], r: .2 }, iris: { c: [.012, .008, .006], r: .1 }, hair: { c: [.014, .012, .012], r: .74, wet: .0, hair: 1, e: .22 }, grey: { c: [.11, .11, .115], r: .7, wet: .1, hair: 1, e: .3 }, steel: { c: [.66, .71, .78], r: .2, m: 1, blade: 1 }, brass: { c: [.24, .18, .10], r: .4, m: 1 }, wrap: { c: [.022, .022, .028], r: .6, t: 'linen', s: 9, b: .6 }, lacquer: { c: [.014, .012, .014], r: .2 }, wood: { c: [.085, .050, .028], r: .6, t: 'leather', s: 2, b: .4 },
  iron: { c: [.16, .165, .175], r: .42, m: .92, scr: 1 }, plate: { c: [.30, .32, .35], r: .30, m: .96, scr: 1 }, mail: { c: [.10, .105, .115], r: .5, m: .85, mail: 1 }, void: { c: [.002, .002, .003], r: 1 },
};
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function material(name, loose, uni) {
  const k = KIND[name], m = new T.MeshStandardMaterial({ color: new T.Color(...k.c), roughness: k.r, metalness: k.m || 0, side: loose ? T.DoubleSide : T.FrontSide, envMapIntensity: k.e ?? (k.m ? 1.5 : .6) }); if (name === 'visor' || name === 'plate' || name === 'iron') m.side = T.DoubleSide;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, COMMON, uni, k.t ? { tFab: { value: TEX[k.t] } } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float ao;${loose ? 'attribute vec3 rest;' : ''}varying float vAo;varying vec3 vRest;varying vec3 vRN;varying vec3 vWorld;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvAo=ao;vRest=${loose ? 'rest' : 'position'};vRN=normal;`).replace('#include <project_vertex>', `#include <project_vertex>\nvWorld=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAo;varying vec3 vRest;varying vec3 vRN;varying vec3 vWorld;uniform vec3 uRim;uniform float uRimK;uniform float uTime;uniform vec3 uGlow;uniform float uFlash;uniform float uHot;${k.t ? 'uniform sampler2D tFab;' : ''}
${NOISE}
vec3 tri(vec3 p,vec3 w){${k.t ? `p*=${k.s.toFixed(2)};return texture2D(tFab,p.yz).rgb*w.x+texture2D(tFab,p.xz+.37).rgb*w.y+texture2D(tFab,p.xy+.71).rgb*w.z;` : 'return vec3(.5);'}}
float folds(vec3 p){vec3 q=p*vec3(9.,9.,5.);float a=n3(q+n3(q*1.3)*2.2),b=n3(q*2.3+4.);return 1.-abs(a*2.-1.)+b*.35;}
float gFw=0.;
float hgt(vec3 p,vec3 w){float h=0.;${k.t ? `h+=tri(p,w).r*${(.0011 * k.b).toFixed(5)}*smoothstep(.0042,.0009,gFw);` : ''}${k.f ? `h+=folds(p)*${(.011 * k.f).toFixed(5)};` : ''}${k.mail ? `vec3 q=p*vec3(150.,150.,170.);h+=(sin(q.x+floor(q.z/3.14)*1.57)*sin(q.y)*.5+abs(sin(q.z)))*.0016;` : ''}${k.scr ? `h+=n3(p*38.)*.0022+n3(p*vec3(9.,9.,14.))*.0035;` : ''}${k.hair ? `h+=n3(p*vec3(230.,20.,150.))*.0042;` : ''}${k.skin ? `h+=n3(p*210.)*.00045+n3(p*80.)*.0006;` : ''}return h;}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
gFw=length(fwidth(vRest));vec3 tw=pow(abs(normalize(vRN)),vec3(4.));tw/=tw.x+tw.y+tw.z;float big=n3(vRest*4.3+1.7)*.6+n3(vRest*11.)*.4;${k.t ? `diffuseColor.rgb*=.45+1.1*tri(vRest,tw).g;` : ''}diffuseColor.rgb*=${k.skin ? '.86+.28*big' : k.m ? '.72+.56*big' : '.62+.76*big'};
${k.skin ? `{vec3 q=vRest;float s=abs(q.x);float face=smoothstep(-.06,-.10,q.y)*step(1.44,q.z);float brow=smoothstep(.0085,.003,abs(q.z-(1.5935+.10*(s-.014)-max(0.,s-.045)*.5)))*smoothstep(.006,.014,s)*smoothstep(.062,.045,s)*face;float eye=smoothstep(.026,.008,length(vec2(s-.0315,(q.z-1.5675)*1.5)))*face;float stub=smoothstep(1.545,1.50,q.z)*smoothstep(1.425,1.455,q.z)*smoothstep(.0,-.05,q.y)*(.6+.4*n3(q*420.));float lip=smoothstep(.007,.002,abs(q.z-1.5085))*smoothstep(.026,.014,s)*face;diffuseColor.rgb*=1.-.82*brow-.42*eye-.34*stub*(1.-lip);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,.72,.70),lip*.8);diffuseColor.rgb*=1.-.35*smoothstep(.55,.8,n3(q*13.+3.));}` : ''}${k.hair ? 'diffuseColor.rgb*=.45+1.15*n3(vRest*vec3(260.,18.,170.));' : ''}diffuseColor.rgb*=mix(.42,1.,vAo);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{float w=smoothstep(.35,1.,n3(vRest*6.+9.))*${(k.wet || 0).toFixed(2)};w=max(w,smoothstep(.55,.15,vRest.z)*${(k.wet || 0).toFixed(2)});roughnessFactor=mix(roughnessFactor,.5,w);diffuseColor.rgb*=1.-.22*w;${k.scr ? 'roughnessFactor+=.25*n3(vRest*26.)-.06;' : ''}}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 dx=dFdx(vRest),dy=dFdy(vRest);float h0=hgt(vRest,tw);vec2 dh=vec2(hgt(vRest+dx,tw)-h0,hgt(vRest+dy,tw)-h0);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);float fd=gl_FrontFacing?1.:-1.;vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);vec3 nn=abs(det)*normal-gr*${loose ? '1.' : 'fd'};if(dot(nn,nn)>1e-24)normal=normalize(nn);}`)
      .replace('#include <aomap_fragment>', `float aoK=vAo;reflectedLight.indirectDiffuse*=aoK;reflectedLight.indirectSpecular*=mix(.25,1.,aoK);reflectedLight.directDiffuse*=mix(.55,1.,aoK);reflectedLight.directSpecular*=mix(.35,1.,aoK);`)
      .replace('#include <opaque_fragment>', `{vec3 nw=inverseTransformDirection(normal,viewMatrix);float fr=${k.hair ? '.35*' : ''}pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.4);outgoingLight+=uRim*uRimK*fr*smoothstep(-.35,.75,nw.z*.75+nw.y*.55)*(.05+diffuseColor.rgb*2.1+${k.m ? '.10' : '.0'})*mix(.3,1.,vAo);${k.blade ? 'float ed=smoothstep(.02,.9,1.-abs(dot(normal,normalize(vViewPosition))));outgoingLight+=uGlow*(.55+.9*ed);' : ''}outgoingLight+=uFlash*vec3(.75,.88,1.)*(.012+.24*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.2));${k.blade ? 'outgoingLight+=uHot*vec3(1.6,.07,.04);' : ''}}outgoingLight=(outgoingLight.r+outgoingLight.g+outgoingLight.b)>=0.?min(outgoingLight,vec3(12.)):vec3(0.);
#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => name + (loose ? 'L' : ''); return m;
}
let BIN, INFO; export async function loadPeople(info, base = './data/') { INFO = info; BIN = await fetch(base + 'people.bin.gz').then(async r => { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }); /* some servers open it on the way */ await fabrics(base); }
const arr = (C, at, n) => new C(BIN, at, n);
function unpack(p) {
  const n = p.n, q = arr(Uint16Array, p.pos, n * 3), r = arr(Int8Array, p.nor, n * 3), a = arr(Uint8Array, p.ao, n), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Float32Array(n); const lo = p.kind === 'leg' ? .86 : p.kind ? .72 : ['torso', 'boot', 'shinwrap', 'armwrap', 'hose', 'cuisse'].includes(p.name) ? .58 : 0; // what was hidden under other clothes while he stood still is not dark when he moves
  for (let i = 0; i < n * 3; i++) { pos[i] = p.lo[i % 3] + q[i] / 65535 * p.s[i % 3]; nor[i] = r[i] / 127; } for (let i = 0; i < n; i++) ao[i] = lo + (1 - lo) * a[i] / 255;
  return { pos, nor, ao, idx: arr(p.wide ? Uint32Array : Uint16Array, p.idx, p.ni), J: arr(Uint8Array, p.J, n * 4), W: arr(Uint8Array, p.W, n * 4), pin: p.pin !== undefined ? arr(Float32Array, p.pin, n) : null };
}
export class Person {
  constructor(name, { size = 1, left = false } = {}) {
    const P = INFO.people[name]; this.name = name; this.body = new Body(size, P.small); this.group = new T.Group(); this.cloth = []; this.uni = { uGlow: { value: new T.Color(0, 0, 0) }, uFlash: { value: 0 }, uHot: { value: 0 } }; this.weapon = new T.Group(); this.weapon.matrixAutoUpdate = false; this.group.add(this.weapon);
    const bones = BONES.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; }); this.skel = new T.Skeleton(bones, BONES.map(() => new T.Matrix4())); const mats = {}; const mat = (n, l) => mats[n + l] ||= material(n, l, this.uni); this.fat = name === 'knight' ? .022 : 0;
    for (const p of P.parts) { const geo = unpack(p); let o;
      if (p.kind) { const c = new Cloth(p, geo, size, this.fat); c.orient(geo); this.cloth.push(c); o = new T.Mesh(c.geo, mat(p.mat, true)); o.matrixAutoUpdate = false; }
      else { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(geo.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(geo.nor, 3)); g.setAttribute('ao', new T.BufferAttribute(geo.ao, 1)); g.setIndex(new T.BufferAttribute(geo.idx, 1)); let m = mat(p.mat, false); if (p.split) { g.addGroup(0, p.split, 0); g.addGroup(p.split, p.ni - p.split, 1); m = [m, mat(p.mat2, false)]; }
        if (p.on === 'sword') { o = new T.Mesh(g, m); this.weapon.add(o); o.castShadow = true; o.frustumCulled = false; (this.parts ||= {})[p.name] = o; continue; }
        g.setAttribute('skinIndex', new T.BufferAttribute(geo.J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(geo.W, 4, true)); o = new T.SkinnedMesh(g, m); o.bindMode = 'detached'; o.bind(this.skel, new T.Matrix4()); o.matrixAutoUpdate = false; }
      o.frustumCulled = false; o.castShadow = o.receiveShadow = true; (this.parts ||= {})[p.name] = o; this.group.add(o);
    }
  }
  /** After the body has been solved: cloth, and everything to its place. */
  dress(dt, wind, time) { const b = this.body; for (let i = 0; i < BONES.length; i++) this.skel.bones[i].matrixWorld.copy(b.W[i]); this.skel.update(); this.weapon.matrix.copy(b.sword); this.weapon.matrixWorldNeedsUpdate = true; for (const c of this.cloth) c.step(dt, b, wind, time); }
}
