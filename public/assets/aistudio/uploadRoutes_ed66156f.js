const r=require('express').Router();
const upload=require('../middleware/uploadMiddleware');
const c=require('../controllers/uploadController');
r.post('/',upload.single('file'),c.upload);
r.get('/',c.list);
module.exports=r;
