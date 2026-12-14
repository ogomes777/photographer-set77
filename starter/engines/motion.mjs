// Original mathematical primitives. Input p normalized; dt in milliseconds.
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
export const lerp=(a,b,t)=>a+(b-a)*clamp(t);
export const range=(p,a,b)=>b>a?clamp((p-a)/(b-a)):(p>=b?1:0);
export const cubicInOut=p=>{p=clamp(p);return p<.5?4*p**3:1-(-2*p+2)**3/2};
export const cubicOut=p=>1-(1-clamp(p))**3;
export const damp=(current,target,dt,tau=140)=>lerp(current,target,1-Math.exp(-clamp(dt,0,250)/Math.max(1,tau)));
export function poseMix(a,b,t){return a.map((v,i)=>lerp(v,b[i],t))}
export function arcPose(index,count,offset,radius,width,cx,cy){
 if(count<1||radius<=0||width<=0)throw Error('Invalid geometry');
 const step=2*Math.asin(clamp(1.05*width/(2*radius),0,1));
 const theta=(index-(count-1)/2-offset)*step;
 return [cx+radius*Math.sin(theta),cy-radius*Math.cos(theta),theta*180/Math.PI,1,Math.abs(theta)<Math.PI*.45?1:0];
}
export function sceneProgress(y,top,height,viewport){return range(y,top,top+Math.max(1,height-viewport))}
export function lensMask(p, maxRadius){return lerp(0,maxRadius,cubicInOut(range(p,.74,.90)))}
