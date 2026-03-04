import { useState, useEffect, useCallback, useRef } from "react";

/* ── DAY CONFIG ── */
const DAYS = {
  0:{name:"Sunday",type:"lift",tmrw:"rest",emoji:"☀️"},
  1:{name:"Monday",type:"rest",tmrw:"lift",emoji:"🌙"},
  2:{name:"Tuesday",type:"lift",tmrw:"lift",emoji:"💪"},
  3:{name:"Wednesday",type:"lift",tmrw:"rest",emoji:"🔥"},
  4:{name:"Thursday",type:"rest",tmrw:"lift",emoji:"🌙"},
  5:{name:"Friday",type:"lift",tmrw:"rest",emoji:"⚡"},
  6:{name:"Saturday",type:"rest",tmrw:"lift",emoji:"🍚"},
};

function todayKey(){ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }

function buildChecklist(dayType, tmrw){
  const lift = dayType==="lift";
  const carbLoad = tmrw==="lift";
  const rice = carbLoad?"400g":"120g";
  const tag = carbLoad?"🔥 Carb Load":"Light";

  const meals = lift ? [
    {id:"m1",label:"Pre-Workout",sub:"Banana 120g + 1 egg",time:"6:00 AM"},
    {id:"m2",label:"Post-Workout / Breakfast",sub:"170g chicken · 3 eggs · 250g rice · 85g veg · 14ml olive oil",time:"8:30 AM"},
    {id:"m3",label:"Lunch",sub:"225g chicken · 220g rice · 85g veg",time:"12:30 PM"},
    {id:"m4",label:`Dinner — ${tag}`,sub:`170g chicken · ${rice} rice · 85g veg · 14ml olive oil`,time:"5:30 PM"},
  ] : [
    {id:"m1",label:"Breakfast",sub:"3 eggs · 245g Greek yogurt · 85g veg · 14ml olive oil",time:"7:30 AM"},
    {id:"m2",label:"Lunch",sub:"225g chicken · 220g rice · 85g veg",time:"12:00 PM"},
    {id:"m3",label:"Snack",sub:"245g Greek yogurt · 1 apple (180g)",time:"3:30 PM"},
    {id:"m4",label:`Dinner — ${tag}`,sub:`170g chicken · ${rice} rice · 85g veg · 14ml olive oil`,time:"5:30 PM"},
  ];

  const supps = [
    {id:"s1",label:"Vitamin D3 + K2",sub:"5,000 IU D3 + 100mcg K2 — needs fat",time:"AM"},
    {id:"s2",label:"Vitamin C",sub:"500–1,000mg",time:"AM"},
    {id:"s3",label:"B-Complex",sub:"1 capsule — energizing, take early",time:"AM"},
    {id:"s4",label:"Omega-3 Fish Oil",sub:"2–3g EPA+DHA — w/ meal w/ fat",time:"MEAL"},
    {id:"s5",label:"Creatine 5g",sub:"Mix in water or food — consistency > timing",time:"ANY"},
    {id:"s6",label:"Electrolytes",sub:lift?"During or after training":"Morning with water",time:lift?"LIFT":"AM"},
    {id:"s7",label:"Zinc 25–30mg",sub:"Away from calcium foods",time:"PM"},
    {id:"s8",label:"Magnesium Glycinate",sub:"300–400mg — improves sleep depth",time:"BED"},
  ];

  const rules = [
    {id:"r1",label:"No meal gap > 4 hours"},
    {id:"r2",label:"Weighed all food (metric scale)"},
    {id:"r3",label:"Hit 192g protein floor"},
    {id:"r4",label:"Hydration on point"},
  ];
  if(new Date().getDay()===1) rules.push({id:"r5",label:"Monday weigh-in — morning, fasted"});

  return {meals,supps,rules};
}

/* ── STORAGE ── */
function loadState(){
  try{
    const raw = localStorage.getItem("cut_"+todayKey());
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}
function saveState(s){
  const key = "cut_"+todayKey();
  localStorage.setItem(key, JSON.stringify(s));
  for(let i=localStorage.length-1;i>=0;i--){
    const k=localStorage.key(i);
    if(k?.startsWith("cut_") && k!==key) localStorage.removeItem(k);
  }
}

/* ── COMPONENTS ── */
const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);

