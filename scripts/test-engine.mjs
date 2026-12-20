import {analyze,parseCard} from '../src/engine.js';
const h=['2B','2B','4B','6C','6C','8D','F','F','J','N','3D','7C','WD'];
let r=analyze(h,{});console.log(r.read);r.picks.forEach(p=>console.log(p.fit,p.name,'|',p.why));console.log(r.charleston,'\n',r.lesson);
const card=`# Practice
FF 222/1 4444/2 666/3 88/1 X 25
aaa/1 bbbb/1 ccc/1 DDDD/2 X 25
NNNN EEE WWW SSSS C 30
FF 2026/1 222/2 666/3 X 25`;
console.log(parseCard(card).map(l=>l.errors));
r=analyze(h,{cardText:card,stage:'post'});r.picks.forEach(p=>console.log(p.fit,p.name,'\n ',p.pattern,'\n ',p.why,'\n ',p.need,'\n ',p.focus.join(' / '),'\n ',p.jokers,'\n  pass',p.pass.join(' ')));console.log(r.charleston);
