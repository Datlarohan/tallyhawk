const h=React.createElement,{useState,useEffect,useRef}=React;
const money=c=>"$"+(c/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const api=async(url,body)=>{const r=await fetch(url,body&&{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(r.status===401)dispatchEvent(new Event("signedout"));if(!r.ok)throw Error(d.error);return d};
const stored=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const card=(...c)=>h("div",{className:"card"},...c);
const tile=(k,v,color)=>h("div",{className:"card",key:k},k,h("b",{className:"n",style:{color}},v));
const table=(head,rows)=>h("div",{className:"scroll"},h("table",null,h("thead",null,h("tr",null,head.map(x=>h("th",{key:x},x)))),h("tbody",null,rows.map((r,i)=>h("tr",{key:i},r.map((x,j)=>h("td",{key:j},x)))))));
function useGet(url){const[s,set]=useState({});useEffect(()=>{api(url).then(data=>set({data})).catch(e=>set({error:e.message}))},[url]);return s}

// Coins travel Checkout > Worker > Provider > Ledger. With leak on, some fall out after the provider.
function Flow({leak}){const ref=useRef();useEffect(()=>{const c=ref.current,g=c.getContext("2d"),W=1000,H=300,xs=[110,370,630,890];c.width=W;c.height=H;
 const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
 const coins=Array.from({length:42},(_,i)=>({t:i/42,lost:i%4===0,off:Math.sin(i*7)*16}));let id,last=0;
 const draw=now=>{const dt=Math.min(now-last,50)/7000;last=now;g.clearRect(0,0,W,H);
  g.strokeStyle="#33407f";g.lineWidth=36;g.lineCap="round";g.beginPath();g.moveTo(110,120);g.lineTo(890,120);g.stroke();
  for(const k of coins){k.t=(k.t+dt)%1;let x=110+780*k.t,y=120+k.off*.6,red=leak&&k.lost&&x>630;
   if(red){const f=(x-630)/260;x=630+f*110;y+=f*f*190}
   g.fillStyle=red?"#ff5d8f":"#ffc857";g.shadowColor=g.fillStyle;g.shadowBlur=18;g.beginPath();g.ellipse(x,y,9*(.35+.65*Math.abs(Math.cos(now/220+k.off))),9,0,0,7);g.fill()}
  ["Checkout","Workers","Provider","Ledger"].forEach((n,i)=>{g.shadowColor="#45e0c2";g.shadowBlur=20+8*Math.sin(now/400+i);g.fillStyle="#141c48";g.strokeStyle="#45e0c2";g.lineWidth=3;g.beginPath();g.arc(xs[i],120,48,0,7);g.fill();g.stroke();g.shadowBlur=0;g.fillStyle="#eef1ff";g.font="500 22px sans-serif";g.textAlign="center";g.fillText(n,xs[i],205)});
  if(!still)id=requestAnimationFrame(draw)};id=requestAnimationFrame(draw);return()=>cancelAnimationFrame(id)},[leak]);
 return h("canvas",{ref,role:"img","aria-label":leak?"Money leaking after the provider":"Money flowing from checkout to ledger"})}

// A ring of 900 coins in 3D. Pointer tilts it; scrolling tears a part of it away (the leak).
function Coins3D(){const ref=useRef();useEffect(()=>{const c=ref.current,g=c.getContext("2d");let id,mx=0,my=0;
 const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
 const pts=Array.from({length:900},(_,i)=>{const u=i*2.39996,v=i*.417;return{u,v,lost:i%9===0,r:.6+(i%5)*.3}});
 const size=()=>{c.width=c.clientWidth;c.height=c.clientHeight};size();
 const move=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};addEventListener("pointermove",move);addEventListener("resize",size);
 const draw=t=>{const W=c.width,H=c.height,S=Math.min(W,H)*.34,leak=Math.min(scrollY/innerHeight,1.5),a=t/4000+mx*1.5,b=1+my*.8+scrollY/2500;
  g.clearRect(0,0,W,H);
  const list=pts.map(p=>{const R=1+.36*Math.cos(p.v);let x=R*Math.cos(p.u+t/9000),y=.36*Math.sin(p.v),z=R*Math.sin(p.u+t/9000);
   let X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a),Y=y*Math.cos(b)-Z*Math.sin(b);Z=y*Math.sin(b)+Z*Math.cos(b);
   if(p.lost){Y+=leak*(1+Math.sin(p.u)*.6);X+=leak*Math.cos(p.v)}
   const k=3/(3+Z);return{x:W*(W>800?.68:.5)+X*S*k,y:H/2+Y*S*k,k,Z,p}}).sort((m,n)=>n.Z-m.Z);
  for(const q of list){g.globalAlpha=Math.max(.2,Math.min(1,q.k-.2));g.fillStyle=q.p.lost&&leak>.05?"#ff4f81":q.p.v%6<2?"#45e0c2":"#ffc857";
   g.beginPath();g.ellipse(q.x,q.y,q.p.r*3.4*q.k*(.3+.7*Math.abs(Math.cos(t/500+q.p.u))),q.p.r*3.4*q.k,0,0,7);g.fill()}
  g.globalAlpha=1;if(!still)id=requestAnimationFrame(draw)};id=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(id);removeEventListener("pointermove",move);removeEventListener("resize",size)}},[]);
 return h("canvas",{ref,className:"coins","aria-hidden":true})}

