import {type Point, sceneWidth, sceneHeight, lift, frameWidth, project, position, stringY,
  width, fret, positionX, STRING_DIAMETERS, stringLabels} from './geometry';

function drawInstrument(canvas:HTMLCanvasElement, w:number, h:number) {
	const c = canvas.getContext("2d")!;

	canvas.width = w;
	canvas.height = h;
	const scale = canvas.width / sceneWidth;
	c.scale(scale, canvas.height / sceneHeight); c.translate(0,lift);
	const P = project, tau = Math.PI * 2;
	const ramp = (g:CanvasGradient, colors:string[]) => {
		colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
		return g;
	};
	const tint = (a:Point, b:Point, ...colors:string[]) => ramp(c.createLinearGradient(a.x,a.y,b.x,b.y), colors);
	const line = (a:Point,b:Point,color:string|CanvasGradient,size=1) => {
		c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y);
		c.strokeStyle=color; c.lineWidth=size; c.stroke();
	};
	function path(points:Point[]) {
		c.beginPath();
		points.forEach(({x,y},i)=> i ? c.lineTo(x,y) : c.moveTo(x,y));
		c.closePath();
	}
	function fill(points:Point[],color:string|CanvasGradient,outline?:string,size=1) {
		path(points); c.fillStyle=color; c.fill();
		if(outline){ c.strokeStyle=outline; c.lineWidth=size; c.stroke(); }
	}
	const rect = (x:number, y:number, w:number, h:number, z:number) => [P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)];
	const oval = (x:number, y:number, rx:number, ry:number, z:number) => Array.from({length:96},(_,i)=>
		P(x+rx*Math.cos(i*tau/96),y+ry*Math.sin(i*tau/96),z));
	const pearl = (p:Point,r:number) => {
		c.beginPath(); c.arc(p.x,p.y,r,0,tau);
		c.fillStyle=ramp(c.createRadialGradient(p.x-r*.36,p.y-r*.4,0,p.x,p.y,r),
			["#fffde6","#e7d4a7","#989180","#fff3cb"]);
		c.fill();
	};
	// Veta longitudinal determinista para que no cambie al tocar una nota.
	function grain(shape:Point[], x0:number, x1:number, radius:number, z:number, opacity:number) {
		c.save(); path(shape); c.clip(); c.globalAlpha=opacity;
		let seed=181;
		const random=()=> (seed=seed*16807%2147483647)/2147483647;
		for(let y=-radius;y<radius;y+=.4) {
			const phase=random()*tau;
			c.beginPath();
			for(let x=x0;x<=x1+6;x+=6) {
				const dy=.35*Math.sin(x*.031+y*.54)+.17*Math.cos(x*.053+phase)+random()*.14;
				const p=P(x,y+dy,z);
				c.lineTo(p.x,p.y);
			}
			c.strokeStyle=random()>.52 ? "#ffcc82" : "#1b0906";
			c.lineWidth=.3+random()*.95; c.stroke();
		}
		c.restore();
	}
	c.fillStyle=ramp(c.createRadialGradient(530,140,0,570,200,630),
		["#473228","#281c17","#100c0b","#080605"]);
	c.fillRect(0,-lift,sceneWidth,sceneHeight);

	// Tapa de abeto, filetes, roseta y puente.
	const top=-12;
	const soundboard=Array.from({length:200},(_,i)=>{
		const a=i*tau/200;
		const x=568+243*Math.cos(a);
		const waist=1-.35*Math.exp(-(((x-510)/65)**2));
		return P(x,191*Math.sin(a)*waist,top);
	});
	c.save(); c.shadowColor="#000b"; c.shadowBlur=30*scale; c.shadowOffsetY=22*scale;
	fill(soundboard,"#492318","#30150e",20);
	c.restore();
	fill(soundboard,tint(P(345,-60),P(630,85),"#a75e27","#eab36a","#ffda91","#cd8a44","#a55d26"),"#ffe2a1",9);
	grain(soundboard,325,805,128,top,.095);
	path(soundboard); c.strokeStyle="#542812"; c.lineWidth=2; c.stroke();
	for(const [r,color] of [[67,"#522713"],[66,"#f7cd83"],[65,"#241416"],[63,"#bd612b"],[62,"#301c14"],[57,"#f1b357"],[56,"#28170f"],[54,"#ffda87"],[53,"#402415"],[51,"#130806"]] as const){
		fill(oval(478,0,r,r,top),color);
	}
	for(let i=0;i<128;i++) {
		const a=tau*i/128;
		const tile=(r:number,b:number)=>P(478+r*Math.cos(b),r*Math.sin(b),top);
		fill([tile(57,a),tile(59.5,a+.023),tile(62,a),tile(59.5,a-.023)],i%2?"#f4c77b":"#b04f23");
	}
	fill(oval(480,0,49,49,top),tint(P(455,-14),P(502,28),"#080504","#140a06","#44200c"));
	const bridge=rect(640,-77,30,154,-5);
	c.save(); c.shadowColor="#411700ab"; c.shadowBlur=10*scale; c.shadowOffsetY=7*scale;
	fill(rect(640,-77,30,154,top),"#51230f");
	c.restore();
	fill(bridge,tint(P(640,0),P(670,0),"#633821","#2a1610","#452318"),"#341b0c",2);
	grain(bridge,640,670,78,-5,.15);
	fill(rect(645,-35,23,70,-1),"#25120c","#8f5c38",2);
	fill(rect(649,-32,2,64,3),"#ffeeca","#ccb690");
	fill(rect(660,-34,8,68,1),"#69371d","#d89856",1.4);
	for(const x of [661,667]) line(P(x,-34,1),P(x,34,1),"#f5d292",1.6);
	for(let y=-33;y<34;y+=2.5) fill([P(662,y,1),P(664,y+1,1),P(666,y,1),P(664,y-1,1)],"#d8af70");

	// Clavijero ranurado con rodillos y llaves de afinación.
	const head=(z:number)=>[[-111,-28],[-105,-32],[-20,-28],[0,-26],[0,26],[-20,28],[-105,32],[-111,28],[-108,14],[-115,0],[-108,-14]].map(([x,y])=>P(x,y,z));
	fill(head(-11),"#35180e");
	fill(head(-2),tint(P(-100,-30),P(-100,30),"#4b2316","#97522e","#5e2f1c","#32170f"),"#ba8150",1.5);
	grain(head(-2),-115,0,34,-2,.14);
	const roller=[-36,-62,-88];
	for(const side of [-1,1]){
		const y=side*16;
		fill(rect(-97,y-6,73,12,-1),"#160c08","#c58c59",1.3);
		for(const x of roller){
			const a=P(x,y-6,-1),b=P(x,y+6,-1);
			line(a,b,"#5c4428",11);
			line(a,b,tint(a,b,"#a89a79","#fff5d6","#ccb486"),8);
			line(P(x-1,y-6,-1),P(x-1,y+6,-1),"#fff9dc",1.5);
			for(let j=-2;j<=2;j++) line(P(x-3,y+j*.95,0),P(x+3,y+j*.95,0),"#544135",1);
			line(P(x,side*28,-4),P(x,side*36,-4),"#ad7931",5);
			pearl(P(x,side*26,-1),4);
			fill(oval(x,side*37,7,2.6,-4),tint(P(x-7,side*37),P(x+7,side*37),"#867451","#ffefcb","#dec189"),"#594129");
		}
	}
	// Perfil del mástil y diapasón de palisandro.
	const board=(z:number)=>[P(0,-26,z),P(424,-width(424)/2,z),P(424,width(424)/2,z),P(0,26,z)];
	c.save(); c.shadowColor="#000d"; c.shadowBlur=24*scale; c.shadowOffsetY=22*scale;
	fill(board(-10),"#211009"); c.restore();
	fill([P(0,26),P(424,width(424)/2),P(424,width(424)/2,-11),P(0,26,-11)],
		tint(P(0,26),P(330,31),"#4d2315","#97532b","#512819"));
	for(const [z,color,size] of [[-6,"#261611",4],[-5,"#deb781",1.6],[-1,"#986e48",2]] as const)
		line(P(0,26,z),P(424,width(424)/2,z),color,size);
	fill(board(0),tint(P(146,-28),P(160,28),"#201411","#533226","#392119","#5c3826","#2a1914"),"#b7895b",1.5);
	grain(board(0),0,425,34,0,.17);
	for(const f of [3,5,7,9,12,15,17]){
		const x=(fret(f-1)+fret(f))/2;
		for(const y of f===12?[-10,10]:[0]) {
			fill(oval(x,y,3,1.95,.1),tint(P(x-3,y-2),P(x+3,y+2),"#a1977b","#fff2cc","#bbad91"),"#20140d",1.3);
		}
		pearl(P(x,width(x)/2,-4),2.3);
	}
	for(let f=0;f<=18;f++){
		const x=fret(f), half=width(x)/2;
		const a=P(x,-half,.6), b=P(x,half,.6);
		line(P(x+1,-half),P(x+1,half),"#130804bf",f?6:10);
		if(f===0){
			fill(rect(-3.5,-26,4,52,2.6),tint(a,b,"#baaa84","#fff6d9","#ebdbb3"),"#f7e7c2",1.4);
		}else{
			line(a,b,tint(a,b,"#696056","#ffefd0","#a5927e","#ede6d7","#81786f"),4);
			line(P(x-.65,-half,1),P(x-.65,half,1),"#fff8dfcc",1.1);
			pearl(b,2.1);
		}
	}

	// Las tres cuerdas graves llevan entorchado. Las agudas son de nailon.
	for(let s=0;s<6;s++){
		const a=P(0,stringY(s,0),3), b=P(650,stringY(s,650),3);
		const spool=P(roller[Math.min(s,5-s)],s<3?-16:16,0);
		const end=P(665,stringY(s,650),2);
		const size=STRING_DIAMETERS[s];
		const bass=s>=3;
		const shifted=(p:Point,y:number)=>({x:p.x,y:p.y+y});
		line(spool,a,"#e5d7b7",size*.58);
		line(b,end,"#fff2c8",size);
		line(end,P(668,stringY(s,650)+.6,2),"#fff5da",size*.85);
		line(P(668,stringY(s,650)+.6,2),P(661,stringY(s,650)-1.2,2),"#f1dbad",size*.68);
		pearl(end,3.1);
		line(shifted(a,5),shifted(b,6),"#10080599",size+1);
		line(a,b,bass?"#35291f":"#1e1916",size+1.2);
		line(a,b,bass?"#c6bba5":"#bdb9a9",size);
		line(shifted(a,-size*.22),shifted(b,-size*.22),"#fff9e7",size*.34);
		if(bass){
			for(let x=a.x;x<b.x;x+=3.1){
				const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
				line({x:x-.5,y:y-size*.47},{x:x+.5,y:y+size*.47},"#433527a6",.95);
			}
		}
	}
	// Referencias de cuerda y traste fuera de las áreas táctiles.
	c.textAlign="center"; c.textBaseline="middle";
	c.font="600 "+Math.max(15,14/scale)+"px Segoe UI, sans-serif";
	c.fillStyle="#f6daaa";
	for(let f=0;f<=12;f++){
		const x=positionX(f), p=P(x,-width(x)/2-10,1);
		c.lineJoin="round"; c.strokeStyle="#21130eed"; c.lineWidth=4;
		c.strokeText(String(f),p.x,p.y);
		c.fillText(String(f),p.x,p.y);
	}
	for(const {s,label:{x,y},anchor:q} of stringLabels(scale*frameWidth)){
		line({x:39,y},{x:q.x-5,y:q.y},"#180d08aa",2.5);
		line({x:39,y},{x:q.x-5,y:q.y},"#fce1ae8c",.9);
		c.fillText(String(s+1),x,y);
	}
	}
