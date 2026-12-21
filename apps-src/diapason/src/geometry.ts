export type Point = {x:number;y:number};
// Perspectiva del guitarrista. Todas las medidas del instrumento están en mm.
export const sceneWidth = 1800, frameWidth = 1100, H = 460, lift = 166, sceneHeight = H + lift;
export const fret = (n:number) => 650 * (1 - 2 ** (-n / 12));
export const width = (x:number) => 52 + 10 * x / 325;
export const stringY = (s:number, x:number) => (s - 2.5) * (43 + 14 * x / 650) / 5;
export const positionX = (f:number) => f === 0 ? -12 : fret(f - 1) + (fret(f) - fret(f - 1)) * .56;
export function project(x:number, y:number, z = 0) {
	const depth = 1 - .00048 * x - .00085 * y - .0009 * z;
	return {
		x: 225 + (1.43 * x - 1.08 * y + .55 * z) / depth,
		y: 303 + (-.325 * x + 2.88 * y - 1.48 * z) / depth
	};
}
export const position=(s:number,f:number)=>project(positionX(f),stringY(s,positionX(f)),3);
export function inside(p:Point,poly:Point[]) {
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const a=poly[i],b=poly[j];
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) hit=!hit;
  }
  return hit;
}
export function hitPosition(p:Point):[number,number]|null {
  for(let f=0;f<=12;f++) for(let s=0;s<6;s++) {
    const x0=f===0?-22:fret(f-1),x1=f===0?0:fret(f);
    const edge=(x:number,n:number)=>stringY(s,x)+n*(43+14*x/650)/10;
    if(inside(p,[project(x0,edge(x0,-1),3),project(x1,edge(x1,-1),3),project(x1,edge(x1,1),3),project(x0,edge(x0,1),3)])) return [s,f];
  }
  return null;
}
// Visual diameters in reference-canvas units; nylon increases E -> B -> G.
export const STRING_DIAMETERS=[1.8,2.15,2.5,3.2,3.9,4.5] as const;
export function stringLabels(viewportWidth:number){
  const spacing=Math.max(26,20*frameWidth/viewportWidth);
  return Array.from({length:6},(_,s)=>({s,label:{x:22,y:310-(2.5-s)*spacing},anchor:project(-22,stringY(s,-22),3)}));
}
