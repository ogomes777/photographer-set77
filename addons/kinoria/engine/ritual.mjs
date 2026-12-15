// Original, independent interaction logic; not Kinoria source code.
export class FilmRitual {
  constructor(capacity=4, developMs=1500){
    if(!Number.isInteger(capacity)||capacity<1||!Number.isFinite(developMs)||developMs<0)throw new Error('Invalid options');
    this.capacity=capacity; this.developMs=developMs; this.reset();
  }
  reset(){this.phase='load';this.shots=[];this.readyAt=null;}
  load(){if(this.phase!=='load')throw new Error('Already loaded');this.phase='viewfinder';}
  shoot(shot){if(this.phase!=='viewfinder'||this.shots.length>=this.capacity)throw new Error('Shutter unavailable');if(typeof shot?.id!=='string'||!shot.id||this.shots.some(x=>x.id===shot.id))throw new Error('Unique shot ID required');this.shots.push({...shot});if(this.shots.length===this.capacity)this.phase='exposed';return this.capacity-this.shots.length;}
  develop(now){if(!['viewfinder','exposed'].includes(this.phase)||!this.shots.length||!Number.isFinite(now))throw new Error('No developable shots');this.phase='developing';this.readyAt=now+this.developMs;}
  tick(now){if(this.phase==='developing'&&now>=this.readyAt)this.phase='archive';return this.phase;}
  archive(){return this.phase==='archive'?this.shots.map(x=>({...x})):[];}
}
export function damp(current,target,dt,rate=12){return target+(current-target)*Math.exp(-Math.max(0,dt)*rate);}
export function phaseProgress(p,start,end){if(end<=start)throw new Error('Invalid interval');const t=Math.min(1,Math.max(0,(p-start)/(end-start)));return t*t*(3-2*t);}
