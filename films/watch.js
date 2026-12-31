// The film starts by itself. Phones block sound until a tap, so it falls back to muted with a sound button.
const video=document.querySelector('video')
const sound=document.querySelector('.sound')
const start=document.querySelector('.start')
const end=document.querySelector('.end')
function showEnd(){video.pause();sound.hidden=true;start.hidden=true;end.hidden=false}
async function begin(){
  end.hidden=true;start.hidden=true
  try{video.muted=false;await video.play();sound.hidden=true}
  catch{
    try{video.muted=true;await video.play();sound.hidden=false}
    catch{start.hidden=false}
  }
}
sound.onclick=()=>{if(video.currentTime<10)video.currentTime=0;video.muted=false;sound.hidden=true;video.play()}
start.onclick=()=>{video.currentTime=0;begin()}
document.querySelector('.again').onclick=()=>{video.currentTime=0;begin()}
video.onvolumechange=()=>{if(!video.muted)sound.hidden=true}
video.onended=showEnd
video.onerror=showEnd
if(location.hash==='#flyer')showEnd();else begin()
