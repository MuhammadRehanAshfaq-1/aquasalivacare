const r=require('express').Router();const c=require('../controllers/ticketController');r.post('/',c.create);r.get('/',c.list);module.exports=r;
