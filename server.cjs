
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {WebSocketServer}=require('ws');
const server=http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' ws: wss:",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'});
  const f=path.join(__dirname,'dist',req.url==='/'?'index.html':req.url); if(fs.existsSync(f)&&fs.statSync(f).isFile()){res.end(fs.readFileSync(f))}else{res.end(fs.readFileSync(path.join(__dirname,'dist/index.html')))}
});
const wss=new WebSocketServer({server,maxPayload:8192});
let waiting=[]; const partners=new Map(); let online=0;
const bad=['fuck','shit','bitch','asshole'];
function clean(t){let s=String(t).slice(0,1000);bad.forEach(w=>s=s.replace(new RegExp(w,'gi'),'***'));return s}
function broadcastCount(){const m=JSON.stringify({type:'online',count:online});wss.clients.forEach(c=>{if(c.readyState===1)c.send(m)})}
function unpair(ws,notify=true){const p=partners.get(ws);if(p){if(notify&&p.readyState===1)p.send(JSON.stringify({type:'partner-left'}));partners.delete(p)}partners.delete(ws);waiting=waiting.filter(w=>w!==ws)}
wss.on('connection',ws=>{
  online++; ws.id=crypto.randomUUID(); ws.last=Date.now(); ws.count=0; broadcastCount();
  ws.on('message',data=>{
    const now=Date.now(); if(now-ws.last<200) return; ws.last=now;
    let m; try{m=JSON.parse(data)}catch{return}
    if(m.type==='find'){
      unpair(ws,false);
      ws.username=String(m.username||'Anonymous').replace(/[^a-zA-Z0-9_ ]/g,'').slice(0,20)||'Anonymous'; const interests=(m.interests||[]).map(x=>String(x).toLowerCase().slice(0,30)).slice(0,5);
      let idx=waiting.findIndex(w=>w!==ws&&w.readyState===1&&w.interests.some(i=>interests.includes(i)));
      if(idx<0) idx=waiting.findIndex(w=>w!==ws&&w.readyState===1);
      if(idx>=0){const p=waiting.splice(idx,1)[0];partners.set(ws,p);partners.set(p,ws);
        const common=interests.filter(i=>p.interests.includes(i));
        ws.send(JSON.stringify({type:'matched',common,partner:p.username}));p.send(JSON.stringify({type:'matched',common,partner:ws.username}));}
      else{ws.interests=interests;waiting.push(ws);ws.send(JSON.stringify({type:'waiting'}))}
    }
    const p=partners.get(ws);
    if(m.type==='pubkey'&&p&&p.readyState===1)p.send(JSON.stringify({type:'pubkey',key:m.key}));
    if(m.type==='msg'&&p&&p.readyState===1)p.send(JSON.stringify({type:'msg',data:m.data}));
    if(m.type==='typing'&&p&&p.readyState===1)p.send(JSON.stringify({type:'typing'}));
    if(m.type==='next'||m.type==='report')unpair(ws);
  });
  ws.on('close',()=>{online--;unpair(ws);broadcastCount()});
});
server.listen(process.env.PORT||3000,'127.0.0.1',()=>console.log('AnonChat Pro on 127.0.0.1:'+(process.env.PORT||3000)));
