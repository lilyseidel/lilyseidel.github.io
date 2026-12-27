/* The lagoon: one continuous 3D place with six spots, each at its own hour.
   site.js tells it where to go; content.js decides the name and colours. */
(() => {

let T, R, cam, scene, mark, mist, flat, flatCam, post, rt, sun, hemi, lamp, water, sky, letters, gate, motes, moon;
let W = 1, H = 1, dpr = 1, time = 0, calm = false, hue = 0;
const U = { t: { value: 0 }, light: { value: null } };
const mouse = { x: 0, y: 0, sx: 0, sy: 0, wx: 99, on: false }, planes = [], bob = [], spin = [];
/* the LS monogram: where it stands, the height of its foot above the water, and its size */
const STAND = { x: 0, z: -6.5, y: 3.75, k: 1 };
const FALL = { value: null }; // heights between which the stone goes from shade to full light
const lerp = (a, b, k) => a + (b - a) * k, ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
/* turn a colour's hue but keep how light it looks (OKLab) */
const col = h => {
  const c = new T.Color(h); if (!hue) return c;
  const q = Math.cbrt, l = q(.4122214708 * c.r + .5363325363 * c.g + .0514459929 * c.b), m = q(.2119034982 * c.r + .6806995451 * c.g + .1073969566 * c.b), s = q(.0883024619 * c.r + .2817188376 * c.g + .6299787005 * c.b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, b = .0259040371 * l + .7827717662 * m - .808675766 * s, t = hue * Math.PI / 180, A = a * Math.cos(t) - b * Math.sin(t), B = a * Math.sin(t) + b * Math.cos(t);
  const x = (L + .3963377774 * A + .2158037573 * B) ** 3, y = (L - .1055613458 * A - .0638541728 * B) ** 3, z = (L - .0894841775 * A - 1.291485548 * B) ** 3, k = v => Math.min(1, Math.max(0, v));
  return c.setRGB(k(4.0767416621 * x - 3.3077115913 * y + .2309699292 * z), k(-1.2684380046 * x + 2.6097574011 * y - .3413193965 * z), k(-.0041960863 * x - .7034186147 * y + 1.707614701 * z));
};

/* camera spot, light and colour for every page */
const SPOTS = {
  home: { cam: [0, 1.75, 17], look: [0, 3.35, 0], at: [0, 0, 0], dir: [9, 8, 8], dim: 1, fn: 18, ff: 70,
    top: '#060607', mid: '#0d0e0f', hor: '#27282a', water: '#050606', sun: '#fff3e0', si: 3.1, hemi: '#8d9499', ground: '#14130f', hi: .42, veil: 0, star: 0 },
  work: { cam: [0, 3, -50], look: [0, 3.6, -80], at: [0, 0, -72], dir: [10, 14, 9],
    top: '#a9d3dc', mid: '#d6e8e2', hor: '#f7f3dd', water: '#5f97a3', sun: '#fff4dc', si: 2.5, hemi: '#d8eef0', ground: '#d9c4a8', hi: 1.5, veil: .3, star: 0 },
  now: { cam: [85, 2.6, -62], look: [85, 4.2, -88], at: [85, 0, -84], dir: [-8, 16, 10],
    top: '#5fa8e0', mid: '#a9d6ea', hor: '#eaf4e2', water: '#2f7fae', sun: '#fffbe8', si: 2.7, hemi: '#cfe8fb', ground: '#e8c9a4', hi: 1.4, veil: .25, star: 0 },
  abilities: { cam: [101, 3, -10], look: [120, 4.6, -10], at: [118, 0, -10], dir: [-12, 8, -9],
    top: '#e59a86', mid: '#f7c48e', hor: '#ffe7a6', water: '#b0706c', sun: '#ffd79a', si: 2.9, hemi: '#f6cdb4', ground: '#d98a63', hi: 1.25, veil: .3, star: 0 },
  interests: { cam: [85, 5.2, 42], look: [85, 2.6, 66], at: [85, 0, 60], dir: [-10, 6, 14],
    top: '#2f2f78', mid: '#9a4f92', hor: '#ff9474', water: '#33286b', sun: '#ff9f86', si: 1.7, hemi: '#7d6bc4', ground: '#7a3c6a', hi: 1.1, veil: 0, star: .35 },
  contact: { cam: [10, 2.6, 66], look: [10, 4, 86], at: [11, 0, 82], dir: [-9, 12, -4],
    top: '#0b1036', mid: '#222b6b', hor: '#4b57a8', water: '#111a4c', sun: '#8fa2ff', si: 1.1, hemi: '#4a58b8', ground: '#2a2456', hi: .95, veil: 0, star: 1 }
};
const cur = {}; let from = null, to = 'home', trip = 1, tripLen = 2.6, path = null, done = null;
const veil = { v: 0, target: 0, paper: 0, paperT: 0, col: null, paperCol: null };

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float caustic(vec2 p,float t){float a=vn(p*1.3+t*.35),b=vn(p*1.3-t*.3+9.);return pow(max(1.-abs(a-b)*1.9,0.),7.);}`;

/* chalky painted plaster, with light bouncing off the water onto its foot */
function plaster(c, o = {}) {
  const m = new T.MeshStandardMaterial({ color: col(c), roughness: o.rough ?? .92, metalness: 0, side: o.side || T.FrontSide });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.t; s.uniforms.uL = U.light;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uT;uniform vec3 uL;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q=abs(vWN.y)>.7?vWP.xz:vec2(vWP.x+vWP.z,vWP.y);
        diffuseColor.rgb*=.9+.17*fbm(q*1.1)+.05*(vn(q*22.)-.5);
        diffuseColor.rgb*=mix(.74,1.,smoothstep(-.1,1.1,vWP.y));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance+=diffuseColor.rgb*uL*caustic(q*1.5,uT)*exp(-max(vWP.y,0.)*.42)*.42;`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if(!(dot(gl_FragColor.rgb,vec3(1.))<60.))gl_FragColor=vec4(diffuseColor.rgb*.7,1.);`);
  };
  return m;
}
const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

/* a slab of wall with a round opening */
function slab(w, h, d, r, cx, cy) {
  const s = new T.Shape(); s.moveTo(-w / 2, -1); s.lineTo(w / 2, -1); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  if (r) { const o = new T.Path(); o.absarc(cx, cy, r, 0, Math.PI * 2, true); s.holes.push(o); }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 72 });
  g.translate(0, 0, -d); return g;
}
function disc(r, a, b, x, y, z, look) {
  const m = new T.Mesh(new T.CircleGeometry(r, 96), new T.ShaderMaterial({
    uniforms: { a: { value: col(a) }, b: { value: col(b) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.05,.95,u.y)),1.);}' }));
  m.position.set(x, y, z); m.lookAt(...look); scene.add(m); return m;
}

/* thin stalks with round heads that sway together */
function stalks() {
  const spots = [], put = (cx, cz, n, sx, sz, hx) => { for (let i = 0; i < n; i++) { const x = cx + rnd(-sx, sx), z = cz + rnd(-sz, sz); if (hx && Math.abs(x - cx) < hx) continue; spots.push([x, z, rnd(1.1, 3.9), rnd(.14, .42)]); } };
  put(-10.5, -2, 46, 4, 6); put(12.5, -1, 40, 3.6, 5); put(-3, -15, 26, 9, 3); const clear = spots.length; // none at home now
  put(0, -70, 60, 9.5, 16, 5.5); put(85, -84, 70, 17, 9, 7); put(131, -1, 26, 5, 5); put(129, -23, 26, 6, 5); put(85, 62, 60, 22, 9, 6); put(-1, 84, 46, 7, 7); put(22, 86, 26, 5, 6);
  const sway = m => { m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;')
    .replace('#include <project_vertex>', `vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      float sw=mvPosition.y*mvPosition.y*.014,ph=instanceMatrix[3][0]*.55+instanceMatrix[3][2]*.4;
      mvPosition.x+=sin(uT*.9+ph)*sw;mvPosition.z+=cos(uT*.7+ph*1.3)*sw*.6;
      mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`); }; return m; };
  const stem = new T.InstancedMesh(new T.CylinderGeometry(.018, .026, 1, 5).translate(0, .5, 0), sway(new T.MeshStandardMaterial({ color: col('#6a5a86'), roughness: 1 })), spots.length);
  const head = new T.InstancedMesh(new T.CylinderGeometry(1, 1, .12, 28).rotateX(Math.PI / 2), sway(new T.MeshStandardMaterial({ roughness: .8 })), spots.length);
  const o = new T.Object3D(), cs = ['#ee6a4d', '#ffd277', '#2b45c4', '#fff1e2', '#f59d86'].map(col);
  spots.forEach(([x, z, h, r], i) => {
    if (i < clear) h = r = .0001;
    o.rotation.set(0, 0, 0); o.position.set(x, i < clear ? -9 : -.3, z); o.scale.set(1, h + .3, 1); o.updateMatrix(); stem.setMatrixAt(i, o.matrix);
    o.position.y = i < clear ? -9 : h; o.scale.set(r, r, .5); o.rotation.set(rnd(-.5, .5), rnd(-.9, .9), 0); o.updateMatrix(); head.setMatrixAt(i, o.matrix); head.setColorAt(i, cs[Math.floor(rnd(0, 4.99))]);
  });
  head.castShadow = stem.castShadow = true; scene.add(stem, head);
  stem.frustumCulled = head.frustumCulled = false;
}

function build() {
  const wall = plaster('#f2b594'), pale = plaster('#f7dccb'), chalk = plaster('#fff0e4');
  /* home: the monogram on its pedestal, standing in dark water */
  gate = new T.Group(); scene.add(gate); monogram();
  mist = [[-14, 46, 7, .5], [-6.5, 38, 5, .42], [-1.5, 32, 3.4, .32], [7, 24, 2.2, .2]].map(([z, w, h, k], i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.t, k: { value: 0 }, c: { value: col('#9a9b9c') } },
    vertexShader: 'varying vec2 u;varying float x;void main(){u=uv;x=(modelMatrix*vec4(position,1.)).x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;varying float x;uniform float uT,k;uniform vec3 c;${NOISE}void main(){float n=fbm(vec2(x*.16+uT*${(.05 + i * .02).toFixed(3)}+${i * 7}.,u.y*2.2-uT*.03)),e=smoothstep(0.,.12,u.y)*pow(clamp(1.-u.y,0.,1.),1.7)*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);gl_FragColor=vec4(c,smoothstep(.34,.86,n)*e*k);}` }));
    m.position.set(0, h / 2 - .12, z); m.userData.k = k; m.renderOrder = 2 + i; gate.add(m); return m; });

  /* work: an avenue of slabs with moons cut out of them */
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const h = rnd(5.5, 11), m = mesh(slab(4.6, h, .9, rnd(.8, 1.35), rnd(-.5, .5), h * rnd(.55, .72)), i % 2 ? pale : chalk, s * (9.6 + i * .75), 0, -62 - i * 8.4); m.rotation.y = -s * .5;
  }
  /* now: nested tide rings, half under water */
  ['#ee6a4d', '#f5926f', '#ffc27d', '#fff0dc', '#2b45c4'].forEach((c, i) => {
    const m = mesh(new T.TorusGeometry(7.4 - i * 1.42, .42 - i * .035, 28, 120), plaster(c), 90.5, .3, -88 + i * .7); spin.push([m, i]); });
  /* abilities: two balancing acts */
  const pile = (x, z, k) => { let y = -.25; const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); scene.add(g);
    [['c', 1.7, .8, '#fff0e4'], ['s', 1.15, 2.3, '#ee6a4d'], ['c', 1.6, .3, '#2b45c4'], ['k', 1.1, 1.8, '#ffd277'], ['b', .9, .9, '#f7dccb'], ['t', .95, 2.4, '#f59d86'], ['s', .42, .84, '#2b45c4']].forEach(([t, r, h, c], i) => {
      const geo = t === 'c' ? new T.CylinderGeometry(r, r, h, 64) : t === 's' ? new T.SphereGeometry(r, 48, 32) : t === 'k' ? new T.CylinderGeometry(r, r * .35, h, 64) : t === 'b' ? new T.BoxGeometry(r * 1.7, h, r * 1.7) : new T.TorusGeometry(r, .26, 24, 72);
      const m = mesh(geo, plaster(c), 0, y + h / 2, 0, g); m.rotation.y = t === 't' ? -1.1 : i * .4; bob.push([m, m.position.y, .0, i, .035]); y += h; }); };
  pile(119, -4.6, .82); pile(127, -15.5, .62);
  const sl = mesh(slab(20, 6, 1.2, 2.1, -4, 3.2), wall, 136, 0, -4); sl.rotation.y = -1.35;
  disc(5.5, '#fff3c0', '#ff9a63', 165, 7, -16, [101, 3, -10]);
  /* interests: pebbles adrift and a sun half gone */
  disc(9, '#ffe09a', '#ff5f6d', 85, 1.2, 128, [85, 1.2, 42]);
  const pg = new T.SphereGeometry(1, 40, 24), pm = ['#6a4aa0', '#ee6a4d', '#f59d86', '#2b45c4', '#ffd277'].map(c => plaster(c));
  for (let i = 0; i < 44; i++) { const r = rnd(.35, 1.9), x = 85 + rnd(-26, 26), z = rnd(50, 86), m = mesh(pg, pm[i % 5], x, 0, z); m.scale.set(r, r * rnd(.35, .6), r * rnd(.7, 1)); m.rotation.y = rnd(0, 3); bob.push([m, rnd(-.05, .12), .09, i]); }
  /* contact: a hut on stilts with the light on */
  const wood = plaster('#6a68b8'), hut = new T.Group(); hut.position.set(5.4, 0, 81); hut.rotation.y = .36; scene.add(hut);
  mesh(new T.BoxGeometry(6.6, .22, 5), wood, 0, 1, 0, hut); mesh(new T.BoxGeometry(1.5, .16, 9), wood, -2.2, .92, -6.4, hut);
  for (const [x, z] of [[-3, -2.2], [3, -2.2], [-3, 2.2], [3, 2.2], [-2.8, -6], [-1.6, -6], [-2.8, -10], [-1.6, -10]]) mesh(new T.CylinderGeometry(.08, .08, 3, 8), wood, x, -.4, z, hut);
  mesh(new T.BoxGeometry(3.6, 2.5, 3), plaster('#e8a0a0'), .8, 2.35, .4, hut);
  const rs = new T.Shape(); rs.moveTo(-2.1, 0); rs.lineTo(0, 1.75); rs.lineTo(2.1, 0); rs.closePath();
  mesh(new T.ExtrudeGeometry(rs, { depth: 3.5, bevelEnabled: false }), plaster('#3a47b4'), .8, 3.6, -1.35, hut);
  const glow = new T.MeshBasicMaterial({ color: new T.Color('#ffb648').multiplyScalar(2.1) });
  const win = (x, y, w, h, z = -1.13) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), glow); m.position.set(x, y, z); m.rotation.y = Math.PI; hut.add(m); };
  win(1.6, 2.5, .95, 1.05); win(0, 2.1, .75, 1.75); const rw = new T.Mesh(new T.CircleGeometry(.3, 32), glow); rw.position.set(.8, 4.3, -1.37); rw.rotation.y = Math.PI; hut.add(rw);
  mesh(new T.CylinderGeometry(.04, .04, 2.5, 8), wood, -2.95, 2.1, -9.6, hut);
  const lg = new T.Mesh(new T.SphereGeometry(.24, 24, 16), glow); lg.position.set(-2.95, 3.4, -9.6); hut.add(lg);
  lamp = new T.PointLight('#ffa24a', 0, 22, 1.5); lamp.position.set(.6, 2.6, -3.2); hut.add(lamp);
  const l2 = new T.PointLight('#ffa24a', 14, 12, 1.6); l2.position.set(-2.95, 3.4, -9.6); hut.add(l2);
  moon = disc(1.5, '#fff6dc', '#cfd6ff', 7.5, 18, 120, [10, 2.6, 66]);

  /* far dunes, so there is always a horizon */
  const dm = new T.MeshStandardMaterial({ color: col('#c98fa8'), roughness: 1 }), dg = new T.SphereGeometry(1, 40, 20);
  for (const [cx, cz, a] of [[0, 0, -1.57], [0, -72, -1.57], [85, -84, -1.57], [118, -10, 0], [85, 60, 1.57], [10, 82, 1.57]]) for (let i = 0; i < 6; i++) {
    if (!cx && !cz && i > 0 && i < 5) continue;
    const t = a + (i - 2.5) * .3 + rnd(-.1, .1), d = rnd(48, 66), m = new T.Mesh(dg, dm); m.position.set(cx + Math.cos(t) * d, -1, cz + Math.sin(t) * d); m.scale.set(rnd(12, 24), rnd(2.5, 7), rnd(12, 20)); if (cx || cz) scene.add(m); }
  stalks();
  /* drifting motes */
  const n = 170, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
  motes = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.t, c: { value: new T.Vector3() }, s: { value: 1 }, k: { value: 1 } },
    vertexShader: 'uniform float uT,s;uniform vec3 c;varying float a;void main(){vec3 d=vec3(26.,9.,26.),p=position*d+vec3(sin(uT*.2+position.y*20.),uT*.12,cos(uT*.17+position.x*20.));p=mod(p-c,d)-d*.5+c;p.y=mod(position.y*9.+uT*.1,9.);vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(1.,4.,-v.z)*smoothstep(0.,1.,p.y)*smoothstep(9.,7.,p.y);gl_PointSize=s*(.6+position.x)*28./-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: 'varying float a;uniform float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.95,.86,smoothstep(.5,.1,d)*a*.55*k);}' }));
  motes.frustumCulled = false; scene.add(motes);
}

