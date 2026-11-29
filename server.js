import {createApp} from './app.js';
import {mkdirSync} from 'node:fs';
mkdirSync('data',{recursive:true});
const port=process.env.PORT || 3000;
createApp('data/discover.sqlite').app.listen(port,()=>console.log('Discover is ready at http://localhost:'+port));
