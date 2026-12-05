const express=require('express'); const cors=require('cors'); const app=express(); app.use(cors()); app.use(express.json());
let orders=[]; let issues=[];
app.get('/',(req,res)=>res.json({status:'running'}));
app.post('/api/orders',(req,res)=>{orders.push(req.body);res.json({success:true});});
app.get('/api/orders',(req,res)=>res.json(orders));
app.post('/api/issues',(req,res)=>{issues.push(req.body);res.json({success:true});});
app.get('/api/issues',(req,res)=>res.json(issues));
app.listen(5000,()=>console.log('Server running'));
