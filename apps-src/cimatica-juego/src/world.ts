// El templo inundado: placa, columnas, agua, luz cenital y cámara.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { FIELD_GLSL, HEIGHT_GLSL, Sand } from "./sand";

const NOISE = /* glsl */ `
float hash3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.; a*=.5; } return s; }`;

const STONE_VS = `varying vec3 vW; varying vec3 vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const STONE_FS = /* glsl */ `
varying vec3 vW; varying vec3 vN; uniform float uTime,uGlow,uWall; uniform vec3 uTint; ${NOISE}
float caustic(vec2 p){ float t=uTime*.35; vec2 q=p*3.; float c=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.3+t+float(i)*2.),cos(q.x*1.2-t*1.1)); c+=1./(.12+abs(sin(q.x+t)+cos(q.y*.9-t))); } return clamp(c*.05-.12,0.,1.5); }
void main(){
  vec3 n=normalize(vN); float g=fbm(vW*5.);
  float bed=smoothstep(.0,.05,abs(fract(vW.y*2.2+g*.05)-.5)*.9);
  vec3 alb=mix(vec3(.10,.17,.19),vec3(.27,.31,.29),g)*(.75+.25*bed);
  if(uWall>.5){ float a=atan(vW.z,vW.x)*18./6.2831853; float fx=abs(fract(a)-.5); float top=1.35-fx*fx*5.; float nic=smoothstep(.31,.28,fx)*smoothstep(top,top-.08,vW.y); alb*=1.-.82*nic; }
  vec3 Lp=vec3(0.,3.6,0.)-vW; float d2=dot(Lp,Lp); float up=max(0.,dot(n,normalize(Lp)))*5.2/(1.+d2*.42);
  vec3 Lb=vec3(0.,.12,0.)-vW; float bounce=max(0.,dot(n,normalize(Lb))*.6+.4)/(1.+dot(Lb,Lb)*.55);
  float low=exp(-max(0.,vW.y+.9)*1.15);
  vec2 cu=vec2(atan(vW.z,vW.x)*3.,vW.y);
  vec3 c=alb*(vec3(.020,.045,.06)+vec3(.62,.85,.95)*up*.55+vec3(1.,.72,.42)*bounce*.85+uTint*uGlow*bounce*2.6);
  c+=alb*vec3(.45,.95,1.)*caustic(cu)*low*(1.1+uGlow*1.5);
  float damp=smoothstep(-.5,-.9,vW.y); c*=1.-.45*damp;
  float dist=length(vW-cameraPosition); c=mix(vec3(.006,.020,.028),c,exp(-dist*dist*.012));
  gl_FragColor=vec4(c,1.);
}`;

const PLATE_FS = /* glsl */ `
varying vec3 vW; varying vec3 vN; uniform float uTime,uAmp,uGlow,uWin; uniform vec3 uTint,uL; ${FIELD_GLSL} ${HEIGHT_GLSL} ${NOISE}
void main(){
  vec2 p=vW.xz; float r=length(p); vec3 V=normalize(cameraPosition-vW); bool top=vN.y>.5;
  vec3 n=normalize(vN);
  if(top){ float e=.006,w=sin(uTime*46.)*uAmp*.03; float u=modeU(p); n=normalize(vec3(-(modeU(p+vec2(e,0))-u)/e*w,1.,-(modeU(p+vec2(0,e))-u)/e*w)); n.xz+=(vn(vec3(p*90.,1.))-.5)*.02; n=normalize(n); }
  vec3 R=reflect(-V,n); float fr=.05+.95*pow(1.-max(0.,dot(n,V)),5.);
  // Reflejo del óculo y de la bóveda, sin mapa de entorno.
  vec3 env=vec3(.012,.035,.045); if(R.y>.02){ vec2 q=vW.xz+R.xz*(3.6-vW.y)/R.y; env+=vec3(.75,.95,1.)*.9*smoothstep(1.05,.2,length(q)); env+=vec3(.03,.07,.08)*smoothstep(4.,1.,length(q)); }
  float spec=pow(max(0.,dot(R,uL)),90.);
  vec3 c=vec3(.010,.020,.026)*(.6+.8*fbm(vec3(p*7.,2.)))+env*fr+vec3(1.,.85,.6)*spec*.5;
  if(top){
    float th=atan(p.y,p.x); float px=.0022;
    float line=smoothstep(px,0.,abs(r-.985))+smoothstep(px*.7,0.,abs(r-.955))*.7;
    float tick=smoothstep(.03,.0,abs(fract(th*84./6.2831853)-.5))*step(.958,r)*step(r,.982);
    c+=(vec3(.75,.50,.22)*.55+uTint*uGlow*1.1)*(line+tick*.8);
    // El borde de la placa es el reloj: su luz se consume con el tiempo de respuesta.
    float turn=fract((th+1.5707963)/6.2831853); float lit=step(turn,uWin)*step(.001,uWin)*smoothstep(.950,.958,r)*step(r,.985);
    c+=lit*mix(vec3(1.,.28,.12),vec3(.45,.95,1.),smoothstep(.2,.45,uWin))*.9;
    float sh=sunlit(p,0.,uL); float d=dens(p); c*=mix(.35,1.,sh)*mix(1.,.5,clamp(d*.4,0.,1.));
    c+=uTint*uGlow*.07*(1.-smoothstep(0.,.25,abs(modeU(p))))*uAmp;
  } else { c+=(vec3(.42,.27,.12)*.35+uTint*uGlow*.3)*(.4+.6*max(0.,dot(n,normalize(vec3(.3,.8,.5))))); }
  gl_FragColor=vec4(c,1.);
}`;

const WATER = {
  name: "Agua",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uAmp: { value: 0 }, uTint: { value: new THREE.Color() }, uGlow: { value: 0 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; void main(){ vU=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */ `
  uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vU; varying vec3 vW; uniform float uTime,uAmp,uGlow; uniform vec3 uTint; ${NOISE}
  void main(){
    float r=length(vW.xz); vec2 d=r>.001?vW.xz/r:vec2(0.);
    float ring=sin(r*26.-uTime*9.)*exp(-r*.55)*(.12+uAmp*1.4);
    vec2 n=d*ring*.05+(vec2(vn(vec3(vW.xz*3.5,uTime*.35)),vn(vec3(vW.zx*3.5+9.,uTime*.3)))-.5)*.05;
    vec4 u=vU; u.xy+=n*u.w; vec3 ref=texture2DProj(tDiffuse,u).rgb;
    vec3 V=normalize(cameraPosition-vW); float f=.10+.9*pow(1.-max(0.,V.y-ring*.02),4.);
    vec3 deep=vec3(.004,.022,.028)*color; float halo=exp(-pow(max(0.,r-1.)*1.5,2.));
    vec3 c=deep+ref*f*1.15+vec3(.5,.85,.95)*halo*.012+uTint*uGlow*halo*(.05+.09*max(0.,ring));
    float dist=length(vW-cameraPosition); c=mix(vec3(.006,.020,.028),c,exp(-dist*dist*.012));
    gl_FragColor=vec4(c,1.);
  }`,
};

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
  vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float uTime;
  void main(){ vec3 c=texture2D(tDiffuse,v).rgb; vec2 q=v-.5; c*=1.-dot(q,q)*.85; float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uTime)*43758.5453); c+=(g-.5)*.022; gl_FragColor=vec4(c,1.); }`,
};

