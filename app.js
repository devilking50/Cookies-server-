// app.js
const el = id => document.getElementById(id);

async function fetchStatus(){
  try {
    const res = await fetch('/api/status');
    if (!res.ok) throw new Error('network');
    const data = await res.json();
    el('stopKey').textContent = data.stopKey;
    el('messagesSent').innerHTML = `${data.messagesSent}<br><span>MESSAGES SENT</span>`;
    el('loopsCompleted').innerHTML = `${data.loopsCompleted}<br><span>LOOPS COMPLETED</span>`;
    el('stopKeyStatus').innerHTML = `${data.keyStatus}<br><span>STOP KEY STATUS</span>`;

    // uptime formatting
    const sec = data.uptime.seconds;
    const h = String(Math.floor(sec/3600)).padStart(2,'0');
    const m = String(Math.floor((sec%3600)/60)).padStart(2,'0');
    const s = String(sec%60).padStart(2,'0');
    el('serverUptime').innerHTML = `${h}:${m}:${s}<br><span>SERVER UPTIME</span>`;
  } catch(err){
    console.error(err);
  }
}

async function generateNewKey(){
  const res = await fetch('/api/generate', { method: 'POST' });
  const j = await res.json();
  if(j.ok){
    alert('New stop key generated');
    fetchStatus();
  }
}

async function viewKeyFile(){
  const res = await fetch('/api/keyfile');
  const j = await res.json();
  alert(JSON.stringify(j.keyFile, null, 2));
}

async function goToStopPage(){
  const key = prompt('Enter stop key to shutdown server:');
  if(!key) return;
  const res = await fetch('/api/stop', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ key })
  });
  const j = await res.json().catch(()=>({ok:false, message:'Invalid response'}));
  if(res.ok) {
    alert('Server stopped successfully');
    fetchStatus();
  } else {
    alert('Failed: ' + (j.message || res.statusText));
  }
}

async function simulateSend(){
  await fetch('/api/simulate/send', {method:'POST'});
  fetchStatus();
}
async function simulateLoop(){
  await fetch('/api/simulate/loop', {method:'POST'});
  fetchStatus();
}

// copy key
function copyKey(){
  const key = el('stopKey').textContent;
  navigator.clipboard?.writeText(key).then(()=> alert('Copied!'), ()=> alert('Copy failed'));
}

document.addEventListener('DOMContentLoaded', () => {
  fetchStatus();
  setInterval(fetchStatus, 2000);

  el('copyBtn').addEventListener('click', copyKey);
  el('viewKeyBtn').addEventListener('click', viewKeyFile);
  el('goStopBtn').addEventListener('click', goToStopPage);
  el('simulateSend').addEventListener('click', simulateSend);
  el('simulateLoop').addEventListener('click', simulateLoop);

  // quick allow owner to generate new key with double click on header
  document.querySelector('header h1').addEventListener('dblclick', generateNewKey);
});