/* marble: soft veins, fine tool marks, dark and wet where it meets the water */
function stone(c = '#e6e2d9') {
  const m = new T.MeshStandardMaterial({ color: c, roughness: .58 });
  m.onBeforeCompile = s => { s.uniforms.uT = U.t; s.uniforms.uL = U.light; s.uniforms.uF = FALL;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 org;varying vec3 vWP;varying vec3 vOP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vOP=org;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vOP;uniform float uT;uniform vec3 uL;uniform vec2 uF;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 mq=vec2(vOP.x+vOP.z*.6,vOP.y-vOP.z*.35);float flow=fbm(mq*.55+vec2(fbm(mq*.8+3.)*2.6,0.)),vein=1.-smoothstep(0.,.035,abs(flow-.47));
        diffuseColor.rgb*=.86+.2*fbm(mq*1.3+11.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.61,.64),vein*.55*fbm(mq*2.));
        diffuseColor.rgb*=mix(.4,1.,smoothstep(.05,1.,vWP.y));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float hh=fbm(mq*2.1)*.014+vn(mq*vec2(17.,11.))*.0012;vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);
        normal=normalize(abs(dt)*normal+sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uL*caustic(vec2(vWP.x+vWP.z,vWP.y)*1.1,uT*.7)*exp(-max(vWP.y,0.)*.6)*.16;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif(!(dot(gl_FragColor.rgb,vec3(1.))<60.))gl_FragColor=vec4(diffuseColor.rgb*.3,1.);\ngl_FragColor.rgb*=mix(.1,1.,smoothstep(uF.x,uF.y,vWP.y));'); };
  return m;
}