export type View = "menu" | "play" | "seal";
const VIEWS: Record<View, { phi: number; dist: number; y: number }> = {
  menu: { phi: 1.12, dist: 3.25, y: 0.12 }, play: { phi: 0.72, dist: 3.25, y: -0.05 },
  seal: { phi: 0.12, dist: 2.85, y: -0.12 },
};

export class World {
  readonly gl: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.PerspectiveCamera(42, 1, 0.05, 40);
  sand: Sand;
  view: View = "menu";
  glow = 0;
  /** Fracción de tiempo restante, dibujada como luz en el borde de la placa. */
  plateWindow = 0;
  private tint = new THREE.Color("#ffe9c4"); private tintTo = new THREE.Color("#ffe9c4");
  private composer: EffectComposer; private bloom: UnrealBloomPass; private grade: ShaderPass; private water: Reflector;
  private shared = { uTime: { value: 0 }, uGlow: { value: 0 }, uTint: { value: this.tint }, uAmp: { value: 0 }, uL: { value: new THREE.Vector3() } };
  private plate: THREE.ShaderMaterial; private motes: THREE.Points; private shaft: THREE.ShaderMaterial;
  private theta = Math.PI / 2; private phi = 1.3; private dist = 5; private lookY = 0.3; private dragT = 0; private dragP = 0; private acc = 0;

  constructor(canvas: HTMLCanvasElement, side: number) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.gl.toneMapping = THREE.ACESFilmicToneMapping; this.gl.toneMappingExposure = 1.25;
    this.scene.background = new THREE.Color(0.006, 0.02, 0.028);
    this.sand = new Sand(this.gl, side);
    const { uTime, uGlow, uTint, uAmp, uL } = this.shared;

