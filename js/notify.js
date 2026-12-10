let audio=null;

const soundOn=()=>localStorage.getItem('phoneSound')!=='0';
function toggleSound(){localStorage.setItem('phoneSound',soundOn()?'0':'1');if(soundOn())alertMessage()}

function context(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
if(!audio)audio=new A();if(audio.state==='suspended')audio.resume().catch(()=>{});return audio}

function beep(ctx,freq,start){const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+start;
osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.18,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+.18);
osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.2)}

function alertMessage(){const b=document.getElementById('phonebtn');
if(b){b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring')}
if(!soundOn())return;
try{const ctx=context();if(ctx){beep(ctx,880,0);beep(ctx,1175,.16)}
if(navigator.vibrate)navigator.vibrate([120,60,120])}catch(e){}}

document.addEventListener('pointerdown',()=>{try{context()}catch(e){}},{once:true,capture:true});

export {alertMessage,soundOn,toggleSound};
