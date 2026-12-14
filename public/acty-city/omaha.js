// Public-site weather uses observations from Omaha Eppley Airfield.
const $=id=>document.getElementById(id)
let controller
async function sync(){
 controller?.abort()
 if(!$('live').checked){$('weather').textContent='Manual weather';return}
 const current=controller=new AbortController()
 $('weather').textContent='Updating Omaha…'
 try{
  const res=await fetch('https://api.weather.gov/stations/KOMA/observations/latest',{signal:AbortSignal.any([current.signal,AbortSignal.timeout(10000)])})
  if(!res.ok)throw Error()
  const {properties:w}=await res.json()
  if(current.signal.aborted)return
  const temp=w.temperature.value,desc=w.textDescription||'Omaha',mph=(w.windSpeed.value||0)*.621371
  const hour=Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:'America/Chicago'}).format(new Date()))
  const day=hour<6||hour>=20?12:hour===6||hour===19?45:88
  const cloud=Math.max(0,...(w.cloudLayers||[]).map(l=>({FEW:18,SCT:43,BKN:76,OVC:100})[l.amount]||0))
  for(const [k,n] of Object.entries({day,cloud,rain:/rain|shower|drizzle|storm/i.test(desc)?55:0,snow:/snow|flurr/i.test(desc)?50:0,wind:mph*2.5,mist:/fog|mist/i.test(desc)?70:5}))$(k).value=Math.round(n)
  $('wind').dataset.sign=Math.sin(w.windDirection.value*Math.PI/180)>0?-1:1
  $('weather').textContent=desc+(temp==null?'':' · '+Math.round(temp*1.8+32)+'°F')+' · '+Math.round(mph)+' mph'
 }catch{if(!current.signal.aborted)$('weather').textContent='Weather unavailable · manual controls ready'}
}
$('live').onchange=sync
for(const slider of document.querySelectorAll('input[type=range]:not(#light):not(#load)'))slider.oninput=()=>{
 if($('live').checked){$('live').checked=false;sync()}
}
setInterval(()=>{if($('live').checked&&!document.hidden)sync()},900000)
sync()
