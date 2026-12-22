// Arena en GPU: posición y velocidad de cada grano viven en texturas flotantes.
import * as THREE from "three";
import { FIELD_W, PROFILES, SEAL_IN, SEAL_OUT } from "./field";
import { DEGREES, FIELD_ROWS, type Degree } from "./music";

export const FIELD_GLSL = /* glsl */ `
uniform sampler2D uField; uniform float uRow;
float modeU(vec2 p){
  float r=length(p); float th=r>1e-4?atan(p.y,p.x):0.;
  vec4 f=texture(uField,vec2((min(r,1.)*${FIELD_W - 1}.+.5)/${FIELD_W}.,(uRow+.5)/${FIELD_ROWS}.));
  return f.r*cos(f.a*th+f.b)+f.g;
}`;

const QUAD_VS = /* glsl */ `out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const SIM_FS = /* glsl */ `
precision highp float;
layout(location=0) out vec4 oPos; layout(location=1) out vec4 oVel;
in vec2 vUv;
uniform sampler2D uPos,uVel; uniform float uTime,uDt,uAmp,uWipe,uTremble,uBurst,uLevel,uPour,uSeal,uCount,uShown,uWave;
uniform vec4 uRings[20];
${FIELD_GLSL}
uint pcg(inout uint s){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float rnd(inout uint s){ return float(pcg(s))/4294967295.; }
float petal(float n,float th){ return n<.5?0.:.27*cos(n*(th+1.5707963))+.05*cos(2.*n*(th+1.5707963)); }
vec4 id;
float sealU(vec2 p){
  float r=length(p),th=atan(p.y,p.x);
  float x=(r-${SEAL_IN})/${(SEAL_OUT - SEAL_IN).toFixed(4)}*uCount;
  float i=clamp(floor(x),0.,uCount-1.),l=x-i;
  vec4 g=uRings[int(i)];
  float t=id.x<.24?(id.y<.5?0.:1.):.5-petal(g.x,th)+g.y*(id.y<.5?.075:-.075);
  return (l-t)*${(SEAL_OUT - SEAL_IN).toFixed(4)}/uCount;
}
float U(vec2 p){ return uSeal>.5?sealU(p):modeU(p); }
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  vec3 p=texelFetch(uPos,c,0).xyz, v=texelFetch(uVel,c,0).xyz;
  uint s0=uint(c.x)*1973u+uint(c.y)*9277u+17u;
  id=vec4(rnd(s0),rnd(s0),rnd(s0),rnd(s0));
  uint s=s0+uint(uTime*60.+.5)*26699u; pcg(s);
  bool alive=id.w<uLevel;
  if(p.y<-1.5){
    p=vec3(0,-5,0); v=vec3(0);
    if(alive&&rnd(s)<uPour*uDt){
      float a=rnd(s)*6.2831853,q=sqrt(rnd(s))*.045;
      p=vec3(cos(a)*q,2.5+rnd(s)*.5,sin(a)*q); v=vec3(0,-1.2,0);
    }
    oPos=vec4(p,1.); oVel=vec4(v,0.); return;
  }
  float r=length(p.xz); vec2 rd=r>1e-4?p.xz/r:vec2(1,0);
  bool ground=r<1.&&p.y<=.0005&&p.y>-.02;
  float ang=rnd(s)*6.2831853; vec2 dir=vec2(cos(ang),sin(ang));
  if(ground){
    p.y=0.; v*=vec3(.55,0.,.55);
    if(!alive){ v.xz+=rd*(.5+id.x)*uDt*9.; v.y=.12+.2*rnd(s); }
    else {
      float amp=uAmp;
      if(uSeal>.5){ float x=(r-${SEAL_IN})/${(SEAL_OUT - SEAL_IN).toFixed(4)}*uCount; if(x>uShown) amp=0.; }
      if(amp>.01){
        float e=.004,off=(id.z-.5)*(uSeal>.5?.012:.0);
        float u=U(p.xz); vec2 g=vec2(U(p.xz+vec2(e,0))-u,U(p.xz+vec2(0,e))-u)/e;
        float gl=max(length(g),.35);
        float sd=u/gl; if(uSeal<.5) off=(id.z-.5)*.03; sd-=off;
        float dist=min(abs(sd),.2);
        if(rnd(s)<amp*uDt*16.*smoothstep(.001,.012,dist)){
          float vy=1.25*sqrt(dist+.002)*(.8+.5*rnd(s)),T=2.*vy/4.5;
          v=vec3(0,vy,0);
          v.xz=(-sign(sd)*g/gl*dist*(.55+.6*rnd(s))+dir*dist*.22)/T;
          if(length(p.xz+v.xz*T)>.962) v.xz=-rd*(.04+.12*rnd(s))/T;
        }
      }
      // Alisado: cada grano vuelve a su sitio en un lecho uniforme, sin rastro de figura.
      if(uWipe>.02&&rnd(s)<uWipe*uDt*11.){
        vec2 to=vec2(cos(fract(id.y*61.)*6.2831853),sin(fract(id.y*61.)*6.2831853))*sqrt(fract(id.z*53.))*.95-p.xz; float d=length(to);
        if(d>.006){ float vy=.55*sqrt(min(d,.6))+.06; v=vec3(0,vy,0); v.xz=to*4.5/(2.*vy); }
      }
      if(rnd(s)<uTremble*uDt*14.){ v.y=.1+.22*rnd(s)*uTremble; v.xz+=dir*.12*rnd(s); }
      if(abs(r-uWave)<.05&&rnd(s)<.4){ v.y=.12+.16*rnd(s); v.xz+=rd*.06; }
      if(r>.968){ v.xz=-rd*(.05+.2*rnd(s)); v.y=.1; }
    }
  } else {
    v.y-=4.5*uDt;
    if(alive&&r>.985&&p.y>-.05&&p.y<.6) v.xz-=rd*uDt*6.;
  }
  if(uBurst>0.&&p.y>-.02&&r<1.){ v.y+=uBurst*(.35+1.25*rnd(s)*rnd(s)); v.xz+=dir*uBurst*(.1+.75*rnd(s)); }
  vec3 q=p+v*uDt;
  if(p.y>0.&&q.y<=0.&&length(q.xz)<1.){
    q.y=0.;
    if(v.y<-2.){ v=vec3(dir.x,0,dir.y)*(.25+1.9*sqrt(rnd(s))); v.y=.25+.55*rnd(s); q.y=.001; }
    else v=vec3(v.x*.25,0,v.z*.25);
  }
  // Una vez fuera del borde no se atraviesa la placa desde abajo.
  if(p.y<0.&&length(q.xz)<1.02) q.xz=rd*1.02;
  oPos=vec4(q,1.); oVel=vec4(v,0.);
}`;

const SPLAT_VS = /* glsl */ `
uniform sampler2D uPos; uniform int uSide;
void main(){ vec3 p=texelFetch(uPos,ivec2(gl_VertexID%uSide,gl_VertexID/uSide),0).xyz;
  float ok=step(-.02,p.y)*step(p.y,.05)*step(length(p.xz),1.);
  gl_Position=ok>.5?vec4(p.x/1.05,p.z/1.05,0.,1.):vec4(2.,2.,2.,1.); gl_PointSize=2.; }`;
const BLUR_FS = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir; uniform float uGain;
void main(){ float s=0.,w=0.; for(int i=-5;i<=5;i++){ float g=exp(-float(i*i)/9.); s+=g*texture(uTex,vUv+uDir*float(i)).r; w+=g; } s=s/w*uGain; o=vec4(s,s,s,1.); }`;