const BENTO=[["lab","Fault lab","Crash workers. Drop replies. Watch the books hold or break.","wide gold"],["investigate","Investigate","Follow each dollar to its cause.","pink"],["analytics","Analytics","The gap, month by month.","teal"],["customers","Customers","Review double payments, one by one.","cream"],["send","Express refund","Send one through all four parts.","blue"],["report","CFO note","The story in plain language.","wide violet"]];
function Home(){const{data}=useGet("/api/gap"),total=data?money(data.total):"$41,212.87";
 return h("div",{className:"landing"},
  h("header",{className:"hero"},h(Coins3D),h("div",null,h("h1",null,"Every",h("br"),"missing cent,",h("br"),"found."),h("p",null,"A refund system you can break, trace and repair. All data is synthetic."),h("a",{className:"btn",href:"#lab"},"Open the fault lab"),h("a",{className:"btn ghost",href:"#investigate"},"Trace the gap")),h("span",{className:"hint"},"Scroll to watch it leak")),
  h("div",{className:"marquee","aria-hidden":true},h("div",null,"Checkout then workers then provider then ledger. Every refund accounted for. ".repeat(4))),
  h("section",{className:"story"},h("h2",null,total),h("p",null,"left through the provider and never matched the books in our planted test data.")),
  data&&h("section",{className:"chapters"},data.rows.slice(0,3).map(r=>h("article",{key:r.cause},h("strong",null,money(r.cents)),h("h3",null,r.cause),h("p",null,`${r.count} transactions`)))),
  h("section",{className:"bento"},BENTO.map(([to,title,text,cls])=>h("a",{key:to,href:"#"+to,className:"tile "+cls},h("h3",null,title),h("p",null,text)))),
  h("footer",null,h("h2",null,"Tallyhawk"),h("p",null,"Python, SQLite and React. A local demonstration, no real money moves.")))}

function Lab(){const[r,setR]=useState({timeout:20,crash:10,slow:1}),[safe,setSafe]=useState(false),[res,setRes]=useState(),[busy,setBusy]=useState(false),[err,setErr]=useState("");
 const go=async()=>{setBusy(true);setErr("");try{const d=await api("/api/load",{safe,timeout:r.timeout/100,crash:r.crash/100,slow:r.slow/100});setRes({...d,safe});keep("runs",[{when:new Date().toLocaleString(),safe,gap:d.gap},...stored("runs",[])].slice(0,20))}catch(e){setErr(e.message)}setBusy(false)};
 const slider=(k,label,max)=>h("label",{key:k},`${label}: ${r[k]}%`,h("input",{type:"range",min:0,max,value:r[k],onChange:e=>setR({...r,[k]:+e.target.value})}));
 const score=res&&Math.max(0,Math.round(100-100*res.gap/(res.booked||1)));
 return h(React.Fragment,null,h("h1",null,"Fault lab"),card(h(Flow,{leak:!!res&&res.gap>0})),card(h("div",null,[["Calm",0,0,0],["Busy day",20,10,1],["Storm",40,30,3]].map(([n,timeout,crash,slow])=>h("button",{key:n,disabled:busy,onClick:()=>setR({timeout,crash,slow})},n))),h("div",{className:"grid"},slider("timeout","Timeouts",40),slider("crash","Worker crashes",30),slider("slow","Slow replies",3)),
  h("label",null,h("input",{type:"checkbox",checked:safe,onChange:e=>setSafe(e.target.checked)}),"Protection on"),h("button",{onClick:go,disabled:busy},busy?"Running 200 refunds…":"Run 200 refunds"),h("p",{role:"alert"},err)),
  res&&h("div",{className:"grid"},tile("Money gap",money(res.gap),res.gap?"var(--bad)":"var(--ok)"),tile("Extra payments",res.extra,res.extra?"var(--bad)":"var(--ok)"),tile("Books health",score+" / 100"),tile("Protection in this run",res.safe?"On":"Off")))}