function ProgressRing({pct}){
  const r=46, c=2*Math.PI*r;
  const offset = c-(pct/100)*c;
  const color = pct===100?"var(--green)":pct>=70?"var(--rest)":"var(--lift)";
  return (
    <div style={{position:"relative",width:110,height:110,flexShrink:0}}>
      <svg width="110" height="110" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--border)" strokeWidth="8"/>
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 50 50)"
          style={{transition:"stroke-dashoffset 0.6s cubic-bezier(.4,0,.2,1), stroke 0.3s"}}/>
      </svg>
      <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center"}}>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:26,fontWeight:800,color:"#f8fafc"}}>{pct}%</div>
        <div style={{fontSize:9,color:"var(--text3)",fontWeight:600,letterSpacing:"0.1em"}}>DONE</div>
      </div>
    </div>
  );
}

function Item({item, checked, onToggle, accentColor}){
  const [pop, setPop] = useState(false);
  const handleClick = ()=>{
    if(!checked) setPop(true);
    onToggle(item.id);
  };
  useEffect(()=>{ if(pop){ const t=setTimeout(()=>setPop(false),300); return ()=>clearTimeout(t); } },[pop]);

  return (
    <div onClick={handleClick} style={{
      display:"flex",alignItems:"center",gap:12,padding:"11px 14px",marginBottom:5,
      background: checked ? `${accentColor}08` : "var(--card)",
      border:`1px solid ${checked ? accentColor+"30" : "var(--border)"}`,
      borderRadius:12,cursor:"pointer",transition:"all 0.2s",
      WebkitUserSelect:"none",userSelect:"none",opacity:checked?0.55:1,
    }}>
      <div style={{
        width:26,height:26,borderRadius:8,flexShrink:0,
        display:"flex",alignItems:"center",justifyContent:"center",
        background:checked?accentColor:"transparent",
        border:checked?"none":"2px solid var(--border)",
        transition:"all 0.2s",
        animation: pop ? "popIn 0.25s ease" : "none",
      }}>
        {checked && <Check/>}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:13,fontWeight:600,color:"var(--text)",
          textDecoration:checked?"line-through":"none",transition:"all 0.2s",lineHeight:1.3}}>
          {item.label}
        </div>
        {item.sub && <div style={{fontSize:11,color:"var(--text3)",marginTop:1,lineHeight:1.3,
          textDecoration:checked?"line-through":"none"}}>{item.sub}</div>}
      </div>
      {item.time && <div style={{
        fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:600,
        color:"var(--text3)",background:"rgba(255,255,255,0.03)",padding:"3px 8px",
        borderRadius:6,flexShrink:0,whiteSpace:"nowrap",
      }}>{item.time}</div>}
    </div>
  );
}

function Section({cls,icon,title,items,checked,onToggle,accentColor}){
  const done = items.filter(i=>checked[i.id]).length;
  const total = items.length;
  return (
    <div style={{marginBottom:18}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8,padding:"0 4px"}}>
        <div style={{fontSize:12,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:"var(--text2)",
          display:"flex",alignItems:"center",gap:6}}>{icon} {title}</div>
        <div style={{
          fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,
          padding:"2px 8px",borderRadius:6,background:"var(--card)",
          border:`1px solid ${done===total?"rgba(52,211,153,0.3)":"var(--border)"}`,
          color:done===total?"var(--green)":"var(--text2)",
        }}>{done}/{total}</div>
      </div>
      {items.map(item=>(
        <Item key={item.id} item={item} checked={!!checked[item.id]} onToggle={onToggle} accentColor={accentColor}/>
      ))}
    </div>
  );
}

