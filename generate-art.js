import { createAvatar } from '@dicebear/core';
import * as style from '@dicebear/notionists';
import { mkdirSync,writeFileSync } from 'node:fs';
import { profiles } from './seed.js';
mkdirSync('public/portraits',{recursive:true});
for(const p of profiles){
 const color=['e6c3a6','d4dabd','f2c7c0','c7dbe2'][p.id%4];
 const portrait=createAvatar(style,{seed:p.name,backgroundColor:[color],scale:88,size:420}).toString();
 writeFileSync('public'+p.photo,portrait);
}