function Investigate(){const gap=useGet("/api/gap"),ev=useGet("/api/evidence"),[q,setQ]=useState(""),[cause,setCause]=useState("");
 if(!gap.data||!ev.data)return card(gap.error||ev.error||"Loading evidence…");
 let a=0;const colors=["#ffc857","#ff5d8f","#45e0c2","#888"];const stops=gap.data.rows.map((r,i)=>{const s=a;a+=100*r.cents/gap.data.total;return`${colors[i]} ${s}% ${a}%`});
 const found=ev.data.filter(e=>(!cause||e.cause===cause)&&(e.request_id+e.customer_id+e.cause).toLowerCase().includes(q.toLowerCase()));
 return h(React.Fragment,null,h("h1",null,money(gap.data.total)," traced"),card(h("div",{className:"ring",style:{background:`conic-gradient(${stops})`}})),
  h("div",{className:"grid"},gap.data.rows.map((r,i)=>tile(r.cause,money(r.cents),colors[i]))),
  card(gap.data.rows.map(r=>h("div",{key:r.cause},h("p",null,`${r.cause}: ${r.count} transactions`),h("div",{className:"bar",style:{width:100*r.cents/gap.data.total+"%"}})))),
  h("div",null,["",...gap.data.rows.slice(0,3).map(r=>r.cause)].map(c=>h("button",{key:c,"aria-pressed":cause===c,onClick:()=>setCause(c)},(cause===c?"✓ ":"")+(c||"All causes"))),h("button",{onClick:()=>download("evidence.csv",[Object.keys(ev.data[0]),...found.map(Object.values)])},"Download these rows")),
  card(h("input",{"aria-label":"Search evidence",placeholder:"Search request, customer or cause",value:q,onChange:e=>setQ(e.target.value)}),h("p",null,`${found.length} matches, showing up to 100`),table(["Cause","Request","Customer","Gap"],found.slice(0,100).map(e=>[e.cause,e.request_id,e.customer_id,money(+e.gap_cents)]))))}

function Customers(){const{data,error}=useGet("/api/evidence"),[min,setMin]=useState(150),[done,setDone]=useState(()=>stored("reviewed",[]));const flip=id=>{const n=done.includes(id)?done.filter(x=>x!==id):[...done,id];setDone(n);keep("reviewed",n)};if(!data)return card(error||"Loading cases…");
 const l=data.filter(e=>e.cause.startsWith("Paid twice")).sort((a,b)=>b.gap_cents-a.gap_cents);
 return h(React.Fragment,null,h("h1",null,"Customers paid twice"),h("p",null,"A review list only. Nothing here charges anyone."),card(h("label",null,`Contact from $${min}`,h("input",{type:"range",min:0,max:300,step:10,value:min,onChange:e=>setMin(+e.target.value)})),
  h("p",null,`${l.filter(e=>done.includes(e.payment_id)).length} of ${l.length} reviewed`),h("button",{onClick:()=>download("customers.csv",[["customer","cents","reviewed"],...l.map(e=>[e.customer_id,e.gap_cents,done.includes(e.payment_id)])])},"Download list"),
  table(["Customer","Amount","Proposed action","Review"],l.map(e=>[e.customer_id,money(+e.gap_cents),+e.gap_cents>=min*100?"Verify, then contact":"Review for write-off",h("button",{onClick:()=>flip(e.payment_id)},done.includes(e.payment_id)?"Undo":"Mark reviewed")]))))}

