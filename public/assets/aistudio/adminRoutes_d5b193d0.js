const r=require('express').Router();const c=require('../controllers/adminController');r.get('/stats',c.stats);r.get('/users',c.users);module.exports=r;
