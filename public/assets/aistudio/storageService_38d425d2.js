const path=require('path');
exports.getFileInfo=(file)=>({name:file.filename,path:file.path,size:file.size});