/* The LS monogram, cut like an inscription. L is a fluted column with its foot running out to the right; S is a chiselled
   letter standing in the corner, its top passing behind the column and its tail in front. Built from separate blocks. */
const S_LINE = [[.80, .56, .68, .86, .38, 1, .04, 1], [.04, 1, -.42, 1, -.80, .82, -.80, .50], [-.80, .50, -.80, .14, -.38, .07, .02, -.03], [.02, -.03, .44, -.13, .86, -.20, .86, -.53], [.86, -.53, .86, -.84, .46, -1, -.02, -1], [-.02, -1, -.42, -1, -.74, -.86, -.90, -.52]];
function monogram() {
  const m = stone(), dark = stone('#57544f'); mark = { g: new T.Group(), parts: [] }; gate.add(mark.g); let sd = 3; const rn = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
  /* one block: remembers where it belongs and where it drifts in from */
  const add = (geo, order, fixed) => { geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new T.Vector3()); geo.setAttribute('org', geo.attributes.position.clone()); geo.translate(-c.x, -c.y, -c.z);
    const o = new T.Mesh(geo, fixed ? dark : m); o.castShadow = o.receiveShadow = true; o.position.copy(c); mark.g.add(o); if (fixed) return;
    const a = Math.atan2(c.y - 3, c.x) + rn(-.5, .5), d = rn(2.2, 5); mark.parts.push({ o, c, order, off: new T.Vector3(Math.cos(a) * d, Math.sin(a) * d * .55 + rn(0, 1.6), rn(-2.5, 1.5)), rot: [rn(-.9, .9), rn(-1.2, 1.2), rn(-.8, .8)], near: 0 }); };
  /* a smooth sheet from a grid of points; edges between sheets stay sharp */
  const sheets = list => { const p = [], ix = []; for (const [nu, nv, f] of list) { const b = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...f(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = b + i * (nv + 1) + j; ix.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const cutout = (pts, d, bev, z = 0) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 1 }); g.translate(0, 0, z - d / 2 + bev); return g; };
  const box = (x, y, wd, h, d, bev = .05) => cutout([[x - wd / 2, y], [x + wd / 2, y], [x + wd / 2, y + h], [x - wd / 2, y + h]], d, bev);

  /* L: base, five fluted drums, capital */
  const X = -1.75, Y0 = 1.06, Y1 = 6.1, n = 5, R0 = .74, FL = 18;
  const rad = y => { const k = (y - Y0) / (Y1 - Y0); return R0 * (1 - .15 * k - .05 * k * k); };
  for (let i = 0; i < n; i++) { const a = Y0 + (Y1 - Y0) * i / n + .012, b = Y0 + (Y1 - Y0) * (i + 1) / n - .012, at = (y, th, k) => { const r = rad(y) * k; return [X + Math.sin(th) * r, y, Math.cos(th) * r]; };
    const S = []; for (let f = 0; f < FL; f++) S.push([7, 8, (u, v) => { const y = v < .02 ? a : v > .98 ? b : a + (b - a) * v, e = v < .02 || v > .98 ? .975 : 1; return at(y, (f + u) / FL * Math.PI * 2, e * (1 - .115 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))))); }]);
    S.push([FL * 2, 1, (u, v) => at(b, u * Math.PI * 2, v * .97)]); S.push([FL * 2, 1, (u, v) => at(a, -u * Math.PI * 2, v * .97)]); add(sheets(S), 1 + i); }
  const cap = new T.LatheGeometry([[0, 0], [.585, 0], [.6, .04], [.585, .08], [.64, .11], [.76, .22], [.82, .32], [.82, .46], [.78, .5], [0, .5]].map(p => new T.Vector2(...p)), 72); cap.translate(X, Y1 + .01, 0); add(cap, n + 1);
  /* the foot of the L, in three blocks, ending in an upturned serif */
  const fd = 1.8, fh = 1.04, FX = X - R0 - .06; add(cutout([[FX, 0], [-.62, 0], [-.62, fh], [FX, fh]], fd, .06), 0); add(cutout([[-.605, 0], [1.3, 0], [1.3, fh], [-.605, fh]], fd, .06), .3); add(cutout([[1.315, 0], [3.0, 0], [3.3, 2.05], [3.06, 2.05], [2.74, 1.42], [2.1, fh], [1.315, fh]], fd, .06), .6);

  /* S: one stroke, thick in the spine and thin at top and bottom, with a ridge down its face */
  const W2 = 1.62, H2 = 1.98, CX = .72, CY = 3.35, bez = (q, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * q[0] + b * q[2] + c * q[4] + d * q[6], a * q[1] + b * q[3] + c * q[5] + d * q[7]]; };
  const L = []; for (let i = 0; i <= 240; i++) { const t = i / 240 * 6, k = Math.min(5, t | 0), [x, y] = bez(S_LINE[k], t - k); L.push([CX + x * W2, CY + y * H2]); }
  const run = [0]; for (let i = 1; i <= 240; i++) run.push(run[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const len = run[240];
  const spine = u => { const s = Math.max(0, Math.min(1, u)) * len; let i = 0; while (i < 239 && run[i + 1] < s) i++; const k = (s - run[i]) / (run[i + 1] - run[i]); return [lerp(L[i][0], L[i + 1][0], k), lerp(L[i][1], L[i + 1][1], k)]; };
  const ring = (u, e = 1) => { const [x, y] = spine(u), a = spine(u - .006), b = spine(u + .006), dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy), nx = -dy / q, ny = dx / q, end = Math.min(u, 1 - u), hw = (.17 + .27 * Math.pow(Math.sin(Math.PI * u), 6) + .1 * Math.exp(-Math.pow((u - .25) / .07, 2)) + .1 * Math.exp(-Math.pow((u - .75) / .07, 2)) + .24 * Math.exp(-end / .028)) * e, z = -.42 + .95 * u;
    return [[-hw, -.42], [-hw, .12], [0, .12 + hw * .85], [hw, .12], [hw, -.42]].map(([p, d]) => [x + nx * p, y + ny * p, z + d]); };
  const cuts = [0, .13, .27, .42, .58, .73, .87, 1];
  for (let i = 0; i < 7; i++) { const a = cuts[i] + (i ? .0016 : 0), b = cuts[i + 1] - (i < 6 ? .0016 : 0), U2 = 22, at = u => ring(a + (b - a) * Math.min(1, Math.max(0, (u * U2 - 1) / (U2 - 2))), u < .5 / U2 || u > 1 - .5 / U2 ? .965 : 1), S = [];
    const rows = Array.from({ length: U2 + 1 }, (_, k) => at(k / U2)); for (let f = 0; f < 5; f++) S.push([U2, 1, (u, v) => rows[Math.round(u * U2)][v ? (f + 1) % 5 : f]]);
    for (const e of [0, 1]) { const c = rows[e * U2], o = [0, 1, 2].map(k => c.reduce((s, p) => s + p[k], 0) / 5); S.push([5, 1, (u, v) => v ? o : c[(e ? 5 - Math.round(u * 5) : Math.round(u * 5)) % 5]]); }
    add(sheets(S), 2 + i * .75); }

  /* pedestal and steps */
  add(box(.38, -.3, 6.9, .28, 3.2, .07), 0, true); add(box(.38, -9, 6.3, 8.68, 2.9, .06), 0, true);
  mark.steps = new T.Group(); gate.add(mark.steps); [[9.4, .95, 5.2], [11.6, .5, 7]].forEach(([wd, h, d]) => { const g = box(0, -1, wd, 1 + h, d, .05); g.setAttribute('org', g.attributes.position.clone()); const o = new T.Mesh(g, dark); o.receiveShadow = o.castShadow = true; mark.steps.add(o); }); mark.steps.position.set(STAND.x, 0, STAND.z);
}