/* ── APP ── */
export default function App(){
  const now = new Date();
  const dc = DAYS[now.getDay()];
  const {meals,supps,rules} = buildChecklist(dc.type, dc.tmrw);
  const allItems = [...meals,...supps,...rules];

  const [checked, setChecked] = useState(loadState);
  const [currentDay, setCurrentDay] = useState(todayKey);

  // auto-reset at midnight
  useEffect(()=>{
    const interval = setInterval(()=>{
      const k = todayKey();
      if(k!==currentDay){ setChecked({}); setCurrentDay(k); saveState({}); }
    }, 30000);
    return ()=>clearInterval(interval);
  },[currentDay]);

  const toggle = useCallback((id)=>{
    setChecked(prev=>{
      const next = {...prev, [id]:!prev[id]};
      saveState(next);
      return next;
    });
  },[]);

  const reset = ()=>{
    if(confirm("Reset all items for today?")){ setChecked({}); saveState({}); }
  };

  const doneCount = allItems.filter(i=>checked[i.id]).length;
  const pct = Math.round((doneCount/allItems.length)*100);
  const dateStr = now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  const carbLoad = dc.tmrw==="lift";

  return (
    <div style={{maxWidth:480,margin:"0 auto",padding:"calc(env(safe-area-inset-top,12px) + 12px) 16px calc(env(safe-area-inset-bottom,20px) + 20px)"}}>

      {/* Header */}
      <div style={{textAlign:"center",marginBottom:20}}>
        <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.14em",color:"var(--text3)",textTransform:"uppercase",marginBottom:6}}>
          Lifestyle Cut · Daily Tracker
        </div>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:800,color:"#f8fafc",lineHeight:1.2}}>
          {dc.emoji} {dc.name}
        </div>
        <div style={{fontSize:13,color:"var(--text2)",marginTop:2,fontWeight:500}}>{dateStr}</div>
        <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:10,flexWrap:"wrap"}}>
          <span style={{
            padding:"5px 14px",borderRadius:100,fontSize:11,fontWeight:700,letterSpacing:"0.04em",
            background:dc.type==="lift"?"var(--lift-bg)":"var(--rest-bg)",
            color:dc.type==="lift"?"var(--lift)":"var(--rest)",
            border:`1px solid ${dc.type==="lift"?"rgba(129,140,248,0.2)":"rgba(251,191,36,0.2)"}`,
          }}>{dc.type==="lift"?"💪 LIFT DAY":"🛋️ REST DAY"}</span>
          <span style={{
            padding:"5px 14px",borderRadius:100,fontSize:11,fontWeight:700,letterSpacing:"0.04em",
            background:carbLoad?"var(--green-bg)":"rgba(100,116,139,0.1)",
            color:carbLoad?"var(--green)":"var(--text2)",
            border:`1px solid ${carbLoad?"rgba(52,211,153,0.2)":"rgba(100,116,139,0.2)"}`,
          }}>Dinner → {carbLoad?"🔥 400g rice":"120g rice"}</span>
        </div>
      </div>

      {/* Progress */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:20,marginBottom:22}}>
        <ProgressRing pct={pct}/>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {[{l:"TARGET",v:"2,592",u:"kcal"},{l:"PROTEIN",v:"192g",u:"min"},{l:"DEFICIT",v:"250",u:"kcal"}].map(s=>(
            <div key={s.l} style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,padding:"6px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16}}>
              <span style={{fontSize:10,color:"var(--text3)",fontWeight:600,letterSpacing:"0.06em"}}>{s.l}</span>
              <span>
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,fontWeight:800,color:"#f8fafc"}}>{s.v}</span>
                <span style={{fontSize:10,color:"var(--text3)",fontWeight:500,marginLeft:2}}>{s.u}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sections */}
      <Section icon="🍽️" title="Meals" items={meals} checked={checked} onToggle={toggle} accentColor="var(--lift)"/>
      <Section icon="💊" title="Supplements" items={supps} checked={checked} onToggle={toggle} accentColor="var(--green)"/>
      <Section icon="📋" title="Daily Rules" items={rules} checked={checked} onToggle={toggle} accentColor="var(--orange)"/>

      {/* Reset */}
      <button onClick={reset} style={{
        width:"100%",padding:13,borderRadius:12,border:"1px solid rgba(248,113,113,0.15)",
        background:"rgba(248,113,113,0.06)",color:"var(--red)",fontSize:13,fontWeight:700,
        cursor:"pointer",letterSpacing:"0.03em",fontFamily:"inherit",marginTop:8,
      }}>↻ Reset All</button>

      <div style={{textAlign:"center",marginTop:14,fontSize:10,color:"var(--text3)",lineHeight:1.5}}>
        Resets automatically each day · Alan's Meal Plan v6
      </div>
    </div>
  );
}