// El instrumento no cambia entre notas. Repintar solo los indicadores.
let instrument:HTMLCanvasElement;
export function draw(canvas:HTMLCanvasElement, active:[number,number]|null, preview:[number,number]|null = null) {
 instrument ??= document.createElement("canvas");
	const dpr = Math.min(devicePixelRatio || 1, 2);
	const w = Math.round(canvas.clientWidth*dpr), h = Math.round(canvas.clientHeight*dpr);
	if(!w || !h) return;
	if(instrument.width !== w || instrument.height !== h) drawInstrument(instrument,w,h);
	if(canvas.width !== w || canvas.height !== h) { canvas.width=w; canvas.height=h; }
	const c = canvas.getContext("2d")!, scale = w/sceneWidth, tau = 2*Math.PI;
	c.setTransform(1,0,0,1,0,0);
	c.drawImage(instrument,0,0);
	c.scale(scale,h/sceneHeight); c.translate(0,lift);
	for(const [pos,color] of [[preview,"#fff7dd"],[active,"#ffd45c"]] as const){
		if(!pos) continue;
		const p=position(...pos);
		c.save();
		c.shadowColor="#000"; c.shadowBlur=6*scale;
		c.beginPath(); c.arc(p.x,p.y,11,0,tau);
		c.fillStyle="#231407"; c.fill(); c.strokeStyle=color; c.lineWidth=2.5; c.stroke();
		c.beginPath(); c.arc(p.x,p.y,5,0,tau); c.fillStyle=color; c.fill();
		c.restore();
	}
}
