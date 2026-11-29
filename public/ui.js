const h = React.createElement;
const {useState,useEffect,useRef} = React;
function App(){
  const [tab,T]=useState('Discover'), [view,V]=useState('Profiles');
  const [feed,F]=useState([]), [matches,M]=useState([]), [ready,R]=useState(false);
  const [match,showMatch]=useState(null), [error,E]=useState(''), [shift,S]=useState(0);
  const start=useRef(null), busy=useRef(false);
  const p=feed[0];
  async function load(){
    try{
      const responses=await Promise.all(['/feed','/matches'].map(url=>fetch(url)));
      if(responses.some(r=>!r.ok)) throw Error();
      const [cards,mutual]=await Promise.all(responses.map(r=>r.json()));
      F(cards); M(mutual); R(true); E('');
    }catch{E('Could not load profiles. Please retry.');}
  }
  useEffect(()=>{load();},[]);
  async function swipe(decision){
    if(busy.current || !p) return;
    busy.current=true;
    S(decision==='like'?420:-420); E('');
    try{
      const [r]=await Promise.all([fetch('/swipe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,decision})}),new Promise(resolve=>setTimeout(resolve,220))]);
      if(r.status===409){await load();return;}
      if(!r.ok) throw Error();
      if((await r.json()).matched){M(prev=>[p,...prev]);showMatch(p);}
      F(prev=>prev.filter(item=>item.id!==p.id));
    }catch{E('Could not confirm your swipe. Retry to refresh your feed.');}
    finally{S(0);busy.current=false;}
  }
  function button(label,fn,selected){return h('button',{onClick:fn,'aria-pressed':selected},label);}
  const portrait=person=>h('img',{src:person.photo,alt:'Illustrated portrait of '+person.name,draggable:false});
  function card(){
    if(!p)return h('section',{className:'panel'},h('h2',null,'You’re all caught up'),h('p',null,'You’ve seen every profile.'),button('View matches',()=>V('Matches')));
    return h(React.Fragment,null,h('article',{key:p.id,className:'card',onPointerDown:e=>{if(busy.current)return;start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);},onPointerMove:e=>{if(start.current!==null)S(e.clientX-start.current);},onPointerCancel:()=>{start.current=null;if(!busy.current)S(0);},onPointerUp:e=>{if(start.current===null)return;const dx=e.clientX-start.current;start.current=null;if(Math.abs(dx)>65)swipe(dx>0?'like':'pass');else S(0);},style:{transform:'translateX('+shift+'px) rotate('+shift/30+'deg)'}},
      h('div',{className:'portrait'},portrait(p),Math.abs(shift)>35&&h('strong',null,shift>0?'Like':'Pass')),
      h('div',{className:'details'},h('small',null,p.city),h('h2',null,p.name+', '+p.age),h('p',null,p.bio),h('div',{className:'chips'},p.interests.map(i=>h('span',{key:i},i))))),
      h('div',{className:'actions'},button('×  Pass',()=>swipe('pass')),button('♡  Like',()=>swipe('like'))));
  }
  return h(React.Fragment,null,h('header',null,h('b',null,'coy.'),h('nav',null,['Home','Discover'].map(t=>h('button',{key:t,onClick:()=>T(t),'aria-pressed':tab===t},t)))),
    tab==='Discover'&&h('main',null,h('h1',null,match?'It’s a match!':'Discover'),error&&h('div',{role:'alert'},error,' ',button('Retry',load)),
    match?h('section',{className:'panel',role:'status'},portrait(match),h('h2',null,'You and '+match.name),h('p',null,'You both liked each other.'),button('View matches',()=>{showMatch(null);V('Matches');}),button('Keep discovering',()=>showMatch(null))):
    h(React.Fragment,null,h('div',{className:'switch'},['Profiles','Matches'].map(v=>h('button',{key:v,'aria-pressed':v===view,onClick:()=>V(v)},v)))),
    !match&&(ready?(view==='Profiles'?card():h('section',{className:'panel'},matches.length?matches.map(m=>h('div',{className:'row',key:m.id},portrait(m),h('div',null,h('b',null,m.name+', '+m.age),h('small',null,m.city)))):h('p',null,'Your mutual matches will appear here.'))):h('p',null,'Loading profiles…'))));
}
ReactDOM.createRoot(document.querySelector('#root')).render(h(App));