const HEIGHT_GLSL = /* glsl */ `
uniform sampler2D uHeight;
float dens(vec2 p){ return texture(uHeight,p/2.1+.5).r; }
float hgt(vec2 p){ float d=max(0.,dens(p)-.35); return .042*(1.-exp(-d*.42)); }
float sunlit(vec2 p,float y,vec3 L){ float s=1.; for(int i=1;i<=7;i++){ float t=float(i)*.011; s=min(s,1.-smoothstep(0.,.008,hgt(p+L.xz*t)-(y+L.y*t+.002))); } return s; }`;
export { HEIGHT_GLSL };

const GRAIN_VS = /* glsl */ `
uniform sampler2D uPos; uniform int uSide; uniform vec3 uL,uTint; uniform float uPx,uGlow,uTime;
${HEIGHT_GLSL}
out vec3 vC; out float vA;
float h1(int i){ uint s=uint(i)*747796405u+2891336453u; s=((s>>((s>>28u)+4u))^s)*277803737u; return float((s>>22u)^s)/4294967295.; }
void main(){
  vec3 p=texelFetch(uPos,ivec2(gl_VertexID%uSide,gl_VertexID/uSide),0).xyz;
  if(p.y<-.95){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; }
  float a=h1(gl_VertexID),b=h1(gl_VertexID+7777777);
  float air=smoothstep(.004,.06,abs(p.y));
  float h=hgt(p.xz)*step(-.01,p.y); float y=p.y+h*sqrt(b);
  float e=.0045; vec3 n=normalize(vec3(hgt(p.xz-vec2(e,0))-hgt(p.xz+vec2(e,0)),2.*e,hgt(p.xz-vec2(0,e))-hgt(p.xz+vec2(0,e))));
  float lit=max(0.,dot(n,uL))*mix(sunlit(p.xz,h,uL),1.,air);
  vec3 base=mix(vec3(.93,.78,.56),vec3(.86,.47,.30),smoothstep(.55,1.,a)); base=mix(base,vec3(1.,.96,.86),step(.9,b));
  vec4 mv=modelViewMatrix*vec4(p.x,y,p.z,1.);
  vec3 V=normalize(cameraPosition-vec3(p.x,y,p.z));
  float spark=step(.985,a)*pow(.5+.5*sin(uTime*3.+a*4000.+dot(V,vec3(60.,40.,50.))),24.);
  vC=base*(vec3(.05,.085,.11)+lit*(vec3(1.15,1.,.8)*.8+uTint*uGlow*1.5))*mix(vec3(1.),uTint*1.25,min(.75,uGlow))+uTint*uGlow*(.10+air*.6)+base*air*.35+spark*vec3(1.6,1.4,1.1);
  vA=1.;
  gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uPx*(.75+.5*b)/-mv.z,1.,5.);
}`;
const GRAIN_FS = /* glsl */ `precision highp float; in vec3 vC; in float vA; out vec4 o; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; o=vec4(vC,vA); }`;