/* the name, cut out as solid letters that float above the water */
function shapesOf(d) {
  const p = new T.ShapePath(), re = /([MLQCZ])([^MLQCZ]*)/g; let m;
  while (m = re.exec(d)) { const n = m[2].trim().split(' ').map(Number);
    if (m[1] === 'M') p.moveTo(n[0], n[1]); else if (m[1] === 'L') p.lineTo(n[0], n[1]); else if (m[1] === 'Q') p.quadraticCurveTo(...n); else if (m[1] === 'C') p.bezierCurveTo(...n); }
  return p.toShapes();
}
function makeName(name) {
  const F = window.LETTERS; letters = { group: new T.Group(), list: [], rows: [], z: 3 }; scene.add(letters.group);
  if (!F || [...name].some(c => !F.g[c.normalize('NFC')] && c !== ' ')) return false;
  const m = new T.MeshStandardMaterial({ color: '#f4f0e8', roughness: .9, emissive: '#f4f0e8', emissiveIntensity: .42 }), Q = F.u / 1240, words = name.trim().split(/\s+/);
  letters.words = words.map(w => { let x = 0; const out = [], cs = [...w];
    cs.forEach((c, i) => { const [adv, d] = F.g[c], g = new T.ExtrudeGeometry(shapesOf(d), { depth: 44 * Q, bevelEnabled: true, bevelSize: 2 * Q, bevelThickness: 4 * Q, bevelSegments: 3, curveSegments: 10 });
      g.translate(-adv / 2, 0, -22 * Q); const N = g.attributes.normal.array; for (let k = 0; k < N.length; k += 3) if (!(Math.hypot(N[k], N[k + 1], N[k + 2]) > .1)) { N[k] = N[k + 1] = 0; N[k + 2] = 1; } const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; const h = new T.Group(); h.add(o); letters.group.add(h);
      const L = { o: h, x: x + adv / 2, i: letters.list.length, up: 0, dip: 0 }; out.push(L); letters.list.push(L); x += adv + (F.k[c + cs[i + 1]] || 0); });
    return { out, w: x }; });
  /* letters with tails (y, g, p) lift the name so the tail clears the water */
  const low = Math.min(...letters.list.map(L => { const g = L.o.children[0].geometry; g.computeBoundingBox(); return g.boundingBox.min.y; })); letters.tail = low < -60 * Q ? -low + 12 * Q : 0;
  return true;
}
const FLOAT = .72;
function layName() {
  if (!letters?.words) return; const F = window.LETTERS, tall = W / H < .95, vis = 2 * Math.tan(cam.fov * Math.PI / 360) * (17 - letters.z) * (W / H), gap = F.u * .2;
  const rows = tall && letters.words.length > 1 ? [letters.words.slice(0, Math.ceil(letters.words.length / 2)), letters.words.slice(Math.ceil(letters.words.length / 2))] : [letters.words];
  const rw = rows.map(r => r.reduce((a, w) => a + w.w, 0) + gap * (r.length - 1)), s = Math.min(vis * (tall ? .84 : .62) / Math.max(...rw), (tall ? 1.27 : 1.6) / F.cap);
  letters.s = s;
  rows.forEach((r, ri) => { let x = -rw[ri] / 2; const y = (rows.length - 1 - ri) * F.cap * 1.52 * s; for (const w of r) { for (const L of w.out) { L.wx = (x + L.x) * s; L.y = y; L.o.scale.setScalar(s); L.o.position.x = L.wx; } x += w.w + gap; } });
  letters.group.position.set(0, FLOAT + letters.tail * s, letters.z);
  { const [p, l] = spotCam('home'); letters.group.rotation.x = Math.atan2(l.y - p.y, p.z - l.z); } // face the lens squarely, so upright strokes stay upright
  letters.top = FLOAT + rows.length * F.cap * 1.52 * s;
}