const STEPS=["Checkout","Worker","Provider","Ledger"];
const steps=(at,cls="")=>h("ol",{className:"steps "+cls},STEPS.map((n,i)=>h("li",{key:n,className:i<at?"ok":i===at?"now":""},h("i",null,i<at?"✓":i+1),n)));
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function Send(){const[f,set]=useState({order:"",amount:"",currency:"USD",id:crypto.randomUUID()}),[msg,setMsg]=useState(""),[s,setS]=useState(),[busy,setBusy]=useState(false),[at,setAt]=useState(0);
 useEffect(()=>{if(!busy)return;const t=setInterval(()=>setAt(a=>Math.min(a+1,3)),220);return()=>clearInterval(t)},[busy]);
 const field=(k,label,p)=>h("label",{className:"field"},label,h("input",{...p,value:f[k],onChange:e=>set({...f,[k]:e.target.value})}));
 const go=async()=>{setBusy(true);setS();setMsg("");setAt(0);try{const [d]=await Promise.all([api("/api/refunds",{request_id:f.id,order_id:f.order,currency:f.currency,cents:Math.round(f.amount*100)}),new Promise(r=>setTimeout(r,calm()?0:900))]);setS(d);setAt(4);setMsg("Refund sent.");set({...f,order:"",amount:"",id:crypto.randomUUID()})}catch(e){setAt(0);setMsg(e.message)}setBusy(false)};
 return h(React.Fragment,null,h("h1",null,"Express refund"),steps(busy||s?at:-1,"big"),
  h("div",{className:"split"},card(field("order","Order number",{placeholder:"A1001"}),field("amount","Amount",{placeholder:"25.00",type:"number",min:"0.01",step:"0.01"}),
    h("div",{className:"seg",role:"group","aria-label":"Currency"},["USD","EUR"].map(c=>h("button",{key:c,"aria-pressed":f.currency===c,onClick:()=>set({...f,currency:c})},c))),
    h("button",{className:"wideBtn",onClick:go,disabled:busy},busy?"Sending…":"Send refund"),h("p",{role:"status"},msg)),
   h("div",{className:"ticket"+(busy?" flying":"")},h("small",null,"Refund preview"),h("b",null,(f.currency==="EUR"?"€":"$")+(+f.amount||0).toFixed(2)),h("span",null,f.order?"Order "+f.order:"Waiting for an order number"))),
  s&&h("div",{className:"success",key:s.requests},h("div",{className:"burst","aria-hidden":true},Array.from({length:14},(_,i)=>h("span",{key:i,style:{"--a":i*360/14+"deg"}}))),
   h("svg",{className:"check",viewBox:"0 0 52 52","aria-hidden":true},h("circle",{cx:26,cy:26,r:24}),h("path",{d:"M15 27l8 8 15-17"})),
   h("div",{className:"grid"},tile("Refunds",s.requests),tile("Provider paid",money(s.paid)),tile("Ledger recorded",money(s.booked)),tile("Gap",money(s.gap),s.gap?"var(--bad)":"var(--ok)"))))}

function Profile(){const[p,set]=useState(()=>stored("profile",{name:"",role:""})),[runs,setRuns]=useState(()=>stored("runs",[]));
 const field=(k,label)=>h("input",{"aria-label":label,placeholder:label,value:p[k],onChange:e=>{const n={...p,[k]:e.target.value};set(n);keep("profile",n)}});
 return h(React.Fragment,null,h("div",{className:"avatar"},(p.name[0]||"?").toUpperCase()),h("h1",null,p.name||"Your profile"),h("p",null,"Name, role and lab runs are saved in this browser."),card(field("name","Name"),field("role","Role")),
  h("div",{className:"grid"},tile("Runs",runs.length),tile("Protected runs",runs.filter(r=>r.safe).length),tile("Badge",runs.some(r=>r.safe&&!r.gap)?"Gap closer":"Not earned yet")),
  card(h("h2",null,"Your fault lab runs"),h("button",{disabled:!runs.length,onClick:()=>{keep("runs",[]);setRuns([])}},"Clear history"),runs.length?table(["When","Protection","Gap"],runs.map(r=>[r.when,r.safe?"On":"Off",money(r.gap)])):h("p",null,"No runs yet. Try the fault lab.")))}