export class Sand {
  readonly points: THREE.Points;
  readonly height: { value: THREE.Texture | null } = { value: null };
  readonly field: THREE.DataTexture;
  readonly grain: THREE.ShaderMaterial;
  amp = 0; wipe = 0; tremble = 0; wave = 9; time = 0;
  private burst = 0;
  private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget;
  private h0: THREE.WebGLRenderTarget; private h1: THREE.WebGLRenderTarget;
  private sim: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial;
  private quad: THREE.Mesh; private cam = new THREE.Camera();
  private splat: THREE.Points; private splatScene = new THREE.Scene(); private quadScene = new THREE.Scene();

  constructor(private gl: THREE.WebGLRenderer, readonly side: number) {
    const half = new Uint16Array(PROFILES.length);
    for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(PROFILES[i]);
    this.field = new THREE.DataTexture(half, FIELD_W, FIELD_ROWS, THREE.RGBAFormat, THREE.HalfFloatType);
    this.field.magFilter = this.field.minFilter = THREE.LinearFilter; this.field.needsUpdate = true;

    const init = new Float32Array(side * side * 4);
    for (let i = 0; i < side * side; i++) init[i * 4 + 1] = -5;
    const start = new THREE.DataTexture(init, side, side, THREE.RGBAFormat, THREE.FloatType); start.needsUpdate = true;
    const zero = new THREE.DataTexture(new Float32Array(side * side * 4), side, side, THREE.RGBAFormat, THREE.FloatType); zero.needsUpdate = true;
    const mk = () => new THREE.WebGLRenderTarget(side, side, { count: 2, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.a = mk(); this.b = mk();
    const mh = () => new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.h0 = mh(); this.h1 = mh();
    this.sim = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, fragmentShader: SIM_FS, depthTest: false, depthWrite: false,
      uniforms: {
        uPos: { value: start }, uVel: { value: zero }, uField: { value: this.field }, uRow: { value: 0 }, uTime: { value: 0 }, uDt: { value: 1 / 60 },
        uAmp: { value: 0 }, uWipe: { value: 0 }, uTremble: { value: 0 }, uBurst: { value: 0 }, uLevel: { value: 0 }, uPour: { value: 0.7 }, uSeal: { value: 0 },
        uCount: { value: 3 }, uShown: { value: 0 }, uWave: { value: 9 }, uRings: { value: Array.from({ length: 20 }, () => new THREE.Vector4()) },
      },
    });
    this.blur = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, fragmentShader: BLUR_FS, depthTest: false, depthWrite: false,
      uniforms: { uTex: { value: null }, uDir: { value: new THREE.Vector2() }, uGain: { value: 1 } },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.sim); this.quad.frustumCulled = false; this.quadScene.add(this.quad);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(side * side * 3), 3));
    this.splat = new THREE.Points(geo, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: SPLAT_VS, depthTest: false, depthWrite: false,
      fragmentShader: "precision highp float; out vec4 o; void main(){ o=vec4(1.); }",
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true,
      uniforms: { uPos: { value: null }, uSide: { value: side } },
    }));
    this.splat.frustumCulled = false; this.splatScene.add(this.splat);

    this.grain = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: GRAIN_VS, fragmentShader: GRAIN_FS,
      uniforms: { uPos: { value: null }, uSide: { value: side }, uHeight: this.height, uL: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
        uTint: { value: new THREE.Color("#ffe9c4") }, uPx: { value: 4 }, uGlow: { value: 0 }, uTime: { value: 0 } },
    });
    this.points = new THREE.Points(geo, this.grain); this.points.frustumCulled = false;
    this.height.value = this.h1.texture;
  }

  get row(): { value: number } { return this.sim.uniforms.uRow as { value: number }; }
  set level(v: number) { this.sim.uniforms.uLevel.value = v; }
  get level(): number { return this.sim.uniforms.uLevel.value as number; }
  set pour(v: number) { this.sim.uniforms.uPour.value = v; }

  strike(d: Degree): void { this.sim.uniforms.uSeal.value = 0; this.row.value = DEGREES[d].row; this.amp = 1; this.wipe = 0; this.wave = 0; }
  shatter(power = 1): void { this.burst = power; this.amp = 0; this.sim.uniforms.uSeal.value = 0; }
  seal(degrees: Degree[], shown: number): void {
    const u = this.sim.uniforms;
    u.uSeal.value = 1; u.uCount.value = degrees.length; u.uShown.value = shown;
    degrees.forEach((d, i) => (u.uRings.value as THREE.Vector4[])[i].set(DEGREES[d].n, DEGREES[d].altered ? 1 : 0, 0, 0));
  }

  private pass(target: THREE.WebGLRenderTarget, mat: THREE.ShaderMaterial): void {
    this.quad.material = mat; this.gl.setRenderTarget(target); this.gl.render(this.quadScene, this.cam);
  }
  step(dt: number): void {
    const u = this.sim.uniforms, auto = this.gl.autoClear;
    this.time += dt;
    u.uTime.value = this.time % 4096; u.uDt.value = dt; u.uAmp.value = this.amp; u.uWipe.value = this.wipe; u.uTremble.value = this.tremble; u.uBurst.value = this.burst; u.uWave.value = this.wave;
    this.gl.autoClear = false;
    this.pass(this.b, this.sim);
    [this.a, this.b] = [this.b, this.a];
    u.uPos.value = this.a.textures[0]; u.uVel.value = this.a.textures[1];
    this.burst = 0; this.wave += dt * 1.5;
    this.gl.setRenderTarget(null); this.gl.autoClear = auto;
  }
  /** Densidad de granos → relieve de dunas (una vez por cuadro). */
  relief(): void {
    const g = this.gl, auto = g.autoClear;
    (this.splat.material as THREE.ShaderMaterial).uniforms.uPos.value = this.a.textures[0];
    this.grain.uniforms.uPos.value = this.a.textures[0]; this.grain.uniforms.uTime.value = this.time;
    const col = g.getClearColor(new THREE.Color()), al = g.getClearAlpha();
    g.setClearColor(0, 0); g.setRenderTarget(this.h0); g.clear(); g.autoClear = false; g.render(this.splatScene, this.cam);
    const b = this.blur.uniforms;
    b.uTex.value = this.h0.texture; b.uDir.value.set(1 / 512, 0); b.uGain.value = 262144 / (this.side * this.side); this.pass(this.h1, this.blur);
    b.uTex.value = this.h1.texture; b.uDir.value.set(0, 1 / 512); b.uGain.value = 1; this.pass(this.h0, this.blur);
    [this.h0, this.h1] = [this.h1, this.h0]; this.height.value = this.h1.texture;
    g.setRenderTarget(null); g.setClearColor(col, al); g.autoClear = auto;
  }
  dispose(): void {
    [this.a, this.b, this.h0, this.h1].forEach((t) => t.dispose()); this.points.geometry.dispose();
    [this.sim, this.blur, this.grain, this.splat.material as THREE.Material].forEach((m) => m.dispose()); this.field.dispose();
  }
}
