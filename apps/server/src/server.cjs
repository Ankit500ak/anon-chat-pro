const express=require('express');const http=require('http');const {Server}=require('socket.io');const path=require('path');const helmet=require('helmet');const rateLimit=require('express-rate-limit');
const app=express();app.use(helmet({contentSecurityPolicy:false}));app.use(rateLimit({windowMs:60000,max:300}));app.use(express.static(path.join(__dirname,'dist')));
const server=http.createServer(app);const io=new Server(server,{cors:{origin:'*'}});
let waiting=null;const pairs=new Map();
io.on('connection',s=>{s.on('find',()=>{if(waiting&&waiting.id!==s.id){const p=waiting;waiting=null;pairs.set(s.id,p.id);pairs.set(p.id,s.id);s.emit('paired');p.emit('paired');}else waiting=s;});s.on('msg',m=>{const id=pairs.get(s.id);if(id)io.to(id).emit('msg',m);});s.on('typing',()=>{const id=pairs.get(s.id);if(id)io.to(id).emit('typing');});s.on('next',()=>{const id=pairs.get(s.id);if(id){io.to(id).emit('left');pairs.delete(id);pairs.delete(s.id);}waiting=s;});s.on('disconnect',()=>{if(waiting?.id===s.id)waiting=null;const id=pairs.get(s.id);if(id){io.to(id).emit('left');pairs.delete(id);pairs.delete(s.id);}});});
app.get('*',(r,e)=>e.sendFile(path.join(__dirname,'dist','index.html')));
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('listening'));