async function init(o) {
  hue = o.hue || 0; calm = o.calm;
  T = await import('three'); o.step(.35);
  const { Reflector } = await import('three/addons/objects/Reflector.js'); o.step(.5);
  R = new T.WebGLRenderer({ canvas: o.canvas, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = false;
  U.light.value = new T.Color(); FALL.value = new T.Vector2(2.2, 6.2);
  const covers = await stills(o.stills || [], k => o.step(.6 + k * .25)); o.covers(covers);
  scene = new T.Scene(); scene.fog = new T.Fog('#fff', 20, 98);
  cam = new T.PerspectiveCamera(38, 1, .1, 400); cam.position.set(...SPOTS.home.cam);
  hemi = new T.HemisphereLight('#fff', '#fff', 1); sun = new T.DirectionalLight('#fff', 2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 5;
  scene.add(hemi, sun, sun.target);
  sky = new T.Mesh(new T.SphereGeometry(260, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { dim: { value: 0 }, top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() }, star: { value: 0 }, uT: U.t },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor;uniform float star,uT,dim;${NOISE}void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(hor,mid,smoothstep(.0,.2,y));c=mix(c,top,smoothstep(.12,.62,y));
      vec2 q=n.xz/(abs(y)+.16);float cl=smoothstep(.48,.86,fbm(q*vec2(.55,1.5)+uT*.008));c=mix(c,mix(hor,vec3(1.),.35*(1.-dim)),cl*.5*smoothstep(.02,.2,y)*(1.-star*.75));
      vec2 g=vec2(atan(n.z,n.x)*60.,asin(clamp(y,-1.,1.))*60.);float s=h21(floor(g));float r=length(fract(g)-.5);c+=star*step(.965,s)*smoothstep(.16,.02,r)*(.5+.5*sin(uT*1.4+s*400.))*smoothstep(.04,.3,y);
      gl_FragColor=vec4(c,1.);}` })); scene.add(sky);
  build();
  const named = makeName(o.name);
  const small = Math.min(innerWidth, innerHeight) < 600;
  water = new Reflector(new T.PlaneGeometry(420, 420), { textureWidth: small ? 512 : 1024, textureHeight: small ? 768 : 640, multisample: small ? 0 : 2, clipBias: .003, shader: { name: 'Lagoon',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, deep: { value: new T.Color() }, fogC: { value: new T.Color() }, rip: { value: Array.from({ length: 8 }, () => new T.Vector3(0, 0, -99)) }, eye: { value: new T.Vector3() } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 w;void main(){vU=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float uT;uniform vec3 deep,fogC,eye,rip[8];varying vec4 vU;varying vec3 w;${NOISE}
      float hgt(vec2 p){return vn(p*vec2(.5,1.1)+uT*vec2(.12,.22))*.62+vn(p*vec2(1.3,2.6)-uT*vec2(.2,.16))*.28+vn(p*vec2(3.4,6.)+uT*.35)*.1;}
      void main(){float dist=length(w-eye);vec2 p=w.xz;float e=.06,h=hgt(p);vec2 n=vec2(hgt(p+vec2(e,0.))-h,hgt(p+vec2(0.,e))-h)/e;
      for(int i=0;i<8;i++){vec2 d=p-rip[i].xy;float a=uT-rip[i].z,l=length(d);if(a<5.&&l<9.){float f=l-a*1.9;n+=normalize(d+1e-4)*sin(f*7.)*exp(-f*f*2.2)*exp(-a*.95)*1.1;}}
      vec2 u=vU.xy/vU.w;float k=.046/(1.+dist*.02);u+=n*vec2(k*.75,k*1.5);vec3 r=texture2D(tDiffuse,clamp(u,.002,.998)).rgb;
      r=mix(r,texture2D(tDiffuse,clamp(u+n*.012+vec2(0.,.006),.002,.998)).rgb,.5);
      vec3 v=normalize(eye-w);float fr=.36+.6*pow(1.-clamp(v.y+n.y*.05,0.,1.),2.6);vec3 c=mix(deep,r,clamp(fr,0.,.95));
      c+=fogC*pow(clamp(n.x*.9+n.y*.7,0.,1.),4.)*.5*smoothstep(50.,4.,dist);
      c=mix(c,fogC,smoothstep(26.,104.,dist));gl_FragColor=vec4(max(c,0.),1.);}` } });
  water.rotation.x = -Math.PI / 2; scene.add(water);
  rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture }, uT: U.t, warp: { value: 0 }, veil: { value: 0 }, vc: { value: new T.Color() }, paper: { value: 0 }, pc: { value: new T.Color() }, asp: { value: 1 }, still: { value: calm ? 1 : 0 }, dim: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float uT,warp,veil,paper,asp,still,dim;uniform vec3 vc,pc;${NOISE}
      vec3 px(vec2 p){return texture2D(t,p).rgb;}
      void main(){vec2 c=u-.5,p=u;float d=length(c*vec2(asp,1.));
      if(warp>.001){float a=fbm(vec2(u.x*3.*asp,u.y*4.-uT*1.4)),b=fbm(vec2(u.y*5.,u.x*4.*asp+uT));p+=(vec2(a,b)-.47)*warp*.17;p=(p-.5)*(1.-warp*.12)+.5;}
      vec2 ca=c*dot(c,c)*(.011*(1.-dim)+warp*.05);vec3 o=vec3(px(p+ca).r,px(p).g,px(p-ca).b);
      vec3 g=vec3(0.);for(int i=0;i<6;i++){float an=float(i)*1.047;g+=textureLod(t,p+vec2(cos(an)/asp,sin(an))*.022,4.6).rgb;}g/=6.;
      o=mix(o,max(o,g),.36-.31*dim)+g*g*.045*(1.-dim);o=mix(o,g,smoothstep(.55,1.15,d)*.4+warp*.25);
      o*=1.-smoothstep(.45,1.25,d)*.24;o=mix(o,vc,veil);o=mix(o,pc,paper);
      o=mix(o,1.-exp(-o*1.35),smoothstep(.72,1.5,max(o.r,max(o.g,o.b))));
      o=mix(o*12.92,1.055*pow(max(o,1e-5),vec3(.41667))-.055,step(.0031308,o));
      float n=h21(u*vec2(1931.,1187.)+fract(uT*7.3)*(1.-still)*91.);o+=(n-.5)*mix(.042,.018,dim)*(1.-paper*.5);gl_FragColor=vec4(o,1.);}` }));
  post.frustumCulled = false; flat = new T.Scene(); flatCam = new T.OrthographicCamera(0, 1, 0, -1, -10, 10);
  veil.col = new T.Color(); veil.paperCol = col(o.paper || '#fbf1e6');
  for (const k in SPOTS) { const s = SPOTS[k] = Object.assign({ dim: 0, fn: 20, ff: 98 }, SPOTS[k]); for (const c of ['top', 'mid', 'hor', 'water', 'sun', 'hemi', 'ground']) s[c] = col(s[c]); }
  for (const c of ['top', 'mid', 'hor', 'water', 'sun', 'hemi', 'ground']) cur[c] = SPOTS.home[c].clone();
  Object.assign(cur, { si: 2, hi: 1, star: 0, dim: 0, fn: 20, ff: 98, pos: new T.Vector3(), look: new T.Vector3(), at: new T.Vector3(), dir: new T.Vector3() });
  resize(); jump(o.start || 'home'); o.step(.9);
  R.compile(scene, cam); frame(0, .016); o.step(1);
  return { named };
}

function resize() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.75) * (resize.q || 1); R.setPixelRatio(dpr); R.setSize(W, H, false);
  const tall = W / H < .95; cam.aspect = W / H; cam.fov = tall ? 50 : 38; cam.updateProjectionMatrix(); rt.setSize(Math.round(W * dpr), Math.round(H * dpr));
  Object.assign(flatCam, { left: 0, right: W, top: 0, bottom: -H }); flatCam.updateProjectionMatrix(); post.material.uniforms.asp.value = W / H; motes.material.uniforms.s.value = dpr * H / 800;
  if (mark) { mark.g.scale.setScalar(tall ? .98 : STAND.k); mark.g.position.set(STAND.x - .38, tall ? 6.9 : STAND.y, STAND.z); FALL.value.set(tall ? 4.2 : 2.2, tall ? 7.2 : 4); } moon.visible = !tall; layName();
}
const spotCam = id => { const s = SPOTS[id], tall = W / H < .95, p = new T.Vector3(...s.cam), l = new T.Vector3(...s.look); if (tall) { if (id === 'contact') { p.x -= 3.6; l.x -= 3.6; l.y += 2.7; } if (id === 'abilities') l.z += 3; if (id === 'home') { l.y += .15; p.y += .2; } } return [p, l]; };
function setMix(a, b, k) { for (const c of ['top', 'mid', 'hor', 'water', 'sun', 'hemi', 'ground']) cur[c].copy(a[c]).lerp(b[c], k); for (const n of ['si', 'hi', 'star', 'dim', 'fn', 'ff']) cur[n] = lerp(a[n], b[n], k); cur.at.set(...a.at).lerp(new T.Vector3(...b.at), k); cur.dir.set(...a.dir).lerp(new T.Vector3(...b.dir), k); }
function jump(id) { to = id; from = id; trip = 1; const [p, l] = spotCam(id); cur.pos.copy(p); cur.look.copy(l); setMix(SPOTS[id], SPOTS[id], 1); if (id === 'home') rise(); }
function rise() { letters?.list.forEach(L => { L.up = calm ? 1 : 0; L.d = L.i * .07 + .9; }); }
let lightUp = 0; // the light comes up and the monogram assembles once, when you first arrive
function go(id, len = 2.6) {
  if (calm || id === to) { if (id !== to) jump(id); return; }
  const [p, l] = spotCam(id), a = cur.pos.clone(), mid = to === 'home' && id === 'work' || to === 'work' && id === 'home' ? new T.Vector3(STAND.x + 7.5, 4.2, STAND.z) : a.clone().add(p).multiplyScalar(.5).setY(7.5 + a.distanceTo(p) * .03);
  path = { c: new T.CatmullRomCurve3([a, mid, p]), l0: cur.look.clone(), l1: l, a: { ...Object.fromEntries(['top', 'mid', 'hor', 'water', 'sun', 'hemi', 'ground'].map(c => [c, cur[c].clone()])), si: cur.si, hi: cur.hi, star: cur.star, dim: cur.dim, fn: cur.fn, ff: cur.ff, at: cur.at.toArray(), dir: cur.dir.toArray() } };
  from = to; to = id; trip = 0; tripLen = len; if (id === 'home') setTimeout(rise, len * 620);
}

/* pictures drawn on the canvas under their page elements, so they can bend and melt */
function plane(el, src, o = {}) {
  const u = { r: { value: new T.Vector4() }, tex: { value: null }, ta: { value: 1.6 }, vel: { value: 0 }, uT: U.t, hov: { value: 0 }, m: { value: new T.Vector2(.5, .5) }, op: { value: 0 }, vp: { value: new T.Vector2(1, 1) }, rad: { value: o.rad ?? 4 } };
  const m = new T.Mesh(plane.g ||= new T.PlaneGeometry(1, 1, 36, 24), new T.ShaderMaterial({ transparent: true, depthTest: false, uniforms: u,
    vertexShader: `uniform vec4 r;uniform vec2 vp;uniform float vel,uT;varying vec2 u;void main(){u=uv;vec2 p=vec2(r.x+uv.x*r.z,r.y+(1.-uv.y)*r.w);
      float a=p.x/vp.x*6.283,b=(p.y/vp.y-.5);p.y+=sin(a+uT*1.6)*vel*.34+cos(a*.5)*vel*.25;p.x+=(p.x/vp.x-.5)*b*b*abs(vel)*2.2;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,-p.y,0.,1.);}`,
    fragmentShader: `uniform sampler2D tex;uniform vec4 r;uniform float ta,uT,hov,op,vel,rad;uniform vec2 m;varying vec2 u;void main(){float ba=r.z/r.w;vec2 s=ba>ta?vec2(1.,ta/ba):vec2(ba/ta,1.);
      vec2 d=(u-m)*vec2(ba,1.);float l=length(d),w=sin(l*26.-uT*5.)*exp(-l*4.5)*hov*.016;vec2 p=(u-.5)*(1.-hov*.05)+normalize(d+1e-4)*w;p=p*s+.5;float c=vel*.00016+w*.35;
      vec3 o=vec3(texture2D(tex,p+vec2(0.,c)).r,texture2D(tex,p).g,texture2D(tex,p-vec2(0.,c)).b);
      vec2 q=abs((u-.5)*r.zw)-r.zw*.5+rad;float e=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;gl_FragColor=vec4(o,op*smoothstep(.6,-.6,e));
      #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.visible = false; flat.add(m);
  const p = { el, m, u, on: false, from: null, k: 1, hov: 0, order: 0 }; planes.push(p);
  const img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = 'anonymous';
  img.onload = () => { try { const t = new T.Texture(img); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true; R.initTexture(t); u.tex.value = t; u.ta.value = img.naturalWidth / img.naturalHeight; p.own = true; p.ready = true; el.classList.add('lit'); } catch (e) { p.kill(); } };
  if (o.like?.ready) { u.tex.value = o.like.u.tex.value; u.ta.value = o.like.u.ta.value; p.ready = true; el.classList.add('lit'); } else img.src = src;
  el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); u.m.value.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height); p.hov = 1; });
  el.addEventListener('pointerleave', () => p.hov = 0);
  p.kill = () => { const i = planes.indexOf(p); if (i >= 0) planes.splice(i, 1); flat.remove(m); m.material.dispose(); if (p.own) u.tex.value?.dispose(); el.classList.remove('lit'); };
  return p;
}

