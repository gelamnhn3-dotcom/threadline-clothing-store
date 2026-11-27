const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const run = promisify(execFile);
const names = ['Essential Tee','Everyday Hoodie','Urban Cargo Pants','Relaxed Polo','Classic Cap','Denim Jacket'];
async function cobol(args){
  try {return (await run(path.join(__dirname,'backend/order'),args,{timeout:3000})).stdout.trim().split(/\r?\n/);}
  catch(e){if(e.stdout?.startsWith('ERROR ')) throw Object.assign(new Error(e.stdout.trim().slice(6)),{status:400}); throw new Error('COBOL backend unavailable. Run npm run build first.');}
}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
http.createServer(async(req,res)=>{
 try{
  if(req.url==='/api/products' && req.method==='GET'){
   const rows=await cobol(['catalog']);
   return json(res,200,rows.map(row=>{const [,id,price,stock]=row.split(/\s+/);return {id:Number(id),name:names[id-1],price:Number(price),stock:Number(stock)};}));
  }
  if(req.url==='/api/orders' && req.method==='POST'){
   let body='';for await(const chunk of req){body+=chunk;if(body.length>16000)throw Object.assign(new Error('Request too large'),{status:413});}
   let data;try{data=JSON.parse(body);}catch{throw Object.assign(new Error('Invalid JSON'),{status:400});}
   if(!Array.isArray(data?.items)||data.items.length>100||!data.items.every(x=>x&&Number.isSafeInteger(x.id)&&Number.isSafeInteger(x.quantity)))return json(res,400,{error:'Provide integer product IDs and quantities.'});
   const rows=await cobol([...data.items.flatMap(x=>[String(x.id),String(x.quantity)]),'END']);
   const items=rows.filter(r=>r.startsWith('ITEM ')).map(r=>{const [,id,quantity,price,subtotal]=r.split(/\s+/).map((v,i)=>i?Number(v):v);return {id,name:names[id-1],quantity,price,subtotal};});
   const total=Number(rows.find(r=>r.startsWith('TOTAL ')).split(/\s+/)[1]);
   return json(res,200,{items,total,engine:'GnuCOBOL'});
  }
  const files={'/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript']};
  if(req.method==='GET'&&files[req.url]){const [file,type]=files[req.url];res.writeHead(200,{'Content-Type':type});return res.end(fs.readFileSync(path.join(__dirname,'public',file)));}
  json(res,404,{error:'Not found'});
 }catch(e){json(res,e.status||500,{error:e.message});}
}).listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('THREADLINE running on port '+(process.env.PORT||3000)));