function download(name,rows){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(x=>`"${String(x).replaceAll('"','""')}"`).join(",")).join("\n")],{type:"text/csv"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const NOTE=["In our test data, the provider paid $41,212.87 more than our books show.","Most of it, $35,139.07, was paid but never recorded. $5,768.60 was paid twice to 37 customers. $305.20 came from using different exchange rates.","The corrected simulation stops these under the failures we tested.","These figures are made up for testing. They do not show what happened to real money. We recommend no automatic re-charging."];
const HEAD=["What happened","Where it went","What we changed","What we advise"];
function Count({cents}){const[v,set]=useState(calm()?cents:0);useEffect(()=>{if(calm())return set(cents);let id;const t0=performance.now(),step=t=>{const k=Math.max(0,Math.min((t-t0)/1400,1));set(Math.round(cents*(1-(1-k)**3)));if(k<1)id=requestAnimationFrame(step)};id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id)},[cents]);return money(v)}
function Report(){const[n,set]=useState(1);return h(React.Fragment,null,h("h1",null,"Note to the CFO"),
 h("div",{className:"figures"},[["Total gap (test data)",4121287],["Not recorded",3513907],["Paid twice",576860],["Exchange rate",30520]].map(([k,c],i)=>h("div",{key:k,className:"figure",style:{"--i":i}},h("small",null,k),h("b",null,h(Count,{cents:c}))))),
 h("div",{className:"meter","aria-hidden":true},h("span",{style:{width:25*n+"%"}})),
 h("ol",{className:"timeline"},NOTE.map((t,i)=>h("li",{key:t,className:i<n?"card open":"card shut"},h("h2",null,HEAD[i]),h("p",null,t)))),
 h("button",{disabled:n===NOTE.length,onClick:()=>set(n+1)},"Next point"),h("button",{onClick:()=>set(NOTE.length)},"Show all"),h("button",{onClick:()=>print()},"Print or save as PDF"))}
const TITLES={watched:["Watchlist","☆","Star a refund to keep an eye on it."],recent:["Recently viewed","◷","Refunds you open will show up here."],all:["My refunds","↺","Send your first refund to start the list."]};
function Orders({mode}){const[list,set]=useState(),[q,setQ]=useState(""),[open,setOpen]=useState(),[err,setErr]=useState("");
 useEffect(()=>{api("/api/orders").then(set).catch(e=>setErr(e.message))},[]);
 const act=async(url,id)=>{try{set(await api(url,{request_id:id}))}catch(e){setErr(e.message)}};
 const[title,icon,empty]=TITLES[mode||"all"];
 if(!list)return h("div",{className:"grid"},err?card(err):[0,1,2].map(i=>h("div",{key:i,className:"card skeleton"})));
 let l=list.filter(o=>o.order_id.toLowerCase().includes(q.toLowerCase())&&(mode!=="watched"||o.watched)&&(mode!=="recent"||o.viewed));if(mode==="recent")l=[...l].sort((a,b)=>b.viewed-a.viewed);
 const total=c=>l.filter(o=>o.currency===c).reduce((n,o)=>n+o.cents,0)/100;
 return h(React.Fragment,null,h("h1",null,title),
  h("div",{className:"chips"},[["Refunds",l.length],["USD","$"+total("USD").toFixed(2)],["EUR","€"+total("EUR").toFixed(2)],["Watching",list.filter(o=>o.watched).length]].map(([k,v])=>h("span",{key:k},k,h("b",null,v)))),
  h("input",{className:"search","aria-label":"Search orders",placeholder:"Search by order number",value:q,onChange:e=>setQ(e.target.value)}),h("p",{role:"alert"},err),
  !l.length&&h("div",{className:"empty"},h("div",{className:"orbit","aria-hidden":true},icon),h("p",null,q?"No order matches that search.":empty),h("a",{className:"btn",href:"#send"},"Send a refund")),
  h("div",{className:"grid"},l.map((o,i)=>h("div",{className:"card order"+(o.watched?" starred":""),key:o.request_id,style:{"--i":Math.min(i,10)}},
   h("small",null,"Order "+o.order_id),h("b",{className:"n"},(o.currency==="EUR"?"€":"$")+(o.cents/100).toFixed(2)),steps(4),
   h("button",{"aria-expanded":open===o.request_id,onClick:()=>{setOpen(open===o.request_id?null:o.request_id);if(open!==o.request_id)act("/api/view",o.request_id)}},open===o.request_id?"Hide details":"View details"),
   h("button",{className:"star","aria-pressed":!!o.watched,onClick:()=>act("/api/watch",o.request_id)},o.watched?"★ Watching":"☆ Watch"),
   open===o.request_id&&h("p",{className:"receipt card"},`Sent ${new Date(o.created*1000).toLocaleString()}. Request ${o.request_id}`)))))}