let slow = 0, seen = 0, vel = 0;
function frame(t, dt) {
  time += calm ? 0 : dt; U.t.value = time; dt = Math.min(dt, .05);
  if (!calm && dt > 0 && ++seen > 50 && trip >= 1) { slow = lerp(slow, dt, .06); if (slow > .03 && (resize.q || 1) > .5) { resize.q = (resize.q || 1) * .8; slow = 0; seen = 0; resize(); } }
  let warp = 0;
  if (trip < 1) { trip = Math.min(1, trip + dt / tripLen); const k = ease(trip); path.c.getPoint(k, cur.pos); cur.look.lerpVectors(path.l0, path.l1, ease(Math.min(1, trip * 1.12))); setMix(path.a, SPOTS[to], k); warp = Math.pow(Math.sin(trip * Math.PI), 2) * .9; }
  const e = 1 - Math.pow(.02, dt); mouse.sx = lerp(mouse.sx, mouse.x, e); mouse.sy = lerp(mouse.sy, mouse.y, e);
  const px = calm ? 0 : mouse.sx, py = calm ? 0 : mouse.sy, dx = cur.look.x - cur.pos.x, dz = cur.look.z - cur.pos.z, dl = Math.hypot(dx, dz) || 1;
  cam.position.set(cur.pos.x - dz / dl * px * .9, Math.max(.7, cur.pos.y + py * .45 + Math.sin(time * .4) * .05), cur.pos.z + dx / dl * px * .9); cam.lookAt(cur.look); cam.updateMatrixWorld();
  sky.position.copy(cam.position); const su = sky.material.uniforms; su.top.value.copy(cur.top); su.mid.value.copy(cur.mid); su.hor.value.copy(cur.hor); su.star.value = cur.star; su.dim.value = cur.dim;
  scene.fog.color.copy(cur.hor).lerp(cur.mid, .25); scene.fog.near = cur.fn; scene.fog.far = cur.ff; hemi.color.copy(cur.hemi); hemi.groundColor.copy(cur.ground); hemi.intensity = cur.hi; sun.color.copy(cur.sun); sun.intensity = cur.si; sun.target.position.copy(cur.at); sun.position.copy(cur.at).addScaledVector(cur.dir, 2.2);
  U.light.value.copy(cur.sun).multiplyScalar(cur.si * .34); lamp.intensity = 60 * cur.star + Math.sin(time * 9) * .8;
  const wu = water.material.uniforms; water.position.x = cam.position.x; water.position.z = cam.position.z; wu.uT.value = time; wu.deep.value.copy(cur.water); wu.fogC.value.copy(scene.fog.color); wu.eye.value.copy(cam.position); motes.material.uniforms.c.value.copy(cam.position); motes.material.uniforms.k.value = 1 - cur.dim;
  if (!calm) { for (const [m, y, a, i, r] of bob) { if (a) m.position.y = y + Math.sin(time * .7 + i * 1.7) * a; if (r) m.rotation.z = Math.sin(time * .5 + i * .9) * r; } for (const [m, i] of spin) { m.rotation.y = Math.sin(time * .16 + i * .5) * .55; m.rotation.x = Math.cos(time * .13 + i * .7) * .16; } }
  if (cur.dim > .01) { // the light comes up, the blocks drift in and lock together, and the light then follows the pointer
    lightUp = calm ? 1 : Math.min(1, lightUp + dt / 6); sun.intensity *= lerp(1, .12 + .88 * ease(Math.min(1, lightUp * 1.3)), cur.dim); sun.position.x += px * 13 * cur.dim; sun.position.y += py * 5 * cur.dim;
    if (mark) { mark.g.rotation.y = px * .13 + (calm ? 0 : Math.sin(time * .12) * .03) - .1; const f = Math.tan(cam.fov * Math.PI / 360) * (17 - STAND.z), mx = mouse.sx * f * cam.aspect - mark.g.position.x, my = 3.7 + mouse.sy * f - mark.g.position.y, on = mouse.on && !calm && to === 'home' && lightUp >= 1;
      for (const p of mark.parts) { const k = Math.max(0, Math.min(1, lightUp * 2.15 - p.order * .115 - .12)), q = Math.pow(1 - k, 3); p.near = lerp(p.near, on ? Math.exp(-(Math.pow(p.c.x - mx, 2) + Math.pow(p.c.y - my, 2)) / 1.6) : 0, .05); const a = q + p.near * .045;   // blocks loosen a little under the pointer
        p.o.position.copy(p.c).addScaledVector(p.off, a); p.o.position.y += q * Math.sin(time * .8 + p.order) * .15; p.o.rotation.set(p.rot[0] * a, p.rot[1] * a, p.rot[2] * a); } }
  }
  gate.visible = cur.dim > .01; for (const m of mist) m.material.uniforms.k.value = m.userData.k * cur.dim;
  if (letters?.words) { const mx = to === 'home' && mouse.on ? mouse.sx * Math.tan(cam.fov * Math.PI / 360) * (17 - letters.z) * cam.aspect : 99, near = mouse.sy < .45 && mouse.sy > -.75;
    for (const L of letters.list) { if (L.up < 1) { L.d -= dt; if (L.d < 0) { if (L.up === 0 && !calm) ripple(L.wx, letters.z + .6); L.up = Math.min(1, L.up + dt / 2.2); } }
      const g = near ? Math.exp(-Math.pow((L.wx - mx) / 1.1, 2)) : 0; L.dip = lerp(L.dip, g, .07); const u = 1 - Math.pow(1 - L.up, 4);
      L.o.position.y = L.y - (1 - u) * (letters.top + 1 + letters.tail * letters.s) + L.dip * .16 + Math.sin(time * .5 - L.i * .16) * .03; } }
  veil.v = lerp(veil.v, veil.target, e); veil.paper = lerp(veil.paper, veil.paperT, 1 - Math.pow(.002, dt)); if (calm) { veil.v = veil.target; veil.paper = veil.paperT; }
  const pu = post.material.uniforms; pu.warp.value = warp; pu.dim.value = cur.dim; pu.veil.value = veil.v; pu.vc.value.copy(scene.fog.color); pu.paper.value = veil.paper; pu.pc.value.copy(veil.paperCol);
  if (veil.paper < .995) { R.setRenderTarget(rt); R.clear(); R.render(scene, cam); } R.setRenderTarget(null); R.clear(); R.render(post, flatCam);
  let any = false;
  for (const p of planes) { const o = p.ready && p.on ? 1 : 0; p.u.op.value = calm ? o : lerp(p.u.op.value, o, 1 - Math.pow(o ? .02 : .0005, dt)); if (p.u.op.value < .004) { p.m.visible = false; continue; }
    const b = p.el.getBoundingClientRect(); if (!p.on && !b.width) { p.m.visible = false; continue; } let r = [b.left, b.top, b.width, b.height]; if (p.from) { p.k = Math.min(1, p.k + dt / 1.15); const k = ease(p.k); r = r.map((v, i) => lerp(p.from[i], v, k)); if (p.k >= 1) p.from = null; }
    p.m.visible = r[1] < H + 200 && r[1] + r[3] > -200; p.m.renderOrder = p.order; p.u.r.value.set(...r); p.u.vp.value.set(W, H); p.u.vel.value = vel; p.u.hov.value = lerp(p.u.hov.value, p.hov && !calm ? 1 : 0, .09); any = true; }
  if (any) R.render(flat, flatCam);
}
const ripI = { i: 0 };
function ripple(x, z) { water.material.uniforms.rip.value[ripI.i++ % 8].set(x, z, time); }
let lastR = 0;
function point(x, y, press) {
  mouse.x = x / W * 2 - 1; mouse.y = 1 - y / H * 2; mouse.on = true; if (calm || !cam) return;
  if (press || time - lastR > .16) { const v = new T.Vector3(mouse.x, mouse.y, .5).unproject(cam).sub(cam.position).normalize(); if (v.y < -.01) { const k = -cam.position.y / v.y; if (k < 45) { ripple(cam.position.x + v.x * k, cam.position.z + v.z * k); lastR = time; } } }
}

