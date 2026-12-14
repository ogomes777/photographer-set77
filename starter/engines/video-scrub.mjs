import {clamp} from './motion.mjs';
// Only one seek at a time; last target wins. No frame reads, no autoplay.
export function createScrubber(video,{sensitivity=.8,epsilon=.035,onError=()=>{}}={}){
 let target=0,previousX=null,pending=false,disposed=false;
 const valid=()=>!disposed&&Number.isFinite(video.duration)&&video.duration>0;
 function pump(){if(!valid()||pending||video.seeking||Math.abs(video.currentTime-target)<epsilon)return;
   pending=true;try{video.currentTime=target}catch(e){pending=false;onError(e)} }
 function seeked(){pending=false;pump()}
 function metadata(){target=valid()?clamp(video.currentTime,0,video.duration):0;previousX=null;pump()}
 function error(){pending=false;onError(new Error('Video seek/media error'))}
 video.addEventListener('seeked',seeked);video.addEventListener('loadedmetadata',metadata);video.addEventListener('error',error);metadata();
 return { move(x,width){if(!valid()||!Number.isFinite(x)||width<=0)return;if(previousX!==null){target=clamp(target+(x-previousX)/width*sensitivity*video.duration,0,video.duration);pump()}previousX=x;},
 setProgress(p){if(valid()){target=clamp(p)*video.duration;pump()}},resetPointer(){previousX=null},getTarget(){return target},dispose(){disposed=true;video.removeEventListener('seeked',seeked);video.removeEventListener('loadedmetadata',metadata);video.removeEventListener('error',error)}};
}