    this.plate = new THREE.ShaderMaterial({ vertexShader: STONE_VS, fragmentShader: PLATE_FS,
      uniforms: { uTime, uGlow, uTint, uAmp, uL, uWin: { value: 0 }, uField: { value: this.sand.field }, uRow: this.sand.row, uHeight: this.sand.height } });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.97, 0.035, 160), this.plate); disc.position.y = -0.0175;
    this.scene.add(disc);

    const stone = (wall: number, side2: THREE.Side = THREE.FrontSide) => new THREE.ShaderMaterial({ vertexShader: STONE_VS, fragmentShader: STONE_FS, side: side2, uniforms: { uTime, uGlow, uTint, uWall: { value: wall } } });
    const st = stone(0), V2 = (x: number, y: number) => new THREE.Vector2(x, y);
    // Pedestal en copa.
    this.scene.add(new THREE.Mesh(new THREE.LatheGeometry([V2(0.5, -1), V2(0.46, -0.86), V2(0.3, -0.78), V2(0.2, -0.6), V2(0.19, -0.4), V2(0.28, -0.2), V2(0.55, -0.09), V2(0.86, -0.04), V2(0.9, -0.036)], 72), st));
    const N = 12, CR = 3.1;
    const col = new THREE.LatheGeometry([V2(0.3, -1.1), V2(0.3, -0.72), V2(0.235, -0.66), V2(0.25, -0.6), V2(0.19, -0.54), V2(0.165, 0.4), V2(0.155, 1.3), V2(0.2, 1.36), V2(0.18, 1.41), V2(0.29, 1.56), V2(0.29, 1.66)], 28);
    const arch = new THREE.TorusGeometry(CR * Math.sin(Math.PI / N), 0.115, 10, 28, Math.PI);
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2;
      const c = new THREE.Mesh(col, st); c.position.set(Math.cos(a) * CR, 0, Math.sin(a) * CR); this.scene.add(c);
      const ar = new THREE.Mesh(arch, st), rr = CR * Math.cos(Math.PI / N);
      ar.position.set(Math.cos(b) * rr, 1.66, Math.sin(b) * rr); ar.rotation.y = -b + Math.PI / 2; this.scene.add(ar);
    }
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.12, CR + 0.12, 0.5, 96, 1, true), stone(0, THREE.DoubleSide)); ring.position.y = 2.82; this.scene.add(ring);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, 5, 96, 1, true), stone(1, THREE.BackSide)); wall.position.y = 1.2; this.scene.add(wall);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.9, 64, 24, 0, Math.PI * 2, 0.19, Math.PI / 2 - 0.19), stone(0, THREE.BackSide)); dome.scale.y = 0.45; dome.position.y = 2.6; this.scene.add(dome);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.9, 3.1) })); sky.rotation.x = Math.PI / 2; sky.position.y = 4.85; this.scene.add(sky);

    this.water = new Reflector(new THREE.CircleGeometry(4.9, 64), { textureWidth: 512, textureHeight: 512, multisample: 0, clipBias: 0.002, color: 0xffffff, shader: WATER });
    this.water.rotation.x = -Math.PI / 2; this.water.position.y = -0.9; this.scene.add(this.water);

    this.shaft = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime, uGlow, uTint },
      vertexShader: STONE_VS,
      fragmentShader: `varying vec3 vW; varying vec3 vN; uniform float uTime,uGlow; uniform vec3 uTint; ${NOISE}
      void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(abs(dot(normalize(vN),V)),2.2); float h=smoothstep(-.9,.3,vW.y)*smoothstep(4.8,2.2,vW.y);
      float d=.6+.7*fbm(vec3(vW.xz*1.6,vW.y*.5-uTime*.05)); gl_FragColor=vec4((vec3(.45,.75,.85)*.07+uTint*uGlow*.07)*f*h*d,1.); }`,
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 5.6, 64, 1, true), this.shaft); cone.position.y = 2; cone.layers.set(1); this.scene.add(cone);

    const m = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 2.4; m.set([Math.cos(a) * r, Math.random() * 3.6 - 0.8, Math.sin(a) * r], i * 3); }
    const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(m, 3));
    this.motes = new THREE.Points(mg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime },
      vertexShader: `uniform float uTime; varying float a; void main(){ vec3 p=position; p.y=mod(p.y+.8-uTime*(.02+.02*fract(p.x*91.)),3.6)-.8; p.x+=sin(uTime*.2+p.z*9.)*.06; vec4 mv=modelViewMatrix*vec4(p,1.); a=smoothstep(2.4,.2,length(p.xz))*(.4+.6*sin(uTime+p.x*50.)); gl_PointSize=clamp(7./-mv.z,1.,6.); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.7,.9,.95)*max(0.,a)*.22*smoothstep(.5,0.,d),1.); }`,
    }));
    this.motes.layers.set(1); this.scene.add(this.motes);
    this.sand.points.layers.set(1); this.scene.add(this.sand.points);
    this.cam.layers.enable(1);

    this.composer = new EffectComposer(this.gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 }));
    this.composer.addPass(new RenderPass(this.scene, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.6, 0.9); this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE); this.composer.addPass(this.grade);
    addEventListener("resize", () => this.resize()); this.resize();

    let drag: { x: number; y: number } | null = null;
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => { if (!drag) return; this.dragT += (e.clientX - drag.x) * 0.005; this.dragP -= (e.clientY - drag.y) * 0.004; drag = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener("pointerup", () => { drag = null; });
  }

  resize(): void {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, 1.75);
    this.gl.setPixelRatio(pr); this.gl.setSize(w, h, false); this.composer.setPixelRatio(pr); this.composer.setSize(w, h); this.bloom.setSize(w * pr * 0.5, h * pr * 0.5);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.sand.grain.uniforms.uPx.value = (h * pr) / 215 * Math.min(1, 512 / this.sand.side * 1.15);
  }
  setView(v: View): void { this.view = v; this.dragT = this.dragP = 0; }
  color(hex: string, strength = 1): void { this.tintTo.set(hex); this.glow = strength; }

  /** Avanza el mundo; `steps` permite adelantar la simulación sin esperar al reloj. */
  frame(dt: number, steps?: number, draw = true): void {
    const S = 1 / 60;
    if (steps === undefined) { this.acc = Math.min(this.acc + dt, S * 4); steps = 0; while (this.acc >= S) { this.acc -= S; steps++; } }
    for (let i = 0; i < steps; i++) {
      this.sand.step(S);
      this.sand.amp *= this.sand.amp > 0.3 ? 0.994 : 0.97; this.sand.tremble *= 0.93; this.sand.wipe *= 0.985; this.glow *= 0.991;
    }
    if (!draw) return;
    this.sand.relief();
    const t = this.sand.time, s = this.shared, k = 1 - Math.exp(-dt * 2.4), v = VIEWS[this.view];
    this.plate.uniforms.uWin.value = this.plateWindow;
    s.uTime.value = t; s.uGlow.value = this.glow; s.uAmp.value = this.sand.amp;
    this.tint.lerp(this.tintTo, 1 - Math.exp(-dt * 6));
    const la = 2.35 + Math.sin(t * 0.07) * 0.35; s.uL.value.set(Math.cos(la) * 0.78, 0.5, -Math.sin(la) * 0.78).normalize();
    const g = this.sand.grain.uniforms; g.uL.value.copy(s.uL.value); g.uTint.value.copy(this.tint); g.uGlow.value = this.glow;
    const w = (this.water.material as THREE.ShaderMaterial).uniforms; w.uTime.value = t; w.uAmp.value = this.sand.amp + this.sand.tremble * 0.6; w.uGlow.value = this.glow; w.uTint.value.copy(this.tint);

    const drift = this.view === "menu" ? t * 0.045 : this.view === "seal" ? 0 : Math.sin(t * 0.1) * 0.12;
    const fit = Math.max(1, 1.25 / this.cam.aspect);
    let dT = Math.PI / 2 + drift + this.dragT - this.theta; dT = Math.atan2(Math.sin(dT), Math.cos(dT));
    this.theta += dT * k; this.phi += (THREE.MathUtils.clamp(v.phi + this.dragP, 0.08, 1.42) - this.phi) * k;
    this.dist += (v.dist * fit - this.dist) * k; this.lookY += (v.y - this.lookY) * k;
    this.cam.position.set(Math.cos(this.theta) * Math.sin(this.phi) * this.dist, Math.cos(this.phi) * this.dist, Math.sin(this.theta) * Math.sin(this.phi) * this.dist);
    this.cam.lookAt(0, this.view === "seal" ? 0 : this.lookY, 0);
    const wide = innerWidth > 820;
    // El tablero ocupa la parte baja: se sube la placa sin torcer la perspectiva.
    this.cam.setViewOffset(innerWidth, innerHeight, wide ? -innerWidth * (this.view === "menu" ? 0.17 : this.view === "seal" ? -0.12 : 0) : 0, this.view === "play" ? innerHeight * 0.125 : 0, innerWidth, innerHeight);
    this.grade.uniforms.uTime.value = t % 10;
    this.composer.render(dt);
  }

  /** Cambia la cantidad de granos conservando el nivel. */
  setGrains(side: number): void {
    if (side === this.sand.side) return;
    const old = this.sand, level = old.level;
    this.scene.remove(old.points);
    this.sand = new Sand(this.gl, side); this.sand.level = level; this.sand.time = old.time;
    this.sand.points.layers.set(1); this.scene.add(this.sand.points);
    Object.assign(this.plate.uniforms, { uField: { value: this.sand.field }, uRow: this.sand.row, uHeight: this.sand.height });
    old.dispose(); this.resize();
  }
}
