(()=> {
const css = `
.room-ui{margin:0 0 16px;padding:12px 14px;border:1px solid #69452d;border-radius:16px;background:linear-gradient(115deg,#342014,#21150e)}
.room-ui>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;cursor:pointer;list-style:none}
.room-ui>summary::-webkit-details-marker{display:none}
.room-ui>summary:focus-visible{outline:3px solid #ffc27e;outline-offset:5px;border-radius:10px}
.room-ui[open] .room-ui-orb{transform:rotate(45deg)}
.room-ui-orb{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;color:#ffd19a;background:#57331b;border:1px solid #9a6335;font-size:20px;transition:transform .18s ease}
.room-ui-title{font-size:16px;font-weight:850;margin:2px 0}
.room-ui-subtitle{font-size:12px;color:#c7ad98;margin:3px 0 0}
.room-ui-body{padding-top:12px}
.room-ui-name label,.room-ui-join label{display:block;margin:0 0 6px;font-size:10px;letter-spacing:.12em;font-weight:900;color:#c7ad98}
.room-ui input{width:100%;min-width:0;min-height:50px;padding:10px 11px;border:1px solid #503725;border-radius:10px;background:#100d0a;color:#fff4e8;font:700 16px system-ui}
.room-ui-name{margin-bottom:11px}
.room-ui-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.room-ui-option{display:flex;flex-direction:column;gap:8px;min-width:0;padding:12px;border:1px solid #503725;border-radius:13px;background:#17100b}
.room-ui-kicker{font-size:10px;letter-spacing:.13em;font-weight:900;color:#ffbd78}
.room-ui-option strong{font-size:15px}
.room-ui-option p{margin:0;color:#c7ad98;font-size:12px;line-height:1.4}
.room-ui-option button{width:100%;min-height:50px;font-size:14px}
.room-ui-primary{background:linear-gradient(135deg,#ffb45f,#e46b35)!important;border:0!important;color:#241309!important}
.room-ui-info{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;padding:12px 14px;background:#302014;border:1px solid #87552f;border-radius:14px}
.room-ui-code{font-size:clamp(24px,6vw,32px);font-weight:950;letter-spacing:.18em;color:#ffd27a}
.room-ui-role{font-size:12px;color:#c7ad98}
.room-ui-status{margin-top:11px;padding:10px 12px;min-height:42px;background:#17110d;border:1px solid #49372b;border-radius:12px;color:#c7ad98;font-size:13px}
.room-ui-footer{display:flex;gap:8px;margin-top:10px}
.room-ui-footer button{min-width:112px;min-height:48px}
.room-ui[hidden],.room-ui-info[hidden]{display:none}
@media(max-width:480px){.room-ui{padding:10px 11px}.room-ui-actions{grid-template-columns:1fr}.room-ui-footer{flex-direction:column}.room-ui-footer button{width:100%}}
`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let out='';for(let i=0;i<6;i++)out+=chars[Math.floor(Math.random()*chars.length)];return out;}
function mount({rootId='room-ui-root',onCreate=()=>{},onJoin=()=>{},onLeave=()=>{}}={}){
 const root=document.getElementById(rootId);if(!root)throw new Error('Room UI mount point not found: '+rootId);
 root.innerHTML=`<details class="room-ui"><summary><div><div class="room-ui-kicker">PLAY TOGETHER</div><div class="room-ui-title">Play online with a friend</div><p class="room-ui-subtitle">Create a room or join using an invite code.</p></div><span class="room-ui-orb" aria-hidden="true">＋</span></summary><div class="room-ui-body"><div class="room-ui-name"><label for="roomName">YOUR PLAYER NAME</label><input id="roomName" maxlength="18" value="Player" placeholder="Your name" autocomplete="nickname"></div><div class="room-ui-actions"><div class="room-ui-option"><span class="room-ui-kicker">HOST A GAME</span><strong>Create a room</strong><p>Get a code to share with your friend.</p><button type="button" class="room-ui-primary" id="roomCreate">Create room ↗</button></div><div class="room-ui-option room-ui-join"><label for="roomInput">JOIN A FRIEND · ROOM CODE</label><input id="roomInput" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters" aria-label="Six-character room code"><button type="button" id="roomJoin">Join room →</button></div></div><div class="room-ui-info" id="roomInfo" hidden><div><div class="room-ui-kicker">YOUR INVITE CODE</div><div class="room-ui-code" id="roomCode">------</div><div class="room-ui-role" id="roomRole"></div></div><button type="button" id="roomCopy">Copy code</button></div><div class="room-ui-status" id="roomStatus" role="status" aria-live="polite">Ready when you are. Create a room or join with a friend's code.</div><div class="room-ui-footer"><button type="button" id="roomLeave" disabled>Leave room</button></div></div></details>`;
 const $=id=>document.getElementById(id);
 $('roomInput').addEventListener('input',()=>{$('roomInput').value=$('roomInput').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);});
 $('roomCreate').addEventListener('click',()=>onCreate(makeCode(),getName()));
 $('roomJoin').addEventListener('click',()=>{const code=$('roomInput').value.trim().toUpperCase();if(code.length!==6){setStatus('Enter the six-character room code.');return;}onJoin(code,getName());});
 $('roomLeave').addEventListener('click',()=>onLeave());
 $('roomCopy').addEventListener('click',async()=>{const code=$('roomCode').textContent;if(!code||code==='------')return;try{await navigator.clipboard.writeText(code);}catch(_){const field=document.createElement('textarea');field.value=code;document.body.appendChild(field);field.select();document.execCommand('copy');field.remove();} $('roomCopy').textContent='Copied!';setStatus('Invite code copied. Send it to your friend.');});
 function getName(){return $('roomName').value.trim()||'Player';}
 function setStatus(message){$('roomStatus').textContent=message;}
 function setRoom(code,role){$('roomInfo').hidden=false;$('roomCode').textContent=code;$('roomRole').textContent=role||'';$('roomCreate').disabled=true;$('roomJoin').disabled=true;$('roomLeave').disabled=false;$('roomCopy').textContent='Copy code';}
 function setPeer(connected,waiting){setStatus(connected?'Your friend is connected.':(waiting||'Room is open. Share your code to invite a friend.'));}
 function setDisconnected(message){$('roomInfo').hidden=true;$('roomCreate').disabled=false;$('roomJoin').disabled=false;$('roomLeave').disabled=true;setStatus(message||'Not connected.');}
 function setConnecting(code,role){setRoom(code,role);setStatus('Connecting to room…');}
 function setLeaveEnabled(enabled){$('roomLeave').disabled=!enabled;}
 const api={getName,setRoom,setConnecting,setStatus,setPeer,setDisconnected,setLeaveEnabled};
 Object.assign(window.RoomUI,api);
 return api;
}
window.RoomUI={mount};
})();