/* still lifes: painted stand-ins for any picture that content.js leaves blank */
async function stills(list, step) {
  const out = [], P = [['#ffd9b8', '#2f4bd0', '#ee6a4d', '#fff3e4'], ['#2f4bd0', '#ffd277', '#f59d86', '#fff3e4'], ['#ee6a4d', '#fff3e4', '#2b2a6b', '#ffd277'], ['#bfdfe0', '#ee6a4d', '#fff3e4', '#2f4bd0'], ['#ffd277', '#7a4fa8', '#fff3e4', '#ee6a4d'], ['#3a2f78', '#f59d86', '#ffd277', '#bfdfe0']];
  R.setPixelRatio(1); const cv = document.createElement('canvas');
  for (const [i, { kind, turn = 0, w = 1200, h = 750, one }] of list.entries()) {
    const s = new T.Scene(), p = P[kind % 6].map(col), c = new T.PerspectiveCamera(26, w / h, .1, 100), M = k => new T.MeshStandardMaterial({ color: p[k], roughness: .72 }); s.background = p[0]; s.fog = new T.Fog(p[0], 20, 40);
    const add = (g, k, x, y, z) => { const m = new T.Mesh(g, M(k)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; s.add(m); return m; };
    s.add(new T.HemisphereLight('#ffffff', p[0], 1.7)); const l = new T.DirectionalLight('#fff1dd', 3.1); l.position.set(-5 + turn * 3, 9, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); l.shadow.bias = -.0005; l.shadow.normalBias = .03; s.add(l);
    const f = add(new T.PlaneGeometry(90, 90), 0, 0, 0, 0); f.rotation.x = -Math.PI / 2;
    const cyl = (r, h2, r2 = r) => new T.CylinderGeometry(r2, r, h2, 64), sph = r => new T.SphereGeometry(r, 48, 32);
    if (one) { const k = kind % 8, a = [() => add(sph(1.3), 1, 0, 1.3, 0), () => add(new T.TorusKnotGeometry(.85, .3, 160, 28), 2, 0, 1.55, 0), () => { for (let j = 0; j < 6; j++) add(cyl(1.35 - j * .17, .36), 1 + j % 3, Math.sin(j) * .12, .18 + j * .36, 0); }, () => add(new T.TorusGeometry(1.05, .42, 32, 80), 1, 0, 1.47, 0).rotation.y = .6, () => add(cyl(1.4, 2.7, .02), 2, 0, 1.35, 0), () => { for (let j = 0; j < 9; j++) add(sph(.42), 1 + j % 3, (j % 3 - 1) * .92, .42 + (j / 3 | 0) * .84, 0); }, () => add(new T.IcosahedronGeometry(1.4, 0), 1, 0, 1.25, 0).rotation.set(.3, .5, .1), () => { for (let j = 0; j < 12; j++) add(new T.BoxGeometry(2, .2, .7), 1 + j % 3, 0, .1 + j * .2, 0).rotation.y = j * .2; }]; a[k](); c.position.set(1.5, 3.4, 9.6); c.lookAt(0, 1.25, 0); }
    else {
      const k = kind % 6;
      if (k === 0) for (let j = 0; j < 5; j++) add(new T.TorusGeometry(2.3 - j * .45, .2, 24, 90), 1 + j % 3, j * .28 - .5, 2.45 - j * .45, -j * .55 + .8).rotation.y = .25 - j * .12;
      if (k === 1) for (let x = 0; x < 9; x++) for (let z = 0; z < 4; z++) { const y = .5 + Math.sin(x * .75 + z * .9) * .5 + .5; add(cyl(.05, y), 3, x * .95 - 3.8, y / 2, z * 1.2 - 2); add(sph(.4), 1 + (x + z) % 3, x * .95 - 3.8, y + .3, z * 1.2 - 2); }
      if (k === 2) for (let j = 0; j < 22; j++) add(new T.BoxGeometry(3.4 - j * .06, .17, .9), 1 + (j / 3 | 0) % 3, 0, .085 + j * .17, 0).rotation.y = j * .13;
      if (k === 3) { for (let j = 0; j < 11; j++) { const x = (j * 1.7) % 7.6 - 3.8, z = (j * 2.3) % 4 - 2.4, h2 = 1 + (j * 7 % 5) * .5; add(cyl(.55, h2, .01), 1 + j % 3, x, h2 / 2, z); } add(sph(.75), 1, 1.2, .75, 1.9); add(sph(.42), 3, -1.7, .42, 2.3); }
      if (k === 4) { let y = 0; [[1.6, .5], [1.2, .85], [1.45, .4], [.8, .7], [1, .32], [.5, .5]].forEach(([r, q], j) => { const m = add(sph(1), 1 + j % 3, Math.sin(j * 2) * .14, y + q, 0); m.scale.set(r, q, r); y += q * 1.93; }); add(sph(.6), 3, 2.7, .6, .7); add(cyl(.9, .3), 1, -2.8, .15, .4); add(sph(.34), 2, -2.8, .64, .4); }
      if (k === 5) for (let j = 0; j < 7; j++) { add(new T.CylinderGeometry(2.8 - j * .38, 2.8 - j * .38, .5 + j * .16, 64, 1, false, 0, Math.PI), 1 + j % 3, 0, (.5 + j * .16) / 2 + j * .24, j * .04).rotation.y = Math.PI / 2 + .5 + j * .32; }
      const a = .32 + turn * .85, d = [16.5, 12.5, 14, 13, 19, 13.5][k] - turn * 3.6, y = [2.35, 1.2, 1.9, 1.5, 3, 1.5][k]; c.position.set(Math.sin(a) * d, y + 2 - turn * .9, Math.cos(a) * d); c.lookAt(0, y, 0);
    }
    R.setSize(w * 2, h * 2, false); R.setRenderTarget(null); R.clear(); R.render(s, c); cv.width = w; cv.height = h; const x2 = cv.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(R.domElement, 0, 0, w, h); out.push(cv.toDataURL('image/jpeg', .88));
    s.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); l.shadow.map?.dispose(); if (i % 3 === 2) { step((i + 1) / list.length); await new Promise(r => setTimeout(r)); }
  }
  return out;
}

window.World = { init, frame, resize, go, jump, plane, point, ripple, rise, veil, planes, SPOTS, get to() { return to; }, get busy() { return trip < 1; }, set vel(v) { vel = v; }, set calm(v) { calm = v; }, lock() { resize.q = 1; seen = -1e9; } };
})();
