import { cp, mkdir } from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const path of ['index.html','style.css','app.mjs','menu.mjs','enhancements.mjs','assets']) await cp(path,`dist/${path}`,{recursive:true});
