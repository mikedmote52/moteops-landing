const video=document.querySelector('video')
const poster=document.querySelector('.poster')
const watch=document.querySelector('.watch')
const flyer=document.querySelector('#flyer')
const show=document.querySelector('.show')
function endCard(){
  video.pause()
  poster.hidden=true
  document.body.classList.add('finished')
  watch.textContent=video.ended?'Replay film':'Play film'
  show.hidden=true
}
function play(){
  if(location.hash==='#flyer') history.replaceState(null,'',location.pathname)
  document.body.classList.remove('finished')
  show.hidden=false
  poster.hidden=true
  if(video.ended || video.currentTime>=video.duration-6) video.currentTime=0
  video.play().catch(()=>{watch.textContent='Play film'})
}
function sync(){
  if(location.hash==='#flyer'){
    endCard()
    flyer.scrollIntoView({block:'nearest'})
  }else{
    document.body.classList.remove('finished')
    show.hidden=false
    poster.hidden=!video.paused || video.currentTime>0
  }
}
watch.hidden=false
watch.onclick=()=>video.paused || document.body.classList.contains('finished') ? play() : video.pause()
poster.querySelector('button').onclick=play
video.onplay=()=>{poster.hidden=true;watch.textContent='Pause'}
video.onpause=()=>{watch.textContent='Resume'}
video.onended=endCard
show.addEventListener("click",()=>video.pause())
window.addEventListener('hashchange',sync)
sync()
// Match the six-second closing frame with a live, tappable version inline.
video.ontimeupdate=()=>{
  if(!video.paused && Number.isFinite(video.duration)){
    const closing=video.currentTime>=video.duration-6
    document.body.classList.toggle('finished',closing)
    show.hidden=closing
    watch.textContent=closing?'Replay film':'Pause'
  }
}
