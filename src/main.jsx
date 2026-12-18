import React,{useEffect,useRef,useState} from 'react'; import {createRoot} from 'react-dom/client'; import './style.css';
function App(){
 const [username,setUsername]=useState(localStorage.getItem('anonchat-username')||'');
 const [interests,setInterests]=useState(''); const [msgs,setMsgs]=useState([{t:'18+ only. Text only. No signup, no logs, end-to-end encrypted.',c:'sys'}]);
 const [text,setText]=useState(''); const [connected,setConnected]=useState(false); const [online,setOnline]=useState('-'); const [typing,setTyping]=useState(false);
 const ws=useRef(null),keys=useRef(null),shared=useRef(null),partner=useRef('Stranger');
 const add=(t,c)=>setMsgs(m=>[...m,{t,c}]);
 useEffect(()=>{const w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);ws.current=w;
  w.onmessage=async e=>{const m=JSON.parse(e.data);
   if(m.type==='online')setOnline(m.count);
   if(m.type==='waiting')add('Waiting for a stranger...','sys');
   if(m.type==='matched'){partner.current=m.partner||'Anonymous';add('Connected with '+partner.current+(m.common?.length?' • Common: '+m.common.join(', '):''),'sys');
     keys.current=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);
     const pub=await crypto.subtle.exportKey('jwk',keys.current.publicKey);w.send(JSON.stringify({type:'pubkey',key:pub}))}
   if(m.type==='pubkey'){const pub=await crypto.subtle.importKey('jwk',m.key,{name:'ECDH',namedCurve:'P-256'},true,[]);
     shared.current=await crypto.subtle.deriveKey({name:'ECDH',public:pub},keys.current.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
     setConnected(true);add('Secure channel ready','sys')}
   if(m.type==='msg'){try{const iv=Uint8Array.from(atob(m.data.iv),c=>c.charCodeAt(0));const ct=Uint8Array.from(atob(m.data.ct),c=>c.charCodeAt(0));
     const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv},shared.current,ct);add(partner.current+': '+new TextDecoder().decode(pt),'them')}catch{add('[unreadable]','sys')}}
   if(m.type==='typing'){setTyping(true);setTimeout(()=>setTyping(false),1500)}
   if(m.type==='partner-left'){add('Stranger disconnected','sys');setConnected(false);shared.current=null}};
  return ()=>w.close()},[]);
 const find=()=>{setMsgs([]);localStorage.setItem('anonchat-username',username);
   ws.current.send(JSON.stringify({type:'find',username:username||'Anonymous',interests:interests.split(',').map(s=>s.trim()).filter(Boolean)}))};
 const send=async()=>{if(!text.trim()||!shared.current)return;
   if(/(@|instagram|insta|whatsapp|telegram|snapchat|facebook|twitter|gmail|\.com|\d{10})/i.test(text)){add('Blocked for your safety: do not share private accounts, social media, phone or email here.','sys');setText('');return}add('You: '+text,'me');
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},shared.current,new TextEncoder().encode(text));
   ws.current.send(JSON.stringify({type:'msg',data:{iv:btoa(String.fromCharCode(...iv)),ct:btoa(String.fromCharCode(...new Uint8Array(ct)))}}));setText('')};
 return <div className="app"><header><b>AnonChat Pro</b><span className="badge">React + Node • E2E Encrypted</span><span>Online: {online}</span></header>
  <div className="notice">⚠️ Stay anonymous: do NOT share your private account, social media, phone number, email, real name, photo, or location with anyone here. Nobody can find you unless you tell them who you are.</div><div className="top"><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Username (no signup)" maxLength="20"/>
  <input value={interests} onChange={e=>setInterests(e.target.value)} placeholder="Interests: music, coding"/></div>
  <div className="chat">{msgs.map((m,i)=><div key={i} className={'bubble '+m.c}>{m.t}</div>)}{typing&&<div className="sys">{partner.current} is typing...</div>}</div>
  <footer><button onClick={find}>Find Stranger</button>
  <input value={text} disabled={!connected} onChange={e=>{setText(e.target.value);ws.current.send(JSON.stringify({type:'typing'}))}} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Type message..."/>
  <button disabled={!connected} onClick={send}>Send</button>
  <button className="ghost" onClick={()=>{ws.current.send(JSON.stringify({type:'next'}));find()}}>Next</button>
  <button className="danger" onClick={()=>{ws.current.send(JSON.stringify({type:'report'}));setConnected(false);add('Reported and disconnected','sys')}}>Report</button></footer></div>
}
createRoot(document.getElementById('root')).render(<App/>);
