(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();function M(e){if(!e.length)return 0;let t=[...e].sort((e,t)=>e-t),n=t.length>>1;return t.length%2?t[n]:(t[n-1]+t[n])/2}var ye=6,tt=class{ctx=new AudioContext({latencyHint:`interactive`});master=this.ctx.createGain();sala=this.ctx.createGain();cuerdas=new Map;ruido;constructor(){let{ctx:e}=this,t=e.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=3,this.master.gain.value=.85,this.master.connect(t).connect(e.destination);let n=e.createConvolver();n.buffer=this.respuestaSala(),this.sala.gain.value=.2,this.sala.connect(n).connect(this.master),this.ruido=e.createBuffer(1,e.sampleRate*.3,e.sampleRate);let r=this.ruido.getChannelData(0);for(let e=0;e<r.length;e++)r[e]=Math.random()*2-1}async despertar(){this.ctx.state!==`running`&&await this.ctx.resume()}get latencia(){return(this.ctx.outputLatency||0)+(this.ctx.baseLatency||0)}tono=0;vivas=new Map;mudar(e){let t=this.ctx.currentTime;for(let[e,n]of this.vivas)n.gain.cancelScheduledValues(t),n.gain.setTargetAtTime(0,t,.05),e.stop(t+.35);this.vivas.clear(),this.tono=e}preparar(e){let t=new Set(e.map(e=>e+this.tono));for(let e of[...this.cuerdas.keys()])t.has(e)||this.cuerdas.delete(e);this.faltan=[...t].filter(e=>!this.cuerdas.has(e))}faltan=[];fabricar(){let e=this.faltan.shift();e!==void 0&&this.cuerda(e)}bus(){let e=this.ctx.createGain();return e.connect(this.master),e.connect(this.sala),e}lados(e,t){let n=t=>{let n=this.ctx.createStereoPanner();return n.pan.value=t,n.connect(e),n};return[n(t),n(-t)]}callar(e){e.gain.setTargetAtTime(0,this.ctx.currentTime,.04),setTimeout(()=>e.disconnect(),400)}pulsar(e,t,n,r=.5,i){let a=this.ctx.createBufferSource(),o=this.ctx.createGain();a.buffer=this.cuerda(e+this.tono),o.gain.setValueAtTime(r,t),a.connect(o).connect(n),a.start(t),this.vivas.set(a,o),a.onended=()=>this.vivas.delete(a);let s=(e=this.ctx.currentTime)=>{o.gain.setTargetAtTime(0,e,.07),a.stop(e+.6)};return i!==void 0&&s(t+i),s}grabacion(e){let t=this.ctx.createGain();return t.gain.value=0,this.ctx.createMediaElementSource(e).connect(t).connect(this.master),t}palma(e,t,n=1){let{ctx:r}=this;for(let[i,a,o]of[[0,1250,1],[.011,1900,.7],[.021,900,.5]]){let s=r.createBufferSource(),c=r.createBiquadFilter(),l=r.createGain();s.buffer=this.ruido,c.type=`bandpass`,c.frequency.value=a,c.Q.value=.8,l.gain.setValueAtTime(0,e+i),l.gain.linearRampToValueAtTime(.5*o*n,e+i+.001),l.gain.exponentialRampToValueAtTime(8e-4,e+i+.07),s.connect(c).connect(l).connect(t),s.start(e+i,Math.random()*.2),s.stop(e+i+.09)}}seda(e,t,n){this.roce(e,t,700,3400,.11,n,-.15,.1),this.roce(e+t*.35,t*.6,2600,900,.07,n,.1,0),this.pandero(e+t*.86,!0,n,.3)}madera(e,t,n){let{ctx:r}=this;for(let[i,a,o]of t?[[196,.5,.1],[523,.26,.05]]:[[392,.26,.055],[1046,.13,.03]]){let t=r.createOscillator(),s=r.createGain();t.frequency.setValueAtTime(i*1.25,e),t.frequency.exponentialRampToValueAtTime(i,e+.012),s.gain.setValueAtTime(0,e),s.gain.linearRampToValueAtTime(a,e+.002),s.gain.exponentialRampToValueAtTime(8e-4,e+o*3),t.connect(s).connect(n),t.start(e),t.stop(e+o*3+.02)}let i=r.createBufferSource(),a=r.createBiquadFilter(),o=r.createGain();i.buffer=this.ruido,a.type=`bandpass`,a.frequency.value=t?900:1900,a.Q.value=.9,o.gain.setValueAtTime(t?.34:.2,e),o.gain.exponentialRampToValueAtTime(8e-4,e+.045),i.connect(a).connect(o).connect(n),i.start(e,Math.random()*.2),i.stop(e+.06)}pandero(e,t,n,r=1){let{ctx:i}=this,a=i.createOscillator(),o=i.createGain(),s=t?.42:.2;a.frequency.setValueAtTime(t?128:236,e),a.frequency.exponentialRampToValueAtTime(t?72:188,e+.09),o.gain.setValueAtTime(0,e),o.gain.linearRampToValueAtTime((t?.95:.4)*r,e+.003),o.gain.exponentialRampToValueAtTime(8e-4,e+s),a.connect(o).connect(n),a.start(e),a.stop(e+s+.02);let c=i.createBufferSource(),l=i.createBiquadFilter(),u=i.createGain();c.buffer=this.ruido,l.type=`bandpass`,l.frequency.value=t?700:2600,l.Q.value=.7,u.gain.setValueAtTime((t?.3:.26)*r,e),u.gain.exponentialRampToValueAtTime(8e-4,e+(t?.05:.07)),c.connect(l).connect(u).connect(n),c.start(e,Math.random()*.2),c.stop(e+.1)}roce(e,t,n,r,i,a,o=0,s=0){let{ctx:c}=this,l=c.createBufferSource(),u=c.createBiquadFilter(),d=c.createGain(),f=c.createStereoPanner();l.buffer=this.ruido,l.loop=!0,u.type=`bandpass`,u.Q.value=1.4,u.frequency.setValueAtTime(n,e),u.frequency.exponentialRampToValueAtTime(r,e+t),d.gain.setValueAtTime(0,e),d.gain.linearRampToValueAtTime(i,e+t*.4),d.gain.linearRampToValueAtTime(0,e+t),f.pan.setValueAtTime(o,e),f.pan.linearRampToValueAtTime(s,e+t),l.connect(u).connect(d).connect(f).connect(a),l.start(e,Math.random()*.2),l.stop(e+t+.02)}lanzar(e,t,n,r){this.madera(e,!1,r),this.roce(e+.02,t*.9,1500,3e3,.05,r,-n*.6,n*.6)}arco(e,t,n,r){let{ctx:i}=this,a=440*2**((e+this.tono-69)/12),o=i.createGain(),s=i.createBiquadFilter(),c=[1,2.003,.998].map((e,r)=>{let o=i.createOscillator(),c=i.createGain();return o.type=r===1?`sine`:`triangle`,o.frequency.value=a*e,c.gain.value=r===1?.25:.5,o.connect(c).connect(s),o.start(t),o.stop(t+n+.4),o});return s.type=`lowpass`,s.frequency.value=1400,o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(.13,t+Math.min(.35,n*.4)),o.gain.setValueAtTime(.13,t+n-.06),o.gain.linearRampToValueAtTime(0,t+n+.12),s.connect(o).connect(r),()=>{let e=i.currentTime;e>t+n||(o.gain.cancelScheduledValues(e),o.gain.setTargetAtTime(0,e,.035),c.forEach(t=>t.stop(e+.3)))}}maquina(e,t){this.madera(e,!0,t);for(let[n,r]of[[.03,.05],[.055,.035],[.08,.06]]){let i=this.ctx.createOscillator(),a=this.ctx.createGain();i.type=`triangle`,i.frequency.value=2400+n*8e3,a.gain.setValueAtTime(r,e+n),a.gain.exponentialRampToValueAtTime(5e-4,e+n+.035),i.connect(a).connect(t),i.start(e+n),i.stop(e+n+.05)}this.roce(e+.02,.12,900,2400,.035,t)}sordo(e,t){let n=this.ctx.createOscillator(),r=this.ctx.createGain();n.frequency.setValueAtTime(150,e),n.frequency.exponentialRampToValueAtTime(82,e+.08),r.gain.setValueAtTime(.4,e),r.gain.exponentialRampToValueAtTime(8e-4,e+.16),n.connect(r).connect(t),n.start(e),n.stop(e+.18)}destejer(){let{ctx:e}=this,t=e.currentTime,n=e.createBufferSource(),r=e.createBiquadFilter(),i=e.createGain();n.buffer=this.ruido,n.loop=!0,r.type=`bandpass`,r.Q.value=2.2,r.frequency.setValueAtTime(3200,t),r.frequency.exponentialRampToValueAtTime(420,t+1.1),i.gain.setValueAtTime(0,t),i.gain.linearRampToValueAtTime(.11,t+.12),i.gain.linearRampToValueAtTime(0,t+1.15),n.connect(r).connect(i).connect(this.sala),i.connect(this.master),n.start(t),n.stop(t+1.2)}cuerda(e){let t=this.cuerdas.get(e);if(t)return t;let n=this.ctx.sampleRate,r=440*2**((e-69)/12),i=this.ctx.createBuffer(1,Math.floor(n*ye),n),a=i.getChannelData(0),o=n/r-.32,s=Math.floor(o-.2),c=o-s,l=(1-c)/(1+c),u=10**(-3/(r*(e<55?7:5.5))),d=new Float32Array(s),f=0;for(let e=0;e<s;e++)f+=.42*(Math.random()*2-1-f),d[e]=f;let p=d.slice(),m=Math.max(1,Math.round(s*.21)),h=0;for(let e=0;e<s;e++)d[e]=p[e]-p[(e+s-m)%s],h+=d[e]/s;for(let e=0;e<s;e++)d[e]-=h;let g=0,_=0,v=0,y=0;for(let e=0,t=0;e<a.length;e++){let n=d[t],r=(.6799999999999999*n+.32*g)*u;g=n;let i=l*r+_-l*v;_=r,v=i,d[t]=i,t=(t+1)%s,a[e]=n,y=Math.max(y,Math.abs(n))}let b=Math.floor(n*.4);for(let e=0;e<a.length;e++)a[e]*=.8/y*Math.min(1,e/24)*Math.min(1,(a.length-e)/b);return this.cuerdas.set(e,i),i}respuestaSala(){let e=this.ctx.sampleRate,t=this.ctx.createBuffer(2,e*1.6,e);for(let e=0;e<2;e++){let n=t.getChannelData(e),r=0;for(let e=0;e<n.length;e++){let t=e/n.length;r+=(.5-.38*t)*(Math.random()*2-1-r),n[e]=r*(1-t)**3}}return t}},ut=2352,i=ut*2,a=[`#7a1a26`,`#c9963f`,`#e6d5b0`,`#22305f`,`#3f8074`,`#2a0f14`],[o,s,c,l,u,d]=a,f=Math.PI*2,p=(e,t,n,r,i)=>{e.fillStyle=i,e.beginPath(),e.arc(t,n,r,0,f),e.fill()},m=(e,t,n)=>{e.fillStyle=n,e.beginPath(),t.forEach(([t,n],r)=>r?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.fill()};function h(e,t=60){let n=[e[0],...e,e[e.length-1]],r=[],i=e.length-1;for(let e=0;e<=t;e++){let a=e/t*i,o=Math.min(i-1,Math.floor(a)),s=a-o,[c,l,u,d]=[n[o],n[o+1],n[o+2],n[o+3]],f=e=>.5*(2*l[e]+(u[e]-c[e])*s+(2*c[e]-5*l[e]+4*u[e]-d[e])*s*s+(3*l[e]-c[e]-3*u[e]+d[e])*s*s*s);r.push([f(0),f(1)])}return r}function g(e,t,n,r){let i=t.length-1,a=(e,r)=>{let a=Math.min(i,Math.max(0,Math.round(e*i))),o=t[Math.max(0,a-1)],s=t[Math.min(i,a+1)],c=Math.hypot(s[0]-o[0],s[1]-o[1])||1,l=n(a/i)*r;return[t[a][0]-(s[1]-o[1])/c*l,t[a][1]+(s[0]-o[0])/c*l]};for(let[t,n,o]of r){let r=[],s=[];for(let e=0;e<=i;e++)r.push(a(e/i,t)),s.unshift(a(e/i,n));m(e,[...r,...s],o)}return a}var _=(e,t,n,r,i,a,o,s)=>{e.save(),e.translate(t,n),e.rotate(r),e.fillStyle=o,e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(i*.25,-a*1.25,i*.75,-a*.9,i,0),e.bezierCurveTo(i*.75,a*.9,i*.25,a*1.25,0,0),e.fill(),s&&(e.fillStyle=s,e.fillRect(i*.18,-.8,i*.52,1.6)),e.restore()};function v(e,t,n,r,i,a,o){e.save(),e.translate(t,n),e.rotate(r);for(let[t,n]of[[-1.12,.72],[1.12,.72],[-.58,.9],[.58,.9]])_(e,0,0,t,i*n,i*.17,a);_(e,0,0,0,i,i*.22,o,d),p(e,0,0,i*.2,a),p(e,0,0,i*.1,d),e.restore()}function y(e,t,n,r,i,a,o){p(e,t,n,r,s),p(e,t,n,r-1.6,l);for(let o=0;o<i;o++){let s=o/i*f;p(e,t+Math.cos(s)*r*.56,n+Math.sin(s)*r*.56,r*.23,a)}p(e,t,n,r*.3,o),p(e,t,n,r*.13,d)}function b(e){let t=[[[[-40,15],[-50,21],[-57,15],[-60,2],[-58,-10]],3.4,u,c],[[[-39,13],[-47,15],[-52,8],[-53.5,-4],[-51,-17]],3.4,s,l],[[[-37,11],[-43,10],[-46,2],[-46.5,-11],[-43,-25]],3.3,u,c],[[[-40,18],[-49,27],[-56,26],[-61,19]],3.2,s,l]];for(let[n,r,i,a]of t){let t=h(n),s=e=>r*(.45+.75*e)*Math.min(1,(1-e)*7+.35);g(e,t,e=>s(e)+1.1,[[-1,1,d]]);let[c,l]=g(e,t,s,[[-1,1,i],[-.2,.2,d]])(.9,0);p(e,c,l,r*1.35,d),p(e,c,l,r*1.08,i),p(e,c,l,r*.72,a),p(e,c,l,r*.32,o)}for(let[t,n]of[[-31,-29],[-25,-21]]){e.strokeStyle=d,e.lineWidth=4.4,e.beginPath(),e.moveTo(t,18),e.lineTo(n,31),e.lineTo(n-1,41),e.stroke(),e.strokeStyle=s,e.lineWidth=2.4,e.stroke();for(let t of[-5,.5,6])e.beginPath(),e.moveTo(n-1,39.5),e.lineTo(n-1+t,43.4),e.stroke()}let n=h([[-43,14],[-34,14],[-25,8],[-19.5,-4],[-20.5,-17],[-19,-28]],90),r=e=>e<.32?3.5+9.3*Math.sin(e/.32*Math.PI*.5):12.8-8.4*Math.min(1,(e-.32)/.42)**.85;g(e,n,e=>r(e)+1.4,[[-1,1,d]]);let i=g(e,n,r,[[-1,1,s]]);for(let t=0;t<15;t++)for(let n=-2;n<=2;n++){let r=.2+t*.036,a=(n+t%2*.5)*.4;if(Math.abs(a)>.86||r>.7)continue;let[c,u]=i(r,a);p(e,c,u,1.75,t%3==1?l:o),p(e,c+.7,u-.9,1.25,s)}for(let[t,n]of[[[-25,-14],[-33,-19]],[[-25,-12],[-34,-13]]]){let r=h([t,[(t[0]+n[0])/2,t[1]-5],n,[n[0]-5,n[1]+3]]);g(e,r,e=>1.6+e*1.7,[[-1,1,d]]),g(e,r,e=>.8+e*1.5,[[-1,1,o],[-.25,.25,c]])}{let[t,n]=i(.72,-1.15),[r,a]=i(.72,1.15);e.strokeStyle=d,e.lineWidth=6,e.beginPath(),e.moveTo(t,n),e.lineTo(r,a),e.stroke();for(let t of[-.85,0,.85]){let[n,r]=i(.72,t);p(e,n,r,1.75,c)}}for(let[t,n]of[[-26,-44],[-19.5,-48],[-13,-46]])e.strokeStyle=s,e.lineWidth=1.5,e.beginPath(),e.moveTo(-19,-34),e.quadraticCurveTo((t-19)/2,-41,t,n),e.stroke(),p(e,t,n,2.9,d),p(e,t,n,2.1,c),p(e,t,n,.9,o);p(e,-18,-31,7,d),m(e,[[-13,-36],[-3.6,-29],[-13,-26]],d),p(e,-18,-31,5.6,s),m(e,[[-13.4,-33.6],[-6,-29.2],[-13.4,-28]],c),p(e,-16.6,-32,2.2,c),p(e,-16.3,-32,1.15,d);let a=[[[[-29,7],[-37,4],[-44,-3],[-47,-13],[-42,-17]],u],[[[-29,5],[-36,0],[-41,-8],[-42,-19],[-36.5,-23]],c],[[[-28,3],[-34,-4],[-37,-13],[-37,-25],[-31,-29]],l],[[[-27,2],[-31,-7],[-32,-16],[-31,-27],[-26,-30]],u]];for(let[t,n]of a){let r=h(t),i=e=>3.1*Math.min(1,.6+e)*Math.min(1,(1-e)*3.2+.28);g(e,r,e=>i(e)+1.05,[[-1,1,d]]),g(e,r,i,[[-1,1,n],[.35,1,s]])}p(e,-29,6,8.2,d),p(e,-29,6,7,c),p(e,-29,6,5.2,o);for(let t=0;t<6;t++)p(e,-29+Math.cos(t/6*f)*3.3,6+Math.sin(t/6*f)*3.3,1.35,s);p(e,-29,6,1.5,c)}function x(e){e.fillStyle=d,e.fillRect(-3.4,-34,3.4,78),e.fillStyle=u,e.fillRect(-2.2,-34,2.2,78);for(let t of[-22,-6,10,26])e.fillStyle=s,e.fillRect(-4,t,4,2.4);for(let[t,n,r]of[[24,13,u],[8,10,s],[-8,9,u]])_(e,-1,t,Math.PI*1.17,n+1.6,4.1,d),_(e,-1.4,t,Math.PI*1.17,n,3,r,d);for(let[t,n,r]of[[-2.95,15,u],[-2.5,17,s],[-2.05,19,u]])_(e,0,-38,t,n+1.6,4.8,d),_(e,0,-38,t,n,3.6,r,d);p(e,0,-45,9,d),p(e,0,-45,7.7,s),p(e,0,-45,5.6,o);for(let[t,n]of[[0,-45],[-2.9,-46.5],[-2.2,-42.4],[0,-48.6]])p(e,t,n,1.2,c);m(e,[[0,-53],[-4.4,-60],[-1.8,-57.6],[0,-62]],s),e.fillStyle=d,e.fillRect(-44,42.4,44,7),e.fillStyle=s,e.fillRect(-43,43.4,43,1.8),e.fillRect(-42,47,42,1.4);for(let t=0;t<9;t++)p(e,-2.6-t*4.8,46,1.35,c);v(e,0,50,Math.PI/2,14,u,s),v(e,-17,50,Math.PI*.6,11,s,u),v(e,-31,49,Math.PI*.72,8,u,c)}function S(e){p(e,0,0,91,s),p(e,0,0,89,d),p(e,0,0,88,l),p(e,0,0,70.4,s),p(e,0,0,68.4,d),p(e,0,0,67.2,o);for(let t=0;t<32;t++)if(t%8){let n=t/32*f,r=Math.cos(n)*79.2,i=Math.sin(n)*79.2;p(e,r,i,6.6,d),p(e,r,i,5.7,c),p(e,r,i,2,t%2?o:u)}for(let t=0;t<4;t++)y(e,Math.cos(t*f/4)*79.2,Math.sin(t*f/4)*79.2,9.6,8,c,s);for(let t=-60;t<=60;t+=10)for(let n=-60+(t/10&1)*5;n<=60;n+=10)Math.hypot(n,t)<62&&p(e,n,t,.85,s);for(let t of[1,-1])e.save(),e.scale(t,1),b(e),x(e),e.restore()}function C(e){for(let t=0;t<4;t++){let n=t*f/4;v(e,Math.cos(n)*15,Math.sin(n)*15,n,33,u,s),p(e,Math.cos(n)*53,Math.sin(n)*53,2.6,c),_(e,Math.cos(n+.785)*10,Math.sin(n+.785)*10,n+.785,23,6,d),_(e,Math.cos(n+.785)*11,Math.sin(n+.785)*11,n+.785,20,4.6,c,o)}y(e,0,0,15.5,8,c,s)}function w(e,t){e.fillStyle=l,e.fillRect(0,0,t,32),e.fillStyle=s;for(let n of[0,7.4,23,30.4])e.fillRect(0,n,t,1.6);e.fillStyle=d,e.fillRect(0,1.6,t,5.8),e.fillRect(0,24.6,t,5.8);for(let n=4;n<t;n+=8)for(let t of[4.5,27.5])p(e,n,t,2.35,c);for(let n=0;n<=t;n+=24)v(e,n,21.5,-Math.PI/2,11.5,u,s),_(e,n+12,10,Math.PI/2,12,3.6,o,c),p(e,n+12,10.6,1.8,s)}function T(e,t,n){let r=[[[[-13,-14],[-15.5,-8],[-12.5,0]],d],[[[8,-14],[12,-8],[10.5,0]],d],[[[-10.5,-14],[-8.5,-7],[-9.5,0]],s],[[[6,-14],[5,-7],[6.5,0]],s]],i=(t,n)=>{g(e,h([[-17,-15],[-9,-18],[0,-17.5],[11,-16]]),e=>5.4+Math.sin(e*Math.PI)*1.6+t,[[-1,1,n]]);for(let[r,i]of[[-7.5,-31.5],[5,-31]])g(e,h([[r,-19],[r-.6,-26],[r+.8,i]]),e=>5.2*(1-e)**.6+1+t,[[-1,1,n]]);g(e,h([[10,-16],[16.5,-14.5],[19.5,-20],[19,-28],[22,-32.5]]),e=>4.4-e*2+t,[[-1,1,n]]),g(e,h([[19.5,-32.6],[23.5,-33],[28,-31]]),e=>2.9-e*1.3+t,[[-1,1,n]]),g(e,h([[-19,-16],[-22,-11],[-21.5,-6]]),()=>.9+t,[[-1,1,n]])};for(let[t,n]of r)g(e,h(t),e=>2.9-e*1.2,[[-1,1,d]]),n===d?g(e,h(t),e=>1.7-e*.8,[[-1,1,s]]):g(e,h(t),e=>1.9-e*.9,[[-1,1,n]]);i(1.1,d),i(0,s),m(e,[[-8,-28.5],[5.5,-28.5],[8.5,-12.5],[-11,-12.5]],d),m(e,[[-7,-27.5],[4.5,-27.5],[7.3,-13.5],[-9.8,-13.5]],t),e.fillStyle=c,e.fillRect(-9.2,-16.4,16,1.3);for(let t of[-6,-1.3,3.4])p(e,t,-20.6,1.7,n);for(let[t,r]of[[-5,c],[2.4,n]])p(e,t,-30.5,4.6,d),p(e,t,-30.5,3.6,r),p(e,t,-30.5,1.3,d);e.strokeStyle=o,e.lineWidth=1.2,e.beginPath(),e.moveTo(24,-32),e.quadraticCurveTo(15,-26,6,-27),e.stroke(),p(e,22.6,-33.3,.9,d),p(e,19.5,-25,1.7,n)}function E(e){g(e,h([[0,0],[1,-14],[0,-27]]),e=>2.3-e*.8,[[-1,1,d],[-.55,.55,s]]);for(let[t,n]of[[-2.85,13],[-.29,13],[-2.3,13.5],[-.84,13.5],[-1.57,11]])_(e,0,-27,t,n+1.2,3.3,d),_(e,0,-27,t,n,2.3,u);for(let t of[-3,0,3])p(e,t,-24.6,1.6,o)}function D(e,t,n,r,i){e.fillStyle=i,e.beginPath();for(let i=0;i<16;i++){let a=i/16*f,o=i%2?r*.765:r;e.lineTo(t+Math.cos(a)*o,n+Math.sin(a)*o)}e.fill()}function O(e,t,n,r=2,i=3){let o=e*r,s=t*r,c=typeof document>`u`?new OffscreenCanvas(o*i,s*i):document.createElement(`canvas`);c.width=o*i,c.height=s*i;let l=c.getContext(`2d`,{willReadFrequently:!0});l.scale(i*r,i*r),l.lineCap=`round`,l.lineJoin=`round`,n(l);let u=c.width,d=new Uint32Array(l.getImageData(0,0,u,c.height).data.buffer),f=a.map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),p=new Uint8Array(o*s),m=f.length,h=new Uint8Array(m),g=-1,_=0,v=1;for(let e=0;e<s;e++)for(let t=0;t<o;t++){h.fill(0);for(let n=0;n<i;n++)for(let r=0,a=(e*i+n)*u+t*i;r<i;r++,a++){if(d[a]!==g){g=d[a];let e=g&255,t=g>>8&255,n=g>>16&255,r=1e9;for(let i=0;i<m;i++){let a=f[i],o=(a[0]-e)**2+(a[1]-t)**2+(a[2]-n)**2;o<r&&(r=o,_=i)}v=r<60?2:1}h[_]+=v}let n=0;for(let e=1;e<m;e++)h[e]>h[n]&&(n=e);p[(s-1-e)*o+t]=n}return p}var k=[192,e=>{e.fillStyle=o,e.fillRect(0,0,384,192);for(let t of[0,192,384])e.save(),e.translate(t,96),S(e),e.restore();for(let t of[96,288])for(let n of[0,192])e.save(),e.translate(t,n),C(e),e.restore();for(let t of[0,192,384])for(let n of[0,192])y(e,t,n,9.6,8,c,s);for(let t of[96,288])y(e,t,96,9.6,8,c,s)}];function A(e,t,n,r){m(e,[[t-r*.5,n-r*.8],[t-r*.62,n-r*1.75],[t,n-r*1.25],[t+r*.62,n-r*1.75],[t+r*.5,n-r*.8]],s),p(e,t,n,r+1.2,d),p(e,t,n,r,s),p(e,t,n,r*.74,d);for(let i=0;i<6;i++)p(e,t+Math.cos(i/6*f)*r*.42,n+Math.sin(i/6*f)*r*.42,r*.19,c);p(e,t,n,r*.19,c)}function j(e,t,n,r){let i=h(t,80),a=i.length-1;for(let t=0;t<r;t++){let n=.16+t/r*.76,o=Math.round(n*a),l=i[Math.max(0,o-1)],f=i[Math.min(a,o+1)],p=Math.atan2(f[1]-l[1],f[0]-l[0])+(t%2?.95:-.95),m=15-n*3;_(e,i[o][0],i[o][1],p,m+1.6,4.9,d),_(e,i[o][0],i[o][1],p,m,3.7,t%3==1?s:t%3?c:u,d)}g(e,i,e=>n*(1-e*.6)+1.1,[[-1,1,d]]),g(e,i,e=>n*(1-e*.6),[[-1,1,u],[-1,-.3,s]])}function ee(e,t,n,r){e.save(),e.translate(t,n),e.scale(r,1),m(e,[[-9,0],[-18,-7],[-15.5,0],[-18,7]],d),m(e,[[-10,0],[-16.4,-5],[-14,0],[-16.4,5]],o),_(e,-13,0,0,27,6.4,d),_(e,-11.6,0,0,24,5,s);for(let[t,n]of[[-3,-1.6],[-3,1.8],[1,0],[1,-3],[1,3]])p(e,t,n,1.05,o);p(e,7.4,-1,1.5,c),p(e,7.7,-1,.8,d),e.restore()}var e=[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(),e.restore()};e.fillStyle=o,e.fillRect(0,0,384,620);for(let t=40;t<520;t+=11)for(let n=28+(t/11&1)*5.5;n<358;n+=11)p(e,n,t,.85,s);e.fillStyle=l,e.fillRect(0,526,384,48),e.lineCap=`round`;for(let[t,n,r]of[[529,c,2.6],[536,u,2.2],[556,u,1.8],[566,c,1.8]]){e.strokeStyle=n,e.lineWidth=r,e.beginPath();for(let n=0;n<=384;n+=2)e.lineTo(n,t+Math.sin((n-192)/6)*2.4);e.stroke()}t(()=>{ee(e,-140,546,1),ee(e,-96,548,1),ee(e,-52,546,1)}),v(e,192,560,-Math.PI/2,22,c,s),t(()=>{for(let[t,n]of[[[[0,500],[-10,516],[-26,520],[-44,525]],5],[[[0,508],[-6,520],[-16,526]],4]]){let r=h(t);g(e,r,e=>n*(1-e*.7)+1.2,[[-1,1,d]]),g(e,r,e=>n*(1-e*.7),[[-1,1,s]])}}),e.fillStyle=d,e.fillRect(185,240,14,284),e.fillStyle=u,e.fillRect(186.6,240,10.8,284),e.fillStyle=s,e.fillRect(190.4,240,3.2,284);for(let t=262;t<520;t+=22)e.fillStyle=d,e.fillRect(183,t-1,18,6),e.fillStyle=s,e.fillRect(183.6,t,16.8,4),p(e,192,t+2,1.5,o);e.fillStyle=d,e.fillRect(0,521,384,5),e.fillStyle=s,e.fillRect(0,522,384,2.4),t(()=>{for(let[t,n,r]of[[-134,u,o],[-76,l,u]])e.save(),e.translate(t,521),e.scale(1.18,1.3),T(e,n,r),e.restore();e.save(),e.translate(-105,521),e.scale(.86,1.36),E(e),e.restore(),e.save(),e.translate(-33,521),e.scale(.72,1.16),E(e),e.restore()}),e.fillStyle=d,e.fillRect(36,449,312,11),e.fillStyle=s,e.fillRect(38,450.4,308,2),e.fillRect(38,456.8,308,2);for(let t=42;t<346;t+=7.5)p(e,t,454.8,1.9,c);t(()=>{v(e,-26,461,Math.PI*.62,16,u,s),v(e,-150,461,Math.PI*.5,15,s,u)}),t(()=>{j(e,[[0,268],[-34,266],[-72,262],[-108,244],[-140,214],[-152,178]],4.6,13),j(e,[[-2,284],[-44,288],[-92,280],[-126,262],[-153,250]],3.4,9),A(e,-154,160,10),A(e,-66,285,8.4),A(e,-118,220,7.6),A(e,-156,262,7),j(e,[[-164,136],[-150,104],[-146,74],[-128,52]],3,7),A(e,-120,48,8),v(e,-152,50,-Math.PI*.25,22,u,s)}),t(()=>{j(e,[[0,440],[-10,428],[-22,424],[-30,430]],2.4,3),j(e,[[0,330],[-10,318],[-14,300],[-8,286]],2.4,3),e.save(),e.translate(-10,366),e.scale(1.86,1.9),b(e),e.restore();for(let[t,n,r]of[[430,u,s],[396,s,c],[362,u,s],[328,s,c],[294,u,s]]){e.fillStyle=u,e.fillRect(-152.9,t,1.8,24);for(let r of[.2,.8])_(e,-152,t+21,-Math.PI*r,13,4.6,d),_(e,-152,t+21,-Math.PI*r,11.6,3.4,n,d);y(e,-152,t,8.4,7,r===s?c:s,o)}}),e.save(),e.translate(192,144),p(e,0,0,108,s),p(e,0,0,106,d),p(e,0,0,104.8,l),p(e,0,0,84,s),p(e,0,0,81.6,d),p(e,0,0,80.4,o);for(let t=0;t<36;t++)if(t%9){let n=t/36*f,r=Math.cos(n)*94.4,i=Math.sin(n)*94.4;p(e,r,i,7.2,d),p(e,r,i,6.2,c),p(e,r,i,2.3,t%2?o:u)}for(let t=0;t<4;t++)y(e,Math.cos(t*f/4)*94.4,Math.sin(t*f/4)*94.4,11.5,8,c,s);for(let t=-70;t<=70;t+=10)for(let n=-70+(t/10&1)*5;n<=70;n+=10)Math.hypot(n,t)<75&&p(e,n,t,.85,s);e.save(),e.translate(5,3),e.scale(1.14,1.14),function(e){let t=h([[-12,17],[-34,23],[-54,10],[-59,-14],[-48,-37],[-28,-47]],100),n=e=>(4+12.5*Math.sin(Math.min(1,e*1.25)*Math.PI*.5))*Math.min(1,(1-e)*4.5+.12);g(e,t,e=>n(e)+1.5,[[-1,1,d]]);let r=g(e,t,n,[[-1,1,u],[-1,-.78,s],[.78,1,s]]);for(let t=0;t<9;t++)for(let i of t%2?[-.36,.36]:[0]){let a=.2+t*.083,u=Math.min(5.2,n(a)*.36),[f,m]=r(a,i);p(e,f,m,u,d),p(e,f,m,u-.9,t%2?c:s),p(e,f,m,u*.48,t%2?o:l)}for(let[t,n]of[[[[-8,16],[-13,26],[-6,33],[-8,43]],s],[[[12,14],[15,26],[12,34],[14,43]],s],[[[17,6],[30,13],[36,5],[43,2]],c]]){let r=h(t);g(e,r,e=>6.2-e*2.4,[[-1,1,d]]),g(e,r,e=>4.9-e*2.2,[[-1,1,n]]);let[i,a]=t[3];p(e,i+2,a,4.4,d),p(e,i+2,a,3.2,n);for(let t of[-1.8,.4,2.6])p(e,i+4.4,a+t,.9,o)}let i=h([[-19,15],[-6,16],[8,10],[17,-3],[20,-18],[25,-30]],100),a=e=>e<.35?6+7*Math.sin(e/.35*Math.PI*.5):13-6*Math.min(1,(e-.35)/.5);g(e,i,e=>a(e)+1.5,[[-1,1,d]]);let _=g(e,i,a,[[-1,1,s]]);for(let t=0;t<17;t++)for(let n=-2;n<=2;n++){let r=.26+t*.031,i=(n+t%2*.5)*.4;if(Math.abs(i)>.86)continue;let[a,c]=_(r,i);p(e,a,c,1.8,t%3==1?u:o),p(e,a+.7,c-.9,1.25,s)}{let[t,n]=_(.82,-1.1),[r,i]=_(.82,1.1);e.strokeStyle=d,e.lineWidth=6.4,e.beginPath(),e.moveTo(t,n),e.lineTo(r,i),e.stroke();for(let t of[-.9,-.3,.3,.9]){let[n,r]=_(.82,t);p(e,n,r,1.9,c)}}for(let[t,n]of[[[[17,-36],[14,-53],[25,-42]],s],[[[23,-40],[25,-55],[31,-40]],c]])e.lineWidth=3,e.strokeStyle=d,e.beginPath(),t.forEach(([t,n],r)=>r?e.lineTo(t,n):e.moveTo(t,n)),e.closePath(),e.stroke(),m(e,t,n);m(e,[[24,-44],[38,-41],[51,-36],[52,-30],[40,-29],[48,-23],[45,-19],[32,-20],[22,-24]],d),p(e,26,-33,11,d),p(e,26,-33,9.6,s),m(e,[[26,-42],[38,-39.4],[49.4,-35],[50,-31.4],[36,-30.6],[30,-28]],s),m(e,[[30,-27],[38,-26.4],[45.6,-22.4],[44,-20.6],[32,-21.6]],s),m(e,[[33,-28.4],[47,-28],[51,-25.6],[40,-26.2]],o);for(let t of[38,42,46])m(e,[[t,-31],[t+2.4,-31],[t+1.2,-28.4]],c);p(e,49,-34.6,1.7,d),p(e,31,-36,3.1,c),p(e,31.8,-36,1.6,d);for(let[t,n]of[[19,-26],[17,-32],[18.5,-38]])p(e,t,n,3.2,d),p(e,t,n,2.2,u);let v=[[[[-4,6],[-18,3],[-29,-6],[-34,-19],[-27,-24]],u],[[[-3,4],[-15,-2],[-23,-13],[-26,-27],[-18,-33]],c],[[[-2,2],[-11,-7],[-17,-20],[-18,-35],[-10,-41]],l],[[[0,0],[-7,-12],[-10,-26],[-9,-42],[-1,-47]],u],[[[3,0],[-2,-14],[-3,-28],[-1,-41],[6,-44]],c]];for(let[t,n]of v){let r=h(t),i=e=>4.5*Math.min(1,.6+e)*Math.min(1,(1-e)*3.2+.28);g(e,r,e=>i(e)+1.2,[[-1,1,d]]),g(e,r,i,[[-1,1,n],[.35,1,s]])}p(e,0,5,10.4,d),p(e,0,5,9,c),p(e,0,5,6.8,o);for(let t=0;t<7;t++)p(e,Math.cos(t/7*f)*4.4,5+Math.sin(t/7*f)*4.4,1.6,s);p(e,0,5,2,c)}(e),e.restore(),e.restore();for(let t of[0,362]){e.fillStyle=d,e.fillRect(t,32,22,556),e.fillStyle=s,e.fillRect(t+1,32,1.8,556),e.fillRect(t+19.2,32,1.8,556);for(let n=43;n<580;n+=14.6)p(e,t+11,n,5.4,c),p(e,t+11,n,2,Math.round(n/14.6)%2?o:u)}e.fillStyle=d,e.fillRect(0,572,384,16),e.fillStyle=s,e.fillRect(0,586.4,384,1.6),e.fillStyle=s,e.fillRect(0,572,384,1.5);for(let t=8;t<384;t+=16)p(e,t,580.6,5.3,c),p(e,t,580.6,1.9,t/8%4==1?o:u);e.save(),e.translate(0,32),e.scale(1,-1),w(e,384),e.restore()}],te=[[24,e=>{e.fillStyle=l,e.fillRect(0,0,384,24),e.fillStyle=s,e.fillRect(0,0,384,1.4),e.fillRect(0,22.6,384,1.4),e.lineJoin=`miter`;for(let[t,n,r]of[[7,c,2.6],[12,o,3.4],[17,u,2.6]]){e.strokeStyle=n,e.lineWidth=r,e.beginPath();for(let n=-12;n<=396;n+=12)e.lineTo(n,t+(n/12&1?3.4:-3.4));e.stroke()}e.lineJoin=`round`}],[48,e=>{e.fillStyle=d,e.fillRect(0,0,384,48);for(let t=0;t<=48;t+=24)for(let n=0;n<=384;n+=24)e.save(),e.translate(n+12,t+12),e.rotate(Math.PI/4),e.fillStyle=n/24+t/24&1?u:o,e.fillRect(-7.4,-7.4,14.8,14.8),e.fillStyle=s,e.fillRect(-2.6,-2.6,5.2,5.2),e.restore();for(let t=0;t<=48;t+=24)for(let n=0;n<=384;n+=24)D(e,n,t,12,s),D(e,n,t,10.4,l),D(e,n,t,6.6,c),D(e,n,t,3.6,o);e.fillStyle=s,e.fillRect(0,0,384,1.6),e.fillRect(0,46.4,384,1.6)}],[56,e=>{e.fillStyle=o,e.fillRect(0,0,384,56),e.fillStyle=d,e.fillRect(0,0,384,7),e.fillRect(0,49,384,7),e.fillStyle=s;for(let t of[0,6.4,48,54.6])e.fillRect(0,t,384,1.4);for(let t=4;t<384;t+=8)for(let n of[3.9,51.9])p(e,t,n,2,c);for(let t=0;t<384;t+=9)for(let n of[12,17])p(e,t+(n>12?4.5:0),n,.8,s);for(let t=0;t<6;t++)e.save(),e.translate(24+t*64,47),e.scale(.9,.95),T(e,t%2?u:l,t%2?o:u),e.restore(),e.save(),e.translate(61.5+t*64,47),e.scale(.74,1.02),E(e),e.restore()}],[44,e=>{e.fillStyle=l,e.fillRect(0,0,384,44),e.fillStyle=d,e.fillRect(0,0,384,6),e.fillRect(0,38,384,6),e.fillStyle=s;for(let t of[0,5.2,37.4,42.6])e.fillRect(0,t,384,1.4);for(let t=4;t<384;t+=8)for(let n of[3.3,40.9])p(e,t,n,1.5,c);for(let t=0;t<8;t++){let n=24+t*48;A(e,n,23,9.4);for(let t of[-1,1])_(e,n+t*7,33,-Math.PI/2+t*.95,13,4.4,d),_(e,n+t*7,33,-Math.PI/2+t*.95,11.6,3.2,u)}for(let t=0;t<=8;t++)v(e,t*48,35,-Math.PI/2,22,t%2?c:s,o)}],[32,e=>w(e,384)],[384,e=>{e.fillStyle=o,e.fillRect(0,0,384,384);for(let t of[0,384])for(let n of[0,384])e.save(),e.translate(t,n),e.scale(1.45,1.45),C(e),e.restore();e.save(),e.translate(192,192),p(e,0,0,188,s),p(e,0,0,185.6,d),p(e,0,0,184,u),p(e,0,0,156,s),p(e,0,0,154,d);for(let t=0;t<40;t++){let n=t/40*f,r=Math.cos(n)*170,i=Math.sin(n)*170;t%5?v(e,Math.cos(n)*163,Math.sin(n)*163,n,15,t%2?c:s,o):(D(e,r,i,14,s),D(e,r,i,12.4,l),D(e,r,i,7.6,c),D(e,r,i,4,o))}e.scale(1.68,1.68),S(e),e.restore()}]];function ne(e,t,n,r,i){let a=i?[[[[-15,6],[-12,17],[-17,27],[-12,40]],!0],[[[12,6],[16,18],[13,29],[15,40]],!0],[[[-22,4],[-26,15],[-22,26],[-25,40]],!1],[[[17,3],[30,6],[35,16],[27,23]],!1]]:[[[[-17,6],[-26,15],[-37,14],[-45,21]],!0],[[[13,6],[24,15],[36,12],[43,18]],!0],[[[-21,3],[-34,8],[-43,3],[-54,8]],!1],[[[17,2],[31,5],[42,-2],[52,2]],!1]],l=([n,i])=>{let a=h(n),o=e=>6.6*(1-e)**1.3+2.3;g(e,a,e=>o(e)+1.4,[[-1,1,d]]),g(e,a,o,[[-1,1,i?t===c?s:c:t]]);let[l,u]=n[3],[f,p]=n[2],m=Math.atan2(u-p,l-f);e.save(),e.translate(l,u),e.rotate(m),e.fillStyle=d,e.fillRect(-1,-3.8,5.6,7.6),e.fillStyle=r,e.fillRect(-3.6,-3,2.2,6),e.restore()};for(let e of a)e[1]&&l(e);let v=h(i?[[-27,-5],[-38,-6],[-43,8],[-40,24]]:[[-27,-6],[-40,-14],[-52,-12],[-64,-19]]),b=e=>2.4+4.4*Math.sin(Math.min(1,e*1.15)*Math.PI)**.8;g(e,v,e=>b(e)+1.4,[[-1,1,d]]);let x=g(e,v,b,[[-1,1,r],[-.25,.25,s]]);for(let t of[.22,.34]){let[n,r]=x(t,0);p(e,n,r,3.6,d),p(e,n,r,2.5,c)}for(let e of a)e[1]||l(e);let S=h([[-25,-1],[-13,-3],[3,-1.5],[18,-4]]),C=h([[14,-5],[23,-17],[26,-30],[31,-39]]),w=e=>11-5.6*e,T=h([[29,-40],[37,-36],[46,-27]]),E=(t,n)=>{for(let r=0;r<7;r++){let i=.12+r*.13,a=Math.round(i*60),[o,s]=C[a],[c,l]=C[Math.min(60,a+1)],u=Math.atan2(l-s,c-o)-Math.PI/2;_(e,o+Math.cos(u)*w(i)*.6,s+Math.sin(u)*w(i)*.6,u,10-r*.3+t,3.3+t,n)}};E(1.3,d),E(0,r);let D=(t,n)=>{p(e,-23,-1.5,13+t,n),p(e,16,-3.5,12+t,n),g(e,S,e=>(e=>11.4+2.4*Math.cos(e*f))(e)+t,[[-1,1,n]]),g(e,C,e=>w(e)+t,[[-1,1,n]]),g(e,T,e=>(e=>6.4-2.6*e)(e)+t,[[-1,1,n]]),p(e,46,-27,3.7+t,n),p(e,31,-40,6+t,n)};for(let[t,n]of[[27,12],[33,12.5]])_(e,t,-43,-Math.PI*.53,n+1.6,4.4,d);D(1.5,d),D(0,t);for(let[n,r]of[[27,12],[33,12.5]])_(e,n,-43,-Math.PI*.53,r,2.9,t);p(e,36,-38.6,2.7,t===c?s:c),p(e,36.6,-38.4,1.5,d),p(e,47,-27.6,1,d),e.strokeStyle=o,e.lineWidth=1.7,e.beginPath(),e.moveTo(38.5,-28.5),e.lineTo(44,-34),e.moveTo(29,-33),e.lineTo(36,-44.5),e.stroke(),e.beginPath(),e.moveTo(40,-29.5),e.quadraticCurveTo(31,-17,14,-14),e.stroke();for(let t=0;t<6;t++){let n=-.95+t*.36,r=11+Math.cos(n)*15,i=-6+Math.sin(n)*14;p(e,r,i,3,d),p(e,r,i,2,t%2?o:c)}if(!i){m(e,[[-15,-18],[8,-17],[11,8],[-17,8]],d),m(e,[[-13.6,-16.6],[6.8,-15.7],[9.4,6.6],[-15.4,6.6]],n),e.fillStyle=s,e.fillRect(-15,2.6,24,1.8);for(let t=-12;t<9;t+=4.6)p(e,t,5.3,1,c);y(e,-3.4,-5.6,7,7,c,s);return}let O=[[[[-2,-4],[-16,-12],[-29,-26],[-34,-42],[-26,-49]],o],[[[0,-5],[-11,-17],[-21,-33],[-24,-49],[-15,-56]],c],[[[2,-6],[-5,-20],[-12,-37],[-13,-54],[-4,-60]],u],[[[5,-6],[1,-22],[-3,-38],[-2,-53],[6,-57]],o]];for(let[t,n]of O){let r=h(t),i=e=>5.2*Math.min(1,.6+e)*Math.min(1,(1-e)*3.2+.3);g(e,r,e=>i(e)+1.4,[[-1,1,d]]),g(e,r,i,[[-1,1,n],[.3,1,s]])}p(e,1,-3,11.4,d),p(e,1,-3,10,s),p(e,1,-3,7.6,u);for(let t=0;t<8;t++)p(e,1+Math.cos(t/8*f)*5,-3+Math.sin(t/8*f)*5,1.5,c);p(e,1,-3,2.3,o)}function re(e,t,n,r,i,a,o){let s=e=>1.5+11.5*Math.sin(Math.min(1,e/.55)*Math.PI*.5)**.9-3.2*Math.max(0,(e-.78)/.22)**1.4,l=g(e,t,s,[]);for(let t=3;t<46;t++){let n=t/46,r=Math.min(8.4,2.6+s(n)*.5);for(let[i,u,f]of[[1.5,1.7,d],[0,0,t%2?a:c]])m(e,[l(n-.0015*i,-o*.8),l(Math.min(1,n+.0185+.0015*i),-o*.8),l(n+.001,-o*(1+(r+u)/s(n)))],f)}g(e,t,e=>s(e)+1.7,[[-1,1,d]]);let u=g(e,t,s,[[-1,1,n]]);for(let t=0;t<96;t++){let i=.05+t*.0098;if(i>.985)break;for(let a=-2;a<=1;a++){let c=(a+t%2*.5)*.42-.02;if(Math.abs(c)>.86||s(i)<6)continue;let[l,d]=u(i,c*o),[f,m]=u(Math.min(1,i+.006),c*o);p(e,l,d,s(i)*.2,r),p(e,f,m,s(i)*.165,n)}}g(e,t,s,o>0?[[.42,.52,d],[.52,1,i]]:[[-.52,-.42,d],[-1,-.52,i]]),e.strokeStyle=d,e.lineWidth=1;for(let t=6;t<92;t++){let n=u(t/92,o*.5),r=u(t/92+.003,o);e.beginPath(),e.moveTo(n[0],n[1]),e.lineTo(r[0],r[1]),e.stroke()}return u}function ie(e,t,n,r,i,a,o=1){let s=t+Math.cos(r)*17*o,l=n+Math.sin(r)*17*o,u=s+Math.cos(i)*15*o,f=l+Math.sin(i)*15*o;e.lineCap=`round`,e.lineJoin=`round`;for(let[r,i]of[[d,9.4],[a,6.2]])e.strokeStyle=r,e.lineWidth=i*o,e.beginPath(),e.moveTo(t,n),e.lineTo(s,l),e.lineTo(u,f),e.stroke();for(let t of[-.95,-.32,.32,.95]){let n=h([[u,f],[u+Math.cos(i+t)*7*o,f+Math.sin(i+t)*7*o],[u+Math.cos(i+t*.55)*12.5*o,f+Math.sin(i+t*.55)*12.5*o]],16);g(e,n,e=>3.1*(1-e)+1,[[-1,1,d]]),g(e,n,e=>2.1*(1-e)+.3,[[-1,1,c]])}for(let t of[-.5,0,.5])_(e,s,l,r+t,12*o,2.6*o,d),_(e,s,l,r+t,10.4*o,1.7*o,c)}function ae(e,t,n){for(let[t,r,i,a]of[[-2,-7,-2.5,40],[-4,-2,-2.85,44],[-4,4,3.05,42],[-1,9,2.7,34],[4,13,2.3,25]]){let o=h([[t,r],[t+Math.cos(i)*a*.5,r+Math.sin(i)*a*.5-5],[t+Math.cos(i)*a,r+Math.sin(i)*a+4],[t+Math.cos(i)*a*1.12,r+Math.sin(i)*a-3]],30);g(e,o,e=>5.4*(1-e)**.7+1,[[-1,1,d]]),g(e,o,e=>4.2*(1-e)**.7+.2,[[-1,1,n],[-.2,.2,d]])}for(let[t,n]of[[0,0],[7,-2]]){let r=h([[2+t,-10+n],[-6+t,-21+n],[-18+t,-26+n],[-27+t,-35+n]],30);g(e,r,e=>3.9-e*2.4,[[-1,1,d]]),g(e,r,e=>2.6-e*1.9,[[-1,1,c]]);let i=h([[-10+t,-23+n],[-12+t,-31+n],[-9+t,-37+n]],12);g(e,i,e=>2.7-e*1.5,[[-1,1,d]]),g(e,i,e=>1.6-e,[[-1,1,c]])}let r=[[4,8],[14,15],[27,20],[38,18],[41,13],[31,13],[20,7],[12,2]];e.lineJoin=`round`,e.strokeStyle=d,e.lineWidth=3,m(e,r,d),e.stroke(),m(e,r,t),m(e,[[11,2],[22,8],[33,12.6],[43,5],[40,1],[24,0]],o);{let t=h([[16,5],[27,9],[38,7],[47,9],[51,5]],24);g(e,t,e=>2.3-e*1.5,[[-1,1,d]]),g(e,t,e=>1.5-e,[[-1,1,s]])}let i=[[-7,7],[-9,-3],[-3,-12],[8,-15],[17,-11],[25,-8],[33,-9],[39,-14],[46,-12],[49,-4],[45,2],[33,3],[22,2],[13,5],[6,10]];m(e,i,d),e.stroke(),m(e,i,t);for(let[t,n,r]of[[43,1.6,6],[36,2.6,4.4],[29,2.4,4]])m(e,[[t-1.9,n],[t+1.9,n],[t,n+r]],c);for(let[t,n]of[[36,14],[28,13]])m(e,[[t-1.7,n],[t+1.7,n],[t,n-4.2]],c);p(e,43.5,-7,3.1,d),p(e,43.5,-7,1.7,o),e.strokeStyle=d,e.lineWidth=1.3,e.beginPath(),e.moveTo(38,-1),e.quadraticCurveTo(28,-3,20,-1),e.stroke(),p(e,13,-5.5,6,d),p(e,13.4,-5.3,4.5,c),p(e,14.6,-5,2.3,d);for(let[t,r]of[[-2.3,15],[-2,12],[-2.65,13]])_(e,12,-11,t,r+1.6,3.2,d),_(e,12,-11,t,r,2,n);for(let t of[[[44,-11],[56,-19],[66,-13],[74,-21]],[[42,3],[53,15],[50,27],[58,35]]]){let n=h(t,30);g(e,n,e=>2.4-e*1.3,[[-1,1,d]]),g(e,n,e=>1.35-e*.8,[[-1,1,s]])}}function oe(e,t,n,r,i,a=1){e.save(),e.translate(t,n),e.scale(r*a,r);{let t=h([[2,4],[18,7],[32,2],[46,5],[58,1]],30);g(e,t,e=>4.6*(1-e)+1.2,[[-1,1,d]]),g(e,t,e=>3.5*(1-e)+.3,[[-1,1,i]])}let o=[[-13,3,8],[13,2,8.4],[0,-5,11]];for(let[t,n,r]of o)p(e,t,n,r+1.4,d);for(let[t,n,r]of o){p(e,t,n,r,i),e.strokeStyle=d,e.lineWidth=1.5,e.beginPath();for(let i=0;i<=26;i++){let a=i*.36,o=r*(.78-i*.027);e.lineTo(t+Math.cos(a)*o*(t<0?-1:1),n+Math.sin(a)*o)}e.stroke()}e.restore()}function se(e,t,n){let r=[[-27,9,26,33],[1,12,34,52],[29,8,21,28]];for(let[t,,,n]of r)e.fillStyle=d,e.fillRect(t-1.3,-15-n-7,2.6,n+10),m(e,[[t,-n-24],[t+11,-n-20.5],[t,-n-17]],d),m(e,[[t+1,-n-22.6],[t+8.5,-n-20.5],[t+1,-n-18.4]],o);for(let[i,a,o,s]of r){let r=e=>[[i-a-e,-14+e],[i+o*.52+e,-14+e],[i+o*.62+e,-14-s*.55],[i+o*.2+e,-14-s-e],[i-a*.6-e,-14-s*.86-e]];m(e,r(1.6),d),e.save(),m(e,r(0),t),e.clip(),e.fillStyle=d;for(let t=1;t<7;t++)e.fillRect(i-30,-14-s*t/6.5,70,1.2);e.fillStyle=n;for(let t=0;t<7;t+=2)e.fillRect(i-30,-14-s*(t+.72)/6.5,70,2);e.restore()}let i=e=>[[-50-e,-19-e],[-41,-13-e],[34,-11-e],[47+e,-21-e],[43+e,-4],[33,5+e],[-33,5+e],[-45-e,-5]];m(e,i(1.7),d),m(e,i(0),n),e.fillStyle=d,e.fillRect(-46,-6.4,90,1.4);for(let t=-38;t<40;t+=9.5)p(e,t,-1.6,2.5,d),p(e,t,-1.6,1.6,c);p(e,41.5,-13,2.5,c),p(e,41.5,-13,1.1,d)}function ce(e,t){e.fillStyle=d,e.fillRect(0,t,384,32),e.fillStyle=s,e.fillRect(0,t+1.2,384,1.8),e.fillRect(0,t+29,384,1.8);let n=(e,n)=>t+16+Math.sin(e/48*f+n)*8.4,r=(t,r,i,a)=>{let o=[];for(let e=i;e<=a;e+=1)o.push([e,n(e,t)]);g(e,o,()=>4.9,[[-1,1,d]]),g(e,o,()=>3.5,[[-1,1,r],[-.22,.22,d]])};r(0,s,-4,388),r(Math.PI,u,-4,388);for(let e=0;e<=384;e+=48)r(0,s,e-9,e+9);for(let n=12;n<384;n+=24)p(e,n,t+16,3.4,o),p(e,n,t+16,1.7,c)}function N(e,t,n,r,i,a){let l=e=>h(e,40).map(([e,n])=>t(e,n)),u=(n,r,a,o)=>{let[s,c]=t(n,r);p(e,s,c,a*i,o)},f=(t,a)=>{let o=l(t),s=e=>(5.6*(1-e)**1.4+2.1)*i;g(e,o,e=>s(e)+1.3,[[-1,1,d]]),g(e,o,s,[[-1,1,a?r:n]]);let[c,u]=o[40];p(e,c,u,2.9*i+1.2,d),p(e,c,u,2.9*i,a?r:n)};f([[7,-3],[18,-13],[30,-14],[42,-19]],!0),f([[-40,-3],[-52,-9],[-52,-17],[-66,-23]],!0);let m=l([[-46,-1],[-30,5],[-10,4],[8,1]]),_=l([[4,3],[13,12],[20,18]]),v=l([[17,20],[27,18],[37,12]]),y=(t,n)=>{u(-44,-2,14+t/i,n),u(7,0,10.4+t/i,n),g(e,m,e=>(12.4-3*Math.sin(e*Math.PI)-1.6*e)*i+t,[[-1,1,n]]),g(e,_,e=>(e=>(9.4-2.6*e)*i)(e)+t,[[-1,1,n]]),g(e,v,e=>(7.6-4*e*e)*i+t,[[-1,1,n]]),u(18,20,7.4+t/i,n),u(36.5,12.2,3.5+t/i,n)};if(a)for(let[t,r,a]of[[-12,33,2],[-7,41,0]]){let s=l([[15,24],[(15+t)/2+3,(24+r)/2+2+a],[t,r]]),c=e=>4.6*Math.sin(Math.min(1,e*.82+.16)*Math.PI)*i;g(e,s,e=>c(e)+1.3,[[-1,1,d]]),g(e,s,c,[[-1,1,n],[-.35,.35,o]])}u(-58,8,6+1.3/i,d),u(-58,8,6,c),y(1.3,d),y(0,n),f([[1,-5],[11,-17],[22,-21],[33,-28]],!1),f([[-45,-5],[-38,-16],[-50,-24],[-58,-33]],!1),u(-44,-2,10.5,n),u(3,-2,7,n);let b=(n,a,o,s)=>{let[c,l]=t(n,a);e.strokeStyle=r,e.lineWidth=1.9*i,e.beginPath();for(let t=0;t<=s;t++){let n=t*.34,r=o*i*(1-t/(s+4));e.lineTo(c+Math.cos(n)*r,l+Math.sin(n)*r)}e.stroke()};b(-44,-2,9.4,24),b(6,0,6.4,18);for(let[e,t]of[[-28,7],[-20,3],[-12,7]])u(e,t,1.7,r);u(24,20.4,2.9,n===c?s:c),u(24.6,20.4,1.6,d),u(38,12.6,1.3,d)}function le(e,t,n,r,i){for(let a of[-Math.PI/2,Math.PI/6,Math.PI*5/6]){let o=t+Math.cos(a)*r*1.22,s=n+Math.sin(a)*r*1.22;p(e,o,s,r+1.1,d),p(e,o,s,r,c),p(e,o+r*.22,s,r*.56,i),p(e,o+r*.38,s,r*.3,c)}}function P(e,t,n,r=2.6){e.beginPath(),t(),e.closePath(),e.lineJoin=`round`,e.strokeStyle=d,e.lineWidth=r,e.stroke(),e.fillStyle=n,e.fill()}function F(e,t,n,r,i){let a=h(t,60);return g(e,a,e=>n(e)+1.3,[[-1,1,d]]),g(e,a,n,[[-1,1,r]]),i&&g(e,a,n,[[-.34,.34,i]]),a[60]}function ue(e,t,n,r,i){p(e,t,n-r*.12,r*1.2+1.3,d),p(e,t,n+r*.05,r+.6,d),p(e,t,n+r*.08,r*.94,c),e.fillStyle=d,e.beginPath(),e.arc(t,n-r*.1,r*1.05,Math.PI*1.06,Math.PI*1.94),e.closePath(),e.fill();let a=t+i*r*.14;for(let t of[-1,1])p(e,a+t*r*.36,n+r*.1,Math.max(1.1,r*.13),d),p(e,a+t*r*.56,n+r*.42,r*.15,s);e.fillStyle=o,e.beginPath(),e.ellipse(a,n+r*.56,r*.24,r*.12,0,0,f),e.fill()}function de(e){for(let[t,n,r]of[[66,13.5,d],[64.6,12.2,s],[58,9.6,d],[56.8,8.6,o]])e.fillStyle=r,e.beginPath(),e.ellipse(0,86,t,n,0,0,f),e.fill();for(let t=0;t<12;t++){let n=t/12*f;p(e,Math.cos(n)*46,86+Math.sin(n)*5.6,1.7,c)}let t=e=>1.5+5.4*Math.sin(Math.PI*Math.min(1,e*1.02))**.7;F(e,[[50,-66],[76,-86],[94,-50],[74,-14],[92,20],[76,52],[60,44]],t,c,o),F(e,[[-50,-42],[-72,-66],[-95,-34],[-76,2],[-96,36],[-78,64],[-60,56]],t,s,o);for(let[t,n,r]of[[-26,-62,-46],[-24,-52,-38],[26,-46,38]]){let i=F(e,[[t>0?9:-8,-55],[t*.8,n+5],[r,n-6+(t>0?8:0)]],e=>2.5-e,d);p(e,i[0],i[1],2.5,s)}F(e,[[-8,34],[-30,50],[-24,68]],e=>6.6-2.4*e,o,s),F(e,[[-25,66],[-27,74],[-40,77]],e=>4.4-1.6*e,s),F(e,[[5,34],[7,58],[5,76]],e=>7-2.6*e,o,s),F(e,[[5,72],[5,83],[20,85]],e=>5-2*e,s);let n=e=>[-10+20*e/12,1+Math.sin(e/12*Math.PI)*2],r=e=>{let t=e/12*2-1;return[t*62+3,40-15*t*t+7*Math.sqrt(Math.max(0,1-t*t))+(e%2?3.4:-1.4)-t*5]},i=e=>{let t=n(e),i=r(e);return h([t,[t[0]+(i[0]-t[0])*.4+7,t[1]+(i[1]-t[1])*.56],i],20)},a=[...i(0),...Array.from({length:11},(e,t)=>r(t+1)),...i(12).reverse()];P(e,()=>a.forEach(([t,n],r)=>r?e.lineTo(t,n):e.moveTo(t,n)),o,3.4);for(let t=0;t<12;t++){let n=i(t),r=i(t+1);m(e,[...n,...[...r].reverse()],[o,s,l,c][t%4]),m(e,[n[17],r[17],r[19],n[19]],t%2?o:s)}for(let t=0;t<=12;t+=1)g(e,i(t),()=>.55,[[-1,1,d]]);let _=F(e,[[12,-31],[32,-40],[48,-62]],e=>6-2*e,o),v=F(e,[[-12,-31],[-32,-22],[-48,-40]],e=>6-2*e,o);for(let[t,n]of[_,v])p(e,t,n,5.6,d),p(e,t,n,4.4,s),p(e,t+(t>0?2.4:-2.2),n-4.6,4.3,d),p(e,t+(t>0?2.4:-2.2),n-4.6,3.2,c);P(e,()=>{e.moveTo(-15,-33),e.quadraticCurveTo(0,-40,15,-33),e.quadraticCurveTo(11,-14,10.5,2),e.lineTo(-10.5,2),e.quadraticCurveTo(-11,-14,-15,-33)},o),m(e,[[-7.5,-37],[7.5,-37],[1.6,-5],[-1.6,-5]],d),m(e,[[-6,-37],[6,-37],[.8,-7],[-.8,-7]],s);for(let t of[-29,-23,-17])p(e,0,t,1.4,o);e.fillStyle=d,e.fillRect(-12,-3.4,24,7.4),e.fillStyle=s,e.fillRect(-11,-2.2,22,5);for(let t=-8;t<=8;t+=4)p(e,t,.3,1.2,o);e.fillStyle=d,e.fillRect(-5,-43,10,8),e.fillStyle=c,e.fillRect(-3.7,-43,7.4,7);for(let t=-6;t<=6;t+=3)p(e,t,-36.4+Math.abs(t)*-.12,1.5,u);ue(e,0,-54,12.5,1),P(e,()=>{e.moveTo(-13,-60),e.quadraticCurveTo(-9,-76,2,-86),e.quadraticCurveTo(9,-76,13,-60),e.quadraticCurveTo(0,-66,-13,-60)},o),F(e,[[-14,-60],[0,-65],[14,-60]],()=>2.4,s);for(let t of[-9,0,9])p(e,t,-62.8+Math.abs(t)*.16,1.3,c);p(e,2,-87,4,d),p(e,2,-87,2.8,c);for(let[t,n]of[[-3,-70],[4,-70],[1,-77]])p(e,t,n,1.3,s)}function fe(e){let t=(t,n,r=15.5)=>{let i=h(t),a=e=>r-3.4*Math.sin(Math.min(1,e*1.25)*Math.PI*.5)+(e>.9?(e-.9)*16:0),l=n?s:c;g(e,i,e=>a(e)+1.6,[[-1,1,d]]),g(e,i,a,[[-1,1,l]]);let[u,f]=t[t.length-1];for(let t of[-7.6,0,7.6])p(e,u+t,f-2.6,3.7,d),p(e,u+t,f-2.2,2.6,n?c:s);e.fillStyle=d,e.fillRect(u-15,f,30,1.8);let[m,_]=i[44];e.save(),e.translate(m,_),e.rotate(Math.atan2(i[46][1]-_,i[46][0]-m)-Math.PI/2),e.fillStyle=d,e.fillRect(-14.4,-3.6,28.8,7.2),e.fillStyle=o,e.fillRect(-13.4,-2.4,26.8,4.8);for(let t of[-9,-3,3,9])p(e,t,0,1.4,s);e.restore()};t([[-34,14],[-24,44],[-30,78]],!0),t([[50,8],[72,34],[74,62]],!0,14.5);let n=F(e,[[-84,-34],[-102,-18],[-98,8],[-106,24]],e=>3.6-1.8*e,c);for(let t of[1.2,1.75,2.3])_(e,n[0],n[1]-2,t,15,3,d);t([[-62,10],[-70,44],[-66,78]],!1,17),t([[36,10],[42,44],[34,78]],!1),P(e,()=>{e.moveTo(-88,-14),e.bezierCurveTo(-86,-52,-52,-66,-14,-64),e.bezierCurveTo(20,-63,48,-70,64,-56),e.bezierCurveTo(76,-40,70,8,54,24),e.bezierCurveTo(30,40,-30,40,-54,30),e.bezierCurveTo(-78,30,-90,10,-88,-14)},c,3.4),P(e,()=>{e.moveTo(-62,-58),e.bezierCurveTo(-30,-66,6,-65,30,-62),e.quadraticCurveTo(36,-20,33,20),e.quadraticCurveTo(-14,30,-62,20),e.quadraticCurveTo(-68,-20,-62,-58)},s,3.2),P(e,()=>{e.moveTo(-57,-54),e.bezierCurveTo(-28,-61,4,-60,26,-57),e.quadraticCurveTo(31,-20,28,12),e.quadraticCurveTo(-14,21,-57,12),e.quadraticCurveTo(-62,-20,-57,-54)},l,2);for(let t=0;t<11;t++){let n=t/10;p(e,-58+88*n,17.2+5.2*Math.sin(n*Math.PI),1.9,o)}for(let t=0;t<6;t++){let n=(t+.5)/6,r=-62+95*n,i=23.4+5*Math.sin(n*Math.PI);e.fillStyle=d,e.fillRect(r-.9,i-1,1.8,6),p(e,r,i+8,4.5,d),p(e,r,i+8,3.3,s),p(e,r,i+9.6,1.1,d)}for(let t of[-38,-14,10]){y(e,t,-14,11.5,12,c,o);for(let n of[-1,1])v(e,t,-14+n*21,n*Math.PI/2,11,u,s)}for(let t of[-50,-26,-2,22])for(let n of[-32,3])p(e,t,n,1.7,s);let r=h([[98,-54],[116,-26],[118,8],[130,34],[150,28],[151,9]]),i=e=>14.5*(1-e)**.8+3.6;g(e,r,e=>i(e)+1.6,[[-1,1,d]]);let a=g(e,r,i,[[-1,1,c]]);for(let t=0;t<11;t++){let n=.3+t*.058;g(e,[-.9,-.3,.3,.9].map(e=>a(n,e)),()=>.6,[[-1,1,d]])}P(e,()=>{e.moveTo(50,-58),e.bezierCurveTo(50,-88,74,-100,86,-90),e.bezierCurveTo(102,-94,116,-74,114,-52),e.bezierCurveTo(112,-32,104,-18,92,-12),e.bezierCurveTo(72,-6,54,-20,50,-58)},c,3.2),g(e,h([[104,-62],[110,-42],[109,-24]]),()=>9,[[-1,1,c]]),F(e,[[98,-18],[112,-2],[132,-8]],e=>5.4*(1-e)**.7+.6,s),F(e,[[84,-12],[94,-4],[103,-4]],e=>4.6-3.4*e,c),P(e,()=>{e.moveTo(66,-72),e.bezierCurveTo(44,-82,26,-62,32,-36),e.bezierCurveTo(36,-12,52,4,62,-8),e.bezierCurveTo(74,-20,78,-58,66,-72)},s,3.2),P(e,()=>{e.moveTo(62,-64),e.bezierCurveTo(46,-70,35,-54,39,-35),e.bezierCurveTo(43,-18,52,-8,58,-16),e.bezierCurveTo(67,-28,70,-54,62,-64)},o,1.6);for(let[t,n]of[[50,-52],[56,-40],[48,-36],[54,-25]])p(e,t,n,1.8,c);_(e,84,-52,.15,15,5,d),p(e,92,-51,3,c),p(e,92.6,-51,1.8,d),P(e,()=>{e.moveTo(76,-93),e.quadraticCurveTo(96,-94,109,-74),e.quadraticCurveTo(106,-64,101,-58),e.quadraticCurveTo(94,-76,76,-93)},o,2);for(let[t,n]of[[84,-89],[93,-83],[100,-74],[102,-65]])p(e,t,n,1.9,s);e.save(),e.translate(-16,-62),P(e,()=>{e.rect(-45,-11,90,12)},s);for(let t=-39;t<=39;t+=6.5)p(e,t,-5,1.8,t%13?o:u);P(e,()=>{e.rect(-38,-62,76,51)},d);for(let[t,n,r]of[[-1,o,s],[1,u,c]]){let i=t*18.5;e.save(),e.beginPath(),e.moveTo(i-15,-11),e.lineTo(i-15,-42),e.quadraticCurveTo(i-14,-54,i,-60),e.quadraticCurveTo(i+14,-54,i+15,-42),e.lineTo(i+15,-11),e.closePath(),e.fillStyle=l,e.fill(),e.clip();for(let[t,n]of[[-10,-46],[10,-46],[-11,-34],[11,-34]])p(e,i+t,n,1,s);P(e,()=>{e.moveTo(i-14,-8),e.quadraticCurveTo(i-12,-24,i,-25),e.quadraticCurveTo(i+12,-24,i+14,-8)},n,2),m(e,[[i-4,-25],[i+4,-25],[i,-10]],r),ue(e,i,-34.5,8.4,1),P(e,()=>{e.moveTo(i-9,-38),e.quadraticCurveTo(i-7,-49,i,-51),e.quadraticCurveTo(i+7,-49,i+9,-38),e.quadraticCurveTo(i,-42,i-9,-38)},r,1.8),e.restore()}for(let t of[-36.5,0,36.5])e.fillStyle=d,e.fillRect(t-3.4,-62,6.8,51),e.fillStyle=s,e.fillRect(t-2,-62,4,51);let f=e=>h([[e*46,-66],[e*50,-80],[e*26,-98],[0,-108]],24),b=f(-1),x=f(1);P(e,()=>[...b,...[...x].reverse()].forEach(([t,n],r)=>r?e.lineTo(t,n):e.moveTo(t,n)),o,3.2);for(let t=0;t<7;t++)m(e,[...f(-1+t*2/7),...f(-1+(t+1)*2/7).reverse()],[u,s,l,c,l,s,u][t]);for(let t=1;t<7;t++)g(e,f(-1+t*2/7),()=>.7,[[-1,1,d]]);P(e,()=>{e.rect(-50,-69,100,8)},s);for(let t=-45;t<=45;t+=7.5)p(e,t,-65,2,o),p(e,t,-58.6,2.9,d),p(e,t,-58.8,1.9,c);p(e,0,-111,6,d),p(e,0,-111,4.7,s),p(e,0,-119,3.6,d),p(e,0,-119,2.4,c);for(let t of[-1,1])e.fillStyle=d,e.fillRect(t*47-1.2,-92,2.4,25),m(e,[[t*47,-94],[t*47-24,-88],[t*47,-79]],d),m(e,[[t*47-1,-91.6],[t*47-18,-87.8],[t*47-1,-82]],t>0?u:s);e.restore()}function pe(e,t,n,r){for(let[t,n]of[[-3,-r],[5,r]])F(e,[[t,-15],[t+n*.5,-8],[t+n,-1.6]],()=>1.5,s),m(e,[[t+n-3,0],[t+n+7,0],[t+n+1,-4]],s);P(e,()=>{e.moveTo(-31,-36),e.bezierCurveTo(-22,-36,-10,-40,6,-38),e.bezierCurveTo(20,-36,22,-18,8,-13),e.bezierCurveTo(-8,-9,-22,-18,-31,-36)},t,2.8);let i=h([[10,-26],[21,-38],[13,-51],[19,-62]]),a=e=>7.4-4.2*e;g(e,i,e=>a(e)+1.4,[[-1,1,d]]),p(e,20,-63,6.7,d),m(e,[[23,-69],[37,-61],[23,-57.4]],d),g(e,i,a,[[-1,1,t]]),p(e,9,-27,7.6,t),p(e,20,-63,5.4,t),m(e,[[24.4,-66.4],[34,-61.2],[24.4,-59]],o),p(e,21.4,-64.4,1.4,d);let l=h([[10,-46],[-4,-52],[-12,-46],[-24,-52]]);g(e,l,e=>3.4+e*1.2,[[-1,1,d]]),g(e,l,e=>2.2+e*1.2,[[-1,1,o],[-.3,.3,s]]);for(let[t,n]of[[9,-45],[14,-44],[19,-46]])p(e,t,n,2.7,d),p(e,t,n,1.8,c);for(let[t,r,i]of[[-22,31,n],[-27,33,s],[-32,31,n]])_(e,9,t,Math.PI+.16,r+1.6,5.2,d),_(e,9,t,Math.PI+.16,r,3.9,i);p(e,8,-27,6.4,d),p(e,8,-27,5.2,n),p(e,8,-27,2,c)}var me=[e,[te.reduce((e,[t])=>e+t,0),e=>{let t=te.reduce((e,[t])=>e+t,0);for(let[n,r]of te)t-=n,e.save(),e.translate(0,t),e.beginPath(),e.rect(0,0,384,n),e.clip(),r(e),e.restore()}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(),e.restore()},n=t=>{let n=138-t,r=74+t*1.25;e.beginPath(),e.moveTo(-n,448),e.lineTo(-n,196),e.bezierCurveTo(-n,134,-n*.46,r+30,0,r),e.bezierCurveTo(n*.46,r+30,n,134,n,196),e.lineTo(n,448),e.closePath()};e.fillStyle=o,e.fillRect(0,0,384,588);for(let t=44;t<450;t+=10)for(let n=4+(t/10&1)*5;n<384;n+=10)p(e,n,t,.85,s);t(()=>{j(e,[[-150,200],[-146,150],[-120,112],[-78,82],[-34,56]],3.4,15),j(e,[[-146,150],[-156,118],[-146,88],[-120,76]],2.8,7),A(e,-114,74,11),A(e,-66,58,8),A(e,-152,70,8),A(e,-28,50,6.6);for(let[t,n,r]of[[236,s,u],[282,c,o],[328,s,u],[374,c,o],[420,s,u]]){e.fillStyle=u,e.fillRect(-156.9,t,1.8,30);for(let r of[.2,.8])_(e,-156,t+27,-Math.PI*r,15,5,d),_(e,-156,t+27,-Math.PI*r,13.4,3.8,n===s?u:s,d);y(e,-156,t,10,8,n,r)}}),v(e,192,70,-Math.PI/2,27,u,s),e.save(),e.translate(192,0);for(let[t,r]of[[0,d],[1.6,s],[4,d],[18,s],[20,u],[41,s],[43,d],[44.6,l]])n(t),e.fillStyle=r,e.fill();let r=(e,t)=>{let n=138-e,r=74+e*1.25,i=[];for(let e=440;e>196;e-=2)i.push([-n,e]);for(let e=0;e<=120;e++){let t=e/120,a=1-t;i.push([-(n*a**3+3*n*a*a*t+3*n*.46*a*t*t),196*a**3+402*a*a*t+3*(r+30)*a*t*t+r*t**3])}let a=[],o=0,s=0,c=i.slice(1).reduce((e,t,n)=>e+Math.hypot(t[0]-i[n][0],t[1]-i[n][1]),0),l=c/Math.round(c/t);for(let e=1;e<i.length;e++){let t=Math.hypot(i[e][0]-i[e-1][0],i[e][1]-i[e-1][1]);for(;s<=o+t;){let n=(s-o)/t;a.push([i[e-1][0]+(i[e][0]-i[e-1][0])*n,i[e-1][1]+(i[e][1]-i[e-1][1])*n]),s+=l}o+=t}return a};for(let t of[1,-1])e.save(),e.scale(t,1),r(11,13).forEach(([t,n],r)=>{p(e,t,n,5,c),p(e,t,n,1.9,r%2?o:u)}),r(30.5,21).forEach(([t,n],r)=>{D(e,t,n,9.4,s),D(e,t,n,8,r%2?o:l),D(e,t,n,4.4,c),p(e,t,n,1.5,d)}),e.restore();n(44.6),e.save(),e.clip();for(let t=130,n=0;t<330;t+=17,n++)for(let r=-96+n%2*12;r<100;r+=24)Math.hypot(r,t-192)<40||D(e,r,t,n%3?2.3:3.2,n%3?s:c);for(let t=0;t<16;t++){let n=t/16*f;e.save(),e.translate(0,192),e.rotate(n),m(e,[[22,-4.4],[t%2?31:37,0],[22,4.4]],t%2?o:s),e.restore()}p(e,0,192,25,d),p(e,0,192,23.4,s),p(e,0,192,18.6,o),p(e,0,192,17,c),p(e,6.4,188.4,14,l),D(e,7,189,6,s),e.restore(),e.fillStyle=d,e.fillRect(-93.4,424,186.8,24),e.fillStyle=u,e.fillRect(-93.4,426,186.8,22),e.fillStyle=s,e.fillRect(-93.4,426,186.8,1.8);for(let t=-84;t<=84;t+=14)_(e,t,446,-Math.PI/2-.5,11,3,d),_(e,t,446,-Math.PI/2+.5,11,3,d),p(e,t,434,3,t%28?c:s),p(e,t,434,1.2,o);e.save(),e.translate(0,428),function(e,t,n){e.fillStyle=d,e.fillRect(-2.6,-186*.14,5.2,t*.14),_(e,0,-14.88,-Math.PI/2,t*.93,22.6,d),_(e,0,-18.6,-Math.PI/2,t*.88,n,u);for(let r=t*.2;r<t*.82;r+=9){let i=n*.62*Math.sin(r/t*Math.PI)**.8;for(let t of[-1,1])g(e,h([[0,-r],[t*i*.5,-r-3],[t*i,-r-8]],12),()=>.9,[[-1,1,s]])}}(e,186,21),e.restore(),e.restore(),t(()=>{e.save(),e.translate(-50.5,380),e.scale(.94,1.13),ne(e,c,o,s,!0),e.restore()}),e.fillStyle=d,e.fillRect(0,448,384,16),e.fillStyle=s,e.fillRect(0,449.4,384,1.8),e.fillRect(0,460.8,384,1.8);for(let t=6;t<384;t+=12)p(e,t,456,3.7,c),p(e,t,456,1.4,t/6%4==1?o:u);e.fillStyle=l,e.fillRect(0,464,384,92);for(let t=0;t<384;t+=16)for(let[n,r]of[[472,0],[482,8]])p(e,t+r,n,1,s);e.fillStyle=d,e.fillRect(0,541,384,15),e.fillStyle=u,e.fillRect(0,542.6,384,13.4);for(let t=5;t<384;t+=11)_(e,t,556,-Math.PI/2-.35,10,2.5,d),_(e,t,556,-Math.PI/2+.35,10,2.5,s);[[64,s,o,c],[192,c,u,o],[320,s,u,c]].forEach(([t,n,r,i])=>{e.save(),e.translate(t+2,518),e.scale(1.02,1.02),ne(e,n,r,i,!1),e.restore()});for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,416),e.fillStyle=s,e.fillRect(t+1,32,1.6,416),e.fillRect(t+15.4,32,1.6,416);for(let n=42;n<446;n+=15)e.save(),e.translate(t+9,n),e.rotate(Math.PI/4),e.fillStyle=Math.round(n/15)%2?u:c,e.fillRect(-4.2,-4.2,8.4,8.4),e.fillStyle=o,e.fillRect(-1.6,-1.6,3.2,3.2),e.restore()}e.fillStyle=d,e.fillRect(0,556,384,32),e.fillStyle=s,e.fillRect(0,557,384,1.8),e.fillRect(0,585.6,384,2.4);for(let t=0;t<16;t++){let n=t*24+12,r=t%2?o:u;for(let[t,i]of[[21,579],[15,573],[9,567],[4,562]])e.fillStyle=r,e.fillRect(n-t/2,i,t,6.4);p(e,n,577,3,c),p(e,n,577,1.2,d)}e.save(),e.translate(0,32),e.scale(1,-1),w(e,384),e.restore()}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(n),e.restore()};e.fillStyle=o,e.fillRect(0,0,384,588);for(let t=40,n=0;t<470;t+=12,n++)for(let r=26+(n&1)*6;r<360;r+=12)p(e,r,t,.9,s);let n=(t,n,r)=>{for(let i=t,a=0;i<=n;i+=r*.5,a++)for(let t=(a&1)*r;t<=384+r;t+=r*2)p(e,t,i+r,r,d),p(e,t,i+r,r-1.1,a%3==1?l:u),p(e,t,i+r,r*.68,c),p(e,t,i+r,r*.55,l),p(e,t,i+r,r*.28,u)};n(468,486,16);for(let[t,n,r,i]of[[88,1,c,l],[296,-1,c,l]])e.save(),e.translate(t,487),e.scale(.96*n,.96),se(e,r,i),e.restore();n(489,560,16),t(()=>{for(let[t,n,r,i]of[[34,486,-2.2,30],[18,480,-1.9,38],[6,476,-1.66,44]]){let a=h([[t+16,n+8],[t+8+Math.cos(r)*i*.3,n+Math.sin(r)*i*.55],[t+Math.cos(r)*i*.2+9,n+Math.sin(r)*i],[t+17,n+Math.sin(r)*i*.86],[t+15,n+Math.sin(r)*i*.66]],34);g(e,a,e=>8*(1-e)+2,[[-1,1,d]]),g(e,a,e=>6.6*(1-e)+1,[[-1,1,u],[-.34,.1,c]]),p(e,t+14,n+Math.sin(r)*i*.62,3.4,d),p(e,t+14,n+Math.sin(r)*i*.62,2.3,c)}}),t(()=>{oe(e,152,58,.8,c,-1),oe(e,46,54,.62,u,1),oe(e,150,236,.8,u,-1),oe(e,132,266,.6,c,-1),oe(e,146,396,.85,c,-1),oe(e,136,364,.55,u,-1),oe(e,20,262,.5,c),oe(e,20,356,.5,u)});let r=h([[34,452],[78,438],[66,412],[0,386],[-74,350],[-98,302],[-64,258],[0,234],[72,206],[118,164],[104,116],[72,104]],260),i=r.map(([e,t])=>[-e,t]),a=()=>{re(e,r,s,o,c,u,1)};e.save(),e.translate(192,0),ie(e,100,190,.35,1.25,s),ie(e,-100,190,Math.PI-.35,Math.PI-1.25,u),ie(e,92,322,.2,1.2,u),ie(e,-92,322,Math.PI-.2,Math.PI-1.2,s),a(),re(e,i,u,l,c,s,-1),e.beginPath(),e.rect(-40,350,80,74),e.clip(),a(),e.restore(),e.save(),e.translate(192,0),ie(e,46,224,1.2,.5,s,.9),ie(e,-46,224,Math.PI-1.2,Math.PI-.5,u,.9);for(let[t,n,r]of[[1,s,u],[-1,u,s]])e.save(),e.translate(70*t,106),e.scale(-t,1),e.rotate(.24),ae(e,n,r),e.restore();v(e,0,82,-Math.PI/2,32,s,c);for(let t of[1,-1])_(e,0,82,Math.PI/2-t*.62,17,3.4,u);for(let t=0;t<12;t++){let n=-Math.PI/2+(t-5.5)*.3,r=24-Math.abs(t-5.5)*1.5;_(e,0,158,n,r+2,4.4,d),_(e,0,158,n,r,3,t%2?c:s)}p(e,0,160,12.4,d),p(e,0,160,10.8,c),p(e,0,160,7.4,s),p(e,0,160,5.4,c),p(e,-2.6,157,1.9,o);for(let t=0;t<8;t++)v(e,Math.cos(t*f/8)*15,310+Math.sin(t*f/8)*15,t*f/8,19,t%2?u:s,c);y(e,0,310,15,8,c,o),e.restore();for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,524),e.fillStyle=s,e.fillRect(t+1,32,1.6,524),e.fillRect(t+15.4,32,1.6,524);for(let n=42,r=0;n<552;n+=15,r++)p(e,t+9,n,4.6,r%2?u:o),p(e,t+9,n,2.3,c),p(e,t+9,n,1,d)}ce(e,0),ce(e,556)}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(),e.restore()};e.fillStyle=o,e.fillRect(0,0,384,588);for(let t=42,n=0;t<330;t+=11,n++)for(let r=24+(n&1)*5.5;r<362;r+=11)p(e,r,t,.85,s);t(()=>{oe(e,142,58,.72,c,-1),oe(e,148,308,.72,c,-1),j(e,[[166,186],[158,150],[160,112],[146,84]],2.6,7),j(e,[[166,186],[158,222],[160,258],[146,286]],2.6,7),y(e,160,186,10,8,c,o),A(e,150,92,6.4),A(e,150,280,6.4)}),e.save(),e.translate(192,184);for(let[t,n]of[[146,s],[144,d],[142.6,u],[112,s],[110,d],[108.6,l]])p(e,0,0,t,n);for(let t=0;t<18;t++){let n=t/18*f;e.save(),e.rotate(n),e.translate(0,-127),t%2?v(e,0,9,-Math.PI/2,21,s,c):le(e,0,1.5,5.4,o),e.restore()}for(let t=0;t<54;t++){let n=t/54*f;p(e,Math.cos(n)*105,Math.sin(n)*105,1.5,s)}for(let t=-96,n=0;t<=96;t+=15,n++)for(let r=-98+(n&1)*8;r<=98;r+=16)Math.hypot(r,t)<99&&Math.hypot(r,t)>20&&D(e,r,t,n%3?1.9:2.6,s);let n=(e,t,n)=>{let r=e/3*f-Math.PI/2+n*1.05/66,i=66-t*1.05;return[Math.cos(r)*i,Math.sin(r)*i]},r=[0,1,2].map(e=>n(e,25,15));for(let t=0;t<3;t++){let n=r[t],i=r[(t+1)%3],a=h([n,[(n[0]+i[0])*.56,(n[1]+i[1])*.56],i],40),l=e=>1.6+6.4*Math.sin(e*Math.PI)**.8;g(e,a,e=>l(e)+1.4,[[-1,1,d]]),g(e,a,l,[[-1,1,[c,s,u][t]],[-.4,.4,o]])}y(e,0,0,7.4,6,c,o),[[c,s],[s,o],[u,c]].forEach(([t,r],i)=>N(e,(e,t)=>n(i,t,e),t,r,1.05,!1)),e.restore(),e.fillStyle=d,e.fillRect(0,334,384,130),e.fillStyle=s,e.fillRect(0,335.4,384,1.8),e.fillRect(0,343,384,1.6);for(let t=6;t<384;t+=12)p(e,t,340.2,1.7,c);e.fillStyle=u,e.fillRect(0,345,384,117);for(let t=0;t<=384;t+=128)for(let[n,r]of[[0,0],[-17,-3],[17,-3]])v(e,t+n,372+r,-Math.PI/2+n*.03,20,s,c);let i=t=>{let n=50-t,r=352+t*1.1;e.beginPath(),e.moveTo(-n,462),e.lineTo(-n,404),e.bezierCurveTo(-n-2,382,-n*.72,376,-n*.56,379),e.bezierCurveTo(-n*.6,r+8,-n*.24,r+9,0,r),e.bezierCurveTo(n*.24,r+9,n*.6,r+8,n*.56,379),e.bezierCurveTo(n*.72,376,n+2,382,n,404),e.lineTo(n,462),e.closePath()};[64,192,320].forEach((t,n)=>{e.save(),e.translate(t,0);for(let[t,r]of[[-1.5,d],[0,s],[2.6,d],[4,c],[7,d],[8.4,n===1?o:l]])i(t),e.fillStyle=r,e.fill();i(8.4),e.save(),e.clip();for(let t=372,n=0;t<460;t+=9,n++)for(let r=-44+(n&1)*4.5;r<46;r+=9)p(e,r,t,.8,s);e.restore();let r=(t,n)=>{for(let r of[-1.3,1.3,-.86,.86,-.43,.43,0])_(e,0,t,-Math.PI/2+r,n+1.5,n*.25+1.3,d),_(e,0,t,-Math.PI/2+r,n,n*.25,Math.abs(r)===.86||r===0?c:s,o)};e.fillStyle=d,e.fillRect(-31,451,62,11),e.fillStyle=s,e.fillRect(-29.6,452.4,59.2,2.2),e.fillStyle=u,e.fillRect(-29.6,455.6,59.2,6.4);for(let t=-24;t<=24;t+=8)p(e,t,458.6,1.6,c);if(n===1){r(450,25);for(let t=0;t<9;t++){let n=-Math.PI/2+(t-4)*.34,r=31-Math.abs(t-4)*2.4;_(e,0,408,n,r+1.6,5.4,d),_(e,0,408,n,r,4,t%2?c:s)}le(e,0,411,7.6,u)}else{e.fillStyle=d,e.fillRect(-1.9,384,3.8,50),e.fillStyle=u,e.fillRect(-1,384,2,50);for(let t of[1,-1])j(e,[[0,430],[t*11,420],[t*21,408],[t*23,394]],2,5),A(e,t*23,398,5.8);A(e,0,388,8.2),m(e,[[-8,430],[8,430],[13,441],[7,451.6],[-7,451.6],[-13,441]],d),m(e,[[-6.6,431.4],[6.6,431.4],[11,441],[6,450.4],[-6,450.4],[-11,441]],s),e.fillStyle=o,e.fillRect(-10,439,20,3.4);for(let t of[-6,0,6])p(e,t,440.7,1.2,c)}e.restore()}),e.fillStyle=d,e.fillRect(0,462,384,96),e.fillStyle=l,e.fillRect(0,463.6,384,94);for(let t=9,n=0;t<384;t+=21,n++)D(e,t,471+n%3*5,n%3?1.9:2.8,n%3?s:c);p(e,257,484,13,l),p(e,257,484,11.5,d),p(e,257,484,10.2,c),p(e,261,481.6,8.6,l);let a=(t,n,r,i,a,o)=>{let s=e=>t-n*(.5+.5*Math.cos((e-i)/r*f))**1.5;for(let[t,n]of[[-1.5,d],[0,a]]){e.fillStyle=n,e.beginPath(),e.moveTo(0,558);for(let n=0;n<=384;n+=2)e.lineTo(n,s(n)+t);e.lineTo(384,558),e.fill()}e.strokeStyle=o,e.lineWidth=1.5;for(let t=1;t<9;t++){e.beginPath();for(let n=0;n<=384;n+=2)e.lineTo(n,s(n)+t*7+Math.sin(n/9+t)*.9);e.stroke()}};a(512,22,128,64,o,s),a(530,15,128,0,s,o);for(let t of[66,192,318])e.save(),e.translate(t+7,521),N(e,(e,t)=>[e*.86,-t*.86],t===192?u:c,t===192?c:s,.86,!0),e.restore();for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,302),e.fillStyle=s,e.fillRect(t+1,32,1.6,302),e.fillRect(t+15.4,32,1.6,302);for(let n=42,r=0;n<330;n+=15,r++)r%3==1?le(e,t+9,n+.6,2.7,o):p(e,t+9,n,3.2,r%3?s:u)}for(let t of[0,556]){e.fillStyle=d,e.fillRect(0,t,384,32),e.fillStyle=s,e.fillRect(0,t+1.2,384,1.8),e.fillRect(0,t+29,384,1.8);for(let n=16,r=0;n<384;n+=32,r++){le(e,n,t+17,4.8,r%2?u:o);for(let r of[-3.2,3.2])g(e,h([[n+16+r,t+7],[n+16+r+2.6,t+12],[n+16+r-2.6,t+19],[n+16+r,t+25]],16),e=>.5+1.5*Math.sin(e*Math.PI),[[-1,1,r>0?s:u]])}}}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(),e.restore()};e.fillStyle=l,e.fillRect(0,0,384,588);for(let t=44,n=0;t<330;t+=13,n++)for(let r=25+(n&1)*6.5;r<362;r+=13)(n+Math.floor(r/13))%4?p(e,r,t,.9,s):D(e,r,t,2,s);t(()=>{oe(e,140,60,.74,c,-1),oe(e,146,306,.74,c,-1),v(e,160,148,-2.5,15,u,c),v(e,160,220,2.5,15,u,c)}),e.save(),e.translate(192,184);for(let[t,n]of[[147,s],[145,d],[143.6,o],[113,s],[111,d],[109.6,u]])p(e,0,0,t,n);for(let t=0;t<12;t++){let n=t/12*f-Math.PI/2,r=Math.cos(n)*128,i=Math.sin(n)*128;t%3==0?y(e,r,i,13.5,12,c,o):(p(e,r,i,9.6,d),p(e,r,i,8.4,c),p(e,r,i,5.4,l),p(e,r,i,2.4,s));let a=n+f/24;for(let t of[-5,5])p(e,Math.cos(a)*(128+t),Math.sin(a)*(128+t),2,s)}for(let t=0;t<48;t++){let n=t/48*f;p(e,Math.cos(n)*105,Math.sin(n)*105,1.5,s)}e.save(),e.beginPath(),e.arc(0,0,109,0,f),e.clip(),e.translate(0,3),de(e),e.restore(),e.restore(),e.fillStyle=d,e.fillRect(0,334,384,128),e.fillStyle=u;for(let t of[335.4,455.6])e.fillRect(0,t,384,5);for(let t=6;t<384;t+=12)for(let n of[337.9,458.1])p(e,t,n,1.5,c);e.fillStyle=s,e.fillRect(0,342,384,112);let n=e=>398-26*Math.cos(e/128*f),r=Array.from({length:49},(e,t)=>[t*8,n(t*8)]),i=(t,n,r,i)=>{let a=[3,2,1].flatMap((e,i)=>Array.from({length:e},(a,o)=>[t+(o-(e-1)/2)*11.6,n+r*i*9.8]));for(let[t,n]of a)p(e,t,n,7.2,d);for(let[t,n]of a)p(e,t,n,5.9,i),p(e,t-1.8,n-1.8,1.6,c)},a=(t,n,r,i)=>{for(let[a,o]of[[1.4,d],[0,u]])for(let c of[-1.25,1.25,-.62,.62,0])_(e,t,n,r+c,i*(1-Math.abs(c)*.16)+a,i*.3+a,o,a?void 0:s)};for(let t=0;t<3;t++){let r=64+t*128;F(e,[[r-26,n(r-26)],[r-8,400],[r,384]],e=>1.8-.6*e,u),i(r,363,1,o),a(r-32,372,-Math.PI/2-.3,21),a(r+32,372,-Math.PI/2+.3,21),F(e,[[r+38,n(r+38)],[r+58,398],[r+64,412]],e=>1.8-.6*e,u)}for(let e=0;e<4;e++){let t=e*128;i(t,417,1,l),a(t-32,424,Math.PI/2+.3,21),a(t+32,424,Math.PI/2-.3,21)}g(e,h(r,192),()=>3.4,[[-1,1,d]]),g(e,h(r,192),()=>2.1,[[-1,1,o]]),e.fillStyle=d,e.fillRect(0,462,384,96),e.fillStyle=o,e.fillRect(0,463.4,384,94);for(let t=470,n=0;t<546;t+=11,n++)for(let r=(n&1)*6;r<384;r+=12)p(e,r,t,.9,s);e.fillStyle=d,e.fillRect(0,545,384,12),e.fillStyle=u,e.fillRect(0,546.4,384,10);for(let t=8;t<384;t+=16)p(e,t,552.6,1.5,s);for(let t of[0,128,256,384]){e.fillStyle=d,e.fillRect(t-2.6,496,5.2,51),e.fillStyle=s,e.fillRect(t-1.4,496,2.8,50);for(let[n,r,i]of[[-1,520,Math.PI+.5],[1,520,-.5],[-1,506,Math.PI+.7],[1,506,-.7]])_(e,t+n,r,i,17.4,5,d),_(e,t+n,r,i,16,3.8,u,c);A(e,t,488,9)}[[l,s],[u,c],[l,s]].forEach(([t,n],r)=>{e.save(),e.translate(64+r*128,550),function(e,t,n,r){P(e,()=>{e.ellipse(0,-5,41,7.5,0,0,f)},r);for(let t=-32;t<=32;t+=8)p(e,t,-3,1.4,d);P(e,()=>{e.moveTo(-34,-10),e.bezierCurveTo(-38,-22,-20,-27,0,-27),e.bezierCurveTo(20,-27,38,-22,34,-10),e.bezierCurveTo(22,-3,-22,-3,-34,-10)},n),F(e,[[-30,-12],[-8,-16],[12,-9]],e=>1.2+Math.sin(e*Math.PI),r),F(e,[[30,-12],[12,-17],[0,-14]],e=>1+Math.sin(e*Math.PI),r),P(e,()=>{e.moveTo(-15,-52),e.quadraticCurveTo(0,-59,15,-52),e.quadraticCurveTo(13,-36,15,-22),e.lineTo(-15,-22),e.quadraticCurveTo(-13,-36,-15,-52)},n),m(e,[[-5,-56],[5,-56],[1,-32],[-1,-32]],r),e.fillStyle=d,e.fillRect(-15,-29,30,5),e.fillStyle=r,e.fillRect(-14,-28,28,3),ue(e,0,-67,10,t===2?-1:1),P(e,()=>{e.moveTo(-11,-71),e.quadraticCurveTo(-9,-84,0,-86),e.quadraticCurveTo(9,-84,11,-71),e.quadraticCurveTo(0,-76,-11,-71)},r,2.2),p(e,0,-87,2.2,d),p(e,0,-87,1.3,c);let i=([t,n])=>{p(e,t,n,4.2,d),p(e,t,n,3,c)},a=t=>i(F(e,t,e=>5-1.4*e,n));if(t===0){F(e,[[-4,-60.5],[16,-58],[38,-55]],()=>1.9,s);for(let t of[14,20,26,32])p(e,t,-58.6+(t-14)*.13,.9,d);a([[-13,-48],[-15,-38],[12,-54]]),a([[13,-48],[25,-41],[25,-53]])}else if(t===1){let[t,n]=[18,-47];p(e,t,n,17.4,d),p(e,t,n,16,s),p(e,t,n,13,d),p(e,t,n,12,c);for(let r=0;r<8;r++){let i=r/8*f;p(e,t+Math.cos(i)*14.5,n+Math.sin(i)*14.5,1.4,o)}p(e,t,n,3.2,s),a([[-13,-48],[-16,-34],[9,-40]]),a([[13,-48],[18,-30],[27,-33]])}else{e.save(),e.translate(-7,-32),e.rotate(-.62),P(e,()=>{e.moveTo(18,-4),e.bezierCurveTo(8,-5,2,-14,-10,-13),e.bezierCurveTo(-24,-12,-24,12,-10,13),e.bezierCurveTo(2,14,8,5,18,4)},s),e.fillStyle=d,e.fillRect(16,-3.6,28,7.2),e.fillStyle=c,e.fillRect(16,-2.4,27,4.8),e.fillStyle=d,e.fillRect(41,-7.5,6,15),e.fillStyle=s,e.fillRect(42.2,-6.3,3.6,12.6),p(e,-8,0,4,d),p(e,-8,0,2.6,o),e.fillStyle=d;for(let t of[-1.2,1.2])e.fillRect(-16,t-.3,56,.7);e.restore(),a([[13,-48],[28,-44],[21,-52]]),a([[-13,-48],[-24,-36],[-11,-27]])}}(e,r,t,n),e.restore()});for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,302),e.fillStyle=s,e.fillRect(t+1,32,1.6,302),e.fillRect(t+15.4,32,1.6,302);for(let n=43,r=0;n<330;n+=12.4,r++)r%3?p(e,t+9,n,2.4,u):(p(e,t+9,n,4.6,c),p(e,t+9,n,2.2,o))}for(let t of[0,556]){e.fillStyle=d,e.fillRect(0,t,384,32),e.fillStyle=s,e.fillRect(0,t+1.2,384,1.8),e.fillRect(0,t+29,384,1.8);for(let n=32,r=0;n<416;n+=64,r++){y(e,n,t+16,10.5,12,c,o);for(let r of[-22,22])v(e,n+r,t+16+(r>0?7:-7),r>0?-Math.PI/2:Math.PI/2,14,r>0?u:s,c)}}}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(),e.restore()};e.fillStyle=o,e.fillRect(0,0,384,588);for(let t=46,n=0;t<330;t+=15,n++)for(let r=27+(n&1)*7.5;r<362;r+=15)(n+Math.floor(r/15))%3?p(e,r,t,.95,s):(p(e,r,t,2.3,c),p(e,r,t,1,o));t(()=>{oe(e,138,62,.8,c,-1)}),e.fillStyle=d,e.fillRect(0,326,384,24),e.fillStyle=u,e.fillRect(0,327.6,384,22.4),e.fillStyle=s,e.fillRect(0,327.6,384,1.6);for(let t of[46,346])e.save(),e.translate(t,330),e.scale(t<100?3.1:2.3,t<100?4.1:2.3),E(e),e.restore();for(let t=30;t<=354;t+=18){let n=Math.round((t-30)/18)%2;for(let n of[-.6,.6])_(e,t,349,-Math.PI/2+n,12,3,d);p(e,t,337,3.4,n?c:s),p(e,t,337,1.4,o)}e.save(),e.translate(178,241),e.scale(1.12,1.12),fe(e),e.restore(),e.fillStyle=d,e.fillRect(0,350,384,94),e.fillStyle=s,e.fillRect(0,352,384,90);let n=(t,n,r,i,a,s)=>{let l=128/t;for(let t=l/2;t<384;t+=l){for(let[o,c]of[[0,d],[1.6,a],[5.6,d],[6.8,s]])e.fillStyle=c,e.beginPath(),e.ellipse(t,n,l/2-1-o,i-o,0,r>0?0:Math.PI,r>0?Math.PI:f),e.fill();y(e,t,n+r*i*.42,Math.min(8.4,l*.19),8,c,o)}};n(3,352,1,38,u,l),n(2,442,-1,42,o,u);for(let t=0;t<=384;t+=128){e.fillStyle=d,e.fillRect(t-5.4,352,10.8,90),e.fillStyle=c,e.fillRect(t-4,352,8,90);for(let n=361;n<440;n+=12)p(e,t,n,2.4,o)}for(let t=64;t<384;t+=128)p(e,t,395,4.4,d),p(e,t,395,3,c);e.fillStyle=d,e.fillRect(0,444,384,112),e.fillStyle=l,e.fillRect(0,445.6,384,110.4);for(let t=454,n=0;t<536;t+=12,n++)for(let r=(n&1)*8;r<384;r+=16)p(e,r,t,.95,s);e.fillStyle=d,e.fillRect(0,539,384,17),e.fillStyle=u,e.fillRect(0,540.6,384,15.4);for(let t=8;t<384;t+=16)p(e,t,548,2.6,c),p(e,t,548,1,o);for(let t=0;t<6;t++)e.save(),e.translate(29+t*64,541),e.scale(.98,1.16),pe(e,t%2?s:c,t%2?o:u,t%2?5:-4),e.restore();for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,318),e.fillStyle=s,e.fillRect(t+1,32,1.6,318),e.fillRect(t+15.4,32,1.6,318);for(let n=42,r=0;n<346;n+=13,r++)if(r%2)for(let r of[-3,3])p(e,t+9,n+r,2,u);else p(e,t+9,n,4.8,c),p(e,t+9,n,2.2,o)}for(let t of[0,556]){e.fillStyle=d,e.fillRect(0,t,384,32),e.fillStyle=s,e.fillRect(0,t+1.2,384,1.8),e.fillRect(0,t+29,384,1.8);for(let n=16,r=0;n<384;n+=32,r++)r%2?y(e,n,t+16,10.5,12,c,o):(_(e,n-15,t+16,0,30,9,u,s),p(e,n,t+7.4,2.2,s),p(e,n,t+24.6,2.2,s))}}],[588,e=>{let t=t=>{for(let n of[1,-1])e.save(),e.translate(192,0),e.scale(n,1),t(n),e.restore()};e.fillStyle=l,e.fillRect(0,0,384,588);for(let t=44,n=0;t<400;t+=14,n++)for(let r=25+(n&1)*7;r<362;r+=14)(n*2+Math.floor(r/14))%5?p(e,r,t,.9,s):D(e,r,t,2.4,c);e.fillStyle=d,e.fillRect(72,84,240,230);for(let t=-116;t<=116;t+=5.8)e.fillStyle=Math.round((t+116)/5.8)%4?o:s,e.fillRect(192+t-.9,84,1.8,230);t(()=>{P(e,()=>{e.rect(124,66,17,334)},s,3.2),e.fillStyle=o,e.fillRect(129.6,72,5.6,322);for(let t=82;t<392;t+=13)p(e,132.4,t,2,c);p(e,132.4,58,10,d),p(e,132.4,58,8.4,s),p(e,132.4,58,4.4,u),p(e,132.4,46,4.4,d),p(e,132.4,46,3.1,c)}),P(e,()=>{e.rect(44,74,296,22)},s,3.2),e.fillStyle=d,e.fillRect(49,78,286,14);for(let t=-5;t<=5;t++)y(e,192+t*25.6,85,6.4,8,t%2?c:s,t%2?o:u),t<5&&p(e,192+t*25.6+12.8,85,1.7,c);for(let t of[-1,1]){let n=192+t*78;if(p(e,n,138,25,d),p(e,n,138,23.4,t>0?s:c),t>0){p(e,n,138,18,o);for(let t=0;t<12;t++){let r=t/12*f;_(e,n+Math.cos(r)*7,138+Math.sin(r)*7,r,11,2.6,s)}p(e,n,138,7.4,s),p(e,n,138,3.4,c)}else p(e,n,138,18,l),p(e,n-2,138,13.4,c),p(e,n+4.6,135,11.4,l),D(e,n+6,136,5.4,s)}let n=(t,n,r,i)=>{e.save(),e.translate(t,n),e.rotate(r),P(e,()=>{e.moveTo(-31,0),e.quadraticCurveTo(-15,-10.5,0,-10.5),e.quadraticCurveTo(15,-10.5,31,0),e.quadraticCurveTo(15,10.5,0,10.5),e.quadraticCurveTo(-15,10.5,-31,0)},s,3),P(e,()=>{e.ellipse(0,0,14,5.6,0,0,f)},i,1.8),e.fillStyle=c;for(let t of[-7,-2.4,2.4,7])e.fillRect(t-.6,-5,1.2,10);e.restore()};P(e,()=>{e.moveTo(150,208),e.bezierCurveTo(168,196,216,196,234,208),e.bezierCurveTo(246,246,250,290,256,322),e.lineTo(128,322),e.bezierCurveTo(134,290,138,246,150,208)},u,3.4);for(let t=250,n=0;t<318;t+=13,n++)for(let r=-52+(n&1)*7;r<=52;r+=14)Math.abs(r)>15&&Math.abs(r)<38+(t-208)*.16&&(p(e,192+r,t,2.6,c),p(e,192+r,t,1.1,o));m(e,[[175,200],[209,200],[203,322],[181,322]],d),m(e,[[177,200],[207,200],[201.4,322],[182.6,322]],s);for(let t=232;t<318;t+=15)p(e,192,t,4.4,o),p(e,192,t,1.8,c);t(t=>{F(e,[[35,220],[66,246],[84,276],[93,262]],e=>15-5*Math.sin(e*Math.PI*.5)+(e>.8?(e-.8)*14:0),u),g(e,h([[40,219],[70,244],[88,268]]),()=>1.6,[[-1,1,t>0?s:c]]),F(e,[[80,262],[92,270],[104,266]],()=>4.6,o,s)}),e.fillStyle=d,e.fillRect(182.6,186,18.8,20),e.fillStyle=c,e.fillRect(184.4,186,15.2,19);for(let t=-4;t<=4;t++){let n=212-Math.abs(t)*2.2;p(e,192+t*6.8,n,4,d),p(e,192+t*6.8,n,2.9,t%2?o:c)}t(()=>{let t=F(e,[[19,166],[29,184],[24,206],[31,226]],e=>4.8-1.8*e,d);p(e,t[0],t[1],4.2,d),p(e,t[0],t[1],3,s);for(let[t,n]of[[27,178],[26.4,194],[26.4,210]])p(e,t,n,1.5,s)}),ue(e,192,166,24,0),t(()=>{p(e,23.6,172,3.4,d),p(e,23.6,172,2.2,s),p(e,23.6,179,2.6,u)}),P(e,()=>{e.moveTo(164,158),e.quadraticCurveTo(161,128,175,122),e.quadraticCurveTo(192,108,209,122),e.quadraticCurveTo(223,128,220,158),e.quadraticCurveTo(192,138,164,158)},o,3.2),F(e,[[164,157],[178,148.6],[192,146],[206,148.6],[220,157]],()=>4,s);for(let t of[-22,-11,0,11,22])p(e,192+t,146.4+t*t*.0165,2,t%2?u:c);for(let[t,n,r]of[[-15,130,4.4],[15,130,4.4],[0,126,6.4]])p(e,192+t,n,r+1.2,d),p(e,192+t,n,r,c),p(e,192+t,n,r*.46,o);v(e,192,117,-Math.PI/2,13,s,c),e.fillStyle=d,e.fillRect(70,308,244,82),e.fillStyle=o,e.fillRect(72,310,240,80);for(let t=-114;t<=114;t+=9.5)p(e,192+t,315.4,3.2,c),p(e,192+t,315.4,1.2,o);e.fillStyle=s,e.fillRect(72,320,240,1.8);for(let t=0;t<6;t++){let n=92+t*40;for(let[t,r]of[[18,d],[16.6,s],[12.4,d],[11.2,u]])e.fillStyle=r,e.beginPath(),e.ellipse(n,322,t,t*1.12,0,0,Math.PI),e.fill();p(e,n,328,3.2,c)}for(let t=0;t<4;t++){let n=102+t*60;for(let[t,r]of[[27,d],[25.6,c],[20.6,d],[19.4,l]])e.fillStyle=r,e.beginPath(),e.ellipse(n,388,t,t*1.16,0,Math.PI,f),e.fill();y(e,n,378,7.6,8,s,o)}let r=(t,n)=>{let r=h(t);g(e,r,()=>2.6,[[-1,1,d]]),g(e,r,()=>1.5,[[-1,1,n]])};r([[288,276],[244,300],[196,290],[132,304],[74,309]],c),r([[96,276],[140,290],[188,302],[252,292],[310,309]],s),n(290,268,-.24,o),n(94,268,.24,l),t(()=>{for(let[t,n]of[[90,260],[97,258.4],[104,260]])p(e,t,n,4.6,d);for(let[t,n]of[[90,260],[97,258.4],[104,260]])p(e,t,n,3.3,c)}),P(e,()=>{e.rect(44,386,296,15)},s,3.2);for(let t=-140;t<=140;t+=10)p(e,192+t,393.6,2.5,Math.round((t+140)/10)%2?o:u);e.fillStyle=d,e.fillRect(0,402,384,62),e.fillStyle=o,e.fillRect(0,404,384,58),e.fillStyle=s;for(let t of[404,459.6])e.fillRect(0,t,384,1.8);let i=e=>Array.from({length:193},(t,n)=>[n*2,433-18*Math.sin(n*2*e*f/128)]);for(let[t,n,r]of[[2,c,l],[3,s,u]]){let a=i(t);g(e,a,()=>5.4,[[-1,1,d]]),g(e,a,()=>4,[[-1,1,n],[-.34,.34,r]])}for(let t=0;t<=384;t+=64){let n=t%128?6:10.4;p(e,t,433,n+1.5,d),p(e,t,433,n,c),p(e,t,433,n*.6,o),p(e,t,433,n*.26,s)}e.fillStyle=u,e.fillRect(0,464,384,92);for(let t=472,n=0;t<536;t+=12,n++)for(let r=(n&1)*8;r<384;r+=16)p(e,r,t,.95,c);e.fillStyle=d,e.fillRect(0,542,384,14),e.fillStyle=o,e.fillRect(0,543.6,384,12.4);for(let t=6;t<384;t+=12)p(e,t,549.6,2,t%24==6?s:c);let a=(t,n,r,i)=>{e.save(),e.translate(t,n),e.scale(r,r),i(),e.restore()};a(34,542,.86,()=>pe(e,c,o,-4)),a(98,542,1.42,()=>T(e,o,u)),a(182,529,.64,()=>ne(e,c,o,s,!1)),a(256,507,.38,()=>de(e)),a(333,517,.32,()=>fe(e));for(let t of[0,366]){e.fillStyle=d,e.fillRect(t,32,18,370),e.fillStyle=s,e.fillRect(t+1,32,1.6,370),e.fillRect(t+15.4,32,1.6,370);for(let n=42,r=0;n<398;n+=14,r++){let i=r%2?o:l;p(e,t+9,n,4.8,c),p(e,t+9,n,2.4,i),p(e,t+9,n+7,1.4,s)}}for(let t of[0,556]){e.fillStyle=d,e.fillRect(0,t,384,32),e.fillStyle=s,e.fillRect(0,t+1.2,384,1.8),e.fillRect(0,t+29,384,1.8);for(let n=24,r=0;n<384;n+=48,r++){y(e,n,t+16,11,12,r%2?s:c,r%2?u:o);for(let r of[-1,1])_(e,n+24,t+16+r*1.5,r*Math.PI/2,10,4.4,r>0?u:o,c)}}}]],he=new Map;function ge(e){let t=he.get(e);return t||(t={filas:e[0],casillas:O(384,e[0],e[1])},he.set(e,t)),t}var _e=e=>ge(me[e]),ve=()=>ge(k);function t(e){let[t,n]=me[e],r=O(384,t,n,4,2),i=new Uint8Array(r.length*4),a=new Uint32Array(i.buffer);for(let e=0;e<r.length;e++)a[e]=be[r[e]];return i}var be=new Uint32Array(new Uint8Array(a.flatMap((e,t)=>[...[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),t===1?200:t===0||t===5?90:255])).buffer),xe=class{pintura=new Uint8Array(384*i*2*2*4);tarjetas=new Uint8Array(i/2*384);tramas=new Uint8Array(i/2);filas=0;puntos=new Uint32Array(this.pintura.buffer);trama(e){return a[this.tramas[e%this.tramas.length]]}vaciar(){this.filas=0,this.pintura.fill(0),this.tarjetas.fill(0)}agregar(e){let t=i*2;for(let n=0;n<e.filas*2;n++)for(let r=0,i=(this.filas*2+n)%t;r<768;r++)this.puntos[i*768+r]=be[e.casillas[n*768+r]];for(let t=0;t<e.filas;t+=2){let n=(this.filas+t)/2%this.tramas.length,r=[0,0,0,0,0,0];for(let i=0;i<384;i++){let a=e.casillas[t*2*768+i*2];r[a]++,this.tarjetas[n*384+i]=(a===0||a===5?(i+n)%4==0:(i+n*5)%6!=0)?255:0}r[0]=r[5]=0;let i=Math.max(...r);this.tramas[n]=i>12?r.indexOf(i):0}this.filas+=e.filas}},Se=[null,[0,1,4,5,7,8,10],[0,3,5,7,10],[0,2,4,7,9],[0,2,5,7,10],[0,2,4,5,7,9,10],[0,1,4,5,7,8,11],[0,2,3,5,7,9,10]],I=62,Ce=e=>(Se[e]??[0,3]).find(e=>e>=3)??5,we=a.map(e=>[1,3,5].reduce((t,n,r)=>t+parseInt(e.slice(n,n+2),16)*[.3,.59,.11][r],0)),Te=16,L={w:48,hd:36,h:24,qd:18,q:12,"8d":9,8:6,16:3,qt:8,"8t":4},Ee={wd:48,hd:24,qd:12,q:8,"8d":6,"8u":6,8:4,16:2},R=e=>e.endsWith(`r`);function z(e,t,n,r,i=Te){let a=e.endsWith(`/8`),o=a?Ee:L,s=e=>{if(e.endsWith(`/8`)!==a)throw Error(`Mezcla de compases: ${t}`);let n=parseInt(e,10);return a?n/3:n},c=s(e),l=[],u=t.split(`|`).map(e=>{let n=e.trim().split(` `);/^\d+\/[48]$/.test(n[0])&&(c=s(n.shift())),l.push(c);let r=0,i=0,a=null,u=n.map(e=>{let n=e.endsWith(`~`),s=n?e.slice(0,-1):e,c=o[R(s)?s.slice(0,-1):s];if(!c)throw Error(`Figura desconocida: ${e}`);let l={en:r/12,dur:c/12,son:0,fig:s,suena:!R(s),liga:n,ata:0,sincopa:0,viene:null,tras:null,corta:!1,grupo:0};if(/[tu]/.test(s)){if(!a){if(r%12)throw Error(`Tresillo fuera del tiempo: ${t}`);a=l,i=0}a.grupo++,(i+=c)%12==0&&(a=null)}else if(a)throw Error(`Tresillo incompleto: ${t}`);return r+=c,l});if(r!==c*12||a)throw Error(`Compás mal medido: ${t}`);return u}),d=u.flatMap((e,t)=>e.map((e,n)=>({x:e,m:t,i:n}))),f=d.length;return d.forEach(({x:e,m:n,i:r},i)=>{if(!e.suena)return;e.son=e.dur;let o=i;for(;d[o].x.liga;o++){let i=d[o+1];if(!i||R(i.x.fig))throw Error(`Ligadura suelta: ${t}`);e.ata=e.son,e.son+=i.x.dur,i.x.suena=!1,i.x.viene={m:i.m-n,i:r,dur:e.dur}}e.sincopa=function(e,t,n){if(/[tu]/.test(e.fig))return 0;let r=Math.round(e.en*12),i=r+Math.round(e.son*12),a=et(r,t,n),o=0;for(let e=r+1;e<i;e++){if(!n&&e%3||n&&e%2)continue;let r=et(e,t,n);r>a&&(a=r,o=e)}return o?(o-r)/12:0}(e,l[n],a);let s=d[(o+1)%f];R(s.x.fig)&&(e.corta=!0,e.tras={m:s.m-n+(o+1>=f?u.length:0),i:s.i,dur:s.x.dur})}),{nombre:n,nuevo:r,medidas:l,inicios:l.map((e,t)=>l.slice(0,t).reduce((e,t)=>e+t,0)),vuelta:l.reduce((e,t)=>e+t,0),tresillos:u.flat().some(e=>e.grupo>0),compuesto:a,tercios:a||u.flat().some(e=>e.grupo>0),compases:u,meta:i,pulsos:i/u.length*u.flat().reduce((e,t)=>e+t.son,0)}}var et=(e,t,n)=>e%(t*12)==0?5:t===4&&e%24==0?4:e%12==0?3:n?e%4==0?2:1:e%6==0?2:1;function n(e,t,n,r,i){let a=z(e,t,r,i),o=z(e,n,r,i);if(a.medidas.join()!==o.medidas.join())throw Error(`Las manos no miden igual: ${t} / ${n}`);return{...a,otra:o.compases,tresillos:a.tresillos||o.tresillos,tercios:a.tercios||o.tercios,pulsos:a.meta/a.compases.length*a.vuelta}}var nt=(e,t)=>{let n=e.medidas.length;return e.medidas[(t%n+n)%n]},rt=(e,t)=>{let n=e.medidas.length,r=Math.floor(t/n);return r*e.vuelta+e.inicios[t-r*n]};function it(e,t){let n=Math.floor(t/e.vuelta),r=t-n*e.vuelta,i=e.inicios.length-1;for(;i>0&&e.inicios[i]>r;)i--;return n*e.inicios.length+i}var at=new WeakMap;function ot(e,t,n){let r=at.get(e),i=e.compases.length;if(!r){let t=0,n=e.compases.map(e=>{let n=t;return t+=e.filter(e=>e.suena).length,n});at.set(e,r={antes:n,total:t})}return Math.floor(t/i)*r.total+r.antes[t%i]+e.compases[t%i].slice(0,n).filter(e=>e.suena).length}var st=[{nombre:[`Cuartos, mitades y enteras`,`Quarters, halves and wholes`],lema:[`24 ejercicios, una sola figura`,`24 exercises, one great design`],bpm:76,vels:[.84,1,1.26],ejercicios:[z(`4/4`,`q q q q | q q q q | q q q q | q q q q`,[`El pulso`,`The beat`],[`Un toque por tiempo. Cada cuarto teje un cuarto de la tela`,`One tap per beat. Each quarter weaves a quarter of the cloth`],8),z(`4/4`,`h h | q q q q | h q q | q q h`,[`La mitad`,`The half note`],[`No es un golpe: mantén presionado dos tiempos, hasta media tela`,`Not just a tap: keep holding for two beats, half the cloth`]),z(`4/4`,`q h q | h h | q q h | h q q`,[`La mitad se mueve`,`The half note moves`],[`Ahora también puede empezar en el dos`,`Now it can also start on beat two`]),z(`4/4`,`w | q q q q | w | h h`,[`La entera`,`The whole note`],[`Mantén presionado cuatro tiempos: el hilo cruza la tela entera`,`Keep holding for four beats: the thread crosses the whole cloth`]),z(`4/4`,`w | h h | h h | w`,[`Notas largas`,`Long notes`],[`Nada de cuartos: cuenta por dentro mientras sostienes`,`No quarters here: count inside while you hold`]),z(`4/4`,`q q h | w | h q q | q q q q`,[`Las tres juntas`,`All three together`],[`Nada nuevo: lee antes de tocar`,`Nothing new: read ahead before you play`]),z(`4/4`,`h q q | q h q | w | q q h`,[`Leer adelante`,`Reading ahead`],[`Mientras suena una nota larga, mira la que sigue`,`While a long note sounds, look at the next one`]),z(`4/4`,`q q q qr | q q q q | q qr q qr | q q h`,[`Silencio de cuarto`,`Quarter rest`],[`Sostén la nota de antes y suelta justo en el silencio`,`Hold the note before it and let go right on the rest`]),z(`4/4`,`q qr q q | q q q qr | h q qr | q q h`,[`Un hueco en medio`,`A gap in the middle`],[`Después del silencio vuelves a entrar a tiempo`,`After the rest, come back in on time`]),z(`4/4`,`qr q q q | q q qr q | h q qr | q q q q`,[`El silencio se mueve`,`The rest moves`],[`Ahora puede caer en cualquier tiempo, también en el uno`,`Now it can fall on any beat, even beat one`]),z(`4/4`,`qr q h | qr q q q | q qr h | w`,[`Empezar callado`,`Starting in silence`],[`Siente el uno aunque no lo toques`,`Feel beat one even when you don't play it`]),z(`4/4`,`h hr | q q h | hr q q | w`,[`Silencio de mitad`,`Half rest`],[`Dos tiempos callados. Suelta y sigue contando`,`Two silent beats. Let go and keep counting`]),z(`4/4`,`q q hr | hr h | h q q | hr q q`,[`Mitades que callan`,`Silent halves`],[`El mismo silencio, al principio y al final del compás`,`The same rest, at the start and at the end of the measure`]),z(`4/4`,`h q qr | q q hr | q q q q | w`,[`Uno o dos tiempos`,`One beat or two`],[`Fíjate cuál silencio es: el de cuarto o el de mitad`,`Check which rest it is: a quarter or a half`]),z(`4/4`,`w | wr | q q h | h hr`,[`Silencio de entera`,`Whole rest`],[`Todo el compás callado: el telar espera contigo`,`A whole silent measure: the loom waits with you`]),z(`4/4`,`q q q q | wr | h h | wr`,[`Contar sin tocar`,`Counting without playing`],[`Un compás suena y otro calla. El pulso sigue en ti`,`One measure sounds, the next is silent. Keep the beat inside`]),z(`4/4`,`q h qr | w | q q h | q qr q q`,[`Repaso`,`Review`],[`Todo lo de cuatro por cuatro, mezclado`,`Everything in four-four time, mixed`]),z(`3/4`,`q q q | h q | q q q | hd`,[`Tres por cuatro`,`Three-four time`],[`Tres tiempos por compás. La mitad con punto se sostiene los tres`,`Three beats per measure. Hold the dotted half for all three`]),z(`3/4`,`q h | q q q | h q | hd`,[`Del uno al dos`,`From one to two`],[`La mitad empieza en el dos y llena el compás`,`The half note starts on beat two and fills the measure`]),z(`3/4`,`hd | q qr q | h q | q q qr`,[`Tres por cuatro con silencios`,`Three-four with rests`],[`Lo mismo, con aire en medio`,`The same, with air in between`]),z(`3/4`,`qr q q | h qr | q h | hd`,[`El uno callado`,`A silent beat one`],[`El primer tiempo se siente; entras en el dos`,`You feel beat one and come in on two`]),z(`2/4`,`q q | h | q q | q qr`,[`Dos por cuatro`,`Two-four time`],[`Dos tiempos por compás. Aquí la mitad lo llena`,`Two beats per measure. Here a half note fills it`]),z(`2/4`,`q qr | qr q | h | q q`,[`Dos por cuatro con silencios`,`Two-four with rests`],[`El silencio cambia de lugar de un compás a otro`,`The rest changes place from one measure to the next`]),z(`4/4`,`h q q | q qr q q | w | qr q h`,[`Todo junto`,`Everything together`],[`El último. Con esto se cierra la figura`,`The last one. It completes the design`])],fin:[`Empezó en una orilla de perlas y tu lectura la llevó por el agua, la caravana y las aves reales hasta el simurgh.`,`It began as a border of pearls, and your reading carried it through the water, past the caravan and the royal birds, up to the simurgh.`]},{nombre:[`Octavos`,`Eighth notes`],lema:[`24 ejercicios, otra figura`,`24 exercises, another design`],bpm:72,vels:[.84,1,1.26],ejercicios:[z(`4/4`,`q q q q | 8 8 8 8 8 8 8 8 | q q q q | 8 8 8 8 8 8 8 8`,[`Octavos`,`Eighth notes`],[`Dos toques iguales por tiempo: uno y, dos y`,`Two equal taps per beat: one and, two and`]),z(`4/4`,`q q q 8 8 | q q q q | 8 8 q q q | q q q q`,[`Un tiempo partido`,`One split beat`],[`Solo un tiempo se parte en dos; los demás no cambian`,`Only one beat splits in two; the others stay the same`]),z(`4/4`,`q 8 8 q 8 8 | q q 8 8 q | 8 8 q 8 8 q | q 8 8 q q`,[`Cuartos y octavos`,`Quarters and eighths`],[`El pulso no cambia: solo se parte`,`The beat doesn't change: it only splits`]),z(`4/4`,`q 8 8 q q | 8 8 q q 8 8 | q q 8 8 8 8 | q q q q`,[`Dónde se parte`,`Where it splits`],[`Busca el par antes de llegar a él`,`Find the pair before you reach it`]),z(`4/4`,`h 8 8 q | 8 8 8 8 h | q 8 8 h | w`,[`Con notas largas`,`With long notes`],[`Mantén presionada la nota larga y sigue contando por dentro`,`Keep holding the long note and count inside`]),z(`4/4`,`h 8 8 8 8 | 8 8 h q | w | 8 8 8 8 q q`,[`De largo a corto`,`From long to short`],[`La mitad también cae en el dos`,`The half note also falls on beat two`]),z(`4/4`,`8 8 q qr q | q 8 8 q qr | qr 8 8 q q | 8 8 8 8 h`,[`Con silencios`,`With rests`],[`Sostén la nota de antes y suelta justo en el silencio`,`Hold the note before it and let go right on the rest`]),z(`4/4`,`qr 8 8 qr 8 8 | 8 8 qr q q | q q qr 8 8 | h h`,[`Callar y entrar`,`Rest and come in`],[`Después del silencio, dos toques parejos`,`After the rest, two even taps`]),z(`4/4`,`8 8 q hr | hr 8 8 q | 8 8 8 8 hr | h 8 8 q`,[`Silencio de mitad`,`Half rest`],[`Dos tiempos callados y vuelves a entrar`,`Two silent beats, then come back in`]),z(`4/4`,`h hr | 8 8 8 8 hr | hr q 8 8 | w`,[`Sonar y esperar`,`Play and wait`],[`Medio compás suena y medio calla`,`Half the measure sounds, half is silent`]),z(`4/4`,`8 8 q 8 8 q | wr | q 8 8 hr | w`,[`Un compás callado`,`A silent measure`],[`El pulso sigue en ti hasta volver a entrar`,`Keep the beat inside until you come back in`]),z(`3/4`,`q 8 8 q | 8 8 q q | h 8 8 | hd`,[`Tres por cuatro`,`Three-four time`],[`Tres tiempos por compás`,`Three beats per measure`]),z(`3/4`,`8 8 8 8 q | q 8 8 8 8 | 8 8 h | hd`,[`Cuatro seguidos`,`Four in a row`],[`Dos pares juntos, sin correr`,`Two pairs together, without rushing`]),z(`3/4`,`q qr 8 8 | 8 8 q qr | qr 8 8 q | h qr`,[`Tres por cuatro con silencios`,`Three-four with rests`],[`El silencio pasa por los tres tiempos`,`The rest moves through all three beats`]),z(`2/4`,`8 8 q | q 8 8 | 8 8 8 8 | h`,[`Dos por cuatro`,`Two-four time`],[`Dos tiempos por compás`,`Two beats per measure`]),z(`2/4`,`8 8 qr | qr 8 8 | q 8 8 | h`,[`Dos por cuatro con silencios`,`Two-four with rests`],[`El par antes o después del silencio`,`The pair before or after the rest`]),z(`4/4`,`q 8r 8 q q | q q q q | q q q 8r 8 | h h`,[`Tocar en el «y»`,`Playing on the “and”`],[`El tiempo se calla y tocas a la mitad`,`The beat stays silent and you tap halfway through`]),z(`4/4`,`q 8r 8 q 8r 8 | q q 8 8 q | 8r 8 q 8r 8 q | h q q`,[`Contratiempo`,`Offbeats`],[`Ahora también en el uno`,`Now on beat one too`]),z(`4/4`,`8 8 8 8 qr q | q 8 8 q 8 8 | qr q 8 8 q | h qr q`,[`Un respiro`,`A breather`],[`Nada nuevo: afirma lo que ya lees`,`Nothing new: settle into what you can already read`]),z(`4/4`,`8r 8 8r 8 q q | q 8 8 8r 8 q | 8 8 q 8r 8 qr | h h`,[`Más contratiempo`,`More offbeats`],[`Dos seguidos. Apóyate en el pandero`,`Two in a row. Lean on the drum`]),z(`4/4`,`8r 8 qr 8r 8 q | q 8r 8 hr | 8 8 8r 8 q qr | w`,[`Entre silencios`,`Between rests`],[`Un solo toque suelto: cuenta todo el tiempo`,`A single tap on its own: count all the way through`]),z(`3/4`,`q 8r 8 q | 8r 8 q q | q 8r 8 8r 8 | hd`,[`Contratiempo en tres`,`Offbeats in three`],[`El «y» de cada tiempo, en tres por cuatro`,`The “and” of each beat, in three-four`]),z(`2/4`,`q 8r 8 | 8 8 q | 8r 8 q | h`,[`Contratiempo en dos`,`Offbeats in two`],[`Compases cortos: lee uno adelante`,`Short measures: read one ahead`]),z(`4/4`,`q 8 8 8r 8 q | 8 8 q h | 8r 8 q 8 8 q | w`,[`Todo junto`,`Everything together`],[`El último. Con esto se cierra la figura`,`The last one. It completes the design`])],fin:[`Con octavos el hilo cambia más seguido, y por eso caben la caravana de estrellas y el gran medallón.`,`With eighths the thread turns more often, and that makes room for the star caravan and the great medallion.`]},{nombre:[`Dieciseisavos`,`Sixteenth notes`],lema:[`24 ejercicios, pulso más lento`,`24 exercises, a slower beat`],bpm:50,vels:[.8,1,1.24],ejercicios:[z(`4/4`,`q q 16 16 16 16 q | q q q q | q 16 16 16 16 q q | h h`,[`Dieciseisavos`,`Sixteenth notes`],[`Cuatro toques iguales por tiempo, sin correr`,`Four even taps per beat, without rushing`]),z(`2/4`,`8 8 q | 16 16 16 16 q | 8 8 16 16 16 16 | h`,[`De dos a cuatro`,`From two to four`],[`El tiempo dura lo mismo: solo caben más toques`,`The beat stays the same: it just holds more taps`]),z(`3/4`,`16 16 16 16 q 8 8 | q 16 16 16 16 q | 8 8 16 16 16 16 q | hd`,[`Dónde se parte`,`Where it splits`],[`Busca los cuatro antes de llegar a ellos`,`Find the group of four before you reach it`]),z(`4/4`,`16 16 16 16 16 16 16 16 q q | q 16 16 16 16 16 16 16 16 q | 8 8 8 8 16 16 16 16 q | h h`,[`Ocho seguidos`,`Eight in a row`],[`Dos tiempos llenos. Apóyate en el primero de cada cuatro`,`Two full beats. Lean on the first of each group`]),z(`4/4`,`8 16 16 q 8 16 16 q | q 8 16 16 q q | 8 16 16 8 16 16 q q | h h`,[`Largo y dos cortos`,`One long, two short`],[`Un octavo y dos dieciseisavos: los cortos van al final`,`An eighth and two sixteenths: the short ones come last`]),z(`2/4`,`8 16 16 8 8 | 16 16 16 16 q | 8 16 16 16 16 16 16 | h`,[`Comparar`,`Comparing`],[`Nada nuevo: cuenta cuántos toques trae cada tiempo`,`Nothing new: count how many taps each beat holds`]),z(`4/4`,`16 16 8 q 16 16 8 q | q 16 16 8 q q | 16 16 8 16 16 8 q q | h h`,[`Dos cortos y largo`,`Two short, one long`],[`Ahora los cortos van al principio`,`Now the short ones come first`]),z(`2/4`,`8 16 16 16 16 8 | q q | 16 16 8 8 16 16 | h`,[`Al derecho y al revés`,`Forward and backward`],[`Mira de qué lado está la barra doble`,`See which side the double beam is on`]),z(`4/4`,`16 16 16 16 qr 16 16 16 16 q | q 8 16 16 qr q | 16 16 8 qr q q | h hr`,[`Con silencios`,`With rests`],[`Sostén la última nota y suelta justo en el silencio`,`Hold the last note and let go right on the rest`]),z(`4/4`,`8d 16 q 8d 16 q | q 8d 16 q q | 8d 16 8d 16 q q | h h`,[`El galope`,`The gallop`],[`Octavo con punto y dieciseisavo: el corto se pega al tiempo que sigue`,`Dotted eighth and sixteenth: the short note leans into the next beat`]),z(`2/4`,`8d 16 8 8 | 8d 16 q | 16 16 16 16 8d 16 | h`,[`Galope y trote`,`Gallop and trot`],[`Compara el galope con dos octavos parejos`,`Compare the gallop with two even eighths`]),z(`3/4`,`16 16 16 16 q q | q 8 16 16 q | 16 16 8 q q | hd`,[`Tres por cuatro`,`Three-four time`],[`Tres tiempos por compás`,`Three beats per measure`]),z(`3/4`,`8d 16 8d 16 q | q 16 16 16 16 8 8 | 8 16 16 16 16 8 q | h q`,[`Mezcla en tres`,`A mix in three`],[`Lee el tiempo completo, no nota por nota`,`Read the whole beat, not note by note`]),z(`3/4`,`16 16 16 16 qr q | q 8d 16 qr | qr 8 16 16 q | hd`,[`Tres por cuatro con silencios`,`Three-four with rests`],[`El silencio pasa por los tres tiempos`,`The rest moves through all three beats`]),z(`2/4`,`16 16 16 16 q | q 16 16 8 | 8 16 16 8 8 | h`,[`Dos por cuatro`,`Two-four time`],[`Compases cortos: lee uno adelante`,`Short measures: read one ahead`]),z(`2/4`,`16 16 8 8d 16 | 16 16 16 16 q | 8 16 16 8d 16 | h`,[`Sin descanso`,`No breaks`],[`Cada tiempo es distinto del anterior`,`Every beat is different from the last`]),z(`4/4`,`16 8 16 q 16 8 16 q | q 16 8 16 q q | 16 8 16 16 8 16 q q | h h`,[`La síncopa`,`Syncopation`],[`Corto, largo, corto: el largo suena entre los tiempos`,`Short, long, short: the long one sounds between the beats`]),z(`2/4`,`16 8 16 8 8 | 16 16 16 16 q | 8 16 16 16 8 16 | h`,[`Síncopa y pulso`,`Syncopation and the beat`],[`Siente el tiempo aunque no caiga un toque en el «y»`,`Feel the beat even with no tap on the “and”`]),z(`4/4`,`8r 16 16 q q q | q 8r 16 16 q q | q q 8r 16 16 q | h h`,[`Entrar a la mitad`,`Coming in halfway`],[`Medio tiempo callado y dos toques rápidos`,`Half a beat of silence, then two quick taps`]),z(`4/4`,`16 8d q 16 8d q | q 16 8d q q | 8d 16 16 8d q q | h h`,[`El galope al revés`,`The gallop, reversed`],[`El corto cae en el tiempo y el largo lo sigue`,`The short note lands on the beat and the long one follows`]),z(`4/4`,`16 16 16 16 q hr | q 16 16 8 qr q | hr 8 16 16 q | 8d 16 q qr q`,[`Tocar y esperar`,`Play and wait`],[`El pulso sigue en ti mientras el telar calla`,`Keep the beat inside while the loom is silent`]),z(`4/4`,`16r 16 16 16 q q q | q 16r 16 16 16 q q | q q q 16r 16 16 16 | q 16r 16 16 16 h`,[`Callar el primero`,`Skip the first`],[`Silencio de dieciseisavo: el tiempo suena solo en el pandero`,`Sixteenth rest: only the drum plays the beat`]),z(`4/4`,`8 16 16 16 16 8 8d 16 q | 16 8 16 8 8 16 16 16 16 q | q 8d 16 qr q | w`,[`Repaso`,`Review`],[`Todas las formas de partir un tiempo`,`Every way to split a beat`]),z(`4/4`,`16 16 16 16 8 16 16 16 16 8 q | 8d 16 16 8 16 q q | q 8r 16 16 16 8d q | w`,[`Todo junto`,`Everything together`],[`El último. Con esto se cierra la figura`,`The last one. It completes the design`])],fin:[`Galopaste por la estepa y cruzaste la puerta de Samarcanda: adentro te esperaban los caballos alados.`,`You galloped across the steppe and through the gate of Samarkand, where the winged horses were waiting.`]},{nombre:[`Puntillo, ligadura y síncopa`,`Dots, ties and syncopation`],lema:[`24 ejercicios, notas que cruzan el tiempo`,`24 exercises, notes that cross the beat`],bpm:68,vels:[.82,1,1.24],ejercicios:[z(`3/4`,`hd~ | q q q | hd~ | q h`,[`La ligadura`,`The tie`],[`La nota sigue sonando en el compás que viene: sostén y no vuelvas a tocar el uno`,`The note keeps sounding into the next measure: hold it and don't tap beat one again`]),z(`4/4`,`q q h~ | q q q q | h q q~ | q q hr`,[`Cruzar la barra`,`Crossing the bar line`],[`Primero cruza una mitad y luego un cuarto`,`First a half note crosses, then a quarter`]),z(`3/4`,`q q q | hd~ | q q q~ | 8 8 8 8 8 8`,[`Un ritmo de Mozart`,`A Mozart rhythm`],[`De una de sus sonatas para piano. Después de la ligadura entras en el «y»`,`From one of his piano sonatas. After the tie you come in on the “and”`]),z(`2/4`,`qd 8 | q q | qd 8 | h`,[`El puntillo`,`The dot`],[`El punto le agrega al cuarto la mitad de su valor: pasa el dos y el octavo entra en el «y»`,`The dot adds half the quarter's value: the note lasts past beat two, and the eighth comes in on the “and”`]),z(`4/4`,`qd 8 q q | q q qd 8 | qd 8 h | w`,[`El puntillo cambia de lugar`,`The dot moves`],[`A veces empieza en el uno y a veces en el tres`,`Sometimes it starts on beat one, sometimes on beat three`]),z(`2/4`,`qd 8 | 8 8 8 8 | qd 8 | h`,[`Puntillo y octavos`,`Dots and eighths`],[`Siente el segundo tiempo por dentro, aunque no lo toques`,`Feel beat two inside, even though you don't tap it`]),z(`3/4`,`qd 8 q | q qd 8 | qd 8 8 8 | hd`,[`Puntillo en tres`,`Dots in three`],[`Tres por cuatro: el puntillo empieza en el uno y luego en el dos`,`Three-four time: the dotted note starts on beat one, then on beat two`]),z(`4/4`,`qd 8 qr q | q qr qd 8 | qd 8 q qr | h hr`,[`Puntillo y silencio`,`Dots and rests`],[`El octavo antes del silencio se sostiene y se suelta justo a tiempo`,`Hold the eighth before the rest and let go right on time`]),z(`4/4`,`q q~ 8 8 q | q q q q | q q~ 8 8 q | h hr`,[`Ligar hacia el tres`,`Tying into beat three`],[`Dura lo mismo que un puntillo, pero con ligadura se ve dónde está el tres`,`It lasts as long as a dotted quarter, but the tie shows where beat three is`]),z(`4/4`,`h~ 8 8 q | qd 8 q q | h~ 8 8 q | h hr`,[`Mitad ligada a octavo`,`Half tied to eighth`],[`Dos tiempos y medio: ninguna figura sola dura eso`,`Two and a half beats: no single note lasts that long`]),z(`2/4`,`8 q 8 | 8 8 8 8 | 8 q 8 | h`,[`La síncopa`,`Syncopation`],[`Corto, largo, corto: el largo entra en el «y» y pasa por encima del dos`,`Short, long, short: the long one comes in on the “and” and passes over beat two`]),z(`4/4`,`8 q 8 q q | q q 8 q 8 | 8 q 8 h | h hr`,[`La síncopa cambia de lugar`,`Syncopation moves`],[`Al principio o al final del compás, es la misma`,`At the start or the end of the measure, it's the same one`]),z(`2/4`,`8 q 8 | qd 8 | 8 q 8 | h`,[`Síncopa o puntillo`,`Syncopation or dot`],[`El último octavo cae en el mismo lugar en los dos`,`The last eighth lands in the same place in both`]),z(`4/4`,`8 q 8 qr q | q qr 8 q 8 | 8 q 8 q qr | h hr`,[`Síncopa y silencio`,`Syncopation and rests`],[`No dejes que el silencio llegue tarde`,`Don't let the rest come in late`]),z(`3/4`,`8 qd q | q 8 qd | 8 qd q | hd`,[`El puntillo al revés`,`The dot, reversed`],[`El corto cae en el tiempo y el largo entra en el «y»`,`The short note lands on the beat and the long one comes in on the “and”`]),z(`4/4`,`q 8 8~ 8 8 q | q q q q | q 8 8~ 8 8 q | h hr`,[`Síncopa en medio del compás`,`Syncopation mid-measure`],[`Suena corto, largo, corto. Se escribe con ligadura para que el tres quede a la vista`,`It sounds short, long, short. The tie keeps beat three in plain sight`]),z(`4/4`,`8 q 8~ 8 q 8 | q q q q | 8 q 8~ 8 8 q | h hr`,[`Cadena de síncopas`,`A chain of syncopations`],[`Todo cae en el «y». El pandero va por un lado y tú por el otro`,`Everything lands on the “and”. The drum goes one way and you go the other`]),z(`3/4`,`8 q 8 q | q 8 q 8 | qd 8 q | hd`,[`Síncopa en tres`,`Syncopation in three`],[`La síncopa empieza en el uno y luego en el dos`,`The syncopation starts on beat one, then on beat two`]),z(`3/4`,`qd 8~ q | q q q | qd 8~ q | h qr`,[`Tres partido en dos`,`Three split in two`],[`Dos notas iguales en tres tiempos: la segunda entra a la mitad del dos`,`Two equal notes over three beats: the second comes in halfway through beat two`]),z(`4/4`,`q q q 8 8~ | q q q q | q q q 8 8~ | h hr`,[`Adelantarse al uno`,`Ahead of beat one`],[`El último octavo ya es el uno que viene: se toca antes y cruza la barra`,`The last eighth is the next beat one, tapped early and held across the bar line`]),z(`4/4`,`q q qd 8~ | q q h | qd 8 qd 8~ | h hr`,[`Puntillo y anticipación`,`Dot and anticipation`],[`Después del puntillo, el octavo cruza la barra`,`After the dotted note, the eighth crosses the bar line`]),z(`4/4`,`8r q 8 q q | q 8r 8~ 8 8 q | 8r q 8~ 8 q 8 | h hr`,[`Entrar en el «y»`,`Coming in on the “and”`],[`El tiempo empieza callado. Deja que suene el pandero y entra después`,`The beat starts silent. Let the drum sound, then come in`]),z(`4/4`,`qd 8~ 8 8 q | 8 q 8 qr q | q 8 8~ q q~ | q q hr`,[`Repaso`,`Review`],[`Puntillo, síncopa y ligadura, una junto a la otra`,`Dot, syncopation and tie, side by side`]),z(`4/4`,`8 q 8 qd 8~ | 8 8 q 8 q 8 | qd 8~ 8 q 8r | w`,[`Todo junto`,`Everything together`],[`El último. Con esto se cierra la figura`,`The last one. It completes the design`])],fin:[`Cruzaste el mar. Los dos dragones se enlazan igual que tus notas: por encima del tiempo y sin soltarse.`,`You crossed the sea. The two dragons intertwine just like your notes: over the beat, without letting go.`]},{nombre:[`Tresillos`,`Triplets`],lema:[`24 ejercicios, el tiempo partido en tres`,`24 exercises, the beat split in three`],bpm:60,vels:[.8,1,1.18],ejercicios:[z(`2/4`,`q q | 8t 8t 8t q | q q | 8t 8t 8t q`,[`El tresillo`,`The triplet`],[`Tres notas iguales en un tiempo. La primera cae con el pandero; reparte las otras dos sin correr`,`Three equal notes in one beat. The first lands with the drum; spread the other two evenly, no rushing`]),z(`4/4`,`q 8t 8t 8t q q | q q q 8t 8t 8t | 8t 8t 8t q 8t 8t 8t q | h h`,[`El tresillo cambia de lugar`,`The triplet moves`],[`El tiempo no cambia: solo cambia en cuántas partes lo divides`,`The beat stays the same: only how you split it changes`]),z(`3/4`,`8t 8t 8t q q | q 8t 8t 8t q | q q 8t 8t 8t | hd`,[`Tresillo en tres`,`Triplets in three`],[`Tres por cuatro: el tresillo pasa por cada tiempo del compás`,`Three-four time: the triplet visits every beat of the measure`]),z(`4/4`,`8t 8t 8t 8t 8t 8t q q | q q 8t 8t 8t 8t 8t 8t | 8t 8t 8t 8t 8t 8t h | w`,[`Dos tresillos seguidos`,`Two triplets in a row`],[`La primera de cada tres cae en el tiempo. Ahí te apoyas`,`The first of every three lands on the beat. Lean on it`]),z(`4/4`,`8 8 8 8 8t 8t 8t 8t 8t 8t | 8t 8t 8t 8t 8t 8t 8 8 8 8 | 8 8 8 8 8t 8t 8t 8t 8t 8t | w`,[`Dos o tres`,`Two or three`],[`Octavos y tresillos: el pulso sigue igual aunque tú cambies`,`Eighths and triplets: the beat stays put while you change`]),z(`4/4`,`8 8 8t 8t 8t 8 8 q | 8t 8t 8t 8 8 8t 8t 8t q | 8 8 8t 8t 8t 8 8 q | h hr`,[`Cambiar en cada tiempo`,`Changing every beat`],[`Lee el tiempo que sigue mientras tocas este`,`Read the next beat while you play this one`]),z(`3/4`,`8 8 8t 8t 8t q | 8t 8t 8t 8 8 q | 8 8 q 8t 8t 8t | hd`,[`Dos y tres, en tres`,`Two and three, in three`],[`Compara: el segundo octavo cae justo entre la segunda y la tercera del tresillo`,`Compare: the second eighth falls right between the triplet's second and third notes`]),z(`4/4`,`8t 8t 8t qr 8t 8t 8t q | q 8t 8t 8t qr q | 8t 8t 8t q 8t 8t 8t qr | h hr`,[`Tresillo y silencio`,`Triplets and rests`],[`La última del tresillo se sostiene hasta el silencio, y suelta`,`Hold the triplet's last note until the rest, then let go`]),z(`2/4`,`8tr 8t 8t q | 8t 8t 8t q | 8tr 8t 8t q | h`,[`La primera callada`,`Silent first`],[`El pandero toca la primera por ti: entra en la segunda`,`The drum plays the first one for you: come in on the second`]),z(`3/4`,`q 8tr 8t 8t q | 8t 8t 8t q q | 8tr 8t 8t 8tr 8t 8t q | hd`,[`Entrar después del tiempo`,`Coming in after the beat`],[`Primero una vez y luego dos seguidas`,`First once, then twice in a row`]),z(`2/4`,`8t 8tr 8t q | 8t 8t 8t q | 8t 8tr 8t q | h`,[`La de en medio callada`,`Silent middle`],[`Primera y tercera. Suelta en la de en medio`,`First and third. Let go on the middle one`]),z(`4/4`,`8t 8tr 8t 8t 8t 8t 8t 8tr 8t q | 8 8 8t 8t 8t 8 8 q | 8t 8tr 8t 8tr 8t 8t 8t 8t 8t q | h hr`,[`El silencio cambia de lugar`,`The rest moves`],[`El silencio dura lo mismo que una nota: un tercio de tiempo`,`The rest lasts as long as a note: a third of a beat`]),z(`3/4`,`qt 8t qt 8t q | qt 8t q q | qt 8t qt 8t qt 8t | hd`,[`Largo y corto`,`Long and short`],[`El largo ocupa dos partes y el corto la última. Así se mecen el blues y el jazz`,`The long note takes two parts and the short one the last. That's how blues and jazz swing`]),z(`4/4`,`qt 8t qt 8t 8t 8t 8t q | 8 8 qt 8t 8 8 q | qt 8t 8t 8t 8t qt 8t q | h hr`,[`Parejo o mecido`,`Straight or swung`],[`Dos octavos van iguales; largo y corto, no. Que se oiga la diferencia`,`Two eighths are even; long and short are not. Let the difference be heard`]),z(`3/4`,`8t qt q q | 8t 8t 8t q q | 8t qt 8t qt q | hd`,[`Corto y largo`,`Short and long`],[`Al revés: el corto cae en el tiempo`,`The other way round: the short one lands on the beat`]),z(`3/4`,`8t qt qt 8t q | 8t 8t 8t 8t 8t 8t q | qt 8t 8t qt q | hd`,[`Uno y otro`,`Back and forth`],[`Mira cuál viene primero antes de llegar al tiempo`,`See which one comes first before you reach the beat`]),z(`3/4`,`q~ 8t 8t 8t q | q q q | q q~ 8t 8t 8t | hd`,[`Ligar hacia el tresillo`,`Tying into a triplet`],[`La primera del tresillo ya viene sonando: no la toques, entra en la segunda`,`The triplet's first note is already sounding: don't tap it, come in on the second`]),z(`3/4`,`8t 8t 8t~ 8t 8t 8t q | q q q | 8t 8t 8t~ 8t 8t 8t~ 8t 8t 8t | hd`,[`Tresillos ligados`,`Tied triplets`],[`La última cruza el tiempo y se vuelve la primera del que sigue`,`The last note crosses the beat and becomes the first of the next`]),z(`3/4`,`8t 8t 8t 16 16 16 16 q | 16 16 16 16 8t 8t 8t q | 8t 8t 8t 16 16 16 16 8t 8t 8t | hd`,[`Tres o cuatro`,`Three or four`],[`Tresillo y dieciseisavos en el mismo tiempo. Nadie corre, nadie espera`,`A triplet and four sixteenths in the same beat. No rushing, no waiting`]),z(`4/4`,`q 8 8 8t 8t 8t 16 16 16 16 | q q q q | 16 16 16 16 8t 8t 8t 8 8 q | h hr`,[`Uno, dos, tres, cuatro`,`One, two, three, four`],[`El mismo tiempo, cada vez en más partes, y de regreso`,`The same beat in more and more parts, and back again`]),z(`2/4`,`8t 8t 8t 8t 8t 8t | qt qt qt | 8t 8t 8t 8t 8t 8t | h`,[`Tresillo de cuartos`,`Quarter-note triplet`],[`Tres notas iguales en dos tiempos. Piensa los dos tresillos y toca una sí y una no`,`Three equal notes over two beats. Think of the two triplets and play every other note`]),z(`4/4`,`q q 8t 8t 8t q | 8 8 q 8t 8t 8t q | 8t 8t 8t 8t 8t 8t q q | h 8t 8t 8t q | q 8t 8t 8t 8 8 q | qt qt qt h | 8t 8t 8t q 8t 8t 8t q | w`,[`Ocho compases`,`Eight measures`],[`Una línea larga, sin repetir: los ojos van adelante de las manos`,`One long line with no repeats: keep your eyes ahead of your hands`]),z(`3/4`,`q q 8t 8t 8t | 2/4 8t 8t 8t q | 3/4 8 8 8t 8t 8t q | 4/4 8t 8t 8t q 8t 8t 8t q | 3/4 q 8tr 8t 8t q | 4/4 8t 8t 8t 8 8 8t 8t 8t q | qt qt qt q q | w`,[`Cambia el compás`,`Changing meters`],[`El número nuevo avisa cuántos tiempos trae ese compás. El pulso no se mueve`,`The new number tells you how many beats that measure has. The beat itself never moves`]),z(`4/4`,`8t 8t 8t 8 8 16 16 16 16 q | 3/4 qt 8t qt 8t q | 2/4 8t 8t 8t~ 8t 8t 8t | 3/4 q~ 8t 8t 8t q | 4/4 qt qt qt 8t 8t 8t q | 3/4 8 8 8t 8t 8t 16 16 16 16 | 4/4 8tr 8t 8t 8t 8t 8t 8t 8t 8t q | w`,[`Todo junto`,`Everything together`],[`El último. Con esto las tres liebres cierran su rueda`,`The last one. With it the three hares close their circle`])],fin:[`Tres liebres y solo tres orejas, pero cada una tiene dos. Así viajó este dibujo por la Ruta de la Seda, y así suenan tus tresillos: tres que giran dentro de uno.`,`Three hares and only three ears, yet each one has two. That's how this design traveled the Silk Road, and that's how your triplets sound: three turning inside one.`]},{nombre:[`Compases de 6/8, 9/8 y 12/8`,`6/8, 9/8 and 12/8 time`],lema:[`24 ejercicios, compases que se mecen`,`24 exercises, meters that sway`],bpm:64,vels:[.8125,1,1.1875],ejercicios:[z(`6/8`,`qd qd | qd qd | qd qd | hd`,[`Seis octavos`,`Six-eight`],[`Son seis octavos, pero se sienten dos tiempos. Cada uno es un cuarto con punto y cae con el pandero`,`Six eighths, but you feel two beats. Each one is a dotted quarter and lands with the drum`]),z(`9/8`,`qd qd qd | hd qd | qd hd | hd qd`,[`Nueve octavos`,`Nine-eight`],[`Tres tiempos. La mitad con punto dura dos: sostenla`,`Three beats. The dotted half lasts two: hold it`]),z(`12/8`,`qd qd qd qd | hd qd qd | qd qd hd | hd hd`,[`Doce octavos`,`Twelve-eight`],[`Cuatro tiempos. Divide el número de arriba entre tres y sabes cuántos son`,`Four beats. Divide the top number by three to know how many`]),z(`12/8`,`wd | qd qd hd | hd qd qd | wd`,[`La entera con punto`,`The dotted whole note`],[`Llena el compás de doce octavos: cuatro tiempos sin soltar`,`It fills the whole measure of twelve-eight: four beats without letting go`]),z(`9/8`,`hd~ qd | qd hd | hd qd | hd~ qd`,[`Un compás entero`,`A full measure`],[`Ninguna figura dura nueve octavos: se ligan dos y se tocan como una`,`No single note lasts nine eighths: two are tied and played as one`]),z(`6/8`,`qd qd | 8 8 8 qd | qd 8 8 8 | hd`,[`Tres octavos`,`Three eighths`],[`Ya los conoces: suenan como el tresillo, pero aquí no llevan el 3`,`You already know these: they sound like a triplet, but here there's no 3`]),z(`12/8`,`8 8 8 qd qd qd | qd 8 8 8 hd | qd qd 8 8 8 8 8 8 | wd`,[`Octavos en cuatro tiempos`,`Eighths in four beats`],[`Cada barra une un tiempo: léelo de un vistazo`,`Each beam groups one beat: read it at a glance`]),z(`9/8`,`8 8 8 qd qd | qd 8 8 8 qd | 8 8 8 8 8 8 qd | hd~ qd`,[`Octavos en tres tiempos`,`Eighths in three beats`],[`Los octavos recorren el compás. La primera de cada tres cae con el pandero`,`The eighths travel through the measure. The first of every three lands with the drum`]),z(`6/8`,`q 8 q 8 | 8 8 8 qd | q 8 qd | hd`,[`Cuarto y octavo`,`Quarter and eighth`],[`El cuarto ocupa dos partes y el octavo la última. Así se mece una canción de cuna`,`The quarter takes two parts and the eighth the last one. That's how a lullaby sways`]),z(`9/8`,`8 q qd qd | 8 8 8 8 q qd | 8 q 8 q qd | hd qd`,[`Octavo y cuarto`,`Eighth and quarter`],[`Al revés: el corto cae en el tiempo y el largo llega enseguida`,`The other way round: the short one lands on the beat and the long one follows right away`]),z(`12/8`,`q 8 q 8 8 q qd | 8 q 8 q q 8 qd | q 8 8 q q 8 8 q | wd`,[`Uno y otro`,`Back and forth`],[`Mira cuál viene primero antes de llegar al tiempo`,`See which one comes first before you reach the beat`]),z(`12/8`,`8 8 8 q 8 8 8 8 qd | q 8 8 8 8 8 q qd | 8 q 8 8 8 q 8 8 8 8 | wd`,[`Las tres maneras`,`All three ways`],[`Tres octavos, largo y corto, corto y largo. Nada nuevo: lee adelante`,`Three eighths, long and short, short and long. Nothing new: read ahead`]),z(`6/8`,`qd qr 8r | qd qd | 8 8 8 qr 8r | hd`,[`Un tiempo callado`,`One silent beat`],[`Se escribe con dos silencios juntos, de cuarto y de octavo. Suelta donde empieza el primero`,`It is written with two rests together, a quarter and an eighth. Let go where the first one starts`]),z(`12/8`,`qd qr 8r qd qd | 8 8 8 qd qr 8r qd | qr 8r qd 8 8 8 qd | wd`,[`El hueco se mueve`,`The gap moves`],[`El tiempo callado puede caer en cualquier lugar, también en el uno`,`The silent beat can fall anywhere, even on beat one`]),z(`6/8`,`8r 8 8 qd | 8 8 8 qd | 8r 8 8 8r 8 8 | hd`,[`La primera callada`,`Silent first`],[`El pandero toca la primera por ti: entra en la segunda`,`The drum plays the first one for you: come in on the second`]),z(`9/8`,`8 8 8r 8 8 8 qd | 8 8 8r 8 8 8r qd | q 8r q 8 qd | hd~ qd`,[`La última callada`,`Silent last`],[`Sostén la segunda hasta el silencio, suelta y cae en el tiempo`,`Hold the second one until the rest, let go and land on the beat`]),z(`12/8`,`8 8r 8 8 8r 8 qd qd | 8 8 8 8 8r 8 8 8 8 qd | 8 8r 8 8 8 8 8 8r 8 qd | wd`,[`La de en medio callada`,`Silent middle`],[`Primera y tercera: el silencio vale un octavo, ni más ni menos`,`First and third: the rest is worth one eighth, no more, no less`]),z(`12/8`,`qr 8 qd q 8 qd | qr 8 qr 8 qd qd | q 8 qr 8 q 8 qd | wd`,[`Solo la última`,`Only the last`],[`Entra justo antes del tiempo, como quien toma vuelo`,`Come in just before the beat, as if taking a running start`]),z(`12/8`,`qd qd hdr | hdr qd 8 8 8 | 8 8 8 qd hdr | wd`,[`Dos tiempos callados`,`Two silent beats`],[`Silencio de mitad con punto. El compás sigue andando por dentro`,`The dotted half rest. The measure keeps going inside you`]),z(`12/8`,`qd qd hd~ | qd qd hd | qd qd~ qd qd | 8 8 8 qd hd`,[`Ligar hacia adelante`,`Tying ahead`],[`La nota cruza la barra, o el centro del compás: así el tercer tiempo queda a la vista`,`The note crosses the bar line, or the middle of the measure, so beat three stays in view`]),z(`12/8`,`8 8 8~ 8 8 8 qd qd | qd~ 8 8 8 qd qd | 8 8 8~ 8 8 8 q 8~ q 8 | wd`,[`Octavos ligados`,`Tied eighths`],[`La última cruza el tiempo: no toques la ligada, entra en la que sigue`,`The last one crosses the beat: don't tap the tied note, come in on the next`]),z(`12/8`,`qd qd 8 8 8 qd | q 8 q 8 hd | 8 8 8 qd 8 q qd | hd qd qr 8r | qd 8 8 8 8 8 8 qd | 8 q q 8 qd qd | 8 8 8 q 8 qd qr 8r | wd`,[`Ocho compases`,`Eight measures`],[`Una línea larga, sin repetir: los ojos van adelante de las manos`,`One long line with no repeats: keep your eyes ahead of your hands`]),z(`6/8`,`qd 8 8 8 | 9/8 q 8 q 8 qd | 6/8 8 8 8 q 8 | 12/8 qd 8r 8 8 8r 8 8 qd | 6/8 8 q qd | 9/8 qr 8 q 8 qd | 6/8 8 8 8 8 8 8 | 12/8 wd`,[`Cambia el compás`,`Changing meters`],[`Seis, nueve o doce: cambia cuántos tiempos trae, y el pulso no se mueve`,`Six, nine or twelve: the number of beats changes, and the pulse never moves`]),z(`9/8`,`8 8 8 q 8 qd | 6/8 8 q qd~ | 8 8 8 qr 8 | 12/8 q 8 8 8 8~ 8 8 8 qd | 9/8 qd qr 8r q 8 | 6/8 8 8r 8 qd | 9/8 8 q 8r 8 8 qd | 12/8 wd`,[`Todo junto`,`Everything together`],[`El último. Con esto la danzante completa su giro`,`The last one. With it the dancer completes her turn`])],fin:[`Así bailaban en Samarcanda: girando sobre una alfombra pequeña, sin perder nunca el centro. Tú hiciste lo mismo con el pulso.`,`This is how they danced in Samarkand: whirling on a small carpet, never losing the center. You did the same with the beat.`]},{nombre:[`6/8 con dieciseisavos y dosillos`,`6/8 with sixteenths and duplets`],lema:[`24 ejercicios, el tiempo en seis y en dos`,`24 exercises, the beat in six and in two`],bpm:40,vels:[.85,1,1.2],ejercicios:[z(`6/8`,`qd qd | 8 8 8 8 8 8 | 16 16 16 16 16 16 qd | hd`,[`Seis por tiempo`,`Six per beat`],[`Cada octavo se parte en dos: seis dieciseisavos en un tiempo. El pulso va lento para que quepan`,`Each eighth splits in two: six sixteenths in one beat. The pulse is slow so they fit`]),z(`12/8`,`16 16 16 16 16 16 qd qd qd | qd 16 16 16 16 16 16 qd qd | qd qd 16 16 16 16 16 16 qd | wd`,[`Los seis se mueven`,`The six move`],[`La primera de cada seis cae con el pandero. Ahí te apoyas`,`The first of every six lands with the drum. Lean on it`]),z(`9/8`,`qd 8 8 8 16 16 16 16 16 16 | 8 8 8 16 16 16 16 16 16 qd | 16 16 16 16 16 16 qd 8 8 8 | hd~ qd`,[`Uno, tres, seis`,`One, three, six`],[`El mismo tiempo en una, en tres o en seis partes`,`The same beat in one, three or six parts`]),z(`6/8`,`8 8 16 16 qd | 8 8 8 qd | 8 8 16 16 8 8 16 16 | hd`,[`Dos al final`,`Two at the end`],[`Solo el tercer octavo se parte en dos`,`Only the third eighth splits in two`]),z(`12/8`,`16 16 8 8 qd 16 16 8 8 qd | qd 16 16 8 8 qd 8 8 8 | 16 16 8 8 16 16 8 8 hd | wd`,[`Dos al principio`,`Two at the start`],[`Ahora se parte el primero: arranca ligero y llega calmado`,`Now the first one splits: start light and arrive calm`]),z(`9/8`,`8 16 16 8 qd qd | qd 8 16 16 8 qd | 8 16 16 8 8 16 16 8 qd | hd qd`,[`Dos en medio`,`Two in the middle`],[`Los octavos de afuera no se mueven; solo se parte el de en medio`,`The outer eighths stay put; only the middle one splits`]),z(`12/8`,`16 16 8 8 8 16 16 8 8 8 16 16 qd | 8 8 16 16 8 16 16 8 qd qd | 16 16 8 8 qd 8 16 16 8 qd | wd`,[`Los tres lugares`,`All three places`],[`Busca la doble barra: ahí está el octavo que se parte`,`Look for the double beam: that's the eighth that splits`]),z(`6/8`,`16 16 16 16 8 qd | 8 8 8 qd | 16 16 16 16 8 16 16 16 16 8 | hd`,[`Cuatro y uno`,`Four and one`],[`Cuatro rápidas y descansas en el octavo`,`Four quick ones, then rest on the eighth`]),z(`12/8`,`8 16 16 16 16 qd qd qd | qd 8 16 16 16 16 8 8 8 qd | 8 16 16 16 16 16 16 16 16 8 hd | wd`,[`Uno y cuatro`,`One and four`],[`Al revés: primero el octavo, y las cuatro te llevan al tiempo que sigue`,`The other way round: the eighth first, and the four lead you to the next beat`]),z(`9/8`,`q 16 16 qd qd | qd q 16 16 qd | q 16 16 q 16 16 qd | hd~ qd`,[`Cuarto y dos`,`Quarter and two`],[`El cuarto espera dos octavos; las dos rápidas son el impulso`,`The quarter waits for two eighths; the two quick ones are the push`]),z(`12/8`,`16 16 q qd 16 16 q qd | q 16 16 16 16 q hd | qd 16 16 q q 8 qd | wd`,[`Dos y cuarto`,`Two and quarter`],[`Las rápidas caen en el tiempo, y el cuarto se queda sonando`,`The quick ones land on the beat, and the quarter keeps sounding`]),z(`6/8`,`8d 16 8 qd | 8d 16 8 qd | 8 8 8 8d 16 8 | hd`,[`La siciliana`,`The siciliana`],[`Octavo con punto, dieciseisavo y octavo. Así empieza «Noche de paz»`,`Dotted eighth, sixteenth, eighth. That's how “Silent Night” begins`]),z(`9/8`,`8d 16 8 qd 8 8 8 | qd 8d 16 8 qd | 8d 16 8 q 8 8d 16 8 | hd qd`,[`Siciliana en tres`,`Siciliana in three`],[`La corta cae justo a la mitad del tiempo, pegada a la última`,`The short one falls right in the middle of the beat, close to the last`]),z(`9/8`,`8 8d 16 qd qd | 8d 16 8 8 8d 16 qd | qd 8 8d 16 qd | hd qd`,[`El punto cambia de lugar`,`The dot moves`],[`Ahora la corta va al final y te empuja al tiempo que sigue`,`Now the short one comes last and pushes you into the next beat`]),z(`12/8`,`16r 16 16 16 16 16 qd qd qd | 8 8 8 qd 16r 16 16 16 16 16 qd | 16r 16 16 16 16 16 qd 8 8 8 qd | wd`,[`La primera callada`,`Silent first`],[`El pandero toca la primera: las otras cinco salen detrás de él`,`The drum plays the first one: the other five come right behind it`]),z(`6/8`,`8r 16 16 8 qd | 8 8r 16 16 qd | 8r 16 16 16 16 8 8 8r | hd`,[`Callar un octavo`,`One silent eighth`],[`Suelta en el silencio y entra justo con las rápidas`,`Let go on the rest and come in right with the quick ones`]),z(`12/8`,`16 16 8 8~ 8 8 8 qd qd | qd~ 8 16 16 8 qd qd | 8 8 16 16~ 16 16 8 8 qd qd | wd`,[`Ligar las rápidas`,`Tying the quick ones`],[`La última cruza el tiempo: no toques la ligada, entra en la que sigue`,`The last one crosses the beat: don't tap the tied note, come in on the next`]),z(`6/8`,`qd qd | 8u 8u qd | 8 8 8 qd | 8u 8u qd`,[`El dosillo`,`The duplet`],[`Dos notas iguales donde irían tres. La segunda cae justo a la mitad del tiempo`,`Two equal notes in the space of three. The second falls right in the middle of the beat`]),z(`9/8`,`8u 8u qd qd | qd 8u 8u qd | 8u 8u 8u 8u qd | hd~ qd`,[`El dosillo se mueve`,`The duplet moves`],[`No corras la segunda: parte el tiempo en dos, como si fuera 3/4`,`Don't rush the second one: split the beat in half, as if it were 3/4`]),z(`12/8`,`8 8 8 8u 8u 8 8 8 qd | 8u 8u 8 8 8 8u 8u qd | 8 8 8 8 8 8 8u 8u 8u 8u | wd`,[`Tres o dos`,`Three or two`],[`El pulso no cambia: cambia en cuántas partes lo sientes`,`The pulse doesn't change: only how many parts you feel in it`]),z(`12/8`,`8u 8u qd 8ur 8u qd | 8 8 8 8ur 8u hd | 8ur 8u 8ur 8u 8 8 8 qd | wd`,[`Media callada`,`Half silent`],[`El pandero toca la primera; tú entras justo a la mitad`,`The drum plays the first one; you come in right at the middle`]),z(`12/8`,`8u 8u 8 8 8 16 16 16 16 16 16 qd | 16 16 16 16 16 16 8 8 8 8u 8u qd | 8u 8u 16 16 16 16 16 16 8 8 8 qd | wd`,[`Dos, tres, seis`,`Two, three, six`],[`El mismo tiempo, cada vez en más partes, y de regreso`,`The same beat in more and more parts, and back again`]),z(`6/8`,`8 8 8 16 16 16 16 8 | q 8 8d 16 8 | 8 16 16 8 qd | 8u 8u qd | 16 16 16 16 16 16 8 8 8 | 8d 16 8 q 16 16 | 8 8 16 16 8u 8u | hd`,[`Ocho compases`,`Eight measures`],[`Una línea larga, sin repetir: los ojos van adelante de las manos`,`One long line with no repeats: keep your eyes ahead of your hands`]),z(`6/8`,`8d 16 8 8 8 16 16 | 9/8 8u 8u 8 8 8 qd | 6/8 16 16 16 16 16 16 q 8 | 9/8 8r 16 16 8 q 8 qd | 6/8 16 16 8 8~ 8 8 8 | 9/8 q 16 16 8u 8u qr 8 | 6/8 8 16 16 16 16 8 8 8r | 12/8 wd`,[`Todo junto`,`Everything together`],[`El último. Con esto el elefante llega con su carga`,`The last one. With it the elephant arrives with its load`])],fin:[`El elefante da su paso de dos y encima caben todas tus notas: de tres en tres, de seis en seis, y nunca se apura.`,`The elephant keeps its steady two-step and all your notes fit on top: in threes, in sixes, and it never hurries.`]},{nombre:[`Dos ritmos, uno por mano`,`Two rhythms, one per hand`],lema:[`24 ejercicios, hasta el tres contra dos`,`24 exercises, up to three against two`],bpm:56,vels:[.8,1,1.2],ejercicios:[n(`4/4`,`h hr | hr h | h hr | w`,`hr h | h hr | hr h | w`,[`Una y una`,`One, then the other`],[`Una mano suena mientras la otra calla. Solo al final suenan juntas`,`One hand sounds while the other rests. Only at the end do they sound together`]),n(`4/4`,`q q q q | h h | q q q q | w`,`h h | q q q q | h h | w`,[`Una camina, otra espera`,`One walks, one waits`],[`Mientras una mano sostiene, la otra camina. No sueltes la larga`,`While one hand holds, the other walks. Don't let go of the long one`]),n(`4/4`,`q q hr | hr q q | q q hr | w`,`hr q q | q q hr | hr q q | w`,[`Pregunta y respuesta`,`Question and answer`],[`Una pregunta, la otra contesta: el pulso nunca se queda solo`,`One asks, the other answers: the beat is never left alone`]),n(`3/4`,`hd | q q q | hd | hd`,`q q q | hd | q q q | hd`,[`De tres en tres`,`Three at a time`],[`La larga dura el compás completo. Sostén sin apurar a la otra mano`,`The long one lasts the whole measure. Hold it without rushing the other hand`]),n(`3/4`,`qr q q | qr q q | q q q | hd`,`q qr qr | q qr qr | hd | hd`,[`El vals`,`The waltz`],[`La izquierda pisa el uno; la derecha contesta en dos y tres`,`The left steps on one; the right answers on two and three`]),n(`2/4`,`8 8 8 8 | q q | 8 8 8 8 | h`,`q q | 8 8 8 8 | q q | h`,[`Octavos sobre cuartos`,`Eighths over quarters`],[`Cada dos octavos, las manos caen juntas`,`Every two eighths, the hands land together`]),n(`4/4`,`8 8 q 8 8 q | q 8 8 q 8 8 | 8 8 8 8 q q | h h`,`q 8 8 q 8 8 | 8 8 q 8 8 q | q q 8 8 8 8 | w`,[`Los octavos cambian de mano`,`The eighths change hands`],[`Entre las dos, los octavos no paran nunca`,`Between the two of them, the eighths never stop`]),n(`2/4`,`qd 8 | qd 8 | 8 8 q | h`,`q q | q q | qd 8 | h`,[`El puntillo contra el pulso`,`The dot against the beat`],[`La otra mano toca el dos por ti: el octavo entra justo después`,`The other hand plays beat two for you: the eighth comes right after it`]),n(`2/4`,`8r 8 8r 8 | 8r 8 8r 8 | 8 8 q | h`,`q q | q q | q q | h`,[`Contratiempo`,`Off the beat`],[`Izquierda, derecha, izquierda, derecha: nunca juntas`,`Left, right, left, right: never together`]),n(`3/4`,`q q q | q q q | hd | hd`,`8r 8 8r 8 8r 8 | 8r 8 8r 8 q | q q q | hd`,[`Contratiempo en la izquierda`,`The left off the beat`],[`Ahora la derecha lleva el pulso y la izquierda entra en medio`,`Now the right keeps the beat and the left comes in between`]),n(`4/4`,`8 q 8 q q | 8 q 8 h | q q 8 q 8 | w`,`q q q q | h q q | q q q q | h h`,[`Síncopa sobre el pulso`,`Syncopation over the beat`],[`El cuarto de en medio se queda sonando cuando la izquierda toca el dos`,`The middle quarter keeps sounding while the left plays beat two`]),n(`3/4`,`q q q~ | q q q~ | q h | hd`,`q q q | hd | q q q | hd`,[`Ligar sobre el pulso`,`Tying over the beat`],[`La izquierda toca el uno; la derecha ya venía sonando`,`The left plays beat one; the right was already sounding`]),n(`2/4`,`16 16 16 16 q | q 16 16 16 16 | 16 16 16 16 16 16 16 16 | h`,`8 8 8 8 | 8 8 8 8 | q q | h`,[`Cuatro contra dos`,`Four against two`],[`Un octavo cae con la primera y el otro con la tercera`,`One eighth lands with the first note, the other with the third`]),n(`2/4`,`8 16 16 q | 8 16 16 8 16 16 | q q | h`,`q 16 16 8 | q q | 16 16 8 8 16 16 | h`,[`Las rápidas se reparten`,`Sharing the quick ones`],[`Mira hacia abajo y hacia arriba: cada compás pregunta a otra mano`,`Look up and down: each measure asks a different hand`]),n(`3/4`,`8d 16 q q | 8d 16 8d 16 q | q q q | hd`,`8 8 8 8 q | q q 8 8 | 8d 16 q q | hd`,[`El galope sobre octavos`,`The gallop over eighths`],[`La corta entra después del segundo octavo de la otra mano`,`The short note comes after the other hand's second eighth`]),n(`2/4`,`8t 8t 8t q | q 8t 8t 8t | 8t 8t 8t 8t 8t 8t | h`,`q q | q q | q q | h`,[`Tres contra uno`,`Three against one`],[`Cada tres, caen juntas. Las otras dos van solas`,`Every third note they land together. The other two are on their own`]),n(`2/4`,`q q | q 8 8 | 8 8 q | h`,`8t 8t 8t q | 8t 8t 8t q | q 8t 8t 8t | h`,[`El tres en la izquierda`,`Three in the left hand`],[`Un tiempo en tres y el siguiente en dos, en manos distintas`,`One beat in three and the next in two, in different hands`]),n(`4/4`,`qt qt qt q q | qt qt qt qt qt qt | h h | w`,`q q h | q q q q | qt qt qt h | w`,[`Tres contra dos, en grande`,`Three against two, writ large`],[`Tres de la derecha mientras la izquierda toca dos. Juntas, derecha, izquierda, derecha`,`Three in the right while the left plays two. Together, right, left, right`]),n(`2/4`,`8t 8t 8t q | 8t 8t 8t q | 8t 8t 8t 8t 8t 8t | h`,`8 8 q | 8 8 q | 8 8 8 8 | h`,[`Tres contra dos`,`Three against two`],[`Lo mismo en un solo tiempo: juntas, derecha, izquierda, derecha`,`The same inside one beat: together, right, left, right`]),n(`2/4`,`8 8 q | 8 8 q | 8 8 8 8 | h`,`8t 8t 8t q | 8t 8t 8t q | 8t 8t 8t 8t 8t 8t | h`,[`Dos contra tres`,`Two against three`],[`Al revés: juntas, izquierda, derecha, izquierda`,`The other way round: together, left, right, left`]),n(`3/4`,`8t 8t 8t 8 8 q | 8 8 8t 8t 8t q | q 8 8 8t 8t 8t | hd`,`8 8 8t 8t 8t q | 8t 8t 8t 8 8 q | q 8t 8t 8t 8 8 | hd`,[`El tres cambia de mano`,`The three changes hands`],[`Una suelta el tres y la otra lo toma, sin que el pulso se entere`,`One drops the three and the other picks it up, and the beat never notices`]),n(`6/8`,`8 8 8 qd | 8 8 8 8 8 8 | 8u 8u qd | hd`,`8u 8u qd | 8u 8u qd | 8 8 8 qd | hd`,[`Tres contra dos en 6/8`,`Three against two in 6/8`],[`Suena igual; cambia cómo se escribe: aquí el dos lleva el número`,`It sounds the same; only the writing changes: here the two gets the number`]),n(`3/4`,`q q q | q q q | 8 8 8 8 8 8 | hd`,`qd qd | qd qd | qd qd | hd`,[`El son`,`The son`],[`Tres contra dos en el compás completo, como en el huapango`,`Three against two across the whole measure, as in a Mexican huapango`]),n(`3/4`,`8t 8t 8t 8 8 q | 8 q 8 16 16 16 16 | q q q | hd`,`8 8 8t 8t 8t q | q q 8 8 | qd qd | hd`,[`Todo junto`,`Everything together`],[`El último de todos. Dos manos, dos ritmos, una sola tela`,`The very last one. Two hands, two rhythms, one cloth`])],fin:[`Quien está en el telar eres tú: dos manos, dos ritmos y una sola tela. Y abajo viene todo lo que tejiste para llegar aquí.`,`The weaver at the loom is you: two hands, two rhythms and one cloth. And below comes everything you wove to get here.`]}],ct=[62,65,67,69,72,69,67,69,67,65,64,65,62,62,60,62,69,72,74,72,74,76,77,74,72,69,67,72,69,67,69,69,74,77,76,74,72,74,72,69,67,69,72,69,67,65,64,62,62,64,65,69,67,65,64,67,65,64,62,60,62,57,62,62],lt=.65,r=class{bus=null;t0=0;k=-1;get suena(){return this.bus!==null}pos(e){return this.bus?(e.ctx.currentTime-this.t0)/lt:null}parar(e){let t=this.bus;if(!t)return;this.bus=null;let n=e.ctx.currentTime;t.gain.cancelScheduledValues(n),t.gain.setTargetAtTime(0,n,.16),setTimeout(()=>t.disconnect(),1200)}cuadro(e){let t=e.ctx.currentTime,n=lt;for(this.bus||(this.bus=e.bus(),this.bus.gain.setValueAtTime(0,t),this.bus.gain.linearRampToValueAtTime(.75,t+1.2),this.t0=t+.15,this.k=-1);this.t0+(this.k+1)*n*2<t+.3;){this.k++;let r=this.t0+this.k*n*2;r<t-.02||(e.maquina(r,this.bus),e.lanzar(r+n*.4,n*1.5,this.k%2?-1:1,this.bus))}}},dt=`#2b1710`,ft=`#1f6b5a`,pt=`#a3324a`,mt=class{caja=document.createElement(`div`);cv=document.createElement(`canvas`);guia=document.createElement(`i`);hilos=[document.createElement(`i`),document.createElement(`i`)];renglones=[{voz:0,y:66,r:8.6,tecla:``}];W=1e3;H=118;filas=1;constructor(){this.caja.className=`papel`,this.guia.className=`guia`;for(let e of this.hilos)e.className=`corre`;this.caja.append(this.cv,...this.hilos,this.guia),this.cv.setAttribute(`role`,`img`)}cambia(e,t){return t>0&&e.medidas[t]!==e.medidas[t-1]}sitio(e,t){let n=e.compases.length/this.filas,r=Math.floor(t/n),i=this.renglones.length>1?r?44:88:r?14:58,a=t=>34+(this.cambia(e,t)?e.compuesto?40:30:0),o=this.W-i-12,s=0,c=t=>e.medidas[t]*(n<4||e.otra?1:e.compases[t].some(e=>e.fig===`16`)?1.3:e.compuesto&&e.compases.length>4&&e.compases[t].length===1?.6:1);for(let e=r*n;e<(r+1)*n;e++)o-=a(e),s+=c(e);let l=i;for(let e=r*n;e<t;e++)l+=a(e)+c(e)*o/s;return{f:r,x:l,w:a(t)+c(t)*o/s,x0:l+a(t)-7}}equis(e,t,n){let r=this.sitio(e,t);return r.x0+(r.w-(r.x0-r.x)-7)*(n/e.medidas[t])}mover(e,t,n=0){if(this.guia.style.opacity=t===null?`0`:`1`,t===null)return;let r=this.sitio(e,t);this.guia.style.left=`${this.equis(e,t,n)/this.W*100}%`,this.guia.style.top=`${(r.f*this.H+8)/(this.H*this.filas)*100}%`,this.guia.style.height=`${(this.H-16)/(this.H*this.filas)*100}%`}letrero={x:0,y:-1};correr(e,t,n,r=0,i=0){let a=this.hilos[t];if(a.style.opacity=n===null?`0`:`1`,n===null)return;let o=this.renglones.find(e=>e.voz===t)?.y??66,s=0;for(;n+s<e.compases.length-1&&i>e.medidas[n+s]+1e-5;s++)i-=e.medidas[n+s];let c=this.sitio(e,n+s),l=(this.sitio(e,n).f===c.f?this.equis(e,n,r):this.equis(e,n+s,0))-7;a.style.left=`${l/this.W*100}%`,a.style.width=`${Math.max(6,this.equis(e,n+s,i)-l)/this.W*100}%`,a.style.top=`${(c.f*this.H+o+20.5)/(this.H*this.filas)*100}%`,a.style.height=`${7/(this.H*this.filas)*100}%`}pintar(e,t){if(t.otra){let n=e.tresillos?12:0,r=62+n;this.H=204+n*2,this.renglones=[{voz:t.arriba,y:r,r:8.2,tecla:t.teclas[0]},{voz:+!t.arriba,y:r+90+n,r:8.2,tecla:t.teclas[1]}]}else this.H=t.mano?142:118,this.renglones=[{voz:0,y:66,r:8.6,tecla:``}];let n=innerWidth/innerHeight<1.15,r=t.otra?!1:e.compases.length>4||(e.tercios?e.vuelta>12||e.compuesto&&e.compases.flat().some(t=>t.fig===`16`||e.vuelta===12&&t.fig[0]===`8`)||e.vuelta===12&&e.compases.flat().some(e=>e.fig===`16`||e.fig===`qt`):e.compases.flat().some(e=>e.dur<.5));this.filas=(n?2:1)*(r?2:1),this.W=t.otra?n?640:1240:n?560:r?e.compuesto&&e.compases.length>4&&e.compases.flat().some(e=>e.fig===`16`)?1400:1240:1e3,e.tresillos&&!t.otra&&(this.H+=12,this.renglones[0].y+=12);let i=this.H,a=this.cv.getContext(`2d`);this.cv.width=this.W*2,this.cv.height=i*this.filas*2,a.scale(2,2);let o=e.compases.length,s=this.renglones,c=s.length>1;a.lineCap=`round`,a.textAlign=`center`,e.compases.forEach((n,r)=>{let l=this.sitio(e,r),u=l.f*i,d=!(r%(o/this.filas)),f=t.compas(r);r===t.actual&&(a.fillStyle=`rgba(176,122,36,.2)`,a.fillRect(l.x+2,u+7,l.w-4,i-14)),f&&(a.fillStyle=f===`bien`?`rgba(31,107,90,.15)`:`rgba(163,50,74,.13)`,a.fillRect(l.x+2,u+7,l.w-4,i-14)),a.strokeStyle=dt;for(let e of s){let t=u+e.y;a.lineWidth=1.5,a.beginPath(),a.moveTo(d?c?34:10:l.x,t),a.lineTo(l.x+l.w,t),a.stroke()}let p=u+s[0].y-s[0].r*2.56,m=u+s[s.length-1].y+s[s.length-1].r*2.56;if(a.lineWidth=r===o-1?5:1.8,a.beginPath(),a.moveTo(l.x+l.w-(r===o-1?2:0),p),a.lineTo(l.x+l.w-(r===o-1?2:0),m),a.stroke(),r===o-1&&(a.lineWidth=1.5,a.beginPath(),a.moveTo(l.x+l.w-8,p),a.lineTo(l.x+l.w-8,m),a.stroke()),c&&d){a.lineWidth=2.4,a.beginPath(),a.moveTo(34,p),a.lineTo(34,m),a.stroke();for(let e of s){let n=u+e.y;a.globalAlpha=t.sola===+!e.voz?.35:1,a.fillStyle=e===s[0]?`#8a4a12`:`#22406f`,a.beginPath(),a.roundRect(6,n-11,22,22,4),a.fill(),a.fillStyle=`#f3e3bd`,a.font=`700 16px "Alegreya Sans", sans-serif`,a.fillText(e.tecla,17,n+5.5),a.globalAlpha=1}}if(!r||this.cambia(e,r))for(let t of s){let n=u+t.y,i=r?l.x+(e.compuesto?27:23):c?62:34;a.fillStyle=dt,a.font=`400 30px "Young Serif", serif`,a.fillText(String(e.medidas[r]*(e.compuesto?3:1)),i,n-2),a.fillText(e.compuesto?`8`:`4`,i,n+23)}let h=t.motivo(r);if(h)a.fillStyle=pt,a.font=`700 16px "Alegreya Sans", sans-serif`,a.fillText(h,l.x+l.w/2,u+i-12,l.w-12);else if(t.ayuda){a.fillStyle=`rgba(70,38,22,.72)`,a.font=`700 15px "Alegreya Sans", sans-serif`;for(let t=0;t<e.medidas[r];t++)a.fillText(String(t+1),this.equis(e,r,t),u+i-12)}}),this.letrero={x:0,y:-1};for(let n of s)a.globalAlpha=t.sola===+!n.voz?.3:1,(n.voz?t.otra:e.compases).forEach((r,o)=>r.forEach((s,c)=>this.nota(a,e,o,c,s,r,this.sitio(e,o).f*i+n.y,n,t)));a.globalAlpha=1}arco(e,t,n,r){let i=Math.min(11,6+(n-t)*.05);e.beginPath(),e.moveTo(t,r),e.bezierCurveTo(t+(n-t)*.25,r+i,n-(n-t)*.25,r+i,n,r),e.bezierCurveTo(n-(n-t)*.25,r+i-3.6,t+(n-t)*.25,r+i-3.6,t,r),e.fill()}tresillo(e,t,n,r,i,a){let o=this.equis(t,n,r[0].en)+a*1.02,s=this.equis(t,n,r[r.length-1].en)+a*1.02,c=(o+s)/2,l=i-a*5-9;if(e.fillStyle=e.strokeStyle=dt,e.font=`italic 700 16px "Alegreya Sans", sans-serif`,e.textAlign=`center`,e.fillText(r[0].fig.includes(`u`)?`2`:`3`,c,l+5),!r.every(e=>e.fig===`8t`||e.fig===`8u`)){e.lineWidth=1.5,e.beginPath();for(let[t,n]of[[o-9,1],[s+9,-1]])e.moveTo(t,l+5),e.lineTo(t,l),e.lineTo(c-n*9,l);e.stroke()}}nota(e,t,n,r,i,a,o,s,c){let l=s.r,u=c.marca(s.voz,n,r),d=u===`bien`||u===`va`?ft:u===`mal`?pt:dt,f=this.equis(t,n,i.en);if(i.grupo&&this.tresillo(e,t,n,a.slice(r,r+i.grupo),o,l),e.fillStyle=e.strokeStyle=d,!i.suena&&!i.viene){let s=i.fig.replace(/[tdu]/,``);i.fig.includes(`d`)&&(e.beginPath(),e.arc(f+l*4,o-l*.6,l*.3,0,7),e.fill()),function(e,t,n,r,i){if(t===`wr`)e.fillRect(n-i*1.5,r,i*3,i*1.05);else if(t===`hr`)e.fillRect(n-i*1.5,r-i*1.05,i*3,i*1.05);else{if(e.save(),e.translate(n,r),e.scale(i,i),t===`16r`){e.lineWidth=.28;for(let[t,n]of[[.12,-.9],[-.22,.25]])e.beginPath(),e.arc(-.62+t,n,.44,0,7),e.fill(),e.beginPath(),e.moveTo(-.72+t,n+.26),e.quadraticCurveTo(.2+t,n+.5,.72+t,n-.3),e.stroke();e.beginPath(),e.moveTo(.86,-1.24),e.lineTo(-.25,2.3),e.stroke()}else t===`8r`?(e.beginPath(),e.arc(-.55,-.9,.5,0,7),e.fill(),e.lineWidth=.3,e.beginPath(),e.moveTo(-.7,-.62),e.quadraticCurveTo(.35,-.35,.85,-1.2),e.lineTo(-.1,1.9),e.stroke()):(e.beginPath(),e.moveTo(-.55,-2.7),e.lineTo(.75,-1.05),e.bezierCurveTo(.05,-.35,.1,.1,.95,1.05),e.bezierCurveTo(0,.75,-.5,1.3,.3,2.35),e.bezierCurveTo(-1.35,1.5,-1.05,.25,.1,.5),e.lineTo(-.8,-.65),e.bezierCurveTo(-.05,-1.35,-.05,-1.9,-.55,-2.7),e.fill());e.restore()}}(e,s,i.fig===`wr`?(this.equis(t,n,0)+this.equis(t,n,t.medidas[n]-1))/2:f+(s===`hr`?l*1.5:0)+(a[r-1]?.fig===`8`?l*.9:0),o,l);return}let p=i.fig;if(function(e,t,n,r,i,a){e.save(),e.translate(t,n),a||e.rotate(-.38),e.beginPath(),e.ellipse(0,0,r*(a?1.5:1.18),r*.84,0,0,7),i?(a?e.ellipse(0,0,r*.62,r*.66,.5,0,7,!0):e.ellipse(0,0,r*.92,r*.38,0,0,7,!0),e.fill(`evenodd`)):e.fill(),e.restore()}(e,f,o,l,p[0]===`w`||p[0]===`h`,p[0]===`w`),p.includes(`d`)&&(e.beginPath(),e.arc(f+l*(p[0]===`w`?2.4:2.1),o-l*.7,l*.3,0,7),e.fill()),p[0]!==`w`&&(e.lineWidth=l*.26,e.beginPath(),e.moveTo(f+l*1.02,o-l*.3),e.lineTo(f+l*1.02,o-l*5),e.stroke()),c.mano&&i.suena){let t=c.mano(n,r);e.save(),e.fillStyle=t.izq?`#22406f`:`#8a4a12`,e.beginPath(),e.roundRect(f-9,o+33,18,18,4),e.fill(),e.fillStyle=`#fbf1d6`,e.font=`700 14px "Alegreya Sans", sans-serif`,e.textAlign=`center`,e.fillText(t.tecla,f,o+46.5),e.restore()}let m=e=>e.fig[0]===`8`||e.fig[0]===`1`;if(m(i)){let s=Math.floor(i.en),c=e=>!!a[e]&&(a[e].suena||!!a[e].viene)&&m(a[e])&&Math.floor(a[e].en)===s,u=e=>c(e)&&a[e].fig[0]===`1`,d=(t,n,r)=>{e.fillStyle=dt,e.fillRect(t+l*.9,o-l*(5.1-r*1.15),n-t+l*.25,l*.72)};if(c(r+1)){let e=this.equis(t,n,a[r+1].en);d(f,e,0),u(r)&&u(r+1)&&d(f,e,1)}if(u(r)&&!u(r-1)&&!u(r+1)&&(c(r-1)?d(f-l*1.5,f,1):c(r+1)&&d(f,f+l*1.5,1)),!c(r-1)&&!c(r+1))for(let t=0;t<(p[0]===`1`?2:1);t++){let n=o-l*(5-t*1.2),r=f+l*1.02;e.beginPath(),e.moveTo(r,n),e.bezierCurveTo(r+l*.2,n+l*1.4,r+l*1.9,n+l*1.7,r+l*1.1,n+l*3.5),e.bezierCurveTo(r+l*1.4,n+l*2.2,r+l*.5,n+l*1.7,r,n+l*1.5),e.fill()}}if(i.liga){let i=a[r+1]?n:n+1,s=this.equis(t,i,a[r+1]?.en??0),c=this.sitio(t,n),u=this.sitio(t,i),p=o+l*1.15;e.fillStyle=d,c.f===u.f?this.arco(e,f+l*.35,s-l*.35,p):(this.arco(e,f+l*.35,c.x+c.w-4,p),this.arco(e,u.x+4,s-l*.35,p+(u.f-c.f)*this.H))}if(i.viene)return;let h=t.compases.length,g=[];for(let e=n,r=i.en,a=i.son;a>1e-5&&e<h;e++){let n=Math.min(a,t.medidas[e]-r),i=this.sitio(t,e),o=this.equis(t,e,r+n),s=g[g.length-1];a-=n,s&&s.f===i.f?s.x1=o:g.push({f:i.f,x0:this.equis(t,e,r)-5,x1:o}),r=0}let _=g[0].x1,v=g.length-1;if((i.corta||c.ayuda&&(i.son>=2||i.ata>0||i.sincopa>0))&&!u){if(e.save(),e.fillStyle=`#8a4a12`,e.font=`700 15px "Alegreya Sans", sans-serif`,e.textAlign=`left`,i.dur>=2)e.fillText(c.sosten,f+l*(p.includes(`d`)?2.9:1.9),o-l*1.9);else{e.textAlign=`center`;let n=e.measureText(c.sosten).width,r=this.letrero,i=Math.max(f+10,(f+Math.min(_,f+90))/2,r.y===o?r.x+n/2+5:0);this.letrero={x:i+n/2,y:o},e.fillText(c.sosten,i,o-l*5-(t.tresillos?20:7))}e.restore()}(c.ayuda||u||i.corta)&&g.forEach((t,n)=>{let r=o+(t.f-g[0].f)*this.H,a=t.x1-(n<v?0:i.corta?11:15);e.lineWidth=5,e.strokeStyle=u===`bien`?ft:u===`mal`?pt:`rgba(120,72,34,.38)`,e.beginPath(),e.moveTo(t.x0,r+24),e.lineTo(Math.max(t.x0+5,a),r+24),e.stroke(),i.corta&&n===v&&(e.lineWidth=3,u||(e.strokeStyle=`#8a4a12`),e.beginPath(),e.moveTo(a+2,r+16),e.lineTo(a+2,r+31),e.stroke())})}},ht=1e3,gt=1001,_t=1002,vt=1003,yt=1004,bt=1005,xt=1006,St=1007,Ct=1008,wt=1009,Tt=1010,Et=1011,en=1012,tn=1013,nn=1014,rn=1015,an=1016,on=1017,sn=1018,cn=1020,ln=35902,un=35899,dn=1021,fn=1022,pn=1023,mn=1026,hn=1027,gn=1028,_n=1029,vn=1030,yn=1031,bn=1033,xn=33776,Sn=33777,Cn=33778,wn=33779,Tn=35840,En=35841,er=35842,tr=35843,nr=36196,rr=37492,ir=37496,ar=37488,or=37489,sr=37490,cr=37491,lr=37808,ur=37809,dr=37810,fr=37811,pr=37812,mr=37813,hr=37814,gr=37815,_r=37816,vr=37817,yr=37818,br=37819,xr=37820,Sr=37821,Cr=36492,wr=36494,Tr=36495,Er=36283,ei=36284,ti=36285,ni=36286,ri=2300,ii=2301,ai=2302,oi=2303,si=2400,ci=2401,li=2402,ui=3200,di=`srgb`,fi=`srgb-linear`,pi=`linear`,mi=`srgb`,hi=7680,gi=35044,_i=2e3;function vi(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var yi={};function bi(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function xi(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=xi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=xi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Si(...e){let t=e.join(` `);t in yi||(yi[t]=!0,B(...e))}var Ci={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},wi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Ti=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Ei=1234567,ea=Math.PI/180,ta=180/Math.PI;function na(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Ti[e&255]+Ti[e>>8&255]+Ti[e>>16&255]+Ti[e>>24&255]+`-`+Ti[t&255]+Ti[t>>8&255]+`-`+Ti[t>>16&15|64]+Ti[t>>24&255]+`-`+Ti[n&63|128]+Ti[n>>8&255]+`-`+Ti[n>>16&255]+Ti[n>>24&255]+Ti[r&255]+Ti[r>>8&255]+Ti[r>>16&255]+Ti[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function ra(e,t){return(e%t+t)%t}function ia(e,t,n){return(1-n)*e+n*t}function aa(e){return 2**Math.floor(Math.log2(e))}function oa(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function sa(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=oa(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ca(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=oa(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var la={DEG2RAD:ea,RAD2DEG:ta,generateUUID:na,clamp:H,euclideanModulo:ra,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:ia,damp:function(e,t,n,r){return ia(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(ra(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(Ei=e);let t=Ei+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*ea},radToDeg:function(e){return e*ta},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:aa,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:ca,denormalize:sa},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ua=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fa.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fa.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return da.copy(this).projectOnVector(e),this.sub(da)}reflect(e){return this.sub(da.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},da=new W,fa=new ua,G=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Si(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pa.makeScale(e,t)),this}rotate(e){return Si(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pa.makeRotation(-e)),this}translate(e,t){return Si(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pa=new G,ma=new G().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ha=new G().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),ga=function(){let e={enabled:!0,workingColorSpace:fi,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_a(e.r),e.g=_a(e.g),e.b=_a(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=va(e.r),e.g=va(e.g),e.b=va(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?pi:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[fi]:{primaries:t,whitePoint:r,transfer:pi,toXYZ:ma,fromXYZ:ha,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:di},outputColorSpaceConfig:{drawingBufferColorSpace:di}},[di]:{primaries:t,whitePoint:r,transfer:mi,toXYZ:ma,fromXYZ:ha,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:di}}}),e}();function _a(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function va(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ya,ba=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ya===void 0&&(ya=vi(`canvas`)),ya.width=e.width,ya.height=e.height;let t=ya.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ya}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=vi(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_a(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_a(t[e]/255)*255):t[e]=_a(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xa=0,Sa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xa++}),this.uuid=na(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ca(r[t].image)):e.push(Ca(r[t]))}else e=Ca(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ca(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ba.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var wa=0,Ta=new W,Ea=class e extends wi{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=gt,i=gt,a=xt,o=Ct,s=pn,c=wt,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wa++}),this.uuid=na(),this.name=``,this.source=new Sa(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new G,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ta).x}get height(){return this.source.getSize(Ta).y}get depth(){return this.source.getSize(Ta).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ht:e.x-=Math.floor(e.x);break;case gt:e.x=e.x<0?0:1;break;case _t:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case ht:e.y-=Math.floor(e.y);break;case gt:e.y=e.y<0?0:1;break;case _t:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ea.DEFAULT_IMAGE=null,Ea.DEFAULT_MAPPING=300,Ea.DEFAULT_ANISOTROPY=1;var eo=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=H(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},to=class extends wi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new eo(0,0,e,t),this.scissorTest=!1,this.viewport=new eo(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Ea({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sa(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},no=class extends to{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ro=class extends Ea{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vt,this.minFilter=vt,this.wrapR=gt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},io=class extends Ea{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vt,this.minFilter=vt,this.wrapR=gt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},ao=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/oo.setFromMatrixColumn(e,0).length(),i=1/oo.setFromMatrixColumn(e,1).length(),a=1/oo.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(co,e,lo)}lookAt(e,t,n){let r=this.elements;return po.subVectors(e,t),po.lengthSq()===0&&(po.z=1),po.normalize(),uo.crossVectors(n,po),uo.lengthSq()===0&&(Math.abs(n.z)===1?po.x+=1e-4:po.z+=1e-4,po.normalize(),uo.crossVectors(n,po)),uo.normalize(),fo.crossVectors(po,uo),r[0]=uo.x,r[4]=fo.x,r[8]=po.x,r[1]=uo.y,r[5]=fo.y,r[9]=po.y,r[2]=uo.z,r[6]=fo.z,r[10]=po.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*ee+c*re,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*ee+f*re,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*ee+g*re,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*ee+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=oo.set(r[0],r[1],r[2]).length(),o=oo.set(r[4],r[5],r[6]).length(),s=oo.set(r[8],r[9],r[10]).length();i<0&&(a=-a),so.copy(this);let c=1/a,l=1/o,u=1/s;return so.elements[0]*=c,so.elements[1]*=c,so.elements[2]*=c,so.elements[4]*=l,so.elements[5]*=l,so.elements[6]*=l,so.elements[8]*=u,so.elements[9]*=u,so.elements[10]*=u,t.setFromRotationMatrix(so),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=_i,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=_i,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},oo=new W,so=new ao,co=new W(0,0,0),lo=new W(1,1,1),uo=new W,fo=new W,po=new W,mo=new ao,ho=new ua,go=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return mo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(mo,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ho.setFromEuler(this),this.setFromQuaternion(ho,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};go.DEFAULT_ORDER=`XYZ`;var _o=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},vo=0,yo=new W,bo=new ua,xo=new ao,So=new W,Co=new W,wo=new W,To=new ua,Eo=new W(1,0,0),es=new W(0,1,0),ts=new W(0,0,1),ns={type:`added`},rs={type:`removed`},is={type:`childadded`,child:null},as={type:`childremoved`,child:null},os=!0,ss=!0,cs=class e extends wi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vo++}),this.uuid=na(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new go,r=new ua,i=new W(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ao},normalMatrix:{value:new G}}),this.matrix=new ao,this.matrixWorld=new ao,this.matrixAutoUpdate=os,this.matrixWorldAutoUpdate=ss,this.matrixWorldNeedsUpdate=!1,this.layers=new _o,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return bo.setFromAxisAngle(e,t),this.quaternion.multiply(bo),this}rotateOnWorldAxis(e,t){return bo.setFromAxisAngle(e,t),this.quaternion.premultiply(bo),this}rotateX(e){return this.rotateOnAxis(Eo,e)}rotateY(e){return this.rotateOnAxis(es,e)}rotateZ(e){return this.rotateOnAxis(ts,e)}translateOnAxis(e,t){return yo.copy(e).applyQuaternion(this.quaternion),this.position.add(yo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Eo,e)}translateY(e){return this.translateOnAxis(es,e)}translateZ(e){return this.translateOnAxis(ts,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(xo.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?So.copy(e):So.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Co.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xo.lookAt(Co,So,this.up):xo.lookAt(So,Co,this.up),this.quaternion.setFromRotationMatrix(xo),r&&(xo.extractRotation(r.matrixWorld),bo.setFromRotationMatrix(xo),this.quaternion.premultiply(bo.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?V(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ns),is.child=e,this.dispatchEvent(is),is.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(rs),as.child=e,this.dispatchEvent(as),as.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),xo.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),xo.multiply(e.parent.matrixWorld)),e.applyMatrix4(xo),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ns),is.child=e,this.dispatchEvent(is),is.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Co,e,wo),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Co,To,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Si(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),os}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Si(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),os=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Si(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ss}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Si(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ss=e}};cs.DEFAULT_UP=new W(0,1,0);var ls=class extends cs{constructor(){super(),this.isGroup=!0,this.type=`Group`}},us={type:`move`},ds=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ls,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ls,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ls,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(us)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ls;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},fs={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ps={h:0,s:0,l:0},ms={h:0,s:0,l:0};function hs(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=di){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ga.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ga.workingColorSpace){return this.r=e,this.g=t,this.b=n,ga.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ga.workingColorSpace){if(e=ra(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=hs(i,r,e+1/3),this.g=hs(i,r,e),this.b=hs(i,r,e-1/3)}return ga.colorSpaceToWorking(this,r),this}setStyle(e,t=di){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=di){let n=fs[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_a(e.r),this.g=_a(e.g),this.b=_a(e.b),this}copyLinearToSRGB(e){return this.r=va(e.r),this.g=va(e.g),this.b=va(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=di){return ga.workingToColorSpace(gs.copy(this),e),Math.round(H(gs.r*255,0,255))*65536+Math.round(H(gs.g*255,0,255))*256+Math.round(H(gs.b*255,0,255))}getHexString(e=di){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ga.workingColorSpace){ga.workingToColorSpace(gs.copy(this),t);let n=gs.r,r=gs.g,i=gs.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ga.workingColorSpace){return ga.workingToColorSpace(gs.copy(this),t),e.r=gs.r,e.g=gs.g,e.b=gs.b,e}getStyle(e=di){ga.workingToColorSpace(gs.copy(this),e);let t=gs.r,n=gs.g,r=gs.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ps),this.setHSL(ps.h+e,ps.s+t,ps.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ps),e.getHSL(ms),ps.s===0&&(ps.h=ms.h),ms.s===0&&(ms.h=ps.h);let n=ia(ps.h,ms.h,t),r=ia(ps.s,ms.s,t),i=ia(ps.l,ms.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gs=new K;K.NAMES=fs;var _s=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new K(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},vs=class extends cs{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new go,this.environmentIntensity=1,this.environmentRotation=new go,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ys=new W,bs=new W,xs=new W,Ss=new W,Cs=new W,ws=new W,Ts=new W,Es=new W,ec=new W,tc=new W,nc=new eo,rc=new eo,ic=new eo,ac=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ys.subVectors(e,t),r.cross(ys);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ys.subVectors(r,t),bs.subVectors(n,t),xs.subVectors(e,t);let a=ys.dot(ys),o=ys.dot(bs),s=ys.dot(xs),c=bs.dot(bs),l=bs.dot(xs),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Ss)!==null&&Ss.x>=0&&Ss.y>=0&&Ss.x+Ss.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Ss)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Ss.x),s.addScaledVector(a,Ss.y),s.addScaledVector(o,Ss.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return nc.setScalar(0),rc.setScalar(0),ic.setScalar(0),nc.fromBufferAttribute(e,t),rc.fromBufferAttribute(e,n),ic.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(nc,i.x),a.addScaledVector(rc,i.y),a.addScaledVector(ic,i.z),a}static isFrontFacing(e,t,n,r){return ys.subVectors(n,t),bs.subVectors(e,t),ys.cross(bs).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ys.subVectors(this.c,this.b),bs.subVectors(this.a,this.b),ys.cross(bs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Cs.subVectors(r,n),ws.subVectors(i,n),Es.subVectors(e,n);let s=Cs.dot(Es),c=ws.dot(Es);if(s<=0&&c<=0)return t.copy(n);ec.subVectors(e,r);let l=Cs.dot(ec),u=ws.dot(ec);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Cs,a);tc.subVectors(e,i);let f=Cs.dot(tc),p=ws.dot(tc);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ws,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ts.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ts,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Cs,a).addScaledVector(ws,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oc=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(cc.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(cc.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=cc.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,cc):cc.fromBufferAttribute(r,t),cc.applyMatrix4(e.matrixWorld),this.expandByPoint(cc);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),lc.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),lc.copy(e.boundingBox)),lc.applyMatrix4(e.matrixWorld),this.union(lc)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,cc),cc.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(gc),_c.subVectors(this.max,gc),uc.subVectors(e.a,gc),dc.subVectors(e.b,gc),fc.subVectors(e.c,gc),!xc(bc,uc,dc,fc,_c)))return!1;pc.subVectors(dc,uc),mc.subVectors(fc,dc),hc.subVectors(uc,fc);let t=[0,-pc.z,pc.y,0,-mc.z,mc.y,0,-hc.z,hc.y,pc.z,0,-pc.x,mc.z,0,-mc.x,hc.z,0,-hc.x,-pc.y,pc.x,0,-mc.y,mc.x,0,-hc.y,hc.x,0];return xc(t,uc,dc,fc,_c)?(vc.crossVectors(pc,mc),t=[vc.x,vc.y,vc.z],xc(t,uc,dc,fc,_c)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,cc).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(cc).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(sc[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),sc[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),sc[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),sc[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),sc[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),sc[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),sc[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),sc[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(sc)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},sc=[new W,new W,new W,new W,new W,new W,new W,new W],cc=new W,lc=new oc,uc=new W,dc=new W,fc=new W,pc=new W,mc=new W,hc=new W,gc=new W,_c=new W,vc=new W,yc=new W,bc=[1,0,0,0,1,0,0,0,1];function xc(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){yc.fromArray(e,a);let o=i.x*Math.abs(yc.x)+i.y*Math.abs(yc.y)+i.z*Math.abs(yc.z),s=t.dot(yc),c=n.dot(yc),l=r.dot(yc);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Sc=new W,Cc=new U,wc=0,Tc=class extends wi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wc++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=gi,this.updateRanges=[],this.gpuType=rn,this.version=0,this._normalizationScale=e===void 0?void 0:oa(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Cc.fromBufferAttribute(this,t),Cc.applyMatrix3(e),this.setXY(t,Cc.x,Cc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.applyMatrix3(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.applyMatrix4(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.applyNormalMatrix(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.transformDirection(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?sa(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ca(e,this.array):Math.round(e*t)}},Ec=class extends Tc{constructor(e,t,n){super(new Uint16Array(e),t,n)}},el=class extends Tc{constructor(e,t,n){super(new Uint32Array(e),t,n)}},q=class extends Tc{constructor(e,t,n){super(new Float32Array(e),t,n)}},tl=new oc,nl=new W,rl=new W,il=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?tl.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;nl.subVectors(e,this.center);let t=nl.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(nl,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(rl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(nl.copy(e.center).add(rl)),this.expandByPoint(nl.copy(e.center).sub(rl)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},al=0,ol=new ao,sl=new cs,cl=new W,ll=new oc,ul=new oc,dl=new W,fl=new W,pl=new W,ml=class e extends wi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:al++}),this.uuid=na(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?el:Ec)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new G().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ol.makeRotationFromQuaternion(e),this.applyMatrix4(ol),this}rotateX(e){return ol.makeRotationX(e),this.applyMatrix4(ol),this}rotateY(e){return ol.makeRotationY(e),this.applyMatrix4(ol),this}rotateZ(e){return ol.makeRotationZ(e),this.applyMatrix4(ol),this}translate(e,t,n){return ol.makeTranslation(e,t,n),this.applyMatrix4(ol),this}scale(e,t,n){return ol.makeScale(e,t,n),this.applyMatrix4(ol),this}lookAt(e){return sl.lookAt(e),sl.updateMatrix(),this.applyMatrix4(sl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cl).negate(),this.translate(cl.x,cl.y,cl.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new q(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oc);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ll.setFromBufferAttribute(n),this.morphTargetsRelative?(fl.addVectors(this.boundingBox.min,ll.min),pl.addVectors(this.boundingBox.max,ll.max),this.boundingBox.expandByPoint(fl),this.boundingBox.expandByPoint(pl)):(this.boundingBox.expandByPoint(ll.min),this.boundingBox.expandByPoint(ll.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new il);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(ll.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ul.setFromBufferAttribute(n),this.morphTargetsRelative?(fl.addVectors(ll.min,ul.min),pl.addVectors(ll.max,ul.max),ll.expandByPoint(fl),ll.expandByPoint(pl)):(ll.expandByPoint(ul.min),ll.expandByPoint(ul.max))}ll.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)dl.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(dl));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)dl.fromBufferAttribute(a,t),o&&(cl.fromBufferAttribute(e,t),dl.add(cl)),r=Math.max(r,n.distanceToSquared(dl))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Tc(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Tc(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)dl.fromBufferAttribute(e,t),dl.normalize(),e.setXYZ(t,dl.x,dl.y,dl.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Tc(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},hl=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=gi,this.updateRanges=[],this.version=0,this.uuid=na()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function gl(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=na()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var _l=new W,vl=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:oa(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)_l.fromBufferAttribute(this,t),_l.applyMatrix4(e),this.setXYZ(t,_l.x,_l.y,_l.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_l.fromBufferAttribute(this,t),_l.applyNormalMatrix(e),this.setXYZ(t,_l.x,_l.y,_l.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_l.fromBufferAttribute(this,t),_l.transformDirection(e),this.setXYZ(t,_l.x,_l.y,_l.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){bi(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Tc(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){bi(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?sa(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ca(e,this.data.array):Math.round(e*t)}},yl=new W,bl=new W,xl=new G,Sl=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=yl.subVectors(n,t).cross(bl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(yl),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xl.getNormalMatrix(e),r=this.coplanarPoint(yl).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Cl=0,wl=class extends wi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cl++}),this.uuid=na(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=hi,this.stencilZFail=hi,this.stencilZPass=hi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Sl().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Tl=class extends wl{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},El,eu=new W,tu=new W,nu=new W,ru=new U,iu=new U,au=new ao,ou=new W,su=new W,cu=new W,lu=new U,uu=new U,du=new U,fu=class extends cs{constructor(e=new Tl){if(super(),this.isSprite=!0,this.type=`Sprite`,El===void 0){El=new ml;let e=new hl(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);El.setIndex([0,1,2,0,2,3]),El.setAttribute(`position`,new vl(e,3,0,!1)),El.setAttribute(`uv`,new vl(e,2,3,!1))}this.geometry=El,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&V(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),tu.setFromMatrixScale(this.matrixWorld),au.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),nu.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&tu.multiplyScalar(-nu.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;pu(ou.set(-.5,-.5,0),nu,a,tu,r,i),pu(su.set(.5,-.5,0),nu,a,tu,r,i),pu(cu.set(.5,.5,0),nu,a,tu,r,i),lu.set(0,0),uu.set(1,0),du.set(1,1);let o=e.ray.intersectTriangle(ou,su,cu,!1,eu);if(o===null&&(pu(su.set(-.5,.5,0),nu,a,tu,r,i),uu.set(0,1),(o=e.ray.intersectTriangle(ou,cu,su,!1,eu))===null))return;let s=e.ray.origin.distanceTo(eu);s<e.near||s>e.far||t.push({distance:s,point:eu.clone(),uv:ac.getInterpolation(eu,ou,su,cu,lu,uu,du,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function pu(e,t,n,r,i,a){ru.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?iu.copy(ru):(iu.x=a*ru.x-i*ru.y,iu.y=i*ru.x+a*ru.y),e.copy(t),e.x+=iu.x,e.y+=iu.y,e.applyMatrix4(au)}var mu=new W,hu=new W,gu=new W,_u=new W,vu=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,mu)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=mu.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(mu.copy(this.origin).addScaledVector(this.direction,t),mu.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){hu.copy(e).add(t).multiplyScalar(.5),gu.copy(t).sub(e).normalize(),_u.copy(this.origin).sub(hu);let i=e.distanceTo(t)*.5,a=-this.direction.dot(gu),o=_u.dot(this.direction),s=-_u.dot(gu),c=_u.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(hu).addScaledVector(gu,d),f}intersectSphere(e,t){if(e.radius<0)return null;mu.subVectors(e.center,this.origin);let n=mu.dot(this.direction),r=mu.dot(mu)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,mu)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let te=S/w,ne=C/w,re=1/w,ie=T-te*D,ae=E-ne*D,oe=O-te*A,se=k-ne*A,ce=j-te*M,N=ee-ne*M,le=ce*se-N*oe,P=ie*N-ae*ce,F=oe*ae-se*ie;if(r){if(le<0||P<0||F<0)return null}else if((le<0||P<0||F<0)&&(le>0||P>0||F>0))return null;let ue=le+P+F;if(ue===0)return null;let de=re*(le*D+P*A+F*M);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yu=class extends wl{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new go,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bu=new ao,xu=new vu,Su=new il,Cu=new W,wu=new W,Tu=new W,Eu=new W,ed=new W,td=new W,nd=new W,rd=new U,id=new U,ad=new U,od=new eo,sd=new eo,cd=new W,ld=new W,ud=class extends cs{constructor(e=new ml,t=new yu){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){sd.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(od.fromBufferAttribute(a[e],t),o?sd.addScaledVector(od,r):sd.addScaledVector(od.sub(n),r))}n.add(sd)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Su.copy(n.boundingSphere),Su.applyMatrix4(i),xu.copy(e.ray).recast(e.near),Su.containsPoint(xu.origin)===!1&&(xu.intersectSphere(Su,Cu)===null||xu.origin.distanceToSquared(Cu)>(e.far-e.near)**2)||(bu.copy(i).invert(),xu.copy(e.ray).applyMatrix4(bu),(n.boundingBox===null||xu.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,xu)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=dd(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=dd(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=dd(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=dd(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function dd(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,wu),e.getVertexAttribute(`position`,c,Tu),e.getVertexAttribute(`position`,l,Eu);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;ld.copy(s),ld.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(ld);return c<n.near||c>n.far?null:{distance:c,point:ld.clone(),object:e}}(e,t,n,r,wu,Tu,Eu,cd);if(u){let t=new W;ac.getBarycoord(cd,wu,Tu,Eu,t),i&&(e.getVertexAttribute(`uv`,s,rd),e.getVertexAttribute(`uv`,c,id),e.getVertexAttribute(`uv`,l,ad),u.uv=new U().addScaledVector(rd,t.x).addScaledVector(id,t.y).addScaledVector(ad,t.z)),a&&(e.getVertexAttribute(`uv1`,s,rd),e.getVertexAttribute(`uv1`,c,id),e.getVertexAttribute(`uv1`,l,ad),u.uv1=new U().addScaledVector(rd,t.x).addScaledVector(id,t.y).addScaledVector(ad,t.z)),o&&(e.getVertexAttribute(`normal`,s,ed),e.getVertexAttribute(`normal`,c,td),e.getVertexAttribute(`normal`,l,nd),u.normal=new W().addScaledVector(ed,t.x).addScaledVector(td,t.y).addScaledVector(nd,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new W,materialIndex:0};ac.getNormal(wu,Tu,Eu,n.normal),u.face=n,u.barycoord=t}return u}var fd=class extends Ea{constructor(e=null,t=1,n=1,r,i,a,o,s,c=vt,l=vt,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pd=class extends Tc{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},md=new ao,hd=new ao,gd=[],_d=new oc,vd=new ao,yd=new ud,bd=new il,xd=class extends ud{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new pd(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,vd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new oc),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,md),_d.copy(e.boundingBox).applyMatrix4(md),this.boundingBox.union(_d)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new il),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,md),bd.copy(e.boundingSphere).applyMatrix4(md),this.boundingSphere.union(bd)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(yd.geometry=this.geometry,yd.material=this.material,yd.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bd.copy(this.boundingSphere),bd.applyMatrix4(n),e.ray.intersectsSphere(bd)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,md),hd.multiplyMatrices(n,md),yd.matrixWorld=hd,yd.raycast(e,gd);for(let e=0,n=gd.length;e<n;e++){let n=gd[e];n.instanceId=i,n.object=this,t.push(n)}gd.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new pd(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new fd(new Float32Array(r*this.count),r,this.count,gn,rn));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Sd=new il,Cd=new U(.5,.5),wd=new W,Td=class{constructor(e=new Sl,t=new Sl,n=new Sl,r=new Sl,i=new Sl,a=new Sl){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=_i,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Sd.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Sd.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Sd)}intersectsSprite(e){return Sd.center.set(0,0,0),Sd.radius=.7071067811865476+Cd.distanceTo(e.center),Sd.applyMatrix4(e.matrixWorld),this.intersectsSphere(Sd)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(wd.x=r.normal.x>0?e.max.x:e.min.x,wd.y=r.normal.y>0?e.max.y:e.min.y,wd.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(wd)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ed=new ao,ef=class e{constructor(){this.coordinateSystem=_i,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Ed.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Td),n[e].setFromProjectionMatrix(Ed,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Td),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},tf=class extends wl{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},nf=new W,rf=new W,af=new ao,of=new vu,sf=new il,cf=new W,lf=new W,uf=class extends cs{constructor(e=new ml,t=new tf){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)nf.fromBufferAttribute(t,e-1),rf.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=nf.distanceTo(rf);e.setAttribute(`lineDistance`,new q(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sf.copy(n.boundingSphere),sf.applyMatrix4(r),sf.radius+=i,e.ray.intersectsSphere(sf)===!1)return;af.copy(r).invert(),of.copy(e.ray).applyMatrix4(af);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=df(this,e,of,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=df(this,e,of,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=df(this,e,of,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=df(this,e,of,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function df(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(nf.fromBufferAttribute(s,i),rf.fromBufferAttribute(s,a),n.distanceSqToSegment(nf,rf,cf,lf)>r)return;cf.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(cf);if(!(c<t.near||c>t.far))return{distance:c,point:lf.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var ff=new W,pf=new W,mf=class extends uf{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)ff.fromBufferAttribute(t,e),pf.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+ff.distanceTo(pf);e.setAttribute(`lineDistance`,new q(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},hf=class extends wl{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},gf=new ao,_f=new vu,vf=new il,yf=new W,bf=class extends cs{constructor(e=new ml,t=new hf){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vf.copy(n.boundingSphere),vf.applyMatrix4(r),vf.radius+=i,e.ray.intersectsSphere(vf)===!1)return;gf.copy(r).invert(),_f.copy(e.ray).applyMatrix4(gf);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);yf.fromBufferAttribute(l,n),xf(yf,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)yf.fromBufferAttribute(l,a),xf(yf,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function xf(e,t,n,r,i,a,o){let s=_f.distanceSqToPoint(e);if(s<n){let n=new W;_f.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Sf=class extends Ea{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Cf=class extends Ea{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},wf=class extends Ea{constructor(e,t,n=nn,r,i,a,o=vt,s=vt,c,l=mn,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Tf=class extends wf{constructor(e,t=nn,n=301,r,i,a=vt,o=vt,s,c=mn){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ef=class extends Ea{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ep=class e extends ml{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},tp=class e extends ml{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new W,g=new W;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new q(o,3)),this.setAttribute(`normal`,new q(s,3)),this.setAttribute(`uv`,new q(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},np=class e extends ml{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new q(u,3)),this.setAttribute(`normal`,new q(d,3)),this.setAttribute(`uv`,new q(f,2));function _(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},rp=class e extends np{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ip=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new U:new W);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new ao;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(H(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(H(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},ap=class extends ip{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},op=class extends ap{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function sp(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var cp=new W,lp=new W,up=new sp,dp=new sp,fp=new sp,pp=class extends ip{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(lp.subVectors(n[0],n[1]).add(n[0]),s=lp);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(cp.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=cp),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),up.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),dp.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),fp.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(up.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),dp.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),fp.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(up.calc(o),dp.calc(o),fp.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function mp(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function hp(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function gp(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var _p=class extends ip{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(gp(e,n.x,r.x,i.x,a.x),gp(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},vp=class extends ip{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(gp(e,n.x,r.x,i.x,a.x),gp(e,n.y,r.y,i.y,a.y),gp(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},yp=class extends ip{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bp=class extends ip{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xp=class extends ip{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2;return t.set(hp(e,n.x,r.x,i.x),hp(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sp=class extends ip{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=this.v0,r=this.v1,i=this.v2;return t.set(hp(e,n.x,r.x,i.x),hp(e,n.y,r.y,i.y),hp(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cp=class extends ip{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(mp(a,o.x,s.x,c.x,l.x),mp(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},wp=Object.freeze({__proto__:null,ArcCurve:op,CatmullRomCurve3:pp,CubicBezierCurve:_p,CubicBezierCurve3:vp,EllipseCurve:ap,LineCurve:yp,LineCurve3:bp,QuadraticBezierCurve:xp,QuadraticBezierCurve3:Sp,SplineCurve:Cp}),Tp=class extends ip{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new wp[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new wp[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Ep=class extends Tp{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new yp(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new xp(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new _p(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Cp([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new ap(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},em=class extends Ep{constructor(e){super(e),this.uuid=na(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Ep().fromJSON(n))}return this}};function tm(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=nm(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=nm(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(pm(o))}i.sort(lm);for(let e=0;e<i.length;e++)n=um(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return im(a,o,n,s,c,l,0),o}function nm(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=wm(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=wm(i/r|0,e[i],e[i+1],a);return a&&vm(a,a.next)&&(Tm(a),a=a.next),a}function rm(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(vm(n,n.next)||_m(n.prev,n,n.next)===0)){if(Tm(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function im(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=fm(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?om(e,r,i,a):am(e))t.push(c.i,e.i,l.i),Tm(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=sm(rm(e),t),im(e,t,n,r,i,a,2)):o===2&&cm(e,t,n,r,i,a):im(rm(e),t,n,r,i,a,1);break}}}function am(e){let t=e.prev,n=e.next;if(_m(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&hm(r,o,i,s,a,c,p.x,p.y)&&_m(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function om(e,t,n,r){let i=e.prev,a=e.next;if(_m(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=fm(f,p,t,n,r),_=fm(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&hm(o,l,s,u,c,d,v.x,v.y)&&_m(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&hm(o,l,s,u,c,d,y.x,y.y)&&_m(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&hm(o,l,s,u,c,d,v.x,v.y)&&_m(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&hm(o,l,s,u,c,d,y.x,y.y)&&_m(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function sm(e,t){let n=e;do{let r=n.prev,i=n.next.next;!vm(r,i)&&ym(r,n,n.next,i)&&Sm(r,i)&&Sm(i,r)&&(t.push(r.i,n.i,i.i),Tm(n),Tm(n.next),n=e=i),n=n.next}while(n!==e);return rm(n)}function cm(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&gm(o,e)){let s=Cm(o,e);o=rm(o,o.next),s=rm(s,s.next),im(o,t,n,r,i,a,0),im(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function lm(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function um(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(vm(e,n))return n;do{if(vm(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&mm(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Sm(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&dm(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=Cm(n,e);return rm(r,r.next),rm(n,n.next)}function dm(e,t){return _m(e.prev,e,t.prev)<0&&_m(t.next,e,e.next)<0}function fm(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function pm(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function mm(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function hm(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&mm(e,t,n,r,i,a,o,s)}function gm(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&ym(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(Sm(e,t)&&Sm(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(_m(e.prev,e,t.prev)||_m(e,t.prev,t))||vm(e,t)&&_m(e.prev,e,e.next)>0&&_m(t.prev,t,t.next)>0)}function _m(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function vm(e,t){return e.x===t.x&&e.y===t.y}function ym(e,t,n,r){let i=xm(_m(e,t,n)),a=xm(_m(e,t,r)),o=xm(_m(n,r,e)),s=xm(_m(n,r,t));return!!(i!==a&&o!==s||i===0&&bm(e,n,t)||a===0&&bm(e,r,t)||o===0&&bm(n,e,r)||s===0&&bm(n,t,r))}function bm(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function xm(e){return e>0?1:e<0?-1:0}function Sm(e,t){return _m(e.prev,e,e.next)<0?_m(e,t,e.next)>=0&&_m(e,e.prev,t)>=0:_m(e,t,e.prev)<0||_m(e,e.next,t)<0}function Cm(e,t){let n=Em(e.i,e.x,e.y),r=Em(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function wm(e,t,n,r){let i=Em(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Tm(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Em(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var eh=class{static triangulate(e,t,n=2){return tm(e,t,n)}},th=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];nh(e),rh(n,e);let a=e.length;t.forEach(nh);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,rh(n,t[e]);let o=eh.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function nh(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function rh(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var ih=class e extends ml{constructor(e=new em([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new q(r,3)),this.setAttribute(`uv`,new q(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ah:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new W,b=new W,x=new W}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;th.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];th.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||V(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,te=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),te=te.concat(M)}let ne;if(p===0)ne=th.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);oe(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);oe(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ne=th.triangulateShape(e,t)}let re=ne.length,ie=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],te[e],ie):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),oe(x.x,x.y,x.z)):oe(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],te[t],ie):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),oe(x.x,x.y,x.z)):oe(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);oe(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?oe(i.x,i.y+g[s-1].y,g[s-1].x+n):oe(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<re;e++){let n=ne[e];se(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<re;e++){let n=ne[e];se(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<re;e++){let t=ne[e];se(t[2],t[1],t[0])}for(let e=0;e<re;e++){let t=ne[e];se(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;ae(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ae(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function ae(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);ce(t+r+n,t+i+n,t+i+a,t+r+a)}}}function oe(e,t,n){a.push(e),a.push(t),a.push(n)}function se(e,t,i){N(e),N(t),N(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);le(o[0]),le(o[1]),le(o[2])}function ce(e,t,i,a){N(e),N(t),N(a),N(t),N(i),N(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);le(s[0]),le(s[1]),le(s[3]),le(s[1]),le(s[2]),le(s[3])}function N(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function le(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new wp[i.type]().fromJSON(i)),new e(r,t.options)}},ah={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}},oh=class e extends ml{constructor(e=[new U(0,-.5),new U(.5,0),new U(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=H(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new W,d=new U,f=new W,p=new W,m=new W,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new q(a,3)),this.setAttribute(`uv`,new q(o,2)),this.setAttribute(`normal`,new q(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},sh=class e extends ml{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ch=class e extends ml{constructor(e=new em([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new q(r,3)),this.setAttribute(`normal`,new q(i,3)),this.setAttribute(`uv`,new q(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;th.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];th.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=th.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},lh=class e extends ml{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},uh=class e extends ml{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},dh=class e extends ml{constructor(e=new Sp(new W(-1,-1,0),new W(-1,1,0),new W(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new W,s=new W,c=new U,l=new W,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new q(u,3)),this.setAttribute(`normal`,new q(d,3)),this.setAttribute(`uv`,new q(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new wp[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function fh(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(mh(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(mh(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ph(e){let t={};for(let n=0;n<e.length;n++){let r=fh(e[n]);for(let e in r)t[e]=r[e]}return t}function mh(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function hh(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ga.workingColorSpace}var gh={clone:fh,merge:ph},_h=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yh=class extends wl{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_h,this.fragmentShader=vh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fh(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new eo().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new ao().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},bh=class extends yh{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},xh=class extends wl{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new go,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Sh=class extends xh{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new U(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new K(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new K(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new K(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return H(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Si(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Si(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},Ch=class extends wl{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new go,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},wh=class extends wl{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ui,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Th=class extends wl{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Eh(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function eg(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var tg=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ng=class extends tg{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:si,endingEnd:si}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ci:i=e,o=2*t-n;break;case li:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ci:a=e,s=2*n-t;break;case li:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},rg=class extends tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ig=class extends tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ag=class extends tg{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=cg(n,t,g,y,r);i[p]=og(x,o,_,b,m)}return i}};function og(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function sg(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function cg(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=og(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=sg(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var lg=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Eh(t,this.TimeBufferType),this.values=Eh(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Eh(e.times,Array),values:Eh(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),eg(e.settings)&&(n.settings={inTangents:Eh(e.settings.inTangents,Array),outTangents:Eh(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ig(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new rg(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ng(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ag(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ri:t=this.InterpolantFactoryMethodDiscrete;break;case ii:t=this.InterpolantFactoryMethodLinear;break;case ai:t=this.InterpolantFactoryMethodSmooth;break;case oi:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ri;case this.InterpolantFactoryMethodLinear:return ii;case this.InterpolantFactoryMethodSmooth:return ai;case this.InterpolantFactoryMethodBezier:return oi}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;eg(this.settings)&&(ug(this.settings.inTangents,e),ug(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;eg(this.settings)&&(dg(this.settings.inTangents,e),dg(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ai,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,eg(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ug(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function dg(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}lg.prototype.ValueTypeName=``,lg.prototype.TimeBufferType=Float32Array,lg.prototype.ValueBufferType=Float32Array,lg.prototype.DefaultInterpolation=ii;var fg=class extends lg{constructor(e,t,n){super(e,t,n)}};fg.prototype.ValueTypeName=`bool`,fg.prototype.ValueBufferType=Array,fg.prototype.DefaultInterpolation=ri,fg.prototype.InterpolantFactoryMethodLinear=void 0,fg.prototype.InterpolantFactoryMethodSmooth=void 0;var pg=class extends lg{constructor(e,t,n,r){super(e,t,n,r)}};pg.prototype.ValueTypeName=`color`;var mg=class extends lg{constructor(e,t,n,r){super(e,t,n,r)}};mg.prototype.ValueTypeName=`number`;var hg=class extends tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ua.slerpFlat(i,0,a,c-o,a,c,s);return i}},gg=class extends lg{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new hg(this.times,this.values,this.getValueSize(),e)}};gg.prototype.ValueTypeName=`quaternion`,gg.prototype.InterpolantFactoryMethodSmooth=void 0;var _g=class extends lg{constructor(e,t,n){super(e,t,n)}};_g.prototype.ValueTypeName=`string`,_g.prototype.ValueBufferType=Array,_g.prototype.DefaultInterpolation=ri,_g.prototype.InterpolantFactoryMethodLinear=void 0,_g.prototype.InterpolantFactoryMethodSmooth=void 0;var vg=class extends lg{constructor(e,t,n,r){super(e,t,n,r)}};vg.prototype.ValueTypeName=`vector`;var yg=class extends cs{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},bg=class extends yg{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(cs.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},xg=new ao,Sg=new W,Cg=new W,wg=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=wt,this.map=null,this.mapPass=null,this.matrix=new ao,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Td,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new eo(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Sg.setFromMatrixPosition(e.matrixWorld),t.position.copy(Sg),Cg.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Cg),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){xg.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(xg,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(xg)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Tg=new W,Eg=new ua,e_=new W,t_=class extends cs{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new ao,this.projectionMatrix=new ao,this.projectionMatrixInverse=new ao,this.coordinateSystem=_i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Tg,Eg,e_),e_.x===1&&e_.y===1&&e_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tg,Eg,e_.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Tg,Eg,e_),e_.x===1&&e_.y===1&&e_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tg,Eg,e_.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},n_=new W,r_=new U,i_=new U,a_=class extends t_{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ta*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ea*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ta*2*Math.atan(Math.tan(ea*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){n_.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(n_.x,n_.y).multiplyScalar(-e/n_.z),n_.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(n_.x,n_.y).multiplyScalar(-e/n_.z)}getViewSize(e,t){return this.getViewBounds(e,r_,i_),t.subVectors(i_,r_)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ea*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},o_=class extends wg{constructor(){super(new a_(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=ta*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},s_=class extends yg{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(cs.DEFAULT_UP),this.updateMatrix(),this.target=new cs,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new o_}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},c_=class extends wg{constructor(){super(new a_(90,1,.5,500)),this.isPointLightShadow=!0}},l_=class extends yg{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new c_}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},u_=class extends t_{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},d_=class extends wg{constructor(){super(new u_(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},f_=class extends yg{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(cs.DEFAULT_UP),this.updateMatrix(),this.target=new cs,this.shadow=new d_}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},p_=-90,m_=1,h_=class extends cs{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new a_(p_,m_,e,t);r.layers=this.layers,this.add(r);let i=new a_(p_,m_,e,t);i.layers=this.layers,this.add(i);let a=new a_(p_,m_,e,t);a.layers=this.layers,this.add(a);let o=new a_(p_,m_,e,t);o.layers=this.layers,this.add(o);let s=new a_(p_,m_,e,t);s.layers=this.layers,this.add(s);let c=new a_(p_,m_,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},g_=class extends a_{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},__=RegExp(`[\\[\\]\\.:\\/]`,`g`),v_=`[^\\[\\]\\.:\\/]`,y_=`((?:WC+[\\/:])*)`.replace(`WC`,v_),b_=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,v_),x_=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,v_),S_=RegExp(`^`+y_+`([^\\[\\]:\\/]+)?`+b_+x_+`$`),C_=[`material`,`materials`,`bones`,`map`],w_=[`__proto__`,`constructor`,`prototype`],T_=class{constructor(e,t,n){let r=n||E_.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},E_=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(__,``)}static parseTrackName(e){let t=S_.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);C_.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(w_.includes(r)||w_.includes(n.objectIndex)||w_.includes(i)||w_.includes(a)){V(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){V(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function e1(e,t,n,r){let i=function(e){switch(e){case wt:case Tt:return{byteLength:1,components:1};case en:case Et:case an:return{byteLength:2,components:1};case on:case sn:return{byteLength:2,components:4};case nn:case tn:case rn:return{byteLength:4,components:1};case ln:case un:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case dn:return e*t;case gn:case _n:return e*t/i.components*i.byteLength;case vn:case yn:return e*t*2/i.components*i.byteLength;case fn:return e*t*3/i.components*i.byteLength;case pn:case bn:return e*t*4/i.components*i.byteLength;case xn:case Sn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Cn:case wn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case En:case tr:return Math.max(e,16)*Math.max(t,8)/4;case Tn:case er:return Math.max(e,8)*Math.max(t,8)/2;case nr:case rr:case ar:case or:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ir:case sr:case cr:case lr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ur:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case dr:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case fr:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case pr:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case mr:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case hr:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case gr:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case _r:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case vr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case yr:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case br:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case xr:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Sr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Cr:case wr:case Tr:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Er:case ei:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ti:case ni:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}E_.Composite=T_,E_.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},E_.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},E_.prototype.GetterByBindingType=[E_.prototype._getValue_direct,E_.prototype._getValue_array,E_.prototype._getValue_arrayElement,E_.prototype._getValue_toArray],E_.prototype.SetterByBindingTypeAndVersioning=[[E_.prototype._setValue_direct,E_.prototype._setValue_direct_setNeedsUpdate,E_.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[E_.prototype._setValue_array,E_.prototype._setValue_array_setNeedsUpdate,E_.prototype._setValue_array_setMatrixWorldNeedsUpdate],[E_.prototype._setValue_arrayElement,E_.prototype._setValue_arrayElement_setNeedsUpdate,E_.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[E_.prototype._setValue_fromArray,E_.prototype._setValue_fromArray_setNeedsUpdate,E_.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function t1(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function n1(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},r1=class extends no{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Sf(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ep(5,5,5),i=new yh({name:`CubemapFromEquirect`,uniforms:fh(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ud(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=xt),new h_(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},i1=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new h_(1,10,null),this._boxMesh=new ud(new ep(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=c1(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=s1(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=c1(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=s1(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function a1(e,t,n){return new r1(e,{minFilter:Ct,generateMipmaps:t,type:an,colorSpace:fi,depthBuffer:n})}function o1(e,t,n){return new yh({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function s1(e){return o1(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function c1(e){return o1(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var l1=256,u1=256,d1=512,f1=class{constructor(e){this._cubeMapGenerator=new i1(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(aa(6/i),16),l1),o=Math.min(2*a,u1),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=a1(a,!1,!1),n.texture.minFilter=xt);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=o1(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(aa(n),u1),d1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=a1(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Y={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},p1={basic:{uniforms:ph([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:ph([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:ph([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:ph([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:ph([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new K(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:ph([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:ph([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:ph([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:ph([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:ph([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:ph([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:ph([Y.common,Y.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:ph([Y.lights,Y.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};p1.physical={uniforms:ph([p1.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var m1={r:0,b:0,g:0},h1=new ao,g1=new G;g1.set(-1,0,0,0,1,0,0,0,1);function _1(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new f1(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(m1,hh(e)),n.buffers.color.setClear(m1.r,m1.g,m1.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new ud(new ep(1,1,1),new yh({name:`BackgroundCubeMaterial`,uniforms:fh(p1.backgroundCube.uniforms),vertexShader:p1.backgroundCube.vertexShader,fragmentShader:p1.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(h1.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(g1),l.material.toneMapped=ga.getTransfer(i.colorSpace)!==mi,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ud(new sh(2,2),new yh({name:`BackgroundMaterial`,uniforms:fh(p1.background.uniforms),vertexShader:p1.background.vertexShader,fragmentShader:p1.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=ga.getTransfer(i.colorSpace)!==mi,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function v1(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function y1(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function b1(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(B(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function x1(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Sl,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var S1=256,C1=3,w1=20,T1=256,E1=16,e0=3,t0=new W,n0=new K,r0=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new i1(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=t0}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(n0));let h=new h_(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(S1,aa(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?S1:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=a1(e,!1,!1),n=Math.log2(e)-C1;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=a1(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=o1(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${T1}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=o1(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:E1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/E1);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-e0)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(T1*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=o1(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${w1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function i0(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new r0(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new r0(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new r1(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function a0(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Si(`WebGLRenderer: `+e+` extension not supported.`),t}}}function o0(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?el:Ec)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function s0(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function c0(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}}}function l0(e,t,n){let r=new WeakMap,i=new eo;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ro(h,p,m,u);g.type=rn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new U(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function u0(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var d0={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function f0(e,t,n,r,i,a){let o=new no(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ml;u.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new q([0,2,0,0,2,0],2));let d=new bh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ud(u,d),p=new u_(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new no(t,n,{type:an,depthBuffer:!1,stencilBuffer:!1}),c=new no(t,n,{type:an,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new wf(t,n),a===!0&&(l.format=hn,l.type=cn)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},ga.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=d0[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var p0=new Ea,m0=new wf(1,1),h0=new Tf(1),g0=new ro,_0=new io,v0=new Sf,y0=[],b0=[],x0=new Float32Array(16),S0=new Float32Array(9),C0=new Float32Array(4);function w0(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=y0[i];if(a===void 0&&(a=new Float32Array(i),y0[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function T0(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function E0(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ev(e,t){let n=b0[t];n===void 0&&(n=new Int32Array(t),b0[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function tv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function nv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(T0(n,t))return;e.uniform2fv(this.addr,t),E0(n,t)}}function rv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(T0(n,t))return;e.uniform3fv(this.addr,t),E0(n,t)}}function iv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(T0(n,t))return;e.uniform4fv(this.addr,t),E0(n,t)}}function av(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(T0(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),E0(n,t)}else{if(T0(n,r))return;C0.set(r),e.uniformMatrix2fv(this.addr,!1,C0),E0(n,r)}}function ov(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(T0(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),E0(n,t)}else{if(T0(n,r))return;S0.set(r),e.uniformMatrix3fv(this.addr,!1,S0),E0(n,r)}}function sv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(T0(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),E0(n,t)}else{if(T0(n,r))return;x0.set(r),e.uniformMatrix4fv(this.addr,!1,x0),E0(n,r)}}function cv(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function lv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(T0(n,t))return;e.uniform2iv(this.addr,t),E0(n,t)}}function uv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(T0(n,t))return;e.uniform3iv(this.addr,t),E0(n,t)}}function dv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(T0(n,t))return;e.uniform4iv(this.addr,t),E0(n,t)}}function fv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function pv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(T0(n,t))return;e.uniform2uiv(this.addr,t),E0(n,t)}}function mv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(T0(n,t))return;e.uniform3uiv(this.addr,t),E0(n,t)}}function hv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(T0(n,t))return;e.uniform4uiv(this.addr,t),E0(n,t)}}function gv(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function _v(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?gv(m0):p0,n.setTexture2D(t||a,i)}function vv(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||_0,i)}function yv(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?gv(h0):v0,n.setTextureCube(t||a,i)}function bv(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||g0,i)}function xv(e,t){e.uniform1fv(this.addr,t)}function Sv(e,t){let n=w0(t,this.size,2);e.uniform2fv(this.addr,n)}function Cv(e,t){let n=w0(t,this.size,3);e.uniform3fv(this.addr,n)}function wv(e,t){let n=w0(t,this.size,4);e.uniform4fv(this.addr,n)}function Tv(e,t){let n=w0(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ev(e,t){let n=w0(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ey(e,t){let n=w0(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ty(e,t){e.uniform1iv(this.addr,t)}function ny(e,t){e.uniform2iv(this.addr,t)}function ry(e,t){e.uniform3iv(this.addr,t)}function iy(e,t){e.uniform4iv(this.addr,t)}function ay(e,t){e.uniform1uiv(this.addr,t)}function oy(e,t){e.uniform2uiv(this.addr,t)}function sy(e,t){e.uniform3uiv(this.addr,t)}function cy(e,t){e.uniform4uiv(this.addr,t)}function ly(e,t,n){let r=this.cache,i=t.length,a=ev(n,i),o;T0(r,a)||(e.uniform1iv(this.addr,a),E0(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?gv(m0):p0;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function uy(e,t,n){let r=this.cache,i=t.length,a=ev(n,i);T0(r,a)||(e.uniform1iv(this.addr,a),E0(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||_0,a[e])}function dy(e,t,n){let r=this.cache,i=t.length,a=ev(n,i),o;T0(r,a)||(e.uniform1iv(this.addr,a),E0(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?gv(h0):v0;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function fy(e,t,n){let r=this.cache,i=t.length,a=ev(n,i);T0(r,a)||(e.uniform1iv(this.addr,a),E0(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||g0,a[e])}var py=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return tv;case 35664:return nv;case 35665:return rv;case 35666:return iv;case 35674:return av;case 35675:return ov;case 35676:return sv;case 5124:case 35670:return cv;case 35667:case 35671:return lv;case 35668:case 35672:return uv;case 35669:case 35673:return dv;case 5125:return fv;case 36294:return pv;case 36295:return mv;case 36296:return hv;case 35678:case 36198:case 36298:case 36306:case 35682:return _v;case 35679:case 36299:case 36307:return vv;case 35680:case 36300:case 36308:case 36293:return yv;case 36289:case 36303:case 36311:case 36292:return bv}}(t.type)}},my=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return xv;case 35664:return Sv;case 35665:return Cv;case 35666:return wv;case 35674:return Tv;case 35675:return Ev;case 35676:return ey;case 5124:case 35670:return ty;case 35667:case 35671:return ny;case 35668:case 35672:return ry;case 35669:case 35673:return iy;case 5125:return ay;case 36294:return oy;case 36295:return sy;case 36296:return cy;case 35678:case 36198:case 36298:case 36306:case 35682:return ly;case 35679:case 36299:case 36307:return uy;case 35680:case 36300:case 36308:case 36293:return dy;case 36289:case 36303:case 36311:case 36292:return fy}}(t.type)}},hy=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},gy=/(\w+)(\])?(\[|\.)?/g;function _y(e,t){e.seq.push(t),e.map[t.id]=t}function vy(e,t,n){let r=e.name,i=r.length;for(gy.lastIndex=0;;){let a=gy.exec(r),o=gy.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){_y(n,l===void 0?new py(s,e,t):new my(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new hy(s),_y(n,e)),n=e}}}var yy=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);vy(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function by(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var xy=37297,Sy=0,Cy=new G;function wy(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var Ty={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},Ey=new W;function e2(e){return e!==``}function t2(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function n2(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var r2=/^[ \t]*#include +<([\w\d./]+)>/gm;function i2(e){return e.replace(r2,a2)}function a2(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return i2(n)}var o2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function s2(e){return e.replace(o2,c2)}function c2(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function l2(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var u2={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},d2={302:`ENVMAP_MODE_REFRACTION`},f2={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function p2(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return u2[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:d2[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:f2[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(e2).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(e2).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(e2).join(`
`)).length>0&&(g+=`
`)):(h=[l2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(e2).join(`
`),g=[l2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=Ty[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,function(e,t){let n=function(e){ga._getMatrix(Cy,ga.workingColorSpace,e);let t=`mat3( ${Cy.elements.map(e=>e.toFixed(4))} )`;switch(ga.getTransfer(e)){case pi:return[t,`LinearTransferOETF`];case mi:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(ga.getLuminanceCoefficients(Ey),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ey.x.toFixed(4)}, ${Ey.y.toFixed(4)}, ${Ey.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(e2).join(`
`)),o=i2(o),o=t2(o,n),o=n2(o,n),s=i2(s),s=t2(s,n),s=n2(s,n),o=s2(o),s=s2(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=by(i,i.VERTEX_SHADER,v),x=by(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=wy(i,b,`vertex`),n=wy(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new yy(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,xy)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Sy++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var m2=0,h2=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new g2(e),t.set(e,n)),n}},g2=class{constructor(e){this.id=m2++,this.code=e,this.usedTimes=0}};function _2(e,t,n,r,i,a){let o=new _o,s=new h2,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=p1[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,te=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,ie=!!x,ae=ie&&x.isPMREMTexture===!0,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,N=!!i.normalMap,le=!!i.displacementMap,P=!!i.emissiveMap,F=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=de&&!!i.anisotropyMap,be=fe&&!!i.clearcoatMap,xe=fe&&!!i.clearcoatNormalMap,Se=fe&&!!i.clearcoatRoughnessMap,I=pe&&!!i.diffuseRoughnessMap,Ce=ge&&!!i.iridescenceMap,we=ge&&!!i.iridescenceThicknessMap,Te=_e&&!!i.sheenColorMap,L=_e&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,R=!!i.specularColorMap,z=!!i.specularIntensityMap,et=ve&&!!i.transmissionMap,tt=ve&&!!i.thicknessMap,nt=!!i.gradientMap,rt=!!i.alphaMap,it=i.alphaTest>0,at=!!i.alphaHash,ot=!!i.extensions,st=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(st=e.toneMapping);let ct=ae?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,lt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:te,batchingColor:te&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ga.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:ie,envMapMode:ie&&x.mapping,envMapPMREM:ae,envMapMaxLod:ae?ct.length-1:null,envMapSize:ae?ct[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:N,displacementMap:le,emissiveMap:P,normalMapObjectSpace:N&&i.normalMapType===1,normalMapTangentSpace:N&&i.normalMapType===0,packedNormalMap:N&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:F,roughnessMap:ue,anisotropy:de,anisotropyMap:ye,clearcoat:fe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,diffuseRoughness:pe,diffuseRoughnessMap:I,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:Ce,iridescenceThicknessMap:we,sheen:_e,sheenColorMap:Te,sheenRoughnessMap:L,specularMap:Ee,specularColorMap:R,specularIntensityMap:z,transmission:ve,transmissionMap:et,thicknessMap:tt,gradientMap:nt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:rt,alphaTest:it,alphaHash:at,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:oe&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:N&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:P&&p(i.emissiveMap.channel),metalnessMapUv:F&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ye&&p(i.anisotropyMap.channel),clearcoatMapUv:be&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ce&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:we&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:L&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:R&&p(i.specularColorMap.channel),specularIntensityMapUv:z&&p(i.specularIntensityMap.channel),transmissionMapUv:et&&p(i.transmissionMap.channel),thicknessMapUv:tt&&p(i.thicknessMap.channel),alphaMapUv:rt&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(N||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||rt),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&N===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:st,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&ga.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:P&&i.emissiveMap.isVideoTexture===!0&&ga.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ot&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ot&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return lt.vertexUv1s=c.has(1),lt.vertexUv2s=c.has(2),lt.vertexUv3s=c.has(3),c.clear(),lt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=p1[t];n=gh.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new p2(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function v2(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function y2(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function b2(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function x2(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||y2),r.length>1&&r.sort(t||b2),i.length>1&&i.sort(t||b2)}}}function S2(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new x2,e.set(t,[i])):n>=r.length?(i=new x2,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function C2(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new K};break;case`SpotLight`:n={position:new W,direction:new W,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}var w2=0;function T2(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function E2(e){let t=new C2,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new W,a=new ao,o=new ao;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(T2);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=w2++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function e4(e){let t=new E2(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function t4(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new e4(e),t.set(n,[a])):r>=i.length?(a=new e4(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var n4=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,r4=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,i4=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],a4=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],o4=new ao,s4=new W,c4=new W;function l4(e,t,n){let r=new Td,i=new U,a=new U,o=new eo,s=new wh,c=new Th,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new yh({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:n4,fragmentShader:r4}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ml;m.setAttribute(`position`,new Tc(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new ud(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new no(i.x,i.y,{format:vn,type:an,minFilter:xt,magFilter:xt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new wf(i.x,i.y,rn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=mn,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vt,d.map.depthTexture.magFilter=vt}else l.isPointLight?(d.map=new r1(i.x),d.map.depthTexture=new Tf(i.x,nn)):(d.map=new no(i.x,i.y),d.map.depthTexture=new wf(i.x,i.y,nn)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=mn,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=xt,d.map.depthTexture.magFilter=xt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vt,d.map.depthTexture.magFilter=vt);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),s4.setFromMatrixPosition(l.matrixWorld),e.position.copy(s4),c4.copy(e.position),c4.add(i4[t]),e.up.copy(a4[t]),e.lookAt(c4),e.updateMatrixWorld(),n.makeTranslation(-s4.x,-s4.y,-s4.z),o4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(o4,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new no(i.x,i.y,{format:vn,type:an}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function u4(e,t){let n=new function(){let t=!1,n=new eo,r=null,i=new eo(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):N(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Ci[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):N(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new eo().fromArray(ne),ae=new eo().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),ce(e.CULL_FACE),F(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function N(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let P={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function F(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(N(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(P[r],P[i],P[o],P[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?N(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):N(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:N,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:F,setMaterial:function(t,a){t.side===2?N(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?F(0):F(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):N(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):N(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=te[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,te={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function d4(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):vi(`canvas`)}function v(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?pi:ga.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(t){t.removeEventListener(`dispose`,O),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let ee=0;function M(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function te(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=oe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=ga.getPrimaries(ga.workingColorSpace),r=o.colorSpace===``?null:ga.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(ae(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===hn,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let ne={[ht]:e.REPEAT,[gt]:e.CLAMP_TO_EDGE,[_t]:e.MIRRORED_REPEAT},re={[vt]:e.NEAREST,[yt]:e.NEAREST_MIPMAP_NEAREST,[bt]:e.NEAREST_MIPMAP_LINEAR,[xt]:e.LINEAR,[St]:e.LINEAR_MIPMAP_NEAREST,[Ct]:e.LINEAR_MIPMAP_LINEAR},ie={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ae(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&Si(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=vt,s=s!==1003&&s!==1006&&a.mipmaps.length>0?yt:vt),e.texParameteri(n,e.TEXTURE_WRAP_S,ne[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ne[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ne[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ie[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function oe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function se(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ce(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=oe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=ga.getPrimaries(ga.workingColorSpace),r=o.colorSpace===``?null:ga.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=pe(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ae(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===hn,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=se(n.start,r.width,4),c=se(t.start,r.width,4);n.start<=i+1&&a===c&&se(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=e1(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=e1(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=me(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=me(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function N(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function le(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function P(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?te(i.depthTexture,0):M(i.depthTexture,0);let u=c.__webglTexture,d=de(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function F(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)P(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?P(i.__webglFramebuffer[0],t,0):P(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),le(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),le(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(ga.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ee;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ee+=1,e},this.resetTextureUnits=function(){ee=0},this.getTextureUnits=function(){return ee},this.setTextureUnits=function(e){ee=e},this.setTexture2D=M,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=te,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&N(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&F(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),le(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ae(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)N(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else N(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ae(c,a),N(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ae(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)N(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else N(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&F(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ue.length=0,ue.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ue.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ue))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=F,this.setupFrameBufferTexture=N,this.useMultisampledRTT=fe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function f4(e,t){return{convert:function(n,r=``){let i,a=ga.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var p4=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,m4=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,h4=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ef(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new yh({vertexShader:p4,fragmentShader:m4,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ud(new sh(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},g4=class extends wi{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new h4,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,C=null,w=null,T=new a_;T.viewport=new eo;let E=new a_;E.viewport=new eo;let D=[T,E],O=new g_,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ds,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ds,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ds,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?hn:mn,a=_.stencil?cn:nn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new no(d.textureWidth,d.textureHeight,{format:pn,type:wt,depthTexture:new wf(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new no(f.framebufferWidth,f.framebufferHeight,{format:pn,type:wt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;te(O,i);for(let e=0;e<a.length;e++)te(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ta*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null,re=new t1;re.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new a_,o.layers.enable(n),o.viewport=new eo,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Ef,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},_4=new ao,v4=new G;v4.set(-1,0,0,0,1,0,0,0,1);function y4(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(_4.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(v4),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,hh(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function b4(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var x4=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),S4=null,C4=class{constructor(e={}){let{canvas:t=function(){let e=vi(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=wt}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([bn,yn,_n]),g=new Set([wt,nn,en,cn,on,sn]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=di;let j=0,ee=0,M=null,te=-1,ne=null,re=new eo,ie=new eo,ae=null,oe=new K(0),se=0,ce=t.width,N=t.height,le=1,P=null,F=null,ue=new eo(0,0,ce,N),de=new eo(0,0,ce,N),fe=!1,pe=new Td,me=new ef,he=!1,ge=!1,_e=new ao,ve=new W,ye=new eo,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function Se(){return M===null?le:1}let I=n;function Ce(e,n){return t.getContext(e,n)}let we,Te,L,Ee,R,z,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,mt,ht,_t;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,bt,!1),t.addEventListener(`webglcontextrestored`,St,!1),t.addEventListener(`webglcontextcreationerror`,Tt,!1),I===null){let t=`webgl2`;if((I=Ce(t,e))===null)throw Ce(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}vt()}catch(e){throw t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Tt,!1),V(`WebGLRenderer: `+e.message),e}function vt(){we=new a0(I),we.init(),mt=new f4(I,we),Te=new b1(I,we,e,mt),L=new u4(I,we),Te.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),Ee=new c0(I),R=new v2,z=new d4(I,we,L,R,Te,mt,Ee),et=new i0(T),tt=new n1(I),ht=new v1(I,tt),nt=new o0(I,tt,Ee,ht),rt=new u0(I,nt,tt,ht,Ee),dt=new l0(I,Te,z),ct=new x1(R),it=new _2(T,et,we,Te,ht,ct),at=new y4(T,R),ot=new S2,st=new t4(we),ut=new _1(T,et,L,rt,p,s),lt=new l4(T,rt,Te),_t=new b4(I,Ee,Te,L),ft=new y1(I,we,Ee),pt=new s0(I,we,Ee),Ee.programs=it.programs,T.capabilities=Te,T.extensions=we,T.properties=R,T.renderLists=ot,T.shadowMap=lt,T.state=L,T.info=Ee}m!==1009&&(w=new f0(m,t.width,t.height,o,r,i));let yt=new g4(T,I);function bt(e){e.preventDefault(),bi(`WebGLRenderer: Context Lost.`),E=!0}function St(){bi(`WebGLRenderer: Context Restored.`),E=!1;let e=Ee.autoReset,t=lt.enabled,n=lt.autoUpdate,r=lt.needsUpdate,i=lt.type;vt(),Ee.autoReset=e,lt.enabled=t,lt.autoUpdate=n,lt.needsUpdate=r,lt.type=i}function Tt(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Et(e){let t=e.target;t.removeEventListener(`dispose`,Et),function(e){(function(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){it.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&it.releaseShaderCache(e)})(e),R.remove(e)}(t)}function tn(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&ct.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Sn(e,t,r),e.side=0,e.needsUpdate=!0,Sn(e,t,r),e.side=2):Sn(e,t,r)}this.xr=yt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=we.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=we.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return le},this.setPixelRatio=function(e){e!==void 0&&e!==le&&(le=e,this.setSize(ce,N,!1))},this.getSize=function(e){return e.set(ce,N)},this.setSize=function(e,n,r=!0){yt.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(ce=e,N=n,t.width=Math.floor(e*le),t.height=Math.floor(n*le),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ce*le,N*le).floor()},this.setDrawingBufferSize=function(e,n,r){ce=e,N=n,le=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(re)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(re.copy(ue).multiplyScalar(Se()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(ie.copy(de).multiplyScalar(Se()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){P=e},this.setTransparentSort=function(e){F=e},this.getClearColor=function(e){return e.copy(ut.getClearColor())},this.setClearColor=function(){ut.setClearColor(...arguments)},this.getClearAlpha=function(){return ut.getClearAlpha()},this.setClearAlpha=function(){ut.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=ut.getClearColor(),r=ut.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Tt,!1),w!==null&&w.dispose(),ut.dispose(),ot.dispose(),st.dispose(),z.dispose(),R.dispose(),et.dispose(),rt.dispose(),nt.dispose(),ht.dispose(),_t.dispose(),it.dispose(),yt.dispose(),yt.removeEventListener(`sessionstart`,ln),yt.removeEventListener(`sessionend`,un),dn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=be),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:ga.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=et.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==ne)){let t=e===ne&&r.id===te;ct.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ct.numPlanes||v.numIntersection!==ct.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===xn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Sn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):Sn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(k=O=E=!0),r.id!==te&&(te=r.id,O=!0),E||ne!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,ve.setFromMatrixPosition(e.matrixWorld)),Te.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),ne!==e&&(ne=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,z),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,z),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,z),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,z)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,z),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,z),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&dt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(S4===null&&(S4=new fd(x4,16,16,vn,an),S4.name=`DFG_LUT`,S4.minFilter=xt,S4.magFilter=xt,S4.wrapS=gt,S4.wrapT=gt,S4.generateMipmaps=!1,S4.needsUpdate=!0),S4)),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,k),a&&r.fog===!0&&at.refreshFogUniforms(j,a),at.refreshMaterialUniforms(j,r,le,N,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}yy.upload(I,Cn(v),j,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(yy.upload(I,Cn(v),j,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_t.update(n,w),_t.bind(n,w)}}return w}(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=nt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ht.setup(i,r,s,n,c);let h,g=ft;if(c!==null&&(h=tt.get(c),(g=pt).setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Se()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Se()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(we.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?tt.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=st.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,(he=ct.init(this.clippingPlanes,ge))===!0&&ct.setGlobalState(this.clippingPlanes,t),D!==null&&lt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];tn(o,n,t,e),r.add(o)}else tn(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}we.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let rn=null;function ln(){dn.stop()}function un(){dn.start()}let dn=new t1;function fn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=rt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=rt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)fn(i[e],t,n,r)}function pn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&ct.setGlobalState(T.clippingPlanes,n),r&&L.viewport(re.copy(r)),i.length>0&&hn(i,t,n),a.length>0&&hn(a,t,n),o.length>0&&hn(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function mn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=we.has(`EXT_color_buffer_half_float`)||we.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new no(1,1,{generateMipmaps:!0,type:e?an:wt,minFilter:Ct,samples:Math.max(4,Te.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ga.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||re;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(oe),(se=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),xe&&ut.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&ct.setGlobalState(T.clippingPlanes,r),hn(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),we.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,gn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(oe,se),d!==void 0&&(r.viewport=d),T.toneMapping=u}function hn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&gn(o,t,n,s,l,c)}}function gn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function xn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Sn(e,t,n){t.isScene!==!0&&(t=be);let r=R.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=it.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=it.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=et.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Et),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return wn(e,s),d}else s.uniforms=it.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=it.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ct.uniform),wn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=xn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Cn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=yy.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wn(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tn(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Te.textureFormatReadable(e.format),t.__typeReadable=Te.textureTypeReadable(e.type)),t}dn.setAnimationLoop(function(e){rn&&rn(e)}),typeof self<`u`&&dn.setContext(self),this.setAnimationLoop=function(e){rn=e,yt.setAnimationLoop(e),e===null?dn.stop():dn.start()},yt.addEventListener(`sessionstart`,ln),yt.addEventListener(`sessionend`,un),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=yt.enabled===!0&&yt.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(t),t=yt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=st.get(e,C.length),x.init(t),x.state.textureUnits=z.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,_i,t.reversedDepth),ge=this.localClippingEnabled,he=ct.init(this.clippingPlanes,ge),b=ot.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,yt.enabled===!0&&yt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&fn(e,t,-1/0,T.sortObjects)}fn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(P,F),(xe=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1)&&ut.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&ct.beginShadows();let i=x.state.shadowsArray;if(lt.render(i,e,t),he===!0&&ct.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)mn(n,r,e,i[t]);xe&&ut.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];pn(b,e,n,n.viewport)}}else r.length>0&&mn(n,r,e,t),xe&&ut.render(e),pn(b,e,t)}M!==null&&ee===0&&(z.updateMultisampleRenderTarget(M),z.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),ht.resetDefaultState(),te=-1,ne=null,C.pop(),C.length>0?(x=C[C.length-1],z.setTextureUnits(x.state.textureUnits),he===!0&&ct.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,L.viewport(re),L.scissor(ie),L.setScissorTest(ae),te=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else re.copy(ue).multiplyScalar(le).round(),ie.copy(de).multiplyScalar(le).round(),ae=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(re),L.scissor(ie),L.setScissorTest(ae),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=R.get(e.textures[r]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}te=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=Tn(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,mt.convert(c),mt.convert(l),a)}finally{L.bindFramebuffer(I.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let f=Tn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,mt.convert(u),mt.convert(d),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),L.bindFramebuffer(I.READ_FRAMEBUFFER,o);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(p),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),L.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=mt.convert(t.format),_=mt.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,L.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ga._getDrawingBufferColorSpace(e),t.unpackColorSpace=ga._getUnpackColorSpace()}},w4=new W;function T4(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;w4.copy(t),w4[r]=0,w4.normalize();let l=.5*o/(o+s),u=1-w4.angleTo(e)/c;return Math.sign(w4[n])===1?u*l:s/(o+s)+l+l*(1-u)}var E4=class e extends ep{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new W,c=new W,l=new W(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new W,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=T4(m,c,`z`,`y`,i,n),f[a+1]=1-T4(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-T4(m,c,`z`,`y`,i,n),f[a+1]=1-T4(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-T4(m,c,`x`,`z`,i,e),f[a+1]=T4(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-T4(m,c,`x`,`z`,i,e),f[a+1]=1-T4(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-T4(m,c,`x`,`y`,i,e),f[a+1]=1-T4(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=T4(m,c,`x`,`y`,i,e),f[a+1]=1-T4(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function e3(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ml;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=t3(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=t3(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function t3(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?rn:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Tc(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);var n3=4.2,r3=-2.2,i3=-1.9,a3=-4.4,o3=2.62,s3=13.6,c3=(()=>{let e=7;return()=>(e=e*16807%0x7fffffff)/0x7fffffff})(),l3=function(){let e=Float32Array.from({length:65536},c3),t=e=>e*e*(3-2*e);return(n,r)=>{let i=Math.floor(n),a=Math.floor(r),o=t(n-i),s=t(r-a),c=(t,n)=>e[(a+n&255)<<8|i+t&255];return(c(0,0)*(1-o)+c(1,0)*o)*(1-s)+(c(0,1)*(1-o)+c(1,1)*o)*s}}(),u3=(e,t)=>l3(e,t)*.5+l3(e*2.1+7,t*2.1)*.27+l3(e*4.3,t*4.3+3)*.15+l3(e*8.7,t*8.7)*.08;function d3(e,t,n,r=!0){let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`));let a=new Cf(i);return r&&(a.colorSpace=di),a.wrapS=a.wrapT=_t,a.anisotropy=8,a}function f3(e,t,n){let r=new ImageData(e,t),i=new ImageData(e,t),a=new ImageData(e,t),o=r.data,s=i.data,c=a.data;for(let r=0,i=0;r<t;r++)for(let t=0;t<e;t++,i+=4){let e=n(t,r),a=e[3]*255;o[i]=e[0],o[i+1]=e[1],o[i+2]=e[2],s[i]=255,s[i+1]=e[4]*255,c[i]=c[i+1]=c[i+2]=a,o[i+3]=s[i+3]=c[i+3]=255}return{map:d3(e,t,e=>e.putImageData(r,0,0)),orm:d3(e,t,e=>e.putImageData(i,0,0),!1),bump:d3(e,t,e=>e.putImageData(a,0,0),!1)}}function p3(e,t){return f3(256,1024,(n,r)=>{let i=u3(n/46,r/330),a=.5+.5*Math.sin((n/9+i*13)*1.3),o=l3(n*.9,r/34),s=+(l3(n*1.6+40,r/11)>.83),c=Math.min(1,Math.max(0,.18+a*.36+o*.34+(i-.5)*.9-s*.3));return[0,1,2].map(n=>t[n]+(e[n]-t[n])*c).concat(.45+o*.3-s*.4,.42+(1-c)*.24+s*.2)})}function m3(e,t,n,r,i,a,o){e.fillStyle=a,e.fillRect(0,0,t,n),e.strokeStyle=i,e.lineWidth=o,e.lineJoin=`miter`;for(let i=0;i<=n+r;i+=r)for(let n=0;n<=t+r;n+=r){for(let[t,a]of[[.5,0],[.5,Math.PI/4]]){e.save(),e.translate(n,i),e.rotate(a);let o=r*t*.76;e.strokeRect(-o,-o,o*2,o*2),e.restore()}e.beginPath(),e.moveTo(n-r/2,i),e.lineTo(n+r/2,i),e.moveTo(n,i-r/2),e.lineTo(n,i+r/2),e.stroke()}}var h3=class{g=new Map;cajas=[];poner(e,t,n,r,i,a=0,o=0,s=0){let c=t.index?t.toNonIndexed():t.clone();for(let e of Object.keys(c.attributes))[`position`,`normal`,`uv`].includes(e)||c.deleteAttribute(e);c=c.applyMatrix4(new ao().makeRotationFromEuler(new go(a,o,s)).setPosition(n,r,i)),this.g.has(e)||this.g.set(e,[]),this.g.get(e).push(c)}viga(e,t,n,r,i,a,o,s=0,c=0,l=0,u=.022){let d=new E4(t,n,r,2,Math.min(u,t/2.1,n/2.1,r/2.1)),f=d.attributes.position,p=d.attributes.normal,m=d.attributes.uv,h=t>=n&&t>=r?0:n>=r?1:2,g=c3()*5,_=c3()*5;for(let e=0;e<f.count;e++){let t=[f.getX(e),f.getY(e),f.getZ(e)],n=[Math.abs(p.getX(e)),Math.abs(p.getY(e)),Math.abs(p.getZ(e))],r=n[0]>n[1]&&n[0]>n[2]?0:n[1]>n[2]?1:2;r===h&&(r=(h+1)%3),m.setXY(e,t[3-h-r]*1.15+g,t[h]*.42+_)}this.poner(e,d,i,a,o,s,c,l),!s&&!c&&!l&&Math.min(t,n,r)>.07&&this.cajas.push(new oc().setFromCenterAndSize(new W(i,a,o),new W(t+.3,n+.3,r+.3)))}rollo(e,t,n,r,i,a,o=0,s=t,c=28){let l=new np(s,t,n,c),u=l.attributes.uv;for(let e=0;e<u.count;e++)u.setXY(e,u.getX(e)*t*5,u.getY(e)*n*.42);this.poner(e,l,r,i,a,o===2?Math.PI/2:0,0,o===0?Math.PI/2:0)}torneado(e,t,n,r,i,a=0,o=0){this.poner(e,new oh(t.map(([e,t])=>new U(e,t)),24),n,r,i,a,0,o)}armar(e=!0){let t=new ls;for(let[n,r]of this.g){let i=new ud(e3(r),n);i.castShadow=e,i.receiveShadow=!0,t.add(i)}return t}};function g3(e,t,n,r=6){let i=new em,a=t*4;for(let t=0;t<=a;t++){let n=t/a*Math.PI*2,r=t%4<2?e:e*.88;t?i.lineTo(Math.cos(n)*r,Math.sin(n)*r):i.moveTo(r,0)}for(let t=0;t<r;t++){let n=t/r*Math.PI*2+.16,a=(t+1)/r*Math.PI*2-.16,o=new Ep;o.absarc(0,0,e*.72,n,a,!1),o.absarc(0,0,e*.3,a-.1,n+.1,!0),o.closePath(),i.holes.push(o)}let o=new ih(i,{depth:n,bevelEnabled:!0,bevelSize:e*.018,bevelThickness:e*.02,bevelSegments:1,curveSegments:10});return o.translate(0,0,-n/2),o}function _3(e){let t=new vs;t.background=new K(`#0c0b12`);let n=(e,n,r,i,a,o,s)=>{let c=new ud(new sh(r,i),new yu({color:new K(e).multiplyScalar(n),side:2}));c.position.set(a,o,s),c.lookAt(0,0,0),t.add(c)};n(`#ffd9a0`,7,4,6,-9,4,3),n(`#7f9fd8`,2.2,5,5,6,5,-8),n(`#ff9a4a`,5,1.4,1.4,6,2,4),n(`#5a3a2a`,.9,20,20,0,-8,0),n(`#8aa4d6`,.8,14,5,0,9,6);let r=new r0(e),i=r.fromScene(t,.05).texture;return r.dispose(),i}function v3(e){let t=e.createLinearGradient(0,0,0,1024);t.addColorStop(0,`#3d5f8c`),t.addColorStop(.34,`#b98a86`),t.addColorStop(.6,`#f3b26a`),t.addColorStop(.72,`#ffdb9a`),e.fillStyle=t,e.fillRect(0,0,640,1024);let n=e.createRadialGradient(410,690,8,410,690,260);n.addColorStop(0,`rgba(255,248,214,1)`),n.addColorStop(.16,`rgba(255,232,170,.8)`),n.addColorStop(1,`rgba(255,200,120,0)`),e.fillStyle=n,e.fillRect(0,0,640,1024),e.fillStyle=`#b98361`,e.beginPath(),e.moveTo(0,760);for(let t=0;t<=640;t+=20)e.lineTo(t,748-Math.sin(t/90)*20-Math.sin(t/37)*7);e.lineTo(640,1024),e.lineTo(0,1024),e.fill();let r=(t,n,r,i,a)=>{e.fillStyle=`#9a6547`,e.fillRect(t-r,n,r*2,300);let o=e.createLinearGradient(t-r,0,t+r,0);o.addColorStop(0,i),o.addColorStop(.72,a),o.addColorStop(1,i),e.fillStyle=o,e.beginPath(),e.moveTo(t-r,n),e.bezierCurveTo(t-r*1.2,n-r*.9,t-r*.3,n-r*1.25,t,n-r*1.65),e.bezierCurveTo(t+r*.3,n-r*1.25,t+r*1.2,n-r*.9,t+r,n),e.fill(),e.fillStyle=`#d9b25c`,e.fillRect(t-2,n-r*1.65-22,4,26),e.fillStyle=`#1f4f78`,e.fillRect(t-r,n,r*2,9)};r(150,700,84,`#1e6a78`,`#5fbdb4`),r(300,742,48,`#1b5f76`,`#4fa9a8`),r(560,726,60,`#1e6a78`,`#58b3ac`),e.fillStyle=`#a8704c`,e.beginPath(),e.moveTo(30,1024),e.lineTo(38,520),e.lineTo(66,520),e.lineTo(74,1024),e.fill(),e.fillStyle=`#1f6f78`;for(let t=548;t<760;t+=46)e.fillRect(33,t,38,12);e.fillStyle=`#6f4530`,e.fillRect(26,506,52,16),e.fillStyle=`#7f5138`;for(let[t,n,r,i]of[[208,800,90,200],[380,812,120,200],[470,786,74,220],[90,832,130,180],[590,806,70,200]])e.fillRect(t,n,r,i),e.fillStyle=`#4d2f22`,e.fillRect(t+r*.4,n+24,r*.18,26),e.fillStyle=`#7f5138`;let i=e.createLinearGradient(0,850,0,1024);i.addColorStop(0,`#c98f5c`),i.addColorStop(1,`#7d4c31`),e.fillStyle=i,e.fillRect(0,872,640,152)}function y3(e){let t=e.filas*2,n=a.map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),r=d3(768,t,r=>{let i=r.createImageData(768,t);for(let r=0;r<768*t;r++){let t=n[e.casillas[r]],a=.86+.14*(r%768&1);i.data.set([t[0]*a,t[1]*a,t[2]*a,255],r*4)}r.putImageData(i,0,0)});return r.wrapS=r.wrapT=ht,r}function b3(e){return d3(128,128,t=>{let n=t.createRadialGradient(64,64,0,64,64,64);n.addColorStop(0,`rgba(${e},.9)`),n.addColorStop(.25,`rgba(${e},.3)`),n.addColorStop(1,`rgba(${e},0)`),t.fillStyle=n,t.fillRect(0,0,128,128)})}var x3=3.26,S3={y:4.24,z:-.3},C3={y:-1,z:-2.6},w3=[`asiento`,`tarjetas`,`lanzadera`,`tela`,`costado`,`detras`],T3=(e,t,n)=>new W(e,t,n),E3=(e,t,n)=>Math.min(n,Math.max(t,e)),e6=e=>Math.atan2(Math.sin(e),Math.cos(e)),t6=1.48,n6=new oc(T3(-6.3,r3+.22,-6.7),T3(7.9,6.3,12.9)),r6=new oc(T3(-2.7,-1.9,-4.7),T3(2.7,5.9,4.6)),i6=`telar.vista`,a6=(e,t)=>T3(Math.sin(e)*Math.cos(t),Math.sin(t),Math.cos(e)*Math.cos(t));function o6(e,t,n){let r=e.clone().sub(t),i=r.length();return{m:t,az:Math.atan2(r.x,r.z),el:Math.asin(r.y/i),r:i,f:n,sx:0,sy:0}}function s6(e,t){let n=Math.max(.8,t.x>0?4.8-e.x:4.8+e.x),r=Math.max(.8,t.y>0?6.6-e.y:2.6+e.y),i=Math.max(.8,t.z>0?2.65-e.z:6.5+e.z);return((t.x/n)**4+(t.y/r)**4+(t.z/i)**4)**-.25}function c6(e,t,n,r,i){return e.copy(a6(n,r)).multiplyScalar(i).add(t),e.y=E3(e.y,n6.min.y,n6.max.y),e}var l6=class{cajas;cam=new a_(50,1,.05,60);quieta=!1;toma=o6(T3(5,2,9),T3(0,0,0),40);modo=`sala`;libres=new Map;ritmo=2.4;cual=0;salto=!1;constructor(e){this.cajas=e;try{let e=JSON.parse(localStorage.getItem(i6)??`null`);e&&[...e.m,e.az,e.el,e.z].every(Number.isFinite)&&e.m.length===3&&this.libres.set(`asiento`,{m:T3(e.m[0],e.m[1],e.m[2]).clamp(r6.min,r6.max),az:e.az,el:E3(e.el,-1.48,t6),z:E3(e.z,.12,6),sx:0,sy:0})}catch{}}get encuadre(){return this.modo}set encuadre(e){e!==this.modo&&e!==`asiento`&&this.libres.delete(e),this.modo=e,this.toma.az=e6(this.toma.az);let t=this.libres.get(e);t&&(t.az=this.toma.az+e6(t.az-this.toma.az)),this.ritmo=e===`asiento`?2.4:1.7}get movida(){return this.libres.has(this.modo)}fija(e){let t=this.cam.aspect,n=Math.max(1,1.5/t),r=t>1.15;return e===`asiento`?o6(T3(0,2.06,2.62*Math.max(1,1.18/t)**.9),T3(0,.2,-.34),Math.min(84,55*n**.42)):e===`tela`?o6(T3(0,1.5,1.9),T3(0,-.1,.85),52*n**.5):e===`larga`?r?o6(T3(-.9,3.7,7.4*n),T3(-1.35,-.5,1.2),46):o6(T3(0,3.9,Math.min(12.6,7.4*n)),T3(0,-1.7,.6),46+Math.max(0,n-1.7)*11):r?o6(T3(4.6,1.5,12.4),T3(-2.5,1.75,0),42):o6(T3(2.6,1.6,12.5),T3(0,-.6,0),50)}destino(){let e=this.fija(this.modo),t=this.libres.get(this.modo);if(!t)return e;let n=a6(t.az,t.el),r=t.m,i=Math.max(.45,t.z*s6(r,n)),a=1/0;for(let e of[`x`,`z`])Math.abs(n[e])>1e-5&&(a=Math.min(a,((n[e]>0?n6.max[e]:n6.min[e])-r[e])/n[e]));let o=T3(0,0,0),s=e=>(c6(o,r,t.az,t.el,e),this.cajas.some(e=>e.containsPoint(o)));if(i=Math.min(i,a),s(i))for(let e=1;e<60;e++){if(i+e*.04<a&&!s(i+e*.04)){i+=e*.04;break}if(i-e*.04>.4&&!s(i-e*.04)){i-=e*.04;break}}return{m:r,az:t.az,el:t.el,r:i,f:e.f,sx:t.sx,sy:t.sy}}libre(){this.ritmo=14;let e=this.libres.get(this.modo);if(e)return e;let t=this.fija(this.modo);if(t.az=this.toma.az+e6(t.az-this.toma.az),this.modo===`sala`||this.modo===`larga`){let n=T3(0,this.modo===`sala`?1.3:.4,this.modo===`sala`?-.8:.4),r=a6(t.az,t.el).multiplyScalar(t.r).add(t.m),i=new a_(t.f,this.cam.aspect,.05,60);i.position.copy(r),i.lookAt(t.m),i.updateMatrixWorld(),i.updateProjectionMatrix();let a=n.clone().project(i),o=o6(r,n,t.f);e={m:n,az:this.toma.az+e6(o.az-this.toma.az),el:o.el,z:o.r/s6(n,a6(o.az,o.el)),sx:a.x,sy:a.y}}else e={m:t.m,az:t.az,el:t.el,z:t.r/s6(t.m,a6(t.az,t.el)),sx:0,sy:0};return this.libres.set(this.modo,e),e}guardar(){if(this.modo===`asiento`)try{let e=this.libres.get(`asiento`);e?localStorage.setItem(i6,JSON.stringify({m:e.m.toArray(),az:e6(e.az),el:e.el,z:e.z})):localStorage.removeItem(i6)}catch{}}girar(e,t){let n=this.libre();n.az+=e,n.el=E3(n.el+t,-1.48,t6),this.guardar()}ejes(e){let t=a6(e.az,e.el),n=T3(Math.cos(e.az),0,-Math.sin(e.az));return[n,t.cross(n)]}acercar(e,t=0,n=0){let r=this.libre(),i=E3(r.z*e,.12,6),a=i/r.z,[o,s]=this.ejes(r),c=this.toma.r*Math.tan(this.toma.f*Math.PI/360)*(1-a);r.z=i,r.m.addScaledVector(o,(t-r.sx)*c*this.cam.aspect).addScaledVector(s,(n-r.sy)*c).clamp(r6.min,r6.max),this.guardar()}correr(e,t){let n=this.libre(),[r,i]=this.ejes(n),a=this.toma.r*Math.tan(this.toma.f*Math.PI/360)*2;n.m.addScaledVector(r,-e*a).addScaledVector(i,t*a).clamp(r6.min,r6.max),this.guardar()}casa(){this.libres.delete(this.modo),this.cual=0,this.toma.az=e6(this.toma.az),this.ritmo=3.2,this.guardar()}siguiente(){this.movida||(this.cual=0),this.cual=(this.cual+1)%w3.length;let e=w3[this.cual];if(e===`asiento`)return this.casa(),e;let[t,n]={tarjetas:[T3(1.5,2.25,1.35),T3(0,1.62,-1.2)],lanzadera:[T3(-2.15,1,1.25),T3(.35,.18,-.3)],tela:[T3(0,3.5,1.25),T3(0,-.1,.72)],costado:[T3(6.5,2.5,4.9),T3(0,1.35,-.9)],detras:[T3(-2.9,3.6,-6.6),T3(0,1.1,-2.2)]}[e],r=o6(t,n,0);return this.libre(),this.libres.set(this.modo,{m:n,az:this.toma.az+e6(r.az-this.toma.az),el:r.el,z:r.r/s6(n,a6(r.az,r.el)),sx:0,sy:0}),this.ritmo=3.2,this.guardar(),e}directo(){let e=this.destino();this.toma={...e,m:e.m.clone()},this.salto=!0}cuadro(e){let t=this.destino(),n=this.toma,r=1-Math.exp(-e*this.ritmo),i=(e,t)=>e+(t-e)*r,a=this.salto;this.salto=!1;let o=Math.max(n.m.distanceTo(t.m),Math.abs(n.r-t.r),Math.abs(n.az-t.az)*t.r,Math.abs(n.el-t.el)*t.r,Math.abs(n.f-t.f)*.1,Math.abs(n.sx-t.sx),Math.abs(n.sy-t.sy));this.quieta=o<.006,this.quieta?o>0&&(a=!0,this.toma={...t,m:t.m.clone()}):(n.m.lerp(t.m,r),n.az=i(n.az,t.az),n.el=i(n.el,t.el),n.r=i(n.r,t.r),n.f=i(n.f,t.f),n.sx=i(n.sx,t.sx),n.sy=i(n.sy,t.sy));let s=this.toma,c=this.cam;c6(c.position,s.m,s.az,s.el,s.r),c.fov=s.f,c.lookAt(s.m);let l=1e3*c.aspect;return s.sx||s.sy?c.setViewOffset(l,1e3,-s.sx*l/2,s.sy*500,l,1e3):c.view&&c.clearViewOffset(),c.updateProjectionMatrix(),a}},u6=n3/384,d6=i/2,f6={y:1.3,z:-1.28,lado:.4},p6={w:2.3,h:.375,paso:.415},m6=15,h6=.11,g6=4.9,_6=2.52,v6=2.78,y6=e=>Math.atan2(.08,S3.y)-Math.asin((e-.03-S3.z)/Math.hypot(S3.y,.08)),b6=(e,t,n)=>{let r=t-S3.y,i=n+h6;return[S3.y+r*Math.cos(e)-i*Math.sin(e),S3.z+r*Math.sin(e)+i*Math.cos(e)]},x6=2.49,S6=-.98,C6=2*u6,w6=64,T6=-.42,E6=-.035,eb=(()=>{let e=[S6,E6].map(e=>{let[t,n]=b6(y6(e),S3.y-g6,-.11);return Math.hypot(t-C3.y,n-C3.z)});return{r:(e[1]-e[0])/2,l:(e[1]+e[0])/2}})(),tb=`
  uniform sampler2D uTar; uniform float uLA, uLB, uFase, uVib, uT;
  float azar(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  float sube(float e, float l) { return texelFetch(uTar, ivec2(int(e), int(mod(l, ${d6}.0))), 0).r; }
  // Los hilos vuelven al centro y luego sube cada uno según su agujero, con un respiro propio.
  vec2 calada(float e) {
    vec2 sal;
    float p = clamp((uFase - azar(e) * 0.1) / 0.9, 0.0, 1.0);
    if (p < 0.36) sal = vec2(sube(e, uLA), 1.0 - smoothstep(0.0, 1.0, p / 0.36));
    else { float q = (p - 0.36) / 0.64; sal = vec2(sube(e, uLB), smoothstep(0.0, 0.8, q) + sin(q * 9.4) * 0.07 * (1.0 - q)); }
    return sal;
  }
  float altura(float e) { vec2 c = calada(e); return mix(${(-.2).toFixed(3)}, ${.6.toFixed(3)}, c.x) * c.y; }
`,nb=`
  attribute vec3 aHilo; varying float vLado, vA, vS, vSube; ${tb}
  void main() {
    float e = aHilo.x, s = aHilo.y, zm = ${(i3/a3).toFixed(4)}, tienda = s < zm ? s / zm : 1.0 - (s - zm) / (1.0 - zm);
    float y = altura(e) * tienda + sin(s * 9.42) * sin(uT * 70.0 + e * 1.7) * uVib * 0.02;
    vec3 p = vec3((e + 0.5) * ${u6.toFixed(6)} - ${(n3/2).toFixed(3)} + aHilo.z * ${(u6*.33).toFixed(6)}, y, s * ${a3.toFixed(3)});
    vLado = aHilo.z; vA = y; vS = s; vSube = calada(e).x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,rb=`
  varying float vLado, vA, vS, vSube; uniform float uLuz;
  void main() {
    float r = sqrt(max(0.0, 1.0 - vLado * vLado)), lz = 0.35 + 0.65 * r;
    vec3 c = mix(vec3(0.36, 0.25, 0.17), vec3(0.93, 0.8, 0.6), smoothstep(-0.16, 0.42, vA) * 0.78 + 0.16) * lz;
    c += vec3(1.0, 0.82, 0.55) * pow(max(0.0, 1.0 - abs(vLado + 0.35)), 5.0) * 0.28 * smoothstep(0.0, 0.5, vA);
    c *= mix(1.0, 0.22, smoothstep(0.42, 1.0, vS)) * mix(0.62, 1.0, smoothstep(0.0, 0.16, vS)) * uLuz;
    gl_FragColor = vec4(c * c * 1.15, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,ib=`
  attribute vec2 aHilo; varying float vY, vSube; ${tb}
  void main() {
    float e = aHilo.x, k = aHilo.y, a = altura(e), x = (e + 0.5) * ${u6.toFixed(6)} - ${(n3/2).toFixed(3)}, f = mod(e, 8.0) / 8.0 - 0.44; vec3 p;
    if (k < 0.5) p = vec3(x, -1.5 + a, 0.0); else if (k < 1.5) p = vec3(x, a, 0.0); else if (k < 2.5) p = vec3(x, ${o3.toFixed(2)}, f * 0.5); else p = vec3(x * 0.6, 4.6 + a * 0.4, f * 0.9);
    p.z += ${i3.toFixed(2)}; vY = p.y; vSube = calada(e).x * calada(e).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,ab=`
  varying float vY, vSube; uniform float uLuz;
  void main() { vec3 c = mix(vec3(0.2, 0.13, 0.09), vec3(0.78, 0.6, 0.4), 0.2 + 0.72 * vSube) * mix(0.35, 1.0, smoothstep(-1.4, 0.7, vY)) * uLuz; gl_FragColor = vec4(c * c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,ob=`
  attribute float aS; varying float vX, vS; varying vec3 vP, vN, vLargo;
  attribute vec3 aLargo;
  #ifdef CINTA
  attribute float aSaca;
  #endif
  void main() { vX = position.x / ${n3.toFixed(2)} + 0.5; vS = aS; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vLargo = normalize(mat3(modelMatrix) * aLargo); vec4 v = viewMatrix * w;
    // Mientras está suelto se asoma entre los hilos que lo tapan, sin moverse de su sitio en la pantalla.
    #ifdef CINTA
    v.xyz *= 1.0 - aSaca / length(v.xyz);
    #endif
    gl_Position = projectionMatrix * v; }`,sb=`
  uniform sampler2DArray uDib; uniform float uFilas, uBrillo, uGlow, uBatan, uHilo, uLado, uViva, uTrama, uJunto; uniform vec3 uSeda; varying float vX, vS; varying vec3 vP, vN, vLargo;
  vec4 dib(vec2 q, vec2 dx, vec2 dy) { float y = mod(q.y, ${i*2}.0) / ${ut*2}.0; return textureGrad(uDib, vec3(q.x / 768.0, fract(y), floor(y)), dx, dy); }
  void main() {
    float u = vX * 768.0, r = (uFilas - vS / ${u6.toFixed(6)}) * 2.0;
    vec2 e = vec2(768.0, ${ut*2}.0), gx = vec2(dFdx(u), dFdx(r)), gy = vec2(dFdy(u), dFdy(r)), dx = gx / e, dy = gy / e;
    float an = max(length(vec2(gx.x, gy.x)), length(vec2(gx.y, gy.y))), fino = smoothstep(0.8, 0.25, an), medio = smoothstep(3.6, 0.9, an);
    // De cerca se lee casilla por casilla; de lejos, el promedio.
    vec2 cel = vec2(floor(u) + 0.5, floor(r) + 0.5), q = mix(vec2(u, r), cel, fino);
    vec4 d = r < 0.0 ? vec4(0.4, 0.3, 0.19, 0.35) : dib(q, dx, dy);
    if (r < 0.0) { float a = fract(r / 96.0) * 96.0, w = max(fwidth(r), 0.6), b = 0.0; for (int k = 0; k < 2; k++) b = max(b, 1.0 - smoothstep(2.6, 2.6 + w, abs(a - 78.0 - float(k) * 10.0))); d = mix(d, vec4(0.25, 0.025, 0.05, 0.35), b); }
    // El hilo que aún no es tela se pinta con este mismo material: así, al llegar, no cambia de aspecto.
    #ifdef CINTA
    float hx = uLado > 0.0 ? vX : 1.0 - vX; if (hx > uHilo) discard;
    #endif
    // A dos manos van dos tramas: la izquierda lleva el fondo y la derecha el dibujo. Sueltas, cada una se asoma entera donde le
    // toca y en lo demás es un hilo delgado de su propia seda; al apretarse, entre las dos forman la línea completa.
    #ifdef CINTA
    if (uTrama > 0.5) { float esFig = step(0.55, d.a), mia = uTrama > 1.5 ? esFig : 1.0 - esFig; if (mia < 0.5) { if (abs(vS / ${C6.toFixed(6)} - 0.5) > 0.3 * (1.0 - uJunto)) discard; d = vec4(uSeda, 0.5); } }
    #endif
    float fig = smoothstep(0.5, 0.75, d.a), oro = (1.0 - smoothstep(0.04, 0.12, abs(d.a - 0.784))) * step(0.0, r);
    // Relieve: la figura flota sobre el fondo y recibe luz por el canto.
    float cant = 0.0; if (r > 1.0 && medio > 0.0) cant = (dib(q + vec2(-1.3, 1.3), dx, dy).a - dib(q + vec2(1.3, -1.3), dx, dy).a) * medio;
    float fu = fract(u) - 0.5, fv = fract(r) - 0.5, ie = floor(u), ir = floor(r);
    float amarre = mix(step(mod(ie + ir, 4.0), 0.5), step(mod(ie + ir * 5.0, 6.0), 0.5), fig);
    // Trama: hilo acostado que se abomba entre amarres. Amarre: un punto de urdimbre encima.
    float alto = mix(1.0 - fv * fv * 3.4, 1.0 - dot(vec2(fu, fv), vec2(fu, fv)) * 2.6, amarre * 0.8), hondo = mix(1.0, 0.48 + 0.6 * alto - amarre * 0.2, fino);
    float sarga = 1.0 - (1.0 - fig) * medio * 0.13 * (0.5 + 0.5 * cos((u + r) * 1.5708));
    vec3 onda = vec3(sin(vP.x * 2.3 + vS * 1.1) * 0.05, 0.0, sin(vP.x * 1.1 - vS * 3.1 + 1.0) * 0.06);
    // Por abajo se ve el revés: los mismos colores apagados, cruzados por las tramas que flotan sueltas.
    float reves = gl_FrontFacing ? 0.0 : 1.0; if (reves > 0.5) { float flota = 0.72 + 0.28 * sin(r * 3.14159) * medio, gris = dot(d.rgb, vec3(0.3, 0.55, 0.15)); d.rgb = mix(vec3(gris) * vec3(1.15, 0.98, 0.78), d.rgb, 0.55) * flota * (0.8 + 0.3 * fract(sin(floor(u / 7.0) * 12.9 + ir * 78.2) * 43758.5) * medio); oro = 0.0; cant = 0.0; }
    vec3 N = normalize((vN + onda) * (1.0 - 2.0 * reves) + vLargo * (-fv * 1.25 * fino) + vec3(fu * 0.7 * amarre * fino, 0.0, 0.0)), V = normalize(cameraPosition - vP);
    vec3 L1 = normalize(vec3(-0.62, 0.72, 0.36)), L2 = normalize(vec3(4.0, 3.6, 1.4) - vP), T = vec3(1.0, 0.0, 0.0);
    float dif = max(dot(N, L1), 0.0) * 0.78 + max(dot(N, L2), 0.0) * 0.34;
    vec3 h1 = normalize(L1 + V), h2 = normalize(L2 + V), Tw = normalize(mix(vLargo, T, 0.35 + 0.65 * fig));
    float s1 = pow(max(0.0, 1.0 - pow(dot(Tw, h1), 2.0)), 26.0) * max(dot(normalize(vN + onda), h1), 0.0), s2 = pow(max(0.0, 1.0 - pow(dot(Tw, h2), 2.0)), 40.0) * pow(max(dot(vN, h2), 0.0), 6.0);
    vec3 base = d.rgb * mix(0.68, 0.56, oro) * hondo * sarga; float centelleo = 0.7 + 0.6 * fract(sin(dot(vec2(ie, ir), vec2(12.98, 78.23))) * 43758.5) * fino;
    vec3 brilloC = mix(base * 1.4 + 0.02, vec3(1.0, 0.62, 0.2) * (0.35 + d.rgb), oro);
    vec3 c = base * (vec3(0.3, 0.29, 0.34) + dif * vec3(1.12, 0.98, 0.8)) + brilloC * (s1 * vec3(1.0, 0.86, 0.64) * (0.22 + 0.55 * fig + 1.3 * oro) + s2 * vec3(1.0, 0.66, 0.36) * (0.22 + 0.35 * fig + 1.5 * oro)) * hondo * centelleo;
    c *= 1.0 + cant * 0.75;
    // Sombra del batán y brillo de la línea recién apretada.
    float sombra = mix(1.0, smoothstep(-0.05, 0.5 + uBatan * 0.2, vS), 0.6);
    #ifdef CINTA
    sombra = mix(sombra, 1.0, uViva * 0.85);
    #endif
    c *= sombra;
    c += base * vec3(1.0, 0.8, 0.5) * uBrillo * exp(-vS * 26.0) * 2.2 + base * uGlow * exp(-pow((vP.x + vS * 0.8 - 5.0 + uGlow * 9.0) * 1.1, 2.0));
    #ifdef CINTA
    c = mix(c, d.rgb * hondo * 0.95, uViva * 0.8) + uViva * vec3(1.0, 0.72, 0.36) * uBrillo * 0.5 * exp(-abs(uHilo - hx) * 7.0);
    #endif
    c *= smoothstep(${(r3-.3).toFixed(2)}, -0.7, vP.y) * 0.5 + 0.5;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,cb=`
  attribute float aLinea, aFig, aLuz; varying vec2 vQ; varying float vLinea, vFig, vLuz; varying vec3 vN2;
  void main() { vQ = uv; vLinea = aLinea; vFig = aFig; vLuz = aLuz; vN2 = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,lb=`
  uniform sampler2D uTar, uFigs; uniform float uLuz; varying vec2 vQ; varying float vLinea, vFig, vLuz; varying vec3 vN2;
  float hoyo(vec2 p, float r) { float d = length(p), w = fwidth(d) + 0.0005; return smoothstep(r + w, r - w, d); }
  void main() {
    vec2 t = vec2(${p6.w}, ${p6.paso}), p = (vQ - 0.5) * t; float al = ${(p6.h/2).toFixed(4)}, an = ${(p6.w/2).toFixed(4)};
    float fibra = fract(sin(dot(floor(p * 190.0), vec2(12.9, 78.2))) * 43758.5);
    // Cordón rojo que cose una tarjeta con la otra.
    if (abs(p.y) > al) { float x = abs(p.x), h = min(abs(x - 0.98), min(abs(x - 0.3), 9.0)); if (h > 0.014) discard; gl_FragColor = vec4(vec3(0.2, 0.02, 0.03) * uLuz, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return; }
    vec3 c = vec3(0.4, 0.25, 0.115) * (0.94 + fibra * 0.08); float borde = min(al - abs(p.y), an - abs(p.x)); c *= smoothstep(-0.004, 0.02, borde) * 0.3 + 0.7;
    // Dos campos de 24 columnas y 8 filas: un lugar por hilo de urdimbre.
    float x = abs(p.x) - 0.27, col = x / 0.0285, fila = (p.y + al * 0.86) / (al * 1.72) * 8.0, hueco = 0.0;
    if (col >= 0.0 && col < 24.0 && fila >= 0.0 && fila < 8.0) { float k = p.x < 0.0 ? 23.0 - floor(col) : 24.0 + floor(col); hueco = hoyo((vec2(fract(col), fract(fila)) - 0.5) * vec2(0.0285, al * 0.215), 0.0108) * step(0.5, texelFetch(uTar, ivec2(int(k * 8.0 + floor(fila)), int(mod(vLinea, ${d6}.0))), 0).r); }
    hueco = max(hueco, hoyo(vec2(abs(p.x) - 1.04, p.y), 0.034)); hueco = max(hueco, hoyo(vec2(abs(p.x) - 0.98, abs(p.y) - al + 0.03), 0.012));
    c = mix(c, vec3(0.012, 0.007, 0.006), hueco);
    vec2 f = vec2(p.x / 0.46 + 0.5, p.y / 0.36 + 0.5);
    float tinta = 0.0;
    if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0) { tinta = (gl_FrontFacing ? 1.0 : 0.0) * texture2D(uFigs, vec2((f.x + vFig) / 4.0, f.y)).r; c = mix(c, vec3(0.075, 0.004, 0.012), tinta); }
    float l = (0.42 + 0.72 * max(0.0, dot(vN2, normalize(vec3(-0.4, 0.45, 0.8))))) * mix(0.6, 1.0, vLuz);
    c = c * l + vec3(0.55, 0.32, 0.1) * vLuz * vLuz * 0.17 * (1.0 - hueco) * (1.0 - tinta);
    gl_FragColor = vec4(c * uLuz, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,ub=(e,t,n)=>e+(t-e)*n,db=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},fb=class{gl;tela=new xe;mat;dormido=!1;despertar(){this.dormido=!1,this.medir(),this.gl.shadowMap.needsUpdate=!0}escena=new vs;camara;get cam(){return this.camara.cam}tDib=new ro(this.tela.pintura,768,ut*2,2);tTar=new fd(this.tela.tarjetas,384,d6,gn);u={uTar:{value:this.tTar},uLA:{value:0},uLB:{value:0},uFase:{value:1},uVib:{value:0},uT:{value:0},uLuz:{value:1},uDib:{value:this.tDib},uFilas:{value:0},uBrillo:{value:0},uGlow:{value:0},uBatan:{value:1},uHilo:{value:0},uLado:{value:1},uFigs:{value:null}};atras;batan=new ls;cilindro=new ls;lanzadera=new ls;canilla;hilos=[];cintas=[0,1].map(()=>({uFilas:{value:0},uHilo:{value:0},uLado:{value:1},uViva:{value:1},uTrama:{value:0},uJunto:{value:0},uSeda:{value:new K}}));lanzadera2;canilla2;repisa;va2=0;ciguenal=new ls;bielas=new ls;rama=1;dos=null;cadena;polvo;motas;motaV=new Float32Array(180);motaN=0;fondo=new no(4,4,{type:an,samples:4,depthTexture:new wf(4,4,nn)});borrador=new no(4,4,{type:an,samples:2,depthTexture:new wf(4,4,nn)});telonU={c:{value:this.fondo.texture},p:{value:this.fondo.depthTexture}};pesa=0;fondoListo=!1;get quieta(){return this.camara.quieta}telon=new vs;camT=new u_(-1,1,1,-1,0,1);get encuadre(){return this.camara.encuadre}set encuadre(e){this.camara.encuadre=e}linea=0;parte=0;va=0;alCerrar=null;figuras=[`q`];prox=0;pos=null;spb=.7;desde=9;lado=1;bz=S6;temblor=0;nivel=1;lentos=0;constructor(e){this.gl=new C4({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.gl.toneMapping=6,this.gl.toneMappingExposure=1.42,this.gl.shadowMap.enabled=!0,this.gl.shadowMap.type=1,this.gl.setClearColor(`#0b0808`),this.escena.fog=new _s(`#1a1010`,9,24),this.escena.environment=_3(this.gl),this.escena.environmentIntensity=.42,this.tDib.colorSpace=di,this.tDib.generateMipmaps=!0,this.tDib.minFilter=Ct,this.tDib.magFilter=xt,this.tDib.wrapT=ht,this.tDib.anisotropy=8,this.tTar.minFilter=this.tTar.magFilter=vt,this.tTar.unpackAlignment=1,this.u.uFigs.value=d3(1024,256,e=>{e.fillStyle=`#000`,e.fillRect(0,0,1024,256),[`q`,`8`,`16`,`h`].forEach((t,n)=>function(e,t,n,r,i,a){e.save(),e.translate(n,r),e.fillStyle=e.strokeStyle=a,e.lineWidth=i*.26,e.lineCap=`round`,e.save(),e.rotate(-.38),e.beginPath(),e.ellipse(0,0,i*1.18,i*.82,0,0,7),t===`h`?(e.ellipse(0,0,i*.86,i*.36,0,0,7,!0),e.fill(`evenodd`)):e.fill(),e.restore(),e.beginPath(),e.moveTo(i*1.02,-9),e.lineTo(i*1.02,-168),e.stroke();for(let n=0;n<(t===`8`?1:t===`16`?2:0);n++){let t=-168+n*i*1.5;e.beginPath(),e.moveTo(i*1.02,t),e.bezierCurveTo(i*1.2,t+i*1.4,i*2.9,t+i*1.7,i*2.1,t+i*3.5),e.bezierCurveTo(i*2.4,t+i*2.2,i*1.5,t+i*1.7,i*1.02,t+i*1.5),e.fill()}e.restore()}(e,t,n*256+112,196,30,`#fff`))},!1),this.u.uFigs.value.wrapS=this.u.uFigs.value.wrapT=gt;let t=this.mat=function(){let e=p3([156,100,58],[52,29,17]),t=p3([84,56,40],[27,17,13]),n=p3([200,156,102],[118,80,48]),r=(e,t=1)=>new xh({map:e.map,roughnessMap:e.orm,bumpMap:e.bump,bumpScale:1.1,roughness:t,metalness:0,envMapIntensity:.9});return{nogal:r(e),ebano:r(t,.8),pino:r(n),laton:new xh({color:`#c7923f`,metalness:1,roughness:.32}),hierro:new xh({color:`#5a5654`,metalness:.9,roughness:.5})}}(),n=function(e){let t=new ls,n=f3(1024,1024,(e,t)=>{let n=u3(e/170,t/170),r=u3(e/34+9,t/34),i=l3(e/2.2,t/2.2),a=+(Math.abs(u3(e/120+30,t/120+11)-.5)<.0035&&n>.46),o=l3(e/90+t/60,t/14),s=.62+(n-.5)*.34+(r-.5)*.16+(o-.5)*.08+(i-.5)*.04-a*.22;return[236*s,204*s,164*s,.5+(r-.5)*.7+(o-.5)*.3-a*.4,.94]}),r=f3(1024,1024,(e,t)=>{let n=Math.floor(e/256),r=Math.floor(t/256),i=e-n*256,a=t-r*256,o=u3(e/30,t/30)*5,s=Math.min(1,Math.max(0,(Math.min(i,256-i,a,256-a)-2-o*.5)/5)),c=l3(n*7.3+2,r*5.1),l=u3(e/60,t/60),u=l3(e/2.4,t/2.4),d=(.62+c*.26+(l-.5)*.6+(u-.5)*.1)*(.4+.6*s);return[172*d,104*d,72*d,s*.6+l*.35,.5+.4*l+(1-s)*.2]}),i=d3(1024,512,e=>{e.fillStyle=`#c9b48c`,e.fillRect(0,0,1024,512);let t=(t,n,r,i)=>{e.fillStyle=i,e.beginPath();for(let i=0;i<16;i++){let a=i/16*Math.PI*2+Math.PI/8*0,o=i%2?r*.765:r;e.lineTo(t+Math.cos(a)*o,n+Math.sin(a)*o)}e.fill()};for(let n=0;n<=384;n+=128)for(let r=0;r<=1024;r+=128)e.fillStyle=[`#1f6f78`,`#2b8288`,`#1b5f6c`][Math.floor(c3()*3)],e.save(),e.translate(r+64,n+64),e.rotate(Math.PI/4),e.fillRect(-42.24,-42.24,84.48,84.48),e.restore(),t(r,n,64,`#c9b48c`),t(r,n,59.52,[`#1d3a7a`,`#23458a`,`#18316a`][Math.floor(c3()*3)]),t(r,n,34.56,`#d9cba6`),t(r,n,25.6,`#b8862f`),t(r,n,11.52,`#1d3a7a`);e.fillStyle=`#c9b48c`,e.fillRect(0,416,1024,96),e.fillStyle=`#1d3a7a`,e.fillRect(0,424,1024,80);for(let t=0;t<1024;t+=64)e.strokeStyle=`#d9cba6`,e.lineWidth=6,e.beginPath(),e.moveTo(t,490),e.quadraticCurveTo(t+32,408,t+64,490),e.stroke(),e.fillStyle=`#3aa0a0`,e.beginPath(),e.arc(t+32,480,11,0,7),e.fill();for(let t=0;t<2600;t++)e.fillStyle=`rgba(${c3()>.5?`255,240,210`:`20,14,10`},${c3()*.09})`,e.fillRect(c3()*1024,c3()*512,2+c3()*26,1+c3()*7)}),o=new h3,s=(e,r,i,a,o,s,c=0,l=n)=>{let u=new Ch({map:l.map.clone(),bumpMap:l.bump.clone(),bumpScale:3,envMap:null});for(let t of[u.map,u.bumpMap])t.repeat.set(e/4.6,r/4.6);let d=new ud(new sh(e,r),u);return d.position.set(i,a,o),d.rotation.set(c,s,0),d.receiveShadow=!0,t.add(d),u};s(24,10,0,2.8,-7.6,0),s(24,10,-6.8,2.8,3,Math.PI/2),s(24,10,8.4,2.8,3,-Math.PI/2),s(24,10,0,2.8,s3,Math.PI),s(24,24,0,r3,3,0,-Math.PI/2,r);for(let[e,n,r]of[[0,-7.56,0],[-6.76,3,Math.PI/2],[8.36,3,-Math.PI/2],[0,13.56,Math.PI]]){let a=i.clone();a.repeat.set(7.5,1);let o=new ud(new sh(24,1.6),new xh({map:a,roughness:.28,envMapIntensity:1.1}));o.position.set(e,-1.4000000000000001,n),o.rotation.y=r,o.receiveShadow=!0,t.add(o)}for(let t=0;t<10;t++)o.viga(e.ebano,17,.34,.34,.6,7.1,-6.6+t*2.1);o.viga(e.ebano,.5,.5,22,-3.6,6.7,3),o.viga(e.ebano,.5,.5,22,5.2,6.7,3);let c=new ud(new sh(24,24),new xh({map:e.ebano.map,color:`#554038`,roughness:1}));c.rotation.x=Math.PI/2,c.position.set(0,7.4,3),t.add(c);let l=(e,t)=>{let n=new em,r=t-e*.72;return n.moveTo(-e/2,0),n.lineTo(e/2,0),n.lineTo(e/2,r),n.bezierCurveTo(e/2,r+e*.42,e*.2,t-e*.13,0,t),n.bezierCurveTo(-e*.2,t-e*.13,-e/2,r+e*.42,-e/2,r),n},u=(e,r,i,a,o,s,c)=>{let u=d3(512,1024,e=>{let t=e.createLinearGradient(0,0,0,1024);t.addColorStop(0,`#ffe9c2`),t.addColorStop(.55,`#ffcf8c`),t.addColorStop(1,`#d98a4a`),m3(e,512,1024,128,`#1a0d0a`,t,15)}),d=new ch(l(e,r),16),f=d.attributes.uv,p=d.attributes.position;for(let t=0;t<f.count;t++)f.setXY(t,p.getX(t)/e+.5,p.getY(t)/r);let m=new ud(d,new yu({map:u,color:new K(c,c,c)}));m.position.set(i,a,o),m.rotation.y=s,t.add(m);let h=l(e+.5,r+.34);h.holes.push(new Ep(l(e,r).getPoints(16)));let g=new ud(new ih(h,{depth:.16,bevelEnabled:!0,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:16}),new xh({map:n.map,color:`#cdb59c`,roughness:.9}));g.position.copy(m.position),g.rotation.y=s,t.add(g)};u(2.1,4.1,-6.72,.4,-2.6,Math.PI/2,1.05),u(2.1,4.1,-6.72,.4,1.4,Math.PI/2,1.05),u(1.7,3.3,5.4,.7,-7.5,0,.5);let d=new ls,f=new h3;t.add(d),t.userData.atras=d;let p=new ch(l(3.5,5.6),20),m=p.attributes.uv,h=p.attributes.position;for(let e=0;e<m.count;e++)m.setXY(e,h.getX(e)/3.5+.5,h.getY(e)/5.6);let g=new ud(p,new yu({map:d3(640,1024,v3),fog:!1,color:new K(.8,.8,.8)}));g.position.set(.8,r3,13.5),g.rotation.y=Math.PI,d.add(g);let _=l(4.2,6.02);_.holes.push(new Ep(l(3.5,5.6).getPoints(20)));let v=new ud(new ih(_,{depth:.3,bevelEnabled:!0,bevelSize:.04,bevelThickness:.04,bevelSegments:2,curveSegments:20}),new xh({map:n.map,color:`#cdb59c`,roughness:.9}));v.position.copy(g.position),v.rotation.y=Math.PI,d.add(v);let y=new xh({map:y3(ve()),roughness:.52,envMapIntensity:1.2,side:2});y.emissiveMap=y.map,y.emissive.set(`#ffd9b0`),y.emissiveIntensity=.2;for(let t of[-3.7,5.3]){let n=new sh(2.5,4.6,24,8),r=n.attributes.position,i=n.attributes.uv;for(let e=0;e<r.count;e++)r.setZ(e,Math.sin(r.getX(e)*5.2+t)*.07*(.35+.65*(.5-r.getY(e)/4.6))),i.setY(e,i.getY(e)*(4.6/2.5)*2);n.computeVertexNormals();let a=new ud(n,y);a.position.set(t,1.75,13.34),a.rotation.y=Math.PI,d.add(a),f.rollo(e.nogal,.06,3,t,4.05,13.34);for(let n of[-1,1])f.torneado(e.laton,[[0,.11],[.08,.05],[.08,-.05],[0,-.11]],t+n*1.52,4.05,13.34,0,Math.PI/2)}d.add(f.armar());let b=[...a.slice(0,5),`#a8612a`,`#5c2a55`];for(let t of[-.9,.2,1.3,2.4])o.viga(e.nogal,3.6,.09,.62,-3.9,t,-7.2);for(let t of[-1,1])o.viga(e.nogal,.12,4.9,.64,-3.9+t*1.84,.2,-7.2);let x=new xd(new np(.13,.13,.56,14),new xh({roughness:.55}),30),S=new ao,C=new K;for(let e=0;e<30;e++)x.setMatrixAt(e,S.makeTranslation(-5.45+e%10*.34,-.57+Math.floor(e/10)*1.1,-7.14)),x.setColorAt(e,C.set(b[Math.floor(e*1.7)%b.length]));t.add(x);for(let[n,r,i]of[[4.2,3.3,1.2],[-4.6,4.2,-5.4]]){o.rollo(e.hierro,.012,7-r,n,(r+7)/2+.2,i,1,.012,6),o.torneado(e.laton,[[0,.5],[.05,.46],[.09,.34],[.24,.24],[.26,.2]],n,r,i),o.torneado(e.laton,[[.26,-.24],[.22,-.3],[.07,-.36],[.03,-.46],[0,-.48]],n,r,i);for(let t=0;t<8;t++){let a=t/8*Math.PI*2;o.rollo(e.laton,.012,.46,n+Math.cos(a)*.25,r-.02,i+Math.sin(a)*.25,1,.012,6)}let a=new ud(new lh(.09,16,12),new yu({color:new K(`#ffc877`).multiplyScalar(1.6)}));a.scale.y=1.5,a.position.set(n,r-.04,i),t.add(a);let s=new fu(new Tl({map:b3(`255,190,110`),blending:2,depthWrite:!1,opacity:.4}));s.scale.setScalar(2.4),s.onBeforeRender=(e,t,n)=>{s.material.opacity=.4*Math.min(1,Math.max(0,(n.position.distanceTo(s.position)-1.6)/4))},s.position.set(n,r,i),t.add(s)}t.add(o.armar());let w=d3(64,256,e=>{let t=e.createLinearGradient(0,0,0,256);t.addColorStop(0,`rgba(255,214,160,.5)`),t.addColorStop(1,`rgba(255,190,130,0)`),e.fillStyle=t,e.fillRect(0,0,64,256);let n=e.createLinearGradient(0,0,64,0);n.addColorStop(0,`#000`),n.addColorStop(.3,`rgba(0,0,0,0)`),n.addColorStop(.7,`rgba(0,0,0,0)`),n.addColorStop(1,`#000`),e.fillStyle=n,e.fillRect(0,0,64,256)});for(let e of[-2.6,1.4])for(let n=0;n<3;n++){let r=new ud(new sh(1.5,9),new yu({map:w,blending:2,transparent:!0,opacity:.17,depthWrite:!1,side:2}));r.position.set(-3.6,.9,e-.7+n*.7),r.rotation.set(0,0,Math.PI/3.1),r.rotateY(.5-n*.5),r.renderOrder=6,t.add(r)}return t}(t),r=function(e){let t=new h3,n=x3;for(let r of[-1,1]){t.viga(e.nogal,.22,.22,.86,r*n,4.05,-.4),t.viga(e.ebano,.16,.78,.15,r*n,3.69,-.5,.87),t.viga(e.laton,.24,.04,.3,r*n,4.17,S3.z),t.rollo(e.laton,.09,.15,r*n,S3.y,S3.z);for(let i of[-1,1])t.rollo(e.hierro,.022,.05,r*n,4.205,S3.z+i*.115,1,.022,6);t.viga(e.nogal,.2,.24,.36,r*n,-1.19,C3.z),t.rollo(e.laton,.105,.22,r*n,C3.y,C3.z);for(let i of[-1,1])t.rollo(e.hierro,.022,.05,r*n,-1.05,C3.z+i*.14,1,.022,6);t.viga(e.nogal,.2,.2,2.5,r*n,2.47,-2.2)}for(let r of[-1,1]){for(let i of[-.95,-3.5]){t.viga(e.nogal,.34,7,.34,r*n,1.2999999999999998,i),t.viga(e.nogal,.5,.3,.5,r*n,-2.0500000000000003,i),t.viga(e.nogal,.46,.1,.46,r*n,-1.8400000000000003,i);for(let a of[.42,3.55])t.viga(e.ebano,.42,.09,.42,r*n,a,i);t.torneado(e.laton,[[0,.2],[.05,.18],[.09,.1],[.06,.03],[.1,0]],r*n,4.79,i)}t.viga(e.nogal,.26,.42,6.9,r*n,-.34,-1.35),t.viga(e.nogal,.24,.3,6.6,r*n,-1.4500000000000002,-1.35),t.viga(e.nogal,.24,.34,2.9,r*n,4.05,-2.2),t.viga(e.nogal,.34,2.25,.34,r*n,-1.1,1.95),t.viga(e.nogal,.5,.3,.5,r*n,-2.0500000000000003,1.95),t.torneado(e.laton,[[0,.24],[.06,.22],[.11,.12],[.07,.04],[.13,0]],r*n,.06,1.95),t.viga(e.nogal,.34,2.4,.34,r*n,-1.0000000000000002,-4.6);for(let[i,a]of[[-.95,1],[-3.5,-1]])t.viga(e.ebano,.2,.9,.16,r*n,3.57,i-a*.36,-a*.75)}t.viga(e.nogal,n*2,.3,.3,0,-.22,2.06,0,0,0,.1),t.viga(e.nogal,n*2,.26,.22,0,-1.4800000000000002,1.95),t.viga(e.nogal,n*2,.4,.26,0,4.05,-.95),t.viga(e.nogal,n*2,.4,.26,0,4.05,-3.5),t.viga(e.ebano,7.22,.14,3.3,0,4.34,-2.2),t.viga(e.nogal,6.9799999999999995,.12,3.05,0,4.47,-2.2),t.rollo(e.nogal,.14,n*2,0,-.1,a3),t.rollo(e.pino,.52,4.3,0,-1.1,-4.55);for(let n of[-1,1])t.rollo(e.nogal,.78,.1,n*2.22,-1.1,-4.55,0,.78,40);let r=(e,t,n)=>{let r=d3(t,8,e=>{e.clearRect(0,0,t,8);for(let r=0;r<t;r+=8){let t=.82+c3()*.18,i=e.createLinearGradient(r,0,r+8,0);i.addColorStop(0,n?`rgba(60,38,20,0)`:`#4a3220`),i.addColorStop(.3,`rgb(${232*t},${206*t},${160*t})`),i.addColorStop(.62,`rgb(${190*t},${150*t},${100*t})`),i.addColorStop(1,n?`rgba(60,38,20,0)`:`#4a3220`),e.fillStyle=i,e.fillRect(r,0,8,8)}});return r.wrapS=r.wrapT=ht,r.repeat.x=e,new xh({map:r,color:`#ffe3ba`,roughness:.55,side:n?2:0,alphaTest:n?.45:0})},i=new np(.64,.64,n3,56,1,!0);{let e=i.attributes.uv,t=i.attributes.position;for(let n=0;n<e.count;n++)e.setXY(n,t.getY(n)/n3+.5,.5)}let a=new ud(i,r(6,512,!1));a.rotation.z=Math.PI/2,a.position.set(0,-1.1,-4.55),a.castShadow=a.receiveShadow=!0;let o=new sh(n3,1,1,6),s=o.attributes.position,c=[[.04,-4.4],[0,-4.5],[-.1,-4.545],[-.35,-4.72],[-.6,-4.92],[-.85,-5.1],[-1.1,-5.19]];for(let e=0;e<s.count;e++){let[t,n]=c[Math.floor(e/2)];s.setY(e,t),s.setZ(e,n)}o.computeVertexNormals();let l=new ud(o,r(6,512,!0));l.castShadow=!0,t.viga(e.ebano,6.52,.1,.62,0,o3,i3);for(let n of[-1,1])t.viga(e.laton,.06,.16,.66,n*3.21,o3,i3);for(let n of[-1,1])for(let r of[-1.25,-2.9])t.viga(e.nogal,.2,1.7,.2,n*1.5,5.3500000000000005,r);t.viga(e.nogal,3.4,.22,2,0,6.28,-2.08),t.viga(e.ebano,3.6,.1,2.2,0,6.44,-2.08),t.viga(e.nogal,2.9,1.5,.1,0,5.3,-2.95);for(let n of[-1,1])t.viga(e.nogal,.08,1.5,1.5,n*1.5,5.3,-2.08),t.viga(e.laton,.05,1.3,.03,n*.72,5.3,-3.01);for(let n of[4.7,5.9])t.viga(e.ebano,2.9,.12,.05,0,n,-3.01);for(let n=0;n<48;n++)for(let r=0;r<4;r++)t.rollo(e.laton,.011,1.2,-1.29+n*.055,5.25,-1.66-r*.22,1,.011,5);for(let n of[4.9,5.65])t.viga(e.laton,2.86,.06,.06,0,n,-1.5);t.rollo(e.nogal,.2,2.3,0,5.22,-1.12);for(let n of[-1,1])t.rollo(e.laton,.28,.05,n*1.17,5.22,-1.12),t.viga(e.hierro,.05,.5,.08,n*1.28,5.22,-1.18);for(let n of[-1,1])t.poner(e.laton,g3(.52,30,.07),n*1.72,5.45,-1.9,0,Math.PI/2),t.poner(e.laton,g3(.27,16,.07,5),n*1.72,4.9,-1.38,0,Math.PI/2),t.rollo(e.hierro,.022,5.6,n*2.3,1.75,-1.55,1,.022,8),t.viga(e.hierro,.76,.05,.08,n*2,4.65,-1.55);t.poner(e.laton,g3(.42,36,.06),3.5,-.5,1.5,0,Math.PI/2),t.poner(e.laton,g3(.2,18,.06,5),3.5,-.02,1.14,0,Math.PI/2);let u=t.armar();return u.add(a,l),u.userData.cajas=t.cajas,u}(t);this.camara=new l6(r.userData.cajas),this.atras=n.userData.atras,n.traverse(e=>{e.renderOrder=Math.max(e.renderOrder,3)}),r.traverse(e=>{e.renderOrder=1}),this.fijar(n),this.fijar(r),this.escena.add(n,r),this.telon.add(new ud(new sh(2,2),new yh({depthTest:!0,depthFunc:1,uniforms:this.telonU,vertexShader:`varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`uniform sampler2D c, p; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(c, v).rgb, 1.0); gl_FragDepth = texture2D(p, v).r;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))),this.hacerTela(),this.hacerUrdimbre(),this.hacerBatan(t),this.hacerTarjetas(t),this.hacerPolvo(),this.luces(),addEventListener(`resize`,()=>this.medir()),this.medir()}luces(){let e=new s_(`#ffd3a0`,760,40,.42,.5,1.7);e.position.set(-11.5,8.6,5.2),e.target.position.set(.3,.7,-1.4),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.camera.near=4,e.shadow.camera.far=30,e.shadow.bias=-6e-4,e.shadow.normalBias=.02,e.shadow.radius=2,e.map=d3(512,512,e=>{m3(e,512,512,74,`#1c1512`,`#fff`,7)});let t=new l_(`#ff9c50`,22,16,1.7);t.position.set(4.1,3.2,1.3),this.escena.add(...[e,t].map(e=>(e.layers.enable(1),e)),e.target,this.cielo()),this.gl.shadowMap.autoUpdate=!1,this.gl.shadowMap.needsUpdate=!0}cielo(){let e=new bg(`#9aa2c8`,`#5a3524`,.95);return e.layers.enable(1),e}fijar(e){e.traverse(e=>e.layers.set(1))}pintar(){let{gl:e,cam:t,escena:n}=this,r=this.quieta||this.pesa<8?this.fondo:this.borrador,i=r===this.fondo?1:.55;if(!this.fondoListo||!this.quieta){let a=e.getDrawingBufferSize(new U).multiplyScalar(i).round();(r.width!==a.x||r.height!==a.y)&&r.setSize(a.x,a.y),t.layers.set(1),e.setRenderTarget(r),e.clear(),e.render(n,t),e.setRenderTarget(null),this.fondoListo=this.quieta}this.telonU.c.value=r.texture,this.telonU.p.value=r.depthTexture,e.autoClear=!1,e.clear(),e.render(this.telon,this.camT),t.layers.set(0),e.render(n,t),e.autoClear=!0}hacerTela(){let e=[];for(let t=0;t<=30;t++)e.push([t/30*2.06,t/30*.04000000000000001]);for(let t=1;t<=8;t++){let n=t/8*Math.PI/2;e.push([2.06+Math.sin(n)*.17,-.13+Math.cos(n)*.17])}for(let t=1;t<=26;t++){let n=t/26;e.push([2.23+.05*n+Math.sin(n*3.1)*.03,ub(-.13,r3+.2,n)])}for(let t=1;t<=8;t++){let n=t/8*Math.PI/2;e.push([2.28+.19*(1-Math.cos(n)),r3+.2-.185*Math.sin(n)])}for(let t=1;t<=26;t++){let n=t/26;e.push([2.23+.24+n*2.3,r3+.016+Math.max(0,Math.sin(n*11-.6))*.03*n])}let t=[],n=[],r=[],i=[],a=0;e.forEach(([o,s],c)=>{c&&(a+=Math.hypot(o-e[c-1][0],s-e[c-1][1]));let l=e[Math.max(0,c-1)],u=e[Math.min(e.length-1,c+1)],d=Math.hypot(u[0]-l[0],u[1]-l[1]);for(let e=0;e<=16;e++)if(t.push((e/16-.5)*n3,s+(c>64?Math.sin(e*1.3)*.006:0),o),n.push(a),r.push(0,(u[1]-l[1])/d,(u[0]-l[0])/d),c&&e<16){let t=c*17+e,n=t-16-1;i.push(n,t,n+1,n+1,t,t+1)}});let o=new ml;o.setAttribute(`position`,new q(t,3)),o.setAttribute(`aS`,new q(n,1)),o.setAttribute(`aLargo`,new q(r,3)),o.setIndex(i),o.computeVertexNormals();let s=new ud(o,new yh({vertexShader:ob,fragmentShader:sb,uniforms:this.u,side:2}));s.frustumCulled=!1,this.escena.add(s);let c=new ud(new sh(n3+1,3.6),new yu({map:d3(128,128,e=>{e.filter=`blur(9px)`,e.fillStyle=`rgba(0,0,0,.85)`,e.fillRect(16,16,96,96)}),transparent:!0,depthWrite:!1}));c.rotation.x=-Math.PI/2,c.position.set(0,r3+.006,3.6),this.fijar(c),this.escena.add(c)}hacerUrdimbre(){let e=[],t=[];for(let n=0;n<384;n++)for(let r=0;r<=14;r++){let i=r<=8?r/8*(i3/a3):ub(i3/a3,1,(r-8)/6),a=e.length/3;e.push(n,i,-1,n,i,1),r<14&&t.push(a,a+1,a+2,a+2,a+1,a+3)}let n=new ml;n.setAttribute(`aHilo`,new q(e,3)),n.setAttribute(`position`,new q(new Float32Array(e.length),3)),n.setIndex(t);let r=new ud(n,new yh({vertexShader:nb,fragmentShader:rb,uniforms:this.u,side:2}));r.frustumCulled=!1,this.escena.add(r);let i=[];for(let e=0;e<384;e++)for(let[t,n]of[[0,1],[1,2],[2,3]])i.push(e,t,e,n);let a=new ml;a.setAttribute(`aHilo`,new q(i,2)),a.setAttribute(`position`,new q(new Float32Array(i.length/2*3),3));let o=new mf(a,new yh({vertexShader:ib,fragmentShader:ab,uniforms:this.u}));o.frustumCulled=!1,this.escena.add(o)}hacerBatan(e){let t=new h3,n=_6,r=new xh({color:`#6b3a1c`,roughness:.8});t.viga(e.ebano,6,.2,.3,0,-.32,.02),t.viga(e.nogal,6,.05,.24,0,-.2,.06),t.viga(e.ebano,5.36,.15,.17,0,.62,-.03,0,0,0,.07),t.viga(e.laton,n3+.1,.022,.03,0,.53,-.03),t.viga(e.laton,n3+.1,.022,.03,0,-.17,-.03);for(let n=0;n<=140;n++)t.viga(e.laton,.007,.7,.035,(n/140-.5)*(n3+.04),.18,-.03,0,0,0,.002);for(let i of[-1,1]){t.viga(e.nogal,.13,4.98,.12,i*n,S3.y-2.53,-.11),t.rollo(e.hierro,.1,.17,i*n,S3.y,-.11);for(let r of[-1,1])t.viga(e.hierro,.016,.62,.1,i*n+r*.071,S3.y-.32,-.11,0,0,0,.004);for(let r of[.16,.34,.52])t.rollo(e.laton,.02,.17,i*n,S3.y-r,-.11,0,.02,8);for(let r of[.72,.5,-.17,-.45])t.viga(e.laton,.15,.04,.14,i*n,r,-.11);t.viga(e.hierro,.15,.2,.135,i*n,S3.y-g6,-.11),t.rollo(e.hierro,.035,.32,i*2.68,S3.y-g6,-.11),t.rollo(e.laton,.055,.025,i*2.845,S3.y-g6,-.11),t.viga(e.nogal,.82,.05,.22,i*2.57,-.15,.07),t.viga(e.nogal,.84,.2,.035,i*2.57,-.1,.205),t.viga(e.laton,.84,.018,.045,i*2.57,.005,.205),t.viga(e.nogal,.03,.22,.25,i*2.982,-.09,.09),t.viga(r,.025,.1,.1,i*2.95,-.055,.075)}t.viga(e.nogal,n*2,.11,.09,0,3.5,-.11),t.rollo(e.hierro,.045,x3*2+.3,0,S3.y,-.11);for(let n of[-1,1])t.rollo(e.laton,.07,.04,n*(x3+.15),S3.y,-.11);let i=t.armar(!1);i.position.set(0,-S3.y,h6),this.batan.add(i),this.batan.position.set(0,S3.y,S3.z),this.escena.add(this.batan),this.hacerCiguenal(e);let a=new h3,o=Array.from({length:25},(e,t)=>{let n=t/24;return[.098*Math.sin(Math.PI*n)**.62+.001,n-.5]});a.torneado(e.nogal,o,0,0,0,0,Math.PI/2);for(let t of[-1,1])a.poner(e.laton,new rp(.036,.15,16),t*.48,0,0,0,0,-t*Math.PI/2);let s=a.armar(!1);s.scale.set(1,.72,1.12),this.canilla=new xh({color:`#d29a3a`,roughness:.38});let c=new ud(new tp(.058,.32,6,16),this.canilla);c.rotation.z=Math.PI/2,c.position.y=.045,this.lanzadera.add(s,c),this.escena.add(this.lanzadera),this.canilla2=new xh({color:`#e0ac4c`,roughness:.3,metalness:.35});let l=c.clone();l.material=this.canilla2,this.lanzadera2=new ls,this.lanzadera2.add(s.clone(),l),this.escena.add(this.lanzadera2);let u=new h3;u.viga(e.nogal,6,.05,.16,0,-.2,.3),u.viga(e.laton,6,.03,.012,0,-.17,.38),this.repisa=u.armar(!1),this.repisa.position.copy(i.position),this.batan.add(this.repisa);for(let e of this.cintas){let t=new ml,n=[];for(let e=0;e<w6;e++)n.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3);t.setIndex(n),t.setAttribute(`position`,new Tc(new Float32Array(390),3)),t.setAttribute(`aSaca`,new Tc(new Float32Array(130),1)),t.setAttribute(`aS`,new q(Array.from({length:130},(e,t)=>t%2?C6:0),1)),t.setAttribute(`normal`,new q(Array.from({length:130},()=>[0,1,0]).flat(),3)),t.setAttribute(`aLargo`,new q(Array.from({length:130},()=>[0,0,1]).flat(),3));let r=new ud(t,new yh({defines:{CINTA:1},vertexShader:ob,fragmentShader:sb,uniforms:{...this.u,...e},side:2}));r.frustumCulled=!1,this.hilos.push(r),this.escena.add(r)}}hacerCiguenal(e){let t=eb.r,n=new h3,r=new h3;n.rollo(e.hierro,.05,5.38,0,0,0);for(let i of[-1,1]){for(let r of[-.115,.115])n.viga(e.hierro,.05,t+.2,.16,i*v6+r,t/2,0),n.rollo(e.hierro,.17,.05,i*v6+r,-.06,0);n.rollo(e.laton,.045,.28,i*v6,t,0);let a=2.8699999999999997,o=x3+.42;n.rollo(e.hierro,.05,o-a,i*(o+a)/2,0,0),n.poner(e.laton,g3(.74,56,.07),i*(x3+.3),0,0,0,Math.PI/2),n.rollo(e.hierro,.11,.13,i*(x3+.3),0,0),n.rollo(e.laton,.06,.03,i*o,0,0);let s=i*v6;r.viga(e.nogal,.06,eb.l-.3,.1,s,eb.l/2,0);for(let t of[0,eb.l])r.rollo(e.laton,.085,.075,s,t,0),r.viga(e.laton,.068,.2,.108,s,t?t-.17:.17,0)}this.ciguenal.add(n.armar(!1)),this.ciguenal.position.set(0,C3.y,C3.z),this.bielas.add(r.armar(!1)),this.escena.add(this.ciguenal,this.bielas)}mecer(e){let t=y6(e);this.batan.rotation.x=t;let[n,r]=b6(t,S3.y-g6,-.11),i=n-C3.y,a=r-C3.z,{r:o,l:s}=eb,c=Math.min(s+o-1e-5,Math.max(s-o+1e-5,Math.hypot(i,a))),l=Math.hypot(i,a),u=i/l,d=a/l,f=(o*o-s*s+c*c)/(2*c),p=Math.sqrt(Math.max(0,o*o-f*f))*this.rama,m=u*f+d*p,h=d*f-u*p;return this.ciguenal.rotation.x=Math.atan2(h,m),this.bielas.position.set(0,C3.y+m,C3.z+h),this.bielas.rotation.x=Math.atan2(a-h,i-m),t}hacerTarjetas(e){let t=new h3,n=f6.lado-.03;t.viga(e.nogal,p6.w+.06,n,n,0,0,0);for(let r of[-1,1])t.viga(e.laton,.05,n+.03,n+.03,r*(p6.w/2+.05),0,0),t.rollo(e.hierro,.05,.5,r*(p6.w/2+.3),0,0),t.poner(e.laton,g3(.27,8,.05,4),r*(p6.w/2+.2),0,0,0,Math.PI/2);this.cilindro.add(t.armar(!1)),this.cilindro.position.set(0,f6.y,f6.z),this.escena.add(this.cilindro);let r=new h3;for(let t of[-1,1])r.viga(e.laton,.07,2.9,.09,t*(p6.w/2+.44),f6.y+1.3,f6.z),r.viga(e.laton,.14,.16,.16,t*(p6.w/2+.44),f6.y,f6.z);r.viga(e.ebano,x3*2-.2,.12,.16,0,f6.y+2.7,f6.z-.02);let i=r.armar(!1);this.fijar(i),this.escena.add(i);let a=new sh(p6.w,p6.paso,1,1);for(let e of[`aLinea`,`aFig`,`aLuz`])a.setAttribute(e,new pd(new Float32Array(m6),1));this.cadena=new xd(a,new yh({vertexShader:cb,fragmentShader:lb,uniforms:this.u,side:2}),m6),this.cadena.frustumCulled=!1,this.escena.add(this.cadena)}hacerPolvo(){let e=new Float32Array(660);for(let t=0;t<220;t++)e.set([(Math.random()-.5)*11,Math.random()*7-2,(Math.random()-.5)*11],t*3);let t=new ml;t.setAttribute(`position`,new Tc(e,3));let n=b3(`255,214,160`);this.polvo=new bf(t,new hf({size:.035,map:n,transparent:!0,opacity:.5,blending:2,depthWrite:!1})),this.escena.add(this.polvo);let r=new ml;r.setAttribute(`position`,new Tc(new Float32Array(180).fill(-50),3)),this.motas=new bf(r,new hf({size:.05,map:n,transparent:!0,opacity:.9,blending:2,depthWrite:!1})),this.motas.frustumCulled=!1,this.escena.add(this.motas)}subirTela(){this.tDib.needsUpdate=!0,this.tTar.needsUpdate=!0}colocar(e){this.linea=Math.floor(e+1e-6),this.parte=this.va=this.va2=Math.max(0,e-this.linea),this.lado=this.linea%2?-1:1,this.desde=9,this.subirTela()}tejer(e){let t=Math.floor(e+1e-6);t>this.linea&&(this.cerrar(t),this.alCerrar?.(this.lado)),t>=this.linea&&(this.parte=Math.max(0,e-this.linea))}toque(e){this.u.uVib.value=1,this.u.uBrillo.value=e?1.5:1}cerrar(e){this.linea=e,this.desde=0,this.rama=-1,this.va=this.va2=0,this.lado=e%2?-1:1,this.u.uVib.value=Math.max(this.u.uVib.value,.8);let t=this.motas.geometry.attributes.position;for(let e=0;e<12;e++){let e=this.motaN++%60;t.setXYZ(e,(Math.random()-.5)*n3,.05,.05),this.motaV.set([(Math.random()-.5)*.7,.4+Math.random()*.9,Math.random()*.6],e*3)}}rebote(){this.temblor=1}destello(){this.u.uGlow.value=1}irDirecto(){this.camara.directo(),this.fondoListo=!1}cuadro(e,t){let n=this.u;n.uT.value=t,this.desde+=e/this.spb;let r=this.desde;n.uVib.value*=Math.exp(-e*7),n.uBrillo.value*=Math.exp(-e*5),n.uGlow.value=Math.max(0,n.uGlow.value-e/1.8),this.temblor*=Math.exp(-e*12);let i=S6;if(this.pos!==null){let e=this.pos-Math.floor(this.pos);i+=.12*Math.max(db(.62,1,e)**1.5,1-db(0,.32,e))}let a=Math.min(1,Math.max(0,(this.parte-.86)/.14));i=Math.max(i,ub(S6,E6,a*a)),r<.42&&(i=Math.max(i,ub(E6,S6,db(.04,.42,r)))),this.bz+=Math.max(-e*14,Math.min(e*14,i-this.bz)),i=this.bz,i+=Math.sin(t*90)*this.temblor*.02,this.rama<0&&this.bz<-.965&&(this.rama=1);let o=this.mecer(i);n.uBatan.value=-i;let s=db(.08,.34,r);n.uLA.value=this.linea-1,n.uLB.value=this.linea,n.uFase.value=db(.04,.42,r);let c=db(.1,.34,r);n.uFilas.value=(this.linea-1+c)*2;let l=e=>e<.75?e:Math.min(1,.75+(e-.75)*(.25/.11)),u=e=>Math.min(1,Math.max(0,e-this.linea)),d=this.dos;if(r>.36){let t=1-Math.exp(-e*16);this.va+=(l(d?u(d[0]):this.parte)-this.va)*t,this.va2+=((d?l(u(d[1])):0)-this.va2)*t}let f=this.linea-1+s;this.cilindro.rotation.x=f*Math.PI/2,this.ponerCadena(f);let p=this.va,m=-this.lado*x6,h=this.lado*x6,g=ub(m,h,p),[_,v]=b6(o,-.055,.075),[y,b]=b6(o,-.09,.3);this.lanzadera.position.set(g,_,v),this.lanzadera.rotation.x=o,this.lanzadera.rotation.y=Math.sin(p*Math.PI)*.03,this.lanzadera2.visible=this.repisa.visible=!!d,this.lanzadera.scale.setScalar(d?.7:.8),d&&(this.lanzadera2.scale.setScalar(.7),this.lanzadera2.rotation.x=o,this.lanzadera2.position.set(ub(m,h,this.va2),y,b));let x=this.tela.trama(this.linea),S=`#a3172f`,C=x===`#7e1023`?`#e0ac4c`:x;this.canilla.color.set(d||x===`#7e1023`?S:x),this.canilla2.color.set(C);let w=r<.36,T=w?-this.lado:this.lado;for(let[e,t]of this.hilos.entries()){let n=this.cintas[e],a=e?this.va2:this.va,o=w?1:a,s=d?e?.045:-.045:0;t.visible=(!e||!!d&&!w)&&(w?c<1:a>.004),n.uTrama.value=d&&!w?e+1:0,n.uSeda.value.set(e?C:S),n.uFilas.value=(this.linea+ +!w)*2,n.uHilo.value=w?2:o+ +(o>.995),n.uLado.value=T,n.uViva.value=w?1-db(.16,.34,r):1;let l=t.geometry.attributes.position,u=t.geometry.attributes.aSaca,f=db(.9,1,o)*.8,p=i+.035-C6/2;for(let t=0;t<=w6;t++){let r=t/w6,i=Math.max(0,o-r)*n3+f,a=-C6/2+c*C6;w||(a=Math.max(Math.min(p,-C6/2),ub(-C6/2,ub(e?b:v,T6+s,db(0,.75,i)),db(0,.1,r))));let d=db(-.3,-C6,a),m=ub(.066,C6,d)/2,h=.2*(1-d)*db(.3,.7,i);t===32&&(n.uJunto.value=d);let g=T*(r-.5)*n3,_=.005+Math.max(0,-a)*.03;l.setXYZ(t*2,g,_,a-m),l.setXYZ(t*2+1,g,_,a+m),u.setX(t*2,h),u.setX(t*2+1,h)}l.needsUpdate=u.needsUpdate=!0}let E=this.motas.geometry.attributes.position;for(let t=0;t<60;t++){let n=t*3;this.motaV[n+1]-=e*1.5,E.setXYZ(t,E.getX(t)+this.motaV[n]*e,E.getY(t)+this.motaV[n+1]*e,E.getZ(t)+this.motaV[n+2]*e),E.getY(t)<-.2&&E.setY(t,-50)}E.needsUpdate=!0,this.polvo.position.set(Math.sin(t*.07)*.5,Math.sin(t*.11)*.4,0),this.camara.cuadro(e)&&(this.fondoListo=!1),this.atras.visible=this.cam.position.z<s3-.4,this.pintar(),this.vigilar(e)}M=new ao;Q=new ua;E=new go;V=new W;UNO=new W(1,1,1);ponerCadena(e){let t=this.cadena.geometry,n=t.attributes.aLinea,r=t.attributes.aFig,i=t.attributes.aLuz,a=Math.floor(e),o=f6.lado/2+.006,s=[`q`,`8`,`16`,`h`];for(let t=0;t<m6;t++){let c=a-4+t,l=c-e,u,d,f;l>=0?(u=f6.y+l*p6.paso,d=f6.z+o+Math.sin(Math.min(1,l)*Math.PI)*.07,f=0):l>-2?(f=-l*Math.PI/2,u=f6.y-Math.sin(f)*o,d=f6.z+Math.cos(f)*o):(f=Math.PI,u=f6.y+(-l-2)*p6.paso,d=f6.z-o),this.M.compose(this.V.set(0,u,d),this.Q.setFromEuler(this.E.set(f,0,0)),this.UNO),this.cadena.setMatrixAt(t,this.M),n.setX(t,Math.max(0,c));let p=c-this.linea+this.prox;r.setX(t,this.figuras.length?s.indexOf(this.figuras[(p%this.figuras.length+this.figuras.length)%this.figuras.length]):-3),i.setX(t,Math.max(0,1-Math.abs(l)))}this.cadena.instanceMatrix.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}medir(){if(this.dormido)return;let e=innerWidth,t=innerHeight;this.gl.setPixelRatio(Math.min(devicePixelRatio,1.5)*this.nivel),this.gl.setSize(e,t,!1),this.cam.aspect=e/t,this.cam.updateProjectionMatrix(),this.fondoListo=!1}async preparar(){let{gl:e,cam:t,escena:n}=this,r=[];t.layers.enable(1);for(let i of n.children)i instanceof yg||(e.setRenderTarget(i.layers.mask&2?this.fondo:null),r.push(e.compileAsync(i,t,n)));e.setRenderTarget(null),r.push(e.compileAsync(this.telon,this.camT)),await Promise.race([Promise.all(r),new Promise(e=>setTimeout(e,12e3))])}calibrar(){let e=this.gl.getContext(),t=new Uint8Array(4),n=()=>{let n=performance.now();for(let n=0;n<4;n++)this.pintar(),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,t);return(performance.now()-n)/4};this.pintar(),this.nivel=1,this.medir(),n();let r=0;for(let e=0;e<3&&!((r=n())<=17||this.nivel<=.6);e++)this.nivel=Math.max(.6,this.nivel*Math.max(.75,Math.sqrt(15.5/r))),this.medir();return this.lentos=this.pesa=0,r}vigilar(e){this.quieta?(this.lentos=e>1/26?this.lentos+1:Math.max(0,this.lentos-2),this.lentos>60&&this.nivel>.6&&(this.nivel=Math.max(.6,this.nivel-.12),this.lentos=0,this.medir())):this.pesa<8&&(this.pesa=Math.max(0,this.pesa+(e>1/38?1:-.5)))}info(){return{nivel:this.nivel,llamadas:this.gl.info.render.calls,tri:this.gl.info.render.triangles,linea:this.linea}}},pb=[{nombre:[`El árbol del simurgh`,`The Simurgh's Tree`],dicho:[`Cuento las perlas cada noche y todavía no encuentro una fuera de lugar.`,`I count the pearls every night and have yet to find one out of place.`]},{nombre:[`El gran medallón`,`The Great Medallion`],dicho:[`Por menos que esto he cambiado palacios. Y salí ganando.`,`I have traded palaces for less than this. And come out ahead.`]},{nombre:[`Los caballos de Samarcanda`,`The Horses of Samarkand`],dicho:[`Acérquense con cuidado, que estos caballos todavía galopan.`,`Step closer, but gently: these horses are still galloping.`]},{nombre:[`Los dos dragones`,`The Two Dragons`],dicho:[`Uno pasa por encima del otro y nunca se sueltan. Así quisiera yo a mis ministros.`,`One crosses over the other and neither lets go. If only my ministers did the same.`]},{nombre:[`Las tres liebres`,`The Three Hares`],dicho:[`Cuéntenles las orejas. Yo llevo años y siempre me salen tres.`,`Count their ears. I've been at it for years and I always get three.`]},{nombre:[`La danza de Samarcanda`,`The Dance of Samarkand`],dicho:[`Cuando nadie me ve, la bailo.`,`When no one is watching, I dance it.`]},{nombre:[`El elefante del palanquín`,`The Elephant with the Howdah`],dicho:[`Pedí uno igual de verdad. No cupo por la puerta.`,`I ordered a real one just like it. It would not fit through the door.`]},{nombre:[`Las dos manos del telar`,`The Two Hands at the Loom`],dicho:[`Yo mando en siete reinos. Quien tejió esto manda en el tiempo.`,`I rule seven kingdoms. Whoever wove this rules time itself.`]}],mb=(e,t=``,...n)=>{let r=document.createElement(e);return t&&(r.className=t),r.append(...n),r},hb=(e,t=22)=>`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${e}"/></svg>`,gb=class{sala;niveles;t;i;como;caja=mb(`section`,`galeria`);titulo=mb(`div`,`g-titulo`);tira=mb(`div`,`g-tira`);guia=mb(`p`,`g-guia`);seguir;fichas=[];quita=new AbortController;calla=0;ant;sig;constructor(e,t,n,r,i,a,o){this.sala=e,this.niveles=t,this.t=n,this.i=r,this.como=a;let s=(e,t,n,r=``)=>{let i=mb(`button`,t);return i.type=`button`,r?(i.innerHTML=r,i.title=e,i.setAttribute(`aria-label`,e)):i.textContent=e,i.onclick=()=>{n(),i.blur()},i};this.caja.setAttribute(`aria-label`,n(`Las sedas que tejiste`,`The silks you wove`)),this.titulo.setAttribute(`aria-live`,`polite`),this.ant=s(n(`Seda anterior`,`Previous silk`),`ficha`,()=>e.anterior(),hb(`M15 5l-7 7 7 7`)),this.sig=s(n(`Siguiente`,`Next`),`ficha`,()=>e.siguiente(),hb(`M9 5l7 7-7 7`)),this.fichas=t.map((t,n)=>{let a=s(pb[t].nombre[r],`g-seda`,()=>e.ir(n),` `),o=i(t),c=document.createElement(`canvas`);return c.width=o.width/2,c.height=o.height/2,c.getContext(`2d`).drawImage(o,0,0,c.width,c.height),a.replaceChildren(c),a}),this.seguir=s(n(`Seguir la presentación`,`Resume the show`),`secundario g-seguir`,()=>e.soltar()),this.tira.append(...t.length>1?[this.ant,...this.fichas,this.sig]:[this.sig]),t.length<2&&(this.sig.title=n(`Terminar o repetir`,`Finish or replay`),this.sig.setAttribute(`aria-label`,this.sig.title)),this.caja.append(mb(`div`,`g-cortina`),s(n(`Volver al telar`,`Back to the loom`),`secundario g-volver`,o),this.titulo,mb(`div`,`g-pie`,this.guia,this.seguir,this.tira)),e.alCambiar=(e,t)=>this.fase(e,t);let c={capture:!0,signal:this.quita.signal},l=null;addEventListener(`pointerdown`,e=>{!e.target?.closest?.(`button`)&&(e.stopImmediatePropagation(),1)?l={id:e.pointerId,x:e.clientX,y:e.clientY,gira:e.button===2||e.shiftKey,anduvo:0}:e.stopImmediatePropagation()},c),addEventListener(`pointermove`,t=>{if(!l||l.id!==t.pointerId)return;t.stopImmediatePropagation();let n=t.clientX-l.x,r=t.clientY-l.y;l.anduvo+=Math.abs(n)+Math.abs(r),l.x=t.clientX,l.y=t.clientY,l.anduvo<5||(l.gira?e.girar(n,r):e.mover(n,r),document.body.classList.add(`gira`))},c);for(let e of[`pointerup`,`pointercancel`])addEventListener(e,e=>{l?.id===e.pointerId&&(l=null,document.body.classList.remove(`gira`))},c);addEventListener(`wheel`,t=>{t.stopImmediatePropagation(),t.preventDefault();let n=Math.max(-90,Math.min(90,t.deltaY*(t.deltaMode?30:1)));e.acercar(Math.exp(n*.0026),t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2)},{...c,passive:!1}),addEventListener(`keydown`,t=>{if(t.ctrlKey||t.metaKey||t.altKey||t.key.toLowerCase()===`f`||t.key===`Tab`)return;if((t.key===`Enter`||t.key===` `)&&document.activeElement?.closest?.(`.galeria button`)){t.stopPropagation();return}t.stopImmediatePropagation();let n={ArrowRight:()=>e.siguiente(),ArrowLeft:()=>e.anterior(),ArrowUp:()=>e.acercar(.84),ArrowDown:()=>e.acercar(1.19),"+":()=>e.acercar(.84),"=":()=>e.acercar(.84),"-":()=>e.acercar(1.19),0:()=>e.soltar()," ":()=>e.libre?e.soltar():e.siguiente(),Escape:()=>{e.libre?e.soltar():o()}};n[t.key]&&(t.preventDefault(),!t.repeat||`+-=`.includes(t.key)||t.key===`ArrowUp`||t.key===`ArrowDown`)&&n[t.key]()},c)}fase(e,t){let{t:n,i:r}=this,i=this.niveles.length,a=pb[this.niveles[Math.max(0,t)]],o=e===`final`;this.caja.dataset.fase=e,clearTimeout(this.calla),o&&(this.calla=window.setTimeout(()=>{this.titulo.classList.remove(`ve`),this.guia.classList.remove(`ve`),this.caja.dataset.fase=`pasea`},11500)),this.fichas.forEach((e,n)=>{e.classList.toggle(`elegida`,n===t&&!o),e.setAttribute(`aria-current`,String(n===t&&!o))}),this.ant.disabled=!o&&t<=0,e===`llega`?(this.titulo.classList.remove(`ve`),this.guia.classList.remove(`ve`),this.seguir.hidden=!0):(o?this.titulo.replaceChildren(mb(`h2`,``,i<2?n(`La tejiste tú`,`You wove this`):i<8?n(`${i} sedas tejidas por ti`,`${i} silks woven by you`):n(`Las ocho sedas, tejidas por ti`,`All eight silks, woven by you`)),mb(`p`,`g-dicho`,i<8?n(`«En mi salón siempre hay lugar para la que sigue.»`,`“There is always room in my hall for the next one.”`):n(`«No queda un muro libre en el palacio. Habrá que construir otro.»`,`“There's not a bare wall left in the palace. I'll have to build another.”`))):e!==`libre`&&this.titulo.replaceChildren(mb(`h2`,``,a.nombre[r]),mb(`p`,`g-dicho`,n(`«${a.dicho[r]}»`,`“${a.dicho[r]}”`)),mb(`p`,`g-como`,this.como(this.niveles[t]))),this.titulo.classList.toggle(`ve`,e===`titulo`||e===`elogio`||o),this.seguir.hidden=e!==`libre`,this.guia.textContent=n(`Arrastra para recorrer la seda. Con la rueda te acercas hasta ver cada hilo.`,`Drag to move across the silk. Scroll to get close enough to see each thread.`),this.guia.classList.toggle(`ve`,e===`titulo`||o))}cerrar(){clearTimeout(this.calla),this.quita.abort(),this.sala.alCambiar=null,document.body.classList.remove(`gira`),this.caja.remove()}};function _b(){try{return window.top?.document??document}catch{return document}}function vb(){return!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen)}function yb(){return!!(document.fullscreenElement??_b().fullscreenElement)}async function bb(){try{yb()?await _b().exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){console.warn(`Pantalla completa no disponible:`,e)}window.focus()}var xb=`modulepreload`,Sb={},Cb={},wb=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Tb=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return wb(Sb,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?Cb[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:xb,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete Cb[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(Cb[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Eb=new URLSearchParams(location.search).get(`lang`)===`en`,e8=+!!Eb,X=(e,t)=>Eb?t:e,t8=e=>e[+!!Eb];document.documentElement.lang=Eb?`en`:`es`,document.title=`${X(`El Telar`,`The Loom`)} · Storm Studios`;var n8=document.getElementById(`ui`),Z=(e,t=``,...n)=>{let r=document.createElement(e);return t&&(r.className=t),r.append(...n.filter(e=>e!==null&&e!==``)),r},r8=(e,t,n)=>{let r=Z(`button`,t,e);return r.type=`button`,r.onclick=()=>{r.blur(),n()},r},Q;try{Q=new fb(document.getElementById(`stage`))}catch(e){throw n8.append(Z(`p`,`fatal`,X(`Tu navegador no pudo iniciar los gráficos 3D.`,`Your browser could not start 3D graphics.`))),e}var i8=.15,a8=.05,o8=.4,s8=.3,c8=(e,t,n)=>Math.min(s8,e*t*n),l8={izq:`D`,der:`L`},u8=(()=>{try{return localStorage.getItem(`telar.manos`)===`2`?2:1}catch{return 1}})(),$=null,d8=null,f8=0,p8=1,m8=0,h8=0,g8=0,_8=new Set,v8=new r,y8=null,b8=(()=>{try{return localStorage.getItem(`telar.sonido`)!==`no`}catch{return!0}})(),x8=!1,S8=e=>{try{let t=JSON.parse(localStorage.getItem(`telar.ajuste.3`)??`null`);return t&&Math.abs(t.lat-e)<.04&&Number(t.a)||0}catch{return 0}},C8=0,w8=.11,T8=Z(`div`,`retraso`);T8.setAttribute(`role`,`status`);var E8=!1,ex=0,tx=e=>!!st[e]?.ejercicios[0].otra,nx=e=>{let t=u8,n=[1,2].filter(t=>(u8=t,sx(e)!==null&&!(t===1&&tx(e))));return u8=t,n},rx=()=>st.map((e,t)=>t).filter(e=>nx(e).length),ix=(e=-1)=>u8===2&&!tx(e)?`telar.dos.tela.`:`telar.tela.`,ax=e=>`${u8===2&&!tx(e)?`telar.dos.tapete.`:`telar.tapete.`}${e}`;function ox(e){try{let t=JSON.parse(localStorage.getItem(ix(e)+e)??`null`);if(!t||t.nivel!==e)return null;if((t.v??1)<3){e===0&&!t.v&&(t.p=Math.max(0,t.p-16)),e===1&&t.p>64&&(t.p+=22);let n=st[e].ejercicios;if(t.ej=n.findIndex((n,r)=>i5(e,r)>t.p+1e-6),t.ej<0)return null;let r=t.ej?i5(e,t.ej-1):0;t.correctos=Math.min(n[t.ej].meta-1,Math.floor((t.p-r)/(i5(e,t.ej)-r)*n[t.ej].meta))}let n=st[e].ejercicios[t.ej];return n&&t.correctos<n.meta&&t.p>=0&&t.p<=dx(e)&&Array.isArray(t.previas)&&t.previas.every(e=>st[e])?{nivel:e,ej:t.ej,correctos:t.correctos,p:t.p,previas:t.previas}:null}catch{return null}}function sx(e){let t=e=>{try{let t=JSON.parse(localStorage.getItem(ax(e))??`null`);return Array.isArray(t)&&t.every(e=>st[e])?t:null}catch{return null}},n=t(e);if(n)return n;for(let n=e+1;n<st.length;n++)for(let r of[ox(n)?.previas,t(n)]){let t=r?.indexOf(e)??-1;if(r&&t>=0)return r.slice(0,t)}return null}function cx(e,t=!1){try{if(localStorage.setItem(`${ix()}ultima`,String(e.nivel)),t){localStorage.setItem(ax(e.nivel),JSON.stringify(e.previas)),localStorage.removeItem(ix(e.nivel)+e.nivel);let t=e.nivel+1;st[t]&&!ox(t)&&(localStorage.setItem(ix(t)+t,JSON.stringify({v:3,nivel:t,ej:0,correctos:0,p:0,previas:[...e.previas,e.nivel]})),localStorage.setItem(`${ix()}ultima`,String(t)))}else localStorage.setItem(ix(e.nivel)+e.nivel,JSON.stringify({v:3,nivel:e.nivel,ej:e.ej,correctos:e.correctos,p:e.p,previas:e.previas}))}catch{}}var lx=[],ux=(e,t)=>{lx.push({en:f8+e,fn:t})},dx=e=>_e(e).filas/2,fx=e=>e.ejercicios.reduce((e,t)=>e+t.meta,0),px=e=>st[e.nivel].ejercicios[e.ej],mx=(e,t)=>t?e.otra??[]:e.compases,hx=e=>e.dos||e.alterna,gx=e=>{let t=yx(e);return t===null?e.dos?[0,1]:[0]:[t]},_x=[4,8,16],vx=e=>e.correctos<_x[0]?0:e.correctos<_x[1]?1:2,yx=e=>e.dos&&vx(e)<2?Tx(e,vx(e)?`der`:`izq`):null,bx=e=>e.dos?_x[vx(e)]:px(e).meta,xx=e=>{let t=e.ej?i5(e.nivel,e.ej-1):0;return t+(i5(e.nivel,e.ej)-t)*(bx(e)/px(e).meta)},Sx=[2,6,12],Cx=e=>e.dos?e.correctos<Sx[vx(e)]:e.correctos<4,wx=(e,t)=>t===0?e.lee:e.lee===`der`?`izq`:`der`,Tx=(e,t)=>t===e.lee?0:1,Ex=(e,t,n)=>`${e?`b`:``}${t}.${n}`,e5={izq:X(`Izquierda`,`Left`),der:X(`Derecha`,`Right`)},t5=(e,t,n)=>(ot(px(e),t,n)+e.fase)%2?`izq`:`der`,n5=(e,t,n)=>e.dos?`${e5[wx(e,t)]}: ${n[0].toLowerCase()}${n.slice(1)}`:n,r5=e=>{let t=yx(e);t!==null&&(e.ps[+!t]=e.ps[t]),e.p=e.dos?Math.min(e.ps[0],e.ps[1]):e.ps[0]};function i5(e,t){let n=st[e].ejercicios,r=e=>e.reduce((e,t)=>e+t.pulsos,0);return r(n.slice(0,t+1))/r(n)*dx(e)}var a5=Z(`section`,`carta`),o5=Z(`div`,`hud`),s5=Z(`div`,`cuenta`),c5=Z(`div`,`aviso`),l5=Z(`div`,`pauta`),u5=new mt,d5=Z(`div`,`velo`),f5=Z(`div`,`nueva`);c5.setAttribute(`aria-live`,`polite`),f5.setAttribute(`aria-live`,`polite`),n8.replaceChildren(o5,s5,c5,f5,l5,a5,T8,d5);var p5={entrar:`M3 8V5a2 2 0 0 1 2-2h3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3`,salir:`M9 3v3a2 2 0 0 1-2 2H4M20 9h-3a2 2 0 0 1-2-2V4M4 15h3a2 2 0 0 1 2 2v3M15 20v-3a2 2 0 0 1 2-2h3`},m5=r8(``,`completa`,()=>_5()),h5=1/0,g5=parent!==window;function _5(){bb().finally(()=>{m5.blur()})}function v5(){let e=yb(),t=e?X(`Salir de pantalla completa`,`Exit full screen`):X(`Pantalla completa`,`Full screen`);m5.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${e?p5.salir:p5.entrar}"/></svg>`,m5.title=`${t} (F)`,m5.setAttribute(`aria-label`,t),m5.hidden=g5&&!e,y5.classList.toggle(`sola`,m5.hidden)}addEventListener(`resize`,()=>{h5=f8+.4});var y5=r8(``,`completa bocina`,()=>{if(w7){b8=!b8;try{localStorage.setItem(`telar.sonido`,b8?`si`:`no`)}catch{}n9(),b5()}else{b8=!(b8&&x8);try{localStorage.setItem(`telar.sonido`,b8?`si`:`no`)}catch{}b8?x5():S5(),b5()}});function b5(){let e=b8&&x8,t=w7?e?X(`Silenciar la música`,`Mute the music`):X(`Oír la música`,`Hear the music`):e?X(`Silenciar el telar`,`Mute the loom`):X(`Oír el telar`,`Hear the loom`);y5.title=t,y5.setAttribute(`aria-label`,t),y5.hidden=!m8&&!w7,y5.innerHTML=`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="${e?`M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13`:`m16 9 5 6M21 9l-5 6`}"/></svg>`}vb()&&(n8.append(m5),function(e){for(let t of new Set([document,_b()]))t.addEventListener(`fullscreenchange`,e)}(v5),v5()),n8.append(y5);async function x5(){await($??=new tt).despertar(),x8=!0,b5()}function S5(){$&&v8.parar($),y8=null}var C5=e=>{let t=e.type===`keydown`?document.activeElement:e.target;x8||!m8||!b8||t?.closest?.(`.bocina`)||t?.closest?.(`.tejer`)&&(e.type!==`keydown`||[`Enter`,` `].includes(e.key))||x5()};addEventListener(`pointerup`,C5),addEventListener(`keydown`,C5);function w5(e,...t){a5.className=`carta ${e}`,a5.replaceChildren(...t.filter(e=>!!e)),a5.style.animation=`none`,a5.offsetWidth,a5.style.animation=``;let n=a5.querySelector(`.primario`);ux(.9,()=>{n?.isConnected&&a5.className.indexOf(`fuera`)<0&&!a5.contains(document.activeElement)&&n.focus({preventScroll:!0})})}var T5=()=>{a5.style.animation=``,a5.className=`carta fuera`,document.activeElement?.blur?.()},E5=(...e)=>Z(`div`,`acciones`,...e),e7=0;function t7(e,t=``,n=.7){c5.textContent=e,c5.className=`aviso ve ${t}`;let r=++e7;ux(n,()=>{r===e7&&(c5.className=`aviso`)})}var n7=0;function r7(e,t,n=3.4){f5.replaceChildren(Z(`strong`,``,e),Z(`span`,``,t)),f5.className=`nueva ve`;let r=++n7;ux(n,()=>{r===n7&&(f5.className=`nueva`)})}function i7(e,t=0,n=e.filas){let r=Z(`canvas`);r.width=768,r.height=n*2;let i=r.getContext(`2d`),o=i.createImageData(768,r.height),s=a.map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)));for(let n=0;n<r.height;n++)for(let r=0,i=(e.filas-t)*2-1-n;r<768;r++){let t=s[e.casillas[i*768+r]],a=(n*768+r)*4;o.data[a]=t[0],o.data[a+1]=t[1],o.data[a+2]=t[2],o.data[a+3]=255}return i.putImageData(o,0,0),r}var a7=new Map;function o7(e,t,n=``){a7.has(e)||a7.set(e,i7(_e(e)));let r=Z(`i`);return r.style.height=`${(1-t)*100}%`,Z(`div`,`lamina ${n}`,a7.get(e),r)}var s7=null,c7=null;function l7(e){if(!c7)return;let t=px(e).meta;c7.replaceChildren(...Array.from({length:t},(t,n)=>Z(`i`,`${n<e.correctos?`si`:``}${e.dos&&(n===_x[0]||n===_x[1])?` corte`:``}`))),c7.setAttribute(`aria-label`,X(`${e.correctos} de ${t} compases correctos`,`${e.correctos} of ${t} measures correct`))}function u7(e){let t=px(e),n=t.compases.length,r=Math.max(0,e.visto),i=r-r%n,a=e=>i+e>r?i-n+e:i+e;u5.pintar(t,{otra:e.dos?mx(t,1):null,arriba:e.lee===`der`?0:1,teclas:[l8.der,l8.izq],sola:yx(e),mano:e.alterna?(t,a)=>{let o=t5(e,e.visto<0?t:i+t+(t<r%n?n:0),a);return{tecla:l8[o],izq:o===`izq`}}:null,ayuda:e.ayuda,sosten:X(`sostén`,`hold`),actual:e.visto<0?-1:r%n,motivo:t=>e.visto<0?``:e.fallas.get(a(t))??``,marca:(n,r,a)=>{let o=mx(t,n)[r][a].viene;return e.visto<0?``:e.marcas.get(o?Ex(n,i+r-o.m,o.i):Ex(n,i+r,a))??``},compas:t=>e.visto<0?``:e.juicio.get(a(t))??``})}function d7(){d8=null,Q.dos=null,o5.classList.remove(`ve`),l5.className=`pauta`,f5.className=`nueva`,s5.textContent=``,Q.tela.vaciar();for(let e=0;e<4;e++)Q.tela.agregar(ve());h8=306,Q.colocar(h8),Q.figuras=[`q`],Q.prox=0,Q.alCerrar=null,Q.encuadre=`sala`,m8=1,y8=null,b5(),m7()}var f7=new Map,p7=e=>{let t=f7.get(e);return t||f7.set(e,t=i7(_e(e),e?0:36,e?384:216)),t};function m7(e=!1){let t=Z(`div`,`vels`);t.setAttribute(`role`,`group`),t.setAttribute(`aria-label`,X(`Velocidad`,`Speed`));let n=()=>{let e=st[g8];t.replaceChildren(...[X(`Lento`,`Slow`),X(`Medio`,`Medium`),X(`Rápido`,`Fast`)].map((r,i)=>{let a=r8(r,i===p8?`elegida`:``,()=>{p8=i,n(),t.children[i].focus()}),o=Math.round(e.bpm*e.vels[i]);return a.append(Z(`small`,``,String(o))),a.setAttribute(`aria-label`,X(`${r}, ${o} tiempos por minuto`,`${r}, ${o} beats per minute`)),a.setAttribute(`aria-pressed`,String(i===p8)),a}))},r=Z(`div`,`vels manos`);r.setAttribute(`role`,`group`),r.setAttribute(`aria-label`,X(`Manos`,`Hands`)),[[1,X(`Una mano`,`One hand`)],[2,X(`Dos manos`,`Two hands`)]].forEach(([e,t])=>{let n=r8(t,e===u8?`elegida`:``,()=>{if(u8!==e){u8=e;try{localStorage.setItem(`telar.manos`,String(e))}catch{}m7(!0),a5.querySelectorAll(`.manos button`)[e-1]?.focus()}});n.setAttribute(`aria-pressed`,String(e===u8)),r.append(n)});let i=st.map((e,t)=>ox(t));if(!e)try{let e=Number(localStorage.getItem(`${ix()}ultima`));i[e]&&(g8=e)}catch{}let a=Z(`div`,`acciones`),o=Z(`p`,`nota`),s=()=>{let e=tx(g8);r.style.visibility=e?`hidden`:``,o.textContent=e?X(`Este nivel se toca con las dos manos: la izquierda en la D y la derecha en la L, cada una con su propio ritmo. Primero una, luego la otra y al final juntas.`,`This level takes both hands: left on D and right on L, each with its own rhythm. First one, then the other, then both together.`):u8===2?X(`Dedo medio izquierdo en la D y el derecho en la L. Las manos se alternan, una nota cada una: la letra bajo cada nota te dice cuál.`,`Left middle finger on D, right one on L. Hands take turns, one note each: the letter under each note tells you which.`):X(`Toca con la barra espaciadora, el mouse o el dedo; mejor con audífonos de cable. Arrastra el telar para verlo desde cualquier ángulo.`,`Play with the spacebar, mouse or finger; wired headphones work best. Drag the loom to see it from any angle.`)},c=()=>{let e=i[g8];a.replaceChildren(...[r8(e?X(`Seguir mi tela`,`Continue my cloth`):X(`Sentarse a tejer`,`Sit down and weave`),`primario tejer`,()=>{let t=sx(g8-1);v7(e??{nivel:g8,ej:0,correctos:0,p:0,previas:t?[...t,g8-1]:[]})}),rx().length?r8(X(`Ver mis sedas`,`See my silks`),`secundario tejer`,()=>void r9()):null,e?r8(X(`Empezar otra`,`Start a new one`),`secundario tejer`,()=>{v7({nivel:g8,ej:0,correctos:0,p:0,previas:[]})}):null].filter(e=>!!e))};c(),n(),s();let l=function(e,t){let n=Z(`div`,`nivel`),r=r8(``,`abre`,()=>i.hidden?u():d(!0)),i=Z(`div`,`lista`);i.hidden=!0,i.id=`niveles`,i.setAttribute(`role`,`listbox`),i.setAttribute(`aria-label`,X(`Nivel`,`Level`)),r.setAttribute(`aria-haspopup`,`listbox`),r.setAttribute(`aria-controls`,`niveles`);let a=t=>Z(`span`,``,Z(`b`,``,`${t+1} · ${t8(st[t].nombre)}`),e(t)),o=Z(`i`,`flecha`);o.setAttribute(`aria-hidden`,`true`);let s=()=>{r.replaceChildren(p7(g8),a(g8),o),r.setAttribute(`aria-expanded`,String(!i.hidden)),r.setAttribute(`aria-label`,X(`Nivel ${g8+1}: ${t8(st[g8].nombre)}. ${e(g8)}`,`Level ${g8+1}: ${t8(st[g8].nombre)}. ${e(g8)}`))},c=st.map((e,n)=>{let o=r8(``,``,()=>{g8=n,i.hidden=!0,s(),r.focus(),t()});return o.setAttribute(`role`,`option`),o.tabIndex=-1,o.append(Z(`span`,`hueco`),a(n)),i.append(o),o}),l=e=>{if(i.hidden||e>=c.length)return;let t=c[e].querySelector(`.hueco`);if(t){let n=document.createElement(`canvas`),r=p7(e);n.width=r.width,n.height=r.height,n.getContext(`2d`).drawImage(r,0,0),t.replaceWith(n)}setTimeout(()=>l(e+1),0)};function u(){i.hidden=!1,i.style.maxHeight=`none`;let e=Math.min(i.offsetHeight,innerHeight-28),t=Math.min(r.getBoundingClientRect().bottom+6,innerHeight-14-e);i.style.maxHeight=`${e}px`,i.style.top=`${t-n.getBoundingClientRect().top}px`,c.forEach((e,t)=>{e.className=t===g8?`elegida`:``,e.setAttribute(`aria-selected`,String(t===g8))}),s(),c[g8].focus(),requestAnimationFrame(()=>setTimeout(()=>l(0),30))}function d(e){i.hidden||(i.hidden=!0,s(),e&&r.focus())}return n.addEventListener(`keydown`,e=>{if(i.hidden){(e.key===`ArrowDown`||e.key===`ArrowUp`)&&(e.preventDefault(),e.stopPropagation(),u());return}let t=c.indexOf(document.activeElement),n=c.length,r={ArrowDown:Math.min(n-1,t+1),ArrowUp:Math.max(0,t-1),Home:0,End:n-1}[e.key];e.stopPropagation(),r===void 0?e.key===`Escape`&&(e.preventDefault(),d(!0)):(e.preventDefault(),c[r].focus())}),n.addEventListener(`focusout`,e=>{document.hasFocus()&&!n.contains(e.relatedTarget)&&d(!1)}),s(),n.append(r,i),n}(e=>i[e]?X(`Vas en el ejercicio ${i[e].ej+1} de ${st[e].ejercicios.length}`,`You are on exercise ${i[e].ej+1} of ${st[e].ejercicios.length}`):sx(e)?X(`Tapete terminado`,`Cloth finished`):t8(st[e].lema),()=>{c(),n(),s()});ux(0,v5),w5(`inicio`,Z(`h1`,``,X(`El Telar`,`The Loom`)),Z(`p`,`lema`,X(`Lee el ritmo y tócalo a tiempo. Cada nota deja su hilo en la seda.`,`Read the rhythm and play it in time. Every note leaves its thread in the silk.`)),l,Z(`div`,`ajustes`,t,r),a,Z(`p`,`nota sinbt`,X(`Es un juego de precisión rítmica: te recomendamos no jugarlo con Bluetooth, porque el sonido llega tarde.`,`This is a game of rhythmic precision: we recommend not playing it over Bluetooth, because the sound arrives late.`)),o,Z(`p`,`credito`,X(`Desarrollado por Luis Cardenas para Storm Studios Learning`,`Developed by Luis Cardenas for Storm Studios Learning`))),e&&(a5.style.animation=`none`)}var h7=[-1,0,1],g7=[62,69,74,81];function _7(){let e=null;try{let t=localStorage.getItem(`telar.tono`);e=t===null?null:Number(t)}catch{}let t=h7.filter(t=>t!==e),n=t[Math.floor(Math.random()*t.length)];try{localStorage.setItem(`telar.tono`,String(n))}catch{}return n}async function v7(e){await($??=new tt).despertar(),x8=!0,S5(),T5(),d5.className=`velo ve`,$.mudar(_7()),ux(.55,()=>{m8=0,S5(),b5(),Q.pos=null,Q.tela.vaciar();let t=0;for(let n of e.previas)Q.tela.agregar(_e(n)),t+=dx(n);Q.tela.agregar(_e(e.nivel)),Q.colocar(t+e.p),Q.encuadre=`asiento`,Q.irDirecto(),d5.className=`velo`,y7({...e},t)})}function y7(e,t){if(!$)return;let n=st[e.nivel].bpm*st[e.nivel].vels[p8],r=60/n,i=$.bus(),a=!!st[e.nivel].ejercicios[e.ej]?.otra,o=u8===2&&!a;d8={...e,base:t,bpm:n,spb:r,inicio:0,inicioMs:0,medidas:[],bus:i,lat:$.latencia,sonado:0,previo:0,marcas:new Map,juicio:new Map,fallas:new Map,cortas:0,juzgado:-1,visto:-9,activas:[null,null],ps:[e.p,e.p],alterna:o,fase:0,previa:null,dos:a,lee:`der`,salidas:[i,i],ayuda:!0,malos:0,vacios:0,notas:0,mel:null,limpios:0,medidos:0,errores:[],pausa:!1,ultimo:[-9,-9],toco:!1};let s=d8;C8=S8(s.lat),Q.figuras=[],Q.encuadre=`asiento`,Q.alCerrar=()=>{$&&!s.pausa&&$.maquina($.ctx.currentTime,s.bus)},b7(s,$.ctx.currentTime+1.2,0)}function b7(e,t,n){let r=px(e);e.previo=r.medidas[0]===3?6:8,e.inicio=t+e.previo*e.spb,e.inicioMs=performance.now()+(e.inicio-$.ctx.currentTime)*1e3,e.medidas=[],e.sonado=-e.previo-1+n,e.marcas.clear(),e.juicio.clear(),e.fallas.clear(),e.juzgado=-1,e.visto=-9,e.ultimo=[-9,-9],e.activas=[null,null],e.ps=[e.p,e.p],e.fase=0,e.previa=null,hx(e)&&e.salidas[0]===e.bus&&(e.salidas=$.lados(e.bus,.45)),e.ayuda=Cx(e),e.malos=e.vacios=0,Q.spb=e.spb,e.mel=function(e,t,n,r,i,a){let o=Se[e];if(!o)return null;let s=o.length,c=t=>[0,Ce(e),7].includes(o[(t%s+s)%s]),l=o.indexOf(7),u=s+(s>5?2:1),d=s>5?-2:-1,f=t.compases.flatMap((e,n)=>e.flatMap((e,r)=>e.suena?[{m:n,i:r,x:e,en:t.inicios[n]+e.en}]:[]));return[0,1,2,3].map(e=>{let p=e===2,m=i+(p?(a-i)/2:0),h=(a-i)/2,g=f.map(e=>function(e,t,n){let r=Math.floor(t%1*768),i=0,a=0;for(let o=0;o<4;o+=2){let s=Math.min(e.filas*2-1,Math.floor(t)*n*2+o);for(let t=0;t<109;t+=3)i+=we[e.casillas[s*768+(r+t)%768]],a++}return i/a}(n,m+e.en/t.vuelta*h,r)),_=[...new Set(g)].sort((e,t)=>e-t),v=g.map(e=>d+(_.length>1?_.indexOf(e)/(_.length-1):.5)*(u-d)+ +!!p),y=t.compases.map(e=>e.map(()=>0)),b=e===1||e===3?0:l,x=p?l:0,S=1,C=0;return f.forEach((e,t)=>{let n=x,r=t===f.length-1,i=t===f.length-2,a=e.x.en===0||e.x.en%1==0&&e.x.dur>=1;if(r)x=[b-s,b,b+s].filter(e=>e>=d&&e<=u).sort((e,t)=>Math.abs(e-x)-Math.abs(t-x))[0];else if(t){let r=e.x.dur<.5?1:2,o=Math.round(v[t])-x;if((x+=Math.max(-r,Math.min(r,o)))===n&&(C||e.x.dur<1)&&(x+=x>=u?-1:x<=d?1:S),a&&!c(x)){let e=[x-1,x+1].filter(e=>c(e)&&e>=d&&e<=u&&e!==n);e.length&&(x=e.sort((e,n)=>Math.abs(e-v[t])-Math.abs(n-v[t]))[0])}if(i){let e=[b-s,b,b+s].filter(e=>e>=d&&e<=u).sort((e,t)=>Math.abs(e-n)-Math.abs(t-n))[0];(Math.abs(e-x)!==1||Math.abs(x-n)>2)&&(x=n>e||n===e&&e<=0?e+1:e-1),x>u&&(x=e-1),x<d&&(x=e+1)}}x===n?t&&C++:(S=Math.sign(x-n),C=0),y[e.m][e.i]=(e=>I+12*Math.floor(e/s)+o[(e%s+s)%s])(x)}),y})}(e.nivel,r,_e(e.nivel),2,e.ej?i5(e.nivel,e.ej-1):0,i5(e.nivel,e.ej));let i=e.mel?e.mel.flat(2).filter(Boolean):ct;$.preparar([...g7,38,45,50,...i,...i.map(e=>e+12)]),function(){if(!d8)return;let e=d8,t=px(e),n=st[e.nivel].ejercicios.length;(c7=Z(`div`,`cuentas`)).setAttribute(`role`,`img`),l5.replaceChildren(Z(`header`,``,Z(`span`,``,Z(`b`,``,`${e.ej+1}`),X(` de ${n}`,` of ${n}`)),Z(`strong`,``,t8(t.nombre)),e.dos?Z(`em`,[`izq`,`der`,`dos`][vx(e)],[X(`Izquierda sola`,`Left alone`),X(`Derecha sola`,`Right alone`),X(`Las dos juntas`,`Both together`)][vx(e)]):null,c7),u5.caja),l5.className=`pauta ve`,l7(e),s7=o7(e.nivel,e.p/dx(e.nivel),`chica`),o5.replaceChildren(s7,r8(X(`Pausa`,`Pause`),`secundario chico`,x7)),o5.classList.add(`ve`)}(),e.cortas=0,u7(e),u5.mover(r,null),u5.correr(r,0,null),u5.correr(r,1,null),r7(t8(r.nombre),e.alterna&&!e.notas?X(`Una nota con cada mano. Empieza la derecha, con la L`,`One note per hand. Start with the right, on L`):e.dos&&vx(e)?vx(e)===1?X(`Ahora la derecha sola, con la L`,`Now the right hand alone, on L`):X(`Las dos juntas: D y L`,`Both together: D and L`):e.dos&&!e.ej?X(`Cada mano lee su renglón. Primero la izquierda sola, con la D`,`Each hand reads its own line. First the left alone, on D`):t8(r.nuevo),Math.min(6.5,e.previo*e.spb))}function x7(){if(!d8||d8.pausa||!$)return;let e=d8;for(let t of gx(e))l9(e,t);e.pausa=!0,_8.clear(),cx(e),$.callar(e.bus),T8.classList.remove(`ve`),Q.pos=null,s5.textContent=``,c5.className=`aviso`,f5.className=`nueva`,o5.classList.remove(`ve`),l5.className=`pauta`,Q.encuadre=`larga`;let t=st[e.nivel].ejercicios.length;w5(``,Z(`h2`,``,X(`Tu tela`,`Your cloth`)),Z(`p`,``,X(`Vas en el ejercicio ${e.ej+1} de ${t}, con ${e.correctos} de ${px(e).meta} compases. Aquí te espera, aunque cierres la página.`,`You are on exercise ${e.ej+1} of ${t}, with ${e.correctos} of ${px(e).meta} measures. It waits here, even if you close the page.`)),E5(r8(X(`Seguir tejiendo`,`Keep weaving`),`primario`,()=>{T5(),y7({nivel:e.nivel,ej:e.ej,correctos:e.correctos,p:e.p,previas:e.previas},e.base)}),r8(X(`Volver al inicio`,`Back to start`),`secundario`,S7)))}function S7(){d5.className=`velo ve`,ux(.5,()=>{d7(),Q.irDirecto(),d5.className=`velo`})}var C7=null,w7=null,T7=!1,E7=null,e9=null,t9=Z(`div`,`g-espera`);function n9(){e9&&$&&e9.gain.setTargetAtTime(w7&&b8?.8:0,$.ctx.currentTime,w7?.5:.25)}async function r9(e=-1){let t=rx();if(!t.length||T7||w7)return;T7=!0,await($??=new tt).despertar(),x8=!0,S5(),T5(),t9.replaceChildren(Z(`strong`,``,X(`El sultán se está acomodando el turbante…`,`The sultan is straightening his turban…`)),Z(`i`)),t9.style.setProperty(`--va`,`0.04`),t9.classList.add(`ve`),await new Promise(e=>setTimeout(e,480)),m8=0,d8=null,Q.pos=null,Q.alCerrar=null,b5(),Q.dormido=!0;try{let{Sala:e}=await Tb(async()=>{let{Sala:e}=await import(`./sala-BJ4WPcvk.js`);return{Sala:e}},[],import.meta.url);if(await(C7??=new e(Q.gl,Q.mat)).armar(t,e=>t9.style.setProperty(`--va`,String(.1+e*.9))),!T7){i9();return}C7.calentar()}catch(e){console.error(e),C7=null;let t=T7;T7=!1,i9(),t&&S7(),ux(.6,()=>{let e=a5.querySelector(`.inicio .nota`);e&&(e.setAttribute(`role`,`alert`),e.style.color=`#ffb39a`,e.textContent=X(`La sala no abrió. Recarga la página e inténtalo otra vez: tus sedas están guardadas.`,`The hall did not open. Reload the page and try again: your silks are saved.`))});return}let n=$.bus(),r=$;n.gain.value=.8;let i=()=>r.ctx.currentTime;C7.sultan.alAplaudir=()=>{b8&&r.palma(i(),n)},C7.alSonar=(e,t=3)=>{b8&&(e===`cae`?r.seda(i(),t,n):e===`llueve`&&[62,69,74,78,81,86].forEach((e,t)=>r.pulsar(e,i()+t*.13,n,.16)))},$.mudar(0),w7=new gb(C7,t,X,e8,p7,e=>{let t=nx(e),n=tx(e)?X(`un ritmo en cada mano`,`one rhythm in each hand`):t.length>1?X(`a una y a dos manos`,`with one hand and with two`):t[0]===2?X(`a dos manos`,`with two hands`):X(`a una mano`,`with one hand`);return`${t8(st[e].nombre)}, ${n}. ${X(`${fx(st[e])} compases correctos.`,`${fx(st[e])} correct measures.`)}`},a9),n8.append(w7.caja,m5,y5),b5(),C7.empezar(Math.max(0,t.indexOf(e))),function(){let e=0;try{e=(Number(localStorage.getItem(`telar.salon`))||0)%2,localStorage.setItem(`telar.salon`,String(1-e))}catch{}E7||(E7=new Audio,E7.preload=`auto`,e9=$.grabacion(E7),E7.onended=()=>{let e=E7;e.src=e.src.includes(`salon-1`)?`./musica/salon-2.mp3`:`./musica/salon-1.mp3`,w7&&e.play().catch(()=>{})}),E7.src=`./musica/salon-${e+1}.mp3`,E7.currentTime=0,E7.play().catch(()=>{}),n9()}(),T7=!1,mS=performance.now(),setTimeout(()=>t9.classList.remove(`ve`),60)}function i9(){C7?.cerrar(),Q.despertar(),t9.classList.remove(`ve`)}function a9(){if(T7){T7=!1,S7();return}if(!w7)return;let e=w7;d5.className=`velo ve`,d5.style.zIndex=`5`,C7?.soltar(),setTimeout(()=>{w7===e&&(e.cerrar(),w7=null,n9(),setTimeout(()=>{w7||E7?.pause()},900),i9(),S7(),ux(1,()=>{d5.style.zIndex=``}))},480)}n8.append(t9),addEventListener(`message`,e=>{e.origin!==location.origin||e.data?.type!==`storm:back`||d5.classList.contains(`ve`)||(a5.classList.contains(`inicio`)&&!a5.classList.contains(`fuera`)?parent.postMessage({type:`storm:back-exit`},location.origin):w7||T7?a9():(x7(),S7()))});var o9=X(`Faltó una nota`,`A note was missed`);function s9(e,t,n=0){let r=mx(e,n),i=it(e,t),a=[];for(let t=Math.max(0,i-1);t<=i+1;t++)r[(t%r.length+r.length)%r.length].forEach((n,r)=>{n.suena&&a.push({m:t,i:r,en:rt(e,t)+n.en,x:n})});return a}var c9=(e,t)=>((t-e.inicioMs)/1e3-e.lat-C8/1e3)/e.spb;function l9(e,t,n=!1){let r=e.activas[t];if(r&&(n&&(e.ps[t]=r.p0+r.lineas,r5(e)),r.callar?.(),e.activas[t]=null,r.larga)){let i=Ex(t,r.m,r.i);e.marcas.get(i)===`va`&&e.marcas.set(i,`bien`),u5.correr(px(e),t,null),n&&(e.cortas=0,c5.classList.contains(`fijo`)&&(c5.className=`aviso`),u7(e))}}var u9=(e,t,n)=>{let r=e.notas++,i=px(e).compases.length;return e.mel?.[Math.floor(t/i)%4][t%i][n]||ct[r%ct.length]},d9=e=>e.corta||e.ata>0||e.sincopa>0||e.son>=2,f9=e=>{let t=Math.floor(e+.01),n=e-t;return n<.02?X(`${t} tiempos`,`${t} full beats`):Math.abs(n-.5)<.02?X(`${t} tiempos y medio`,`${t}½ beats`):n<.5?X(`${t} tiempos y un tercio`,`${t}⅓ beats`):X(`${t} tiempos y dos tercios`,`${t}⅔ beats`)};function p9(e,t,n){e.fallas.has(t)||e.fallas.set(t,n)}function m9(e,t,n=`der`){let r=d8;if(!r||r.pausa||!$)return;if(yx(r)!==null&&Tx(r,n)!==yx(r)){t7(n===`der`?X(`Por ahora, solo la izquierda`,`Left hand only for now`):X(`Por ahora, solo la derecha`,`Right hand only for now`),``,1.2);return}let i=px(r),a=r.dos?Tx(r,n):0,o=+!a,s=mx(i,a),c=r.salidas[r.alterna?n===`der`?0:1:a],l=c9(r,e),u=$.ctx.currentTime,d=t=>{let n=((e-r.inicioMs)/1e3-r.lat-t*r.spb)*1e3;if(!(Math.abs(n)>300)&&(r.errores.push(n),r.errores.length>16&&r.errores.shift(),r.errores.length>=4)){C8=Math.max(-180,Math.min(180,M(r.errores)));try{localStorage.setItem(`telar.ajuste.3`,JSON.stringify({a:Math.round(C8),lat:+r.lat.toFixed(3)}))}catch{}}};if(l<-.45){d(Math.round(l)),$.sordo(u,r.bus);return}let f=s9(i,l,a),p=null,m=1/0;for(let e of f){let t=Math.abs(l-e.en);t<m&&(m=t,p=e)}let h=Math.max(0,it(i,l));if(l*r.spb-r.ultimo[a]<.07)return;r.ultimo[a]=l*r.spb,r.toco=!0;let g=p?Math.min(...f.filter(e=>e!==p).map(e=>Math.abs(e.en-p.en)))*r.spb:9,_=Math.min(i8,g*.45,i.tercios&&p&&p.en%1>.01?r.spb*.12:9),v=p?Ex(a,p.m,p.i):``,y=p?(l-p.en)*r.spb:9;if(p&&Math.abs(p.en-Math.round(p.en))<.01&&d(p.en),!p||r.marcas.has(v)||Math.abs(y)>_*2){Q.rebote(),$.sordo(u,r.bus);let e=Math.min(nt(i,h)-.01,l-rt(i,h)+(i.tercios?i.compuesto&&s.flat().some(e=>e.dur<.2)?.08:.16:.25)),t=s[h%s.length].find(t=>e>=t.en&&e<t.en+t.dur),n=!!t?.viene,c=!!t&&!t.suena&&!n;if(r.dos&&yx(r)===null&&s9(i,l,o).some(e=>Math.abs(e.en-l)*r.spb<i8&&!r.marcas.has(Ex(o,e.m,e.i)))){let e=wx(r,o),t=X(`Esa era de la ${e===`der`?`derecha`:`izquierda`}`,`That one was for the ${e===`der`?`right`:`left`} hand`);p9(r,h,t),t7(t,`mal`,1.2),u7(r);return}p9(r,h,n5(r,a,n?X(`La nota ligada no se toca`,`Don't tap the tied note`):c?X(`Tocaste en un silencio`,`You tapped on a rest`):X(`Hubo un toque de más`,`One tap too many`))),t7(n?X(`Ligada: sigue sonando, no se toca`,`Tied: it keeps sounding, no new tap`):c?X(`Aquí hay silencio`,`This is a rest`):X(`Un solo toque por nota`,`One tap per note`),`mal`,.9),u7(r);return}let b=!1;if(r.alterna){let e=ot(i,p.m,p.i),t=t5(r,p.m,p.i)!==n;b=t&&r.previa?.k===e-1&&r.previa.mano===n,t&&!b&&(r.fase=+!r.fase),r.previa={k:e,mano:n}}let x=Math.abs(y)<=_;if(r.marcas.set(v,x?d9(p.x)?`va`:`bien`:`mal`),r.vacios=0,!x){p9(r,p.m,n5(r,a,y<0?X(`Tocaste antes`,`You tapped early`):X(`Tocaste después`,`You tapped late`))),Q.rebote(),$.sordo(u,r.bus),t7(n5(r,a,y<0?X(`Antes`,`Early`):X(`Después`,`Late`)),`mal`),u7(r);return}if(b){let e=n===`der`?X(`Repetiste la L: tocaba la D`,`You repeated L: it was D's turn`):X(`Repetiste la D: tocaba la L`,`You repeated D: it was L's turn`);r.marcas.set(v,`mal`),p9(r,p.m,e),Q.rebote(),$.sordo(u,r.bus),t7(e,`mal`,1.2),u7(r);return}l9(r,a,!0);let S=(i5(r.nivel,r.ej)-(r.ej?i5(r.nivel,r.ej-1):0))/(r.dos?i.meta/s.length*s.flat().reduce((e,t)=>e+t.son,0):i.pulsos),C=Math.max(S*.25,Math.min(S,(xx(r)-r.ps[a])/Math.max(.5,function(e,t,n,r,i){let a=mx(t,n),o=a.length,s=(e,t=0)=>a[e%o].reduce((e,n,r)=>e+((n.suena||n.viene)&&r>=t?n.dur:0),0),c=bx(e),l=e.correctos+ +(e.juzgado<r-1&&!e.fallas.has(r-1)),u=s(r,i);e.fallas.has(r)||l++;for(let e=r+1;l<c;e++,l++)u+=s(e);return u}(r,i,a,p.m,p.i)))),w=dx(r.nivel)-.02,T=d9(p.x),E=p.x.tras,D=E&&{...E,m:p.m+E.m},O=a?p.x.en===0?38:p.x.en===2?50:45:u9(r,p.m,p.i),k=p.x.son*r.spb;r.activas[a]={v:a,m:p.m,i:p.i,p0:r.ps[a],lineas:Math.max(0,Math.min(w-r.ps[a],C*p.x.son)),de:Math.min(l,p.en+.2),fin:p.en+p.x.son,en:p.en,dur:p.x.son,larga:T,ata:p.x.ata,sincopa:p.x.sincopa,silencio:D,quien:t,callar:D?$.arco(O,u,Math.max(.2,k-y)+s8+.1,c):T?$.arco(O,u,Math.max(.3,k-y),c):null},a?(yx(r)!==null&&$.lanzar(u,k,Q.linea%2?-1:1,r.bus),$.pulsar(O,u,c,.5,D?k:Math.min(k*2,r.spb*2.5))):($.lanzar(u,k,Q.linea%2?-1:1,r.bus),$.pulsar(O,u,c,.6,k*(D?1:2.2)),r.correctos>=i.meta/2&&$.pulsar(O+12,u,c,.11,k*(D?.9:1.6))),Q.toque(Math.abs(y)<=a8),u7(r)}function h9(e,t){_8.delete(t);let n=d8,r=n?.activas.find(e=>e?.quien===t);if(!n||n.pausa||!r?.larga)return;let i=c9(n,e),a=Math.max(r.m,it(px(n),i));if(r.silencio){if(r.callar?.(),r.callar=null,(r.fin-i)*n.spb<=c8(r.dur,n.spb,.45)){n.marcas.set(Ex(r.v,r.silencio.m,r.silencio.i),`bien`),u7(n);return}n.ps[r.v]=g9(r,i),r5(n),l9(n,r.v),n.marcas.set(Ex(r.v,r.m,r.i),`mal`),p9(n,a,n5(n,r.v,X(`Soltaste antes del silencio`,`You let go before the rest`))),n.cortas++,n.cortas>1?t7(X(`Mantén presionado y suelta justo en el silencio`,`Keep holding and let go right on the rest`),`mal fijo`,60):t7(X(`Sostén hasta el silencio`,`Hold until the rest`),`mal`,1.8),u7(n);return}let o=Math.max(r.ata,r.sincopa);i-r.en>=Math.max(r.dur*o8,o-Math.min(.08/n.spb,o*.25))||(n.ps[r.v]=g9(r,i),r5(n),l9(n,r.v),n.marcas.set(Ex(r.v,r.m,r.i),`mal`),p9(n,a,n5(n,r.v,r.ata?X(`Faltó sostener la ligadura`,`The tied note wasn't held to the end`):r.sincopa?X(`Faltó sostener la síncopa`,`You cut the syncopation short`):X(`Faltó sostener ${f9(r.dur)}`,`Hold it for ${f9(r.dur)}`))),n.cortas++,n.cortas>1?t7(X(`No sueltes: mantén presionado mientras corre el hilo`,`Don't let go: keep holding while the thread runs`),`mal fijo`,60):r.ata?t7(X(`No sueltes: está ligada a la que sigue`,`Keep holding: it's tied to the next note`),`mal`,1.8):r.sincopa?t7(X(`No sueltes: la síncopa pasa sobre la parte fuerte`,`Keep holding: the syncopation rings over the strong beat`),`mal`,1.8):t7(X(`No sueltes todavía: dura ${f9(r.dur)}`,`Don't let go yet: it lasts ${f9(r.dur)}`),`mal`,1.8),u7(n))}var g9=(e,t)=>e.p0+e.lineas*Math.min(1,Math.max(0,(t-e.de)/Math.max(.05,e.fin-e.de))),{camara:_9}=Q,v9=.0055,y9=null,b9=()=>!!d8&&!d8.pausa,x9=0,S9=null,C9=null;function w9(){if(!C9)return;let e=C9;C9=null,y9=`mouse`,_8.add(e.id),m9(e.ms,e.id)}function T9(e){let t=e.buttons&~x9,n=x9&~e.buttons,r=!!e.target.closest?.(`button`);if(x9=e.buttons,t&&!r){if(t&1&&b9()&&!hx(d8)){if(y9===`mouse`)_8.add(e.pointerId),m9(e.timeStamp,e.pointerId);else{let t=C9={id:e.pointerId,ms:e.timeStamp,x:e.clientX,y:e.clientY};setTimeout(()=>{C9===t&&w9()},170)}}else S9={x:e.clientX,y:e.clientY,correr:!!(t&4)||e.shiftKey}}if(C9&&Math.hypot(e.clientX-C9.x,e.clientY-C9.y)>7&&(S9={x:C9.x,y:C9.y,correr:e.shiftKey},C9=null),n&1&&(w9(),_8.has(e.pointerId)&&h9(e.timeStamp,e.pointerId)),S9){let t=e.clientX-S9.x,n=e.clientY-S9.y;(t||n)&&(S9.correr?_9.correr(t/innerHeight,n/innerHeight):_9.girar(-t*v9,n*v9),S9.x=e.clientX,S9.y=e.clientY),(!(e.buttons&7)||b9()&&_8.has(e.pointerId)&&!(e.buttons&6))&&(S9=null)}document.body.classList.toggle(`gira`,!!S9)}var E9=new Map;addEventListener(`pointerdown`,e=>{e.pointerType===`mouse`?T9(e):e.target.closest(`button`)||(b9()?(_8.add(e.pointerId),m9(e.timeStamp,e.pointerId,e.clientX<innerWidth/2?`izq`:`der`)):E9.set(e.pointerId,{x:e.clientX,y:e.clientY}))}),addEventListener(`pointermove`,e=>{e.pointerType===`mouse`?T9(e):function(e){let t=E9.get(e.pointerId);if(!t)return;let n=[...E9].find(([t])=>t!==e.pointerId)?.[1],r=e.clientX-t.x,i=e.clientY-t.y;if(!n)_9.girar(-r*v9,i*v9);else{let a=Math.hypot(t.x-n.x,t.y-n.y),o=Math.hypot(e.clientX-n.x,e.clientY-n.y);a>20&&o>20&&_9.acercar(a/o,(e.clientX+n.x)/innerWidth-1,1-(e.clientY+n.y)/innerHeight),_9.correr(r/2/innerHeight,i/2/innerHeight)}t.x=e.clientX,t.y=e.clientY}(e)});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,e=>{e.pointerType===`mouse`?T9(e):(E9.delete(e.pointerId),_8.has(e.pointerId)&&h9(e.timeStamp,e.pointerId))});addEventListener(`mousedown`,e=>{e.button===1&&e.preventDefault()}),addEventListener(`wheel`,e=>{e.preventDefault();let t=e.deltaMode?30:1;Math.abs(e.deltaX)>Math.abs(e.deltaY)?_9.girar(e.deltaX*t*.0025,0):_9.acercar(Math.exp(Math.max(-.35,Math.min(.35,e.deltaY*t*(e.ctrlKey?.01:.0014)))),e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)},{passive:!1});var eS=new Set,tS=[`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`+`,`-`];addEventListener(`blur`,()=>{eS.clear(),S9=C9=null,x9=0,E9.clear(),document.body.classList.remove(`gira`)});var nS={asiento:X(`Tu lugar`,`Your seat`),tarjetas:X(`Las tarjetas`,`The cards`),lanzadera:X(`La lanzadera`,`The shuttle`),tela:X(`La tela, desde arriba`,`The cloth from above`),costado:X(`De costado`,`From the side`),detras:X(`Por detrás`,`From behind`)},rS=(e,t=22)=>`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${e}"/></svg>`,iS=Z(`div`,`mando`),aS=Z(`span`,`rotulo`),oS=r8(``,`perilla`,()=>{}),sS=0;function cS(e){aS.textContent=e,aS.className=`rotulo ve`;let t=++sS;ux(1.8,()=>{t===sS&&(aS.className=`rotulo`)})}var lS=(e,t,n,r)=>{let i=r8(``,`ficha`,r);return i.innerHTML=rS(e),i.title=`${t} (${n})`,i.setAttribute(`aria-label`,t),i},uS=()=>cS(nS[_9.siguiente()]),dS=()=>{_9.casa(),cS(nS.asiento)},fS=lS(`M4 11 12 4l8 7M6.5 9.5V20h11V9.5`,X(`Volver a tu lugar`,`Back to your seat`),`0`,dS);oS.innerHTML=rS(`M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3`,34),oS.title=X(`Arrastra para girar la vista (flechas)`,`Drag to rotate the view (arrow keys)`),oS.setAttribute(`aria-label`,X(`Girar la vista: arrastra o usa las flechas`,`Rotate the view: drag or use the arrow keys`));var pS=null;oS.addEventListener(`pointerdown`,e=>{pS={id:e.pointerId,x:e.clientX,y:e.clientY},oS.setPointerCapture(e.pointerId)}),oS.addEventListener(`pointermove`,e=>{pS?.id===e.pointerId&&(_9.girar(-(e.clientX-pS.x)*v9*1.6,(e.clientY-pS.y)*v9*1.6),pS.x=e.clientX,pS.y=e.clientY)});for(let e of[`pointerup`,`pointercancel`])oS.addEventListener(e,()=>{pS=null,oS.blur()});iS.append(aS,fS,lS(`M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6`,X(`Cambiar de vista`,`Change the view`),`V`,uS),lS(`M5 12h14`,X(`Alejar`,`Zoom out`),`−`,()=>_9.acercar(1.3)),lS(`M12 5v14M5 12h14`,X(`Acercar`,`Zoom in`),`+`,()=>_9.acercar(1/1.3)),oS),n8.append(iS),addEventListener(`keydown`,e=>{if(d8&&hx(d8)&&!d8.pausa&&!e.ctrlKey&&!e.metaKey&&!e.altKey){for(let t of[`izq`,`der`])if(e.code===`Key${l8[t]}`){e.preventDefault(),e.repeat||(y9=`tecla`,_8.add(e.code),m9(e.timeStamp,e.code,t));return}}if(e.code===`Space`&&d8&&hx(d8)&&!d8.pausa){e.preventDefault(),e.repeat||t7(X(`A dos manos se toca con D y L`,`Use D and L to play with two hands`),``,1.8);return}if(e.code===`Space`&&d8&&!d8.pausa&&(e.preventDefault(),e.repeat||(y9=`tecla`,_8.add(`Space`),m9(e.timeStamp,`Space`))),e.key.toLowerCase()!==`f`||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!vb()||(e.preventDefault(),_5()),e.code===`Escape`&&x7(),e.ctrlKey||e.metaKey||e.altKey)return;let t=e.key===`=`?`+`:e.key===`_`?`-`:e.key;t===`Shift`&&eS.add(t),tS.includes(t)&&(e.preventDefault(),eS.add(t)),!e.repeat&&t.toLowerCase()===`v`&&b9()&&uS(),!e.repeat&&t===`0`&&(b9()?dS():_9.casa())}),addEventListener(`keyup`,e=>{eS.delete(e.key===`=`||e.key===`*`?`+`:e.key===`_`?`-`:e.key)}),addEventListener(`keyup`,e=>{e.code===`Space`&&d8&&!d8.pausa&&(e.preventDefault(),_8.has(`Space`)&&h9(e.timeStamp,`Space`))}),addEventListener(`keyup`,e=>{_8.has(e.code)&&e.code!==`Space`&&b9()&&h9(e.timeStamp,e.code)}),addEventListener(`contextmenu`,e=>e.preventDefault()),addEventListener(`resize`,()=>{d8&&!d8.pausa&&u7(d8)}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&(x7(),S5()),w7&&(document.hidden?E7?.pause():E7?.play().catch(()=>{}))});var mS=performance.now();function hS(e){requestAnimationFrame(hS),$?.fabricar();let t=Math.min(.1,Math.max(0,(e-mS)/1e3));mS=e,f8+=t;let n=lx.filter(e=>e.en<=f8);if(n.length){lx=lx.filter(e=>e.en>f8);for(let e of n)e.fn()}if(w7&&C7){C7.cuadro(t);return}if(f8>h5&&(!d8||d8.pausa)&&(h5=1/0,Q.calibrar()),m8){$&&x8&&b8&&!a5.classList.contains(`fuera`)&&!document.hidden&&v8.cuadro($);let e=$?v8.pos($):null;e!==null&&e>=0?(y8===null&&(y8=Math.ceil(h8)),h8=Math.max(h8,y8+(e-$.latencia/lt)/2)):h8+=t/1.3,Q.spb=.65,Q.pos=h8*2,Q.tejer(h8),h8*2>Q.tela.filas-24&&(Q.tela.agregar(ve()),Q.subirTela())}let r=d8;if(r&&!r.pausa&&$){r.medidas.push(performance.now()+(r.inicio-$.ctx.currentTime)*1e3),r.medidas.length>90&&r.medidas.shift(),r.medidas.length%12==0&&(r.inicioMs=M(r.medidas)),function(e){let{ctx:t}=$,n=px(e);for(let r=e.sonado+1;e.inicio+r*e.spb<t.currentTime+.25;r++){e.sonado=r;let i=e.inicio+r*e.spb;if(i<t.currentTime-.02)continue;let a=it(n,Math.max(0,r)),o=nt(n,a),s=r<0?(r%o+o)%o:r-rt(n,a),c=s===0;$.pandero(i,c,e.bus),!e.dos&&r>=0&&e.malos===0&&e.correctos>=1&&(c||o===4&&s===2)&&$.pulsar(c?38:45,i,e.bus,.3,e.spb*1.9)}}(r),function(e){if(!$||performance.now()<ex)return;ex=performance.now()+700;let t=$.latencia;t>.001&&Math.abs(t-e.lat)>.03&&(e.lat=t,e.errores=[],C8=S8(t));let n=t>w8&&!E8;n&&!T8.classList.contains(`ve`)&&T8.replaceChildren(Z(`p`,``,Z(`strong`,``,X(`Tus notas suenan ${t.toFixed(2)} segundos tarde.`,`Your notes sound ${t.toFixed(2)} seconds late.`)),` `,X(`Casi siempre es Bluetooth. Usa audífonos de cable o las bocinas de la computadora.`,`It is almost always Bluetooth. Use wired headphones or the computer's speakers.`)),r8(X(`Entendido`,`Got it`),`secundario`,()=>{E8=!0,T8.classList.remove(`ve`)})),T8.classList.toggle(`ve`,n)}(r);let e=px(r),t=($.ctx.currentTime-r.inicio-r.lat)/r.spb,n=Math.floor(t);Q.pos=t,n<0&&n>=-e.medidas[0]*(e.medidas[0]===2?2:1)?s5.dataset.n!==String(n)&&(s5.dataset.n=String(n),s5.textContent=String((n%e.medidas[0]+e.medidas[0])%e.medidas[0]+1),s5.classList.remove(`ve`),s5.offsetWidth,s5.classList.add(`ve`)):s5.textContent&&(s5.textContent=``,delete s5.dataset.n);for(let n of[...r.activas])if(n){let i=_8.has(n.quien),a=it(e,n.fin-1e-5);r.ps[n.v]=g9(n,t),r5(r),n.larga&&u5.correr(e,n.v,n.m%e.compases.length,n.en-rt(e,n.m),Math.min(t,n.fin-.12)-rt(e,n.m)),t>=n.fin&&!(n.larga&&i)?l9(r,n.v,!0):n.silencio&&t>=Math.min(rt(e,a+1)+.58,n.fin+c8(n.silencio.dur,r.spb,.55)/r.spb+Math.max(0,C8/1e3)/r.spb)?(p9(r,a,n5(r,n.v,X(`No soltaste en el silencio`,`You held into the rest`))),r.marcas.set(Ex(n.v,n.m,n.i),`mal`),r.marcas.set(Ex(n.v,n.silencio.m,n.silencio.i),`mal`),t7(n5(r,n.v,X(`Suelta: hay silencio`,`Let go: it's a rest`)),`mal`,1),l9(r,n.v,!0),u7(r)):n.larga&&!n.silencio&&t>=n.fin+.5&&l9(r,n.v,!0)}Q.dos=r.dos&&yx(r)===null?[r.base+r.ps[Tx(r,`izq`)],r.base+r.ps[Tx(r,`der`)]]:null,Q.tejer(r.base+r.p);let i=it(e,t);for(let n of gx(r))for(let a of s9(e,t,n))a.m>r.juzgado&&!r.marcas.has(Ex(n,a.m,a.i))&&(t-a.en)*r.spb>.35+Math.max(0,C8/1e3)&&(r.marcas.set(Ex(n,a.m,a.i),`mal`),p9(r,a.m,n5(r,n,o9)),a.m===i&&u7(r));i!==r.visto&&i>=0&&(r.visto=i,u7(r)),i>=0&&u5.mover(e,i%e.compases.length,t-rt(e,i)),s7&&(s7.lastChild.style.height=`${(1-r.p/dx(r.nivel))*100}%`),t>=rt(e,r.juzgado+2)+.62&&(function(e,t){let n=px(e),r=n.compases[t%n.compases.length],i=gx(e).flatMap(e=>mx(n,e)[t%n.compases.length].map((t,n)=>[t,n,e])).filter(([e])=>e.suena);e.juzgado=t;for(let[,n,r]of i)e.marcas.has(Ex(r,t,n))||(e.marcas.set(Ex(r,t,n),`mal`),p9(e,t,n5(e,r,o9)));let a=r[0].viene,o=!!a&&[`bien`,`va`].includes(e.marcas.get(`${t-a.m}.${a.i}`)??``),s=!e.fallas.has(t)&&(i.length>0||o||e.juicio.get(t-1)===`bien`);s||p9(e,t,o9),e.juicio.set(t,s?`bien`:`mal`),e.medidos++,s?(e.correctos++,e.limpios++,e.malos=0,(e.dos?Sx.includes(e.correctos):e.correctos===4)&&(e.ayuda=!1)):++e.malos>=2&&(e.ayuda=!0),i.length&&(e.vacios=e.toco?0:e.vacios+1,e.toco=!1,e.vacios&&e.vacios%2==0&&t7(X(`El telar te espera. Entra en el uno`,`The loom is waiting. Come in on beat one`),``,2.6)),l7(e);let c=rt(n,t+1),l=e.inicio+c*e.spb,u=Math.max(0,e.sonado-c+1);if(e.dos&&s&&(e.correctos===_x[0]||e.correctos===_x[1])){let t=e.ej?i5(e.nivel,e.ej-1):0,r=t+(i5(e.nivel,e.ej)-t)*(e.correctos/n.meta);for(let t of[0,1])l9(e,t,!0),e.ps[t]=Math.max(e.ps[t],r);e.p=Math.min(e.ps[0],e.ps[1]),cx(e),[62,69].forEach((t,n)=>$.pulsar(t,$.ctx.currentTime+.05+n*.09,e.bus,.18)),b7(e,l,u)}else if(e.correctos<n.meta)cx(e),u7(e);else{for(let t of gx(e))l9(e,t,!0),e.ps[t]=Math.max(e.ps[t],Math.min(i5(e.nivel,e.ej),dx(e.nivel)-.02));r5(e),e.ej===st[e.nivel].ejercicios.length-1?function(e){if(!$)return;e.pausa=!0,e.p=e.ps[0]=e.ps[1]=dx(e.nivel),Q.dos=null,cx(e,!0);let t=$.ctx.currentTime;[38,50,57,62,62+Ce(e.nivel),69,74].forEach((n,r)=>$.pulsar(n,t+.3+r*.11,e.bus,.32));let n=e.bus;setTimeout(()=>$?.callar(n),6500),Q.tejer(e.base+e.p),Q.pos=null,o5.classList.remove(`ve`),l5.className=`pauta`,f5.className=`nueva`,c5.className=`aviso`,Q.encuadre=`tela`,Q.destello(),ux(3.2,()=>{d8===e&&(Q.encuadre=`larga`,ux(1.2,()=>Q.destello()))}),ux(5.6,()=>{if(d8!==e)return;let t=st[e.nivel+1];{let n=e.nivel,r=t?r8(`${X(`Seguir con`,`Go on to`)} ${t8(t.nombre).toLowerCase()}`,`primario`,()=>{T5();let t=e.nivel+1;g8=t,Q.tela.agregar(_e(t)),Q.subirTela(),y7({nivel:t,ej:0,correctos:0,p:0,previas:[...e.previas,e.nivel]},e.base+dx(e.nivel))}):null,i=st[n];w5(`final`,Z(`div`,`texto`,Z(`h2`,`grande`,X(`La tejiste tú`,`You wove this`)),Z(`p`,``,t8(i.fin)),Z(`p`,`nota`,X(`${i.ejercicios.length} ejercicios, ${fx(i)} compases correctos.`,`${i.ejercicios.length} exercises, ${fx(i)} correct measures.`)),E5(r,r8(X(`Que la presuma el sultán`,`Let the sultan show it off`),`secundario`,()=>void r9(n)),r8(X(`Volver al inicio`,`Back to start`),r?`secundario`:`primario`,S7))),o7(n,1,`grande`))}})}(e):(e.ej++,e.correctos=0,cx(e),Q.destello(),$.mudar(_7()),g7.forEach((t,n)=>$.pulsar(t,$.ctx.currentTime+.22+n*.07,e.bus,.2)),b7(e,l,u))}}(r,r.juzgado+1),e=px(r))}(function(e){if(!eS.size)return;let t=+!!eS.has(`ArrowRight`)-!!eS.has(`ArrowLeft`),n=+!!eS.has(`ArrowUp`)-!!eS.has(`ArrowDown`),r=+!!eS.has(`-`)-!!eS.has(`+`);(t||n)&&(eS.has(`Shift`)?_9.correr(-t*e*.5,n*e*.5):_9.girar(t*e*1.5,n*e*1.1)),r&&_9.acercar(Math.exp(r*e*1.3))})(t),iS.classList.toggle(`ve`,b9()),fS.classList.toggle(`ve`,_9.movida),Q.cuadro(t,f8)}d7(),d5.className=`velo ve`,d5.style.zIndex=`-1`,Promise.all([Q.preparar(),document.fonts.ready]).then(()=>{Q.irDirecto(),Q.cuadro(.016,0),Q.calibrar(),d5.className=`velo`,ux(.6,()=>{d5.style.zIndex=``}),mS=performance.now(),requestAnimationFrame(hS),window.listo=1});export{uh as $,ud as A,bf as B,bg as C,Ct as D,xt as E,Ep as F,di as G,ua as H,a_ as I,em as J,vs as K,Sl as L,Sh as M,xh as N,la as O,u_ as P,Tl as Q,sh as R,an as S,oh as T,pn as U,hf as V,ht as W,s_ as X,lh as Y,fu as Z,go as _,d3 as a,eo as at,_s as b,ep as c,ve as ct,pp as d,dh as et,K as f,f_ as g,wf as h,y3 as i,W as it,yu as j,ao as k,Tc as l,fd as m,b3 as n,nn as nt,_3 as o,no as ot,np as p,yh as q,m3 as r,U as rt,e3 as s,t as st,h3 as t,gh as tt,ml as u,ih as v,xd as w,ls as x,q as y,l_ as z};