const Watchlist=()=>h(Orders,{mode:"watched",key:"w"}),Recent=()=>h(Orders,{mode:"recent",key:"r"});
function Analytics(){const ev=useGet("/api/evidence"),mine=useGet("/api/orders"),[metric,setMetric]=useState("money");
 if(!ev.data||!mine.data)return card(ev.error||mine.error||"Loading…");
 const months={};ev.data.forEach(e=>{const m=e.file.match(/\d{4}-\d{2}/)[0];months[m]=(months[m]||0)+(metric==="money"?+e.gap_cents:1)});
 const keys=Object.keys(months).sort(),max=Math.max(...Object.values(months));
 return h(React.Fragment,null,h("h1",null,"Analytics"),h("button",{onClick:()=>setMetric("money")},"Gap in dollars"),h("button",{onClick:()=>setMetric("count")},"Affected transactions"),
  card(h("h2",null,"Planted faults by month"),h("svg",{viewBox:"0 0 600 260",role:"img","aria-label":"Monthly chart"},keys.map((k,i)=>h("g",{key:k+metric},h("rect",{x:40+i*190,y:220-190*months[k]/max,width:130,height:190*months[k]/max,rx:8,fill:"var(--gold)"}),h("text",{x:105+i*190,y:212-190*months[k]/max,textAnchor:"middle",fill:"currentColor"},metric==="money"?money(months[k]):months[k]),h("text",{x:105+i*190,y:245,textAnchor:"middle",fill:"currentColor"},k))))),
  h("div",{className:"grid"},tile("Your refunds",mine.data.length),tile("In USD",mine.data.filter(o=>o.currency==="USD").length),tile("In EUR",mine.data.filter(o=>o.currency==="EUR").length),tile("Watching",mine.data.filter(o=>o.watched).length)))}
function Login({done}){const[name,setName]=useState(""),[pw,setPw]=useState(""),[isNew,setNew]=useState(false),[err,setErr]=useState("");
 const go=async()=>{try{done((await api(isNew?"/api/register":"/api/login",{name,password:pw})).name)}catch(e){setErr(e.message)}};
 const field=(label,value,set,type)=>h("input",{"aria-label":label,placeholder:label,type,value,onChange:e=>set(e.target.value),onKeyDown:e=>e.key==="Enter"&&go()});
 return h("main",{className:"login"},h("h1",null,"Tallyhawk"),h("p",null,"Spot every missing cent."),card(h("h2",null,isNew?"Create account":"Sign in"),field("Username",name,setName,"text"),field("Password",pw,setPw,"password"),h("button",{onClick:go},isNew?"Create account":"Sign in"),h("p",{role:"alert"},err)),h("button",{onClick:()=>{setNew(!isNew);setErr("")}},isNew?"I already have an account":"I am new here"))}
const pages={home:["Home",Home],orders:["My refunds",Orders],watchlist:["Watchlist",Watchlist],recent:["Recent",Recent],analytics:["Analytics",Analytics],lab:["Fault lab",Lab],investigate:["Investigate",Investigate],customers:["Customers",Customers],send:["Express refund",Send],report:["CFO note",Report],profile:["Profile",Profile]};
function App(){const[user,setUser]=useState();useEffect(()=>{const out=()=>setUser(null);addEventListener("signedout",out);api("/api/me").then(d=>setUser(d.name)).catch(out);return()=>removeEventListener("signedout",out)},[]);const read=()=>pages[location.hash.slice(1)]?location.hash.slice(1):"home";const[page,set]=useState(read);useEffect(()=>{const f=()=>set(read());addEventListener("hashchange",f);return()=>removeEventListener("hashchange",f)},[]);
 useEffect(()=>{document.body.className=page;scrollTo(0,0)},[page,user]);
 const signOut=async()=>{try{await api("/api/logout",{})}catch{}location.hash="";setUser(null)};
 if(user===undefined)return null;if(!user)return h(Login,{done:setUser});
 return h(React.Fragment,null,h("nav",null,h("strong",null,"Tallyhawk"),Object.entries(pages).map(([k,[n]])=>h("a",{key:k,href:"#"+k,className:k===page?"on":""},n)),h("button",{onClick:signOut},"Sign out")),h("main",{key:page},h(pages[page][1])))}
ReactDOM.createRoot(document.getElementById("root")).render(h(App));
