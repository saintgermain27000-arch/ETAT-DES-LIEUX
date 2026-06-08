import { useState, useRef, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════
   DONNÉES MÉTIER
═══════════════════════════════════════════════════════════ */

const ETATS = ["Bon état", "Usure normale", "À signaler", "Dégradé"];
const ETAT_COULEUR = {
  "Bon état":      { bg:"#dcfce7", txt:"#15803d", bd:"#86efac" },
  "Usure normale": { bg:"#fef9c3", txt:"#a16207", bd:"#fde047" },
  "À signaler":    { bg:"#ffedd5", txt:"#c2410c", bd:"#fb923c" },
  "Dégradé":       { bg:"#fee2e2", txt:"#b91c1c", bd:"#f87171" },
};

const ELS_COMMUNS = [
  "Murs","Plafond","Sol","Fenêtres","Portes","Volets",
  "Prises / Interrupteurs","Éclairage","Radiateur / Chauffage",
];

const ELS_SPEC = {
  sdb:[
    {id:"rob_s",  label:"Robinetterie",         icon:"🚰", grp:"Sanitaires"},
    {id:"vasque", label:"Meuble vasque",         icon:"🪥", grp:"Sanitaires"},
    {id:"miroir", label:"Miroir",                icon:"🪞", grp:"Sanitaires"},
    {id:"baign",  label:"Baignoire",             icon:"🛁", grp:"Sanitaires"},
    {id:"bac",    label:"Bac de douche",         icon:"🚿", grp:"Douche"},
    {id:"paroi",  label:"Paroi / Porte douche",  icon:"🪟", grp:"Douche"},
    {id:"pomme",  label:"Pomme de douche",       icon:"🚿", grp:"Douche"},
    {id:"joint",  label:"Joints & étanchéité",   icon:"🔧", grp:"Douche"},
  ],
  sdb2:[
    {id:"rob_s2", label:"Robinetterie",          icon:"🚰", grp:"Sanitaires"},
    {id:"vasq2",  label:"Meuble vasque",         icon:"🪥", grp:"Sanitaires"},
    {id:"mir2",   label:"Miroir",                icon:"🪞", grp:"Sanitaires"},
    {id:"bac2",   label:"Bac de douche",         icon:"🚿", grp:"Douche"},
    {id:"par2",   label:"Paroi / Porte douche",  icon:"🪟", grp:"Douche"},
    {id:"pom2",   label:"Pomme de douche",       icon:"🚿", grp:"Douche"},
    {id:"joi2",   label:"Joints & étanchéité",   icon:"🔧", grp:"Douche"},
  ],
  cuisine:[
    {id:"four",  label:"Four",                   icon:"♨️",  grp:"Électroménager", presence:true},
    {id:"frigo", label:"Réfrigérateur",          icon:"🧊", grp:"Électroménager", presence:true},
    {id:"plaqu", label:"Plaque de cuisson",      icon:"🔥", grp:"Électroménager", presence:true},
    {id:"hotte", label:"Hotte aspirante",        icon:"💨", grp:"Électroménager", presence:true},
    {id:"lv",    label:"Lave-vaisselle",         icon:"🫧",  grp:"Électroménager", presence:true},
    {id:"evie",  label:"Évier",                  icon:"🚰", grp:"Plomberie"},
    {id:"rob_c", label:"Robinetterie",           icon:"🚰", grp:"Plomberie"},
    {id:"meub",  label:"Meubles de cuisine",     icon:"🪵", grp:"Mobilier"},
    {id:"plan",  label:"Plan de travail",        icon:"🔲", grp:"Mobilier"},
    {id:"cred",  label:"Crédence",               icon:"🧱", grp:"Mobilier"},
  ],
};

const getEls = (rid) => [
  ...ELS_COMMUNS.map(e=>({id:e,label:e,grp:"Général"})),
  ...(ELS_SPEC[rid]||[]),
];

const LOGEMENTS = [
  {id:"studio",label:"Studio",  icon:"🏠",desc:"1 pièce principale",  surface:"< 30 m²",
   pieces:[{id:"principal",label:"Pièce principale",icon:"🛋️"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"}]},
  {id:"t1",label:"T1",          icon:"🏠",desc:"Séjour + 1 chambre",   surface:"20–35 m²",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon / Séjour",icon:"🛋️"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"}]},
  {id:"t2",label:"T2",          icon:"🏡",desc:"Séjour + 2 chambres",  surface:"30–50 m²",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon / Séjour",icon:"🛋️"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"chambre2",label:"Chambre 2",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"},{id:"couloir",label:"Couloir",icon:"🔲"}]},
  {id:"t3",label:"T3",          icon:"🏡",desc:"Séjour + 3 chambres",  surface:"50–70 m²",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon / Séjour",icon:"🛋️"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"chambre2",label:"Chambre 2",icon:"🛏️"},{id:"chambre3",label:"Chambre 3",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"},{id:"couloir",label:"Couloir",icon:"🔲"}]},
  {id:"t4",label:"T4",          icon:"🏘️",desc:"Séjour + 4 chambres",  surface:"70–90 m²",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon / Séjour",icon:"🛋️"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"chambre2",label:"Chambre 2",icon:"🛏️"},{id:"chambre3",label:"Chambre 3",icon:"🛏️"},{id:"chambre4",label:"Chambre 4",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"sdb2",label:"Salle d'eau",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"},{id:"couloir",label:"Couloir",icon:"🔲"}]},
  {id:"t5",label:"T5+",         icon:"🏰",desc:"5 pièces et plus",     surface:"> 90 m²",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon",icon:"🛋️"},{id:"sejour",label:"Salle à manger",icon:"🪑"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"chambre2",label:"Chambre 2",icon:"🛏️"},{id:"chambre3",label:"Chambre 3",icon:"🛏️"},{id:"chambre4",label:"Chambre 4",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"sdb2",label:"Salle d'eau",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"},{id:"couloir",label:"Couloir",icon:"🔲"},{id:"bureau",label:"Bureau",icon:"💼"}]},
  {id:"maison",label:"Maison",  icon:"🏡",desc:"Maison individuelle",  surface:"variable",
   pieces:[{id:"entree",label:"Entrée",icon:"🚪"},{id:"salon",label:"Salon",icon:"🛋️"},{id:"sejour",label:"Salle à manger",icon:"🪑"},{id:"cuisine",label:"Cuisine",icon:"🍳"},{id:"chambre1",label:"Chambre 1",icon:"🛏️"},{id:"chambre2",label:"Chambre 2",icon:"🛏️"},{id:"chambre3",label:"Chambre 3",icon:"🛏️"},{id:"sdb",label:"Salle de bain",icon:"🚿"},{id:"sdb2",label:"Salle d'eau",icon:"🚿"},{id:"wc",label:"WC",icon:"🚽"},{id:"couloir",label:"Couloir",icon:"🔲"},{id:"garage",label:"Garage",icon:"🚗"},{id:"cave",label:"Cave",icon:"📦"},{id:"jardin",label:"Terrasse / Jardin",icon:"🌿"}]},
];

const PIECES_EXTRA=[
  {id:"bureau",label:"Bureau",icon:"💼"},{id:"dressing",label:"Dressing",icon:"👗"},
  {id:"cave",label:"Cave",icon:"📦"},{id:"garage",label:"Garage",icon:"🚗"},
  {id:"jardin",label:"Terrasse / Jardin",icon:"🌿"},{id:"buanderie",label:"Buanderie",icon:"🧺"},
  {id:"grenier",label:"Grenier",icon:"🏚️"},{id:"parking",label:"Parking",icon:"🅿️"},
  {id:"sdb2",label:"Salle d'eau",icon:"🚿"},{id:"wc2",label:"WC 2",icon:"🚽"},
  {id:"chambre4",label:"Chambre 4",icon:"🛏️"},{id:"piscine",label:"Piscine",icon:"🏊"},
];

const mkEl = (el) => ({ etat:"", note:"", photos:[], presence: el?.presence ? null : undefined });
const mkRoom = (pieces) => {
  const d={};
  pieces.forEach(p=>{d[p.id]={};getEls(p.id).forEach(el=>{d[p.id][el.id]=mkEl(el);});});
  return d;
};

/* ═══════════════════════════════════════════════════════════
   HOOK RESPONSIVE
═══════════════════════════════════════════════════════════ */
function useIsMobile(){
  const [m,setM]=useState(()=>window.innerWidth<640);
  useEffect(()=>{const f=()=>setM(window.innerWidth<640);window.addEventListener("resize",f);return()=>window.removeEventListener("resize",f);},[]);
  return m;
}

/* ═══════════════════════════════════════════════════════════
   COMPOSANT PHOTOS
═══════════════════════════════════════════════════════════ */
function Photos({list,onAdd,onDel}){
  const fr=useRef(),ca=useRef();
  const [prev,setPrev]=useState(null);
  const read=e=>{Array.from(e.target.files||[]).forEach(f=>{const r=new FileReader();r.onload=ev=>onAdd({src:ev.target.result,name:f.name});r.readAsDataURL(f);});e.target.value="";};
  return(
    <div>
      {list.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"8px"}}>
        {list.map((ph,i)=>(
          <div key={i} style={{position:"relative",cursor:"pointer"}} onClick={()=>setPrev(ph.src)}>
            <img src={ph.src} alt="" style={{width:"60px",height:"60px",objectFit:"cover",borderRadius:"6px",border:"2px solid #e2e8f0"}}/>
            <button onClick={e=>{e.stopPropagation();onDel(i);}} style={{position:"absolute",top:"-5px",right:"-5px",width:"18px",height:"18px",background:"#ef4444",color:"#fff",border:"none",borderRadius:"50%",cursor:"pointer",fontSize:"11px",fontWeight:"700",lineHeight:"18px",textAlign:"center"}}>×</button>
          </div>
        ))}
      </div>}
      <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
        <button onClick={()=>fr.current?.click()} style={{padding:"6px 12px",border:"1px dashed #f59e0b",borderRadius:"6px",background:"#fffbeb",color:"#92400e",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:"600",display:"flex",alignItems:"center",gap:"4px"}}>📁 Galerie</button>
        <button onClick={()=>ca.current?.click()} style={{padding:"6px 12px",border:"1px dashed #10b981",borderRadius:"6px",background:"#ecfdf5",color:"#065f46",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:"600",display:"flex",alignItems:"center",gap:"4px"}}>📷 Appareil</button>
        {list.length>0&&<span style={{alignSelf:"center",fontSize:"11px",color:"#94a3b8"}}>{list.length} photo{list.length>1?"s":""}</span>}
      </div>
      <input ref={fr} type="file" accept="image/*" multiple style={{display:"none"}} onChange={read}/>
      <input ref={ca} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={read}/>
      {prev&&<div onClick={()=>setPrev(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",cursor:"zoom-out"}}>
        <img src={prev} alt="" style={{maxWidth:"95vw",maxHeight:"92vh",borderRadius:"8px",boxShadow:"0 25px 50px rgba(0,0,0,0.5)"}}/>
      </div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   COMPOSANT SIGNATURE
═══════════════════════════════════════════════════════════ */
function Signature({role,nom,onChange}){
  const ref=useRef(),drawing=useRef(false),last=useRef(null);
  const [signed,setSigned]=useState(false);
  useEffect(()=>{const cv=ref.current;if(!cv)return;const ctx=cv.getContext("2d");ctx.fillStyle="#f8fafc";ctx.fillRect(0,0,cv.width,cv.height);},[]);
  const xy=e=>{const cv=ref.current,r=cv.getBoundingClientRect(),sx=cv.width/r.width,sy=cv.height/r.height,cx=e.touches?e.touches[0].clientX:e.clientX,cy=e.touches?e.touches[0].clientY:e.clientY;return{x:(cx-r.left)*sx,y:(cy-r.top)*sy};};
  const start=e=>{e.preventDefault();drawing.current=true;last.current=xy(e);};
  const move=e=>{e.preventDefault();if(!drawing.current)return;const cv=ref.current,ctx=cv.getContext("2d"),p=xy(e);ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle="#0f172a";ctx.lineWidth=2.2;ctx.lineCap="round";ctx.stroke();last.current=p;};
  const end=()=>{if(!drawing.current)return;drawing.current=false;setSigned(true);onChange(ref.current.toDataURL());};
  const clear=()=>{const ctx=ref.current.getContext("2d");ctx.fillStyle="#f8fafc";ctx.fillRect(0,0,ref.current.width,ref.current.height);setSigned(false);onChange(null);};
  return(
    <div style={{border:`2px ${signed?"solid #10b981":"dashed #cbd5e1"}`,borderRadius:"10px",overflow:"hidden",marginBottom:"16px",background:"#fff"}}>
      <div style={{background:signed?"#d1fae5":"#f1f5f9",padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #e2e8f0"}}>
        <div>
          <div style={{fontSize:"10px",fontWeight:"700",letterSpacing:"0.1em",textTransform:"uppercase",color:signed?"#065f46":"#64748b"}}>{role}</div>
          <div style={{fontSize:"15px",fontWeight:"600",color:"#0f172a",marginTop:"2px"}}>{nom||role}</div>
        </div>
        <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
          {signed&&<span style={{fontSize:"12px",color:"#065f46",fontWeight:"700"}}>✓ Signé</span>}
          {signed&&<button onClick={clear} style={{background:"transparent",border:"1px solid #cbd5e1",borderRadius:"4px",padding:"4px 10px",fontSize:"11px",cursor:"pointer",color:"#64748b",fontFamily:"inherit"}}>Effacer</button>}
        </div>
      </div>
      <div style={{position:"relative"}}>
        <canvas ref={ref} width={600} height={140} style={{display:"block",width:"100%",height:"130px",cursor:"crosshair",touchAction:"none"}}
          onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
          onTouchStart={start} onTouchMove={move} onTouchEnd={end}/>
        {!signed&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
          <span style={{fontSize:"13px",color:"#cbd5e1",fontStyle:"italic",letterSpacing:"0.02em"}}>Signez ici avec votre doigt…</span>
        </div>}
        <div style={{position:"absolute",bottom:"26px",left:"24px",right:"24px",borderBottom:"1px solid #e2e8f0",pointerEvents:"none"}}/>
      </div>
      <div style={{padding:"6px 14px",fontSize:"10px",color:"#94a3b8",background:"#f8fafc",borderTop:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"4px"}}>
        <span>Date : {new Date().toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"})}</span>
        {signed&&<span style={{color:"#10b981"}}>✓ Signature électronique enregistrée</span>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   CARTE ÉLÉMENT
═══════════════════════════════════════════════════════════ */
function CarteEl({el,data,onChange,open,onToggle}){
  const absent=data.presence===false;
  const hasP=data.presence!==undefined;
  const ec=ETAT_COULEUR[data.etat];
  return(
    <div style={{border:`1px solid ${open?"#f59e0b":"#e2e8f0"}`,borderRadius:"10px",marginBottom:"6px",overflow:"hidden",background:open?"#fffbeb":"#fff",opacity:absent?0.5:1,transition:"all 0.15s"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 13px",cursor:"pointer",minHeight:"46px",gap:"8px"}} onClick={onToggle}>
        <div style={{display:"flex",alignItems:"center",gap:"8px",flex:1,minWidth:0}}>
          {el.icon&&<span style={{fontSize:"15px",flexShrink:0}}>{el.icon}</span>}
          <span style={{fontSize:"13px",fontWeight:"600",color:"#0f172a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{el.label}</span>
          {hasP&&data.presence===true&&<span style={{fontSize:"9px",background:"#d1fae5",color:"#065f46",padding:"1px 6px",borderRadius:"8px",fontWeight:"700",flexShrink:0}}>✓</span>}
          {hasP&&data.presence===false&&<span style={{fontSize:"9px",background:"#f1f5f9",color:"#94a3b8",padding:"1px 6px",borderRadius:"8px",fontWeight:"700",flexShrink:0}}>Absent</span>}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"6px",flexShrink:0}}>
          {data.photos.length>0&&<span style={{fontSize:"10px",color:"#64748b"}}>📷{data.photos.length}</span>}
          {!absent&&(data.etat?<span style={{fontSize:"10px",padding:"2px 8px",borderRadius:"8px",fontWeight:"700",background:ec.bg,color:ec.txt,border:`1px solid ${ec.bd}`,whiteSpace:"nowrap"}}>{data.etat}</span>:<span style={{fontSize:"10px",color:"#cbd5e1"}}>—</span>)}
          <span style={{fontSize:"10px",color:"#94a3b8"}}>{open?"▲":"▼"}</span>
        </div>
      </div>
      {open&&(
        <div style={{padding:"12px 13px",borderTop:"1px solid #f1f5f9"}}>
          {hasP&&(
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"12px",flexWrap:"wrap"}}>
              <span style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.06em",color:"#64748b"}}>Présence :</span>
              {[{v:true,l:"✓ Présent",bg:"#d1fae5",bd:"#10b981",tc:"#065f46"},{v:false,l:"✗ Absent",bg:"#fee2e2",bd:"#f87171",tc:"#b91c1c"}].map(o=>(
                <button key={String(o.v)} onClick={()=>onChange("presence",data.presence===o.v?null:o.v)}
                  style={{padding:"6px 14px",border:`2px solid ${data.presence===o.v?o.bd:"#e2e8f0"}`,borderRadius:"20px",background:data.presence===o.v?o.bg:"#fff",color:data.presence===o.v?o.tc:"#64748b",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:data.presence===o.v?"700":"400"}}>
                  {o.l}
                </button>
              ))}
            </div>
          )}
          {(!hasP||data.presence===true)&&(
            <>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px",marginBottom:"10px"}}>
                {ETATS.map(e=>{const s=ETAT_COULEUR[e];return(
                  <button key={e} onClick={()=>onChange("etat",e)}
                    style={{padding:"9px 4px",textAlign:"center",border:data.etat===e?`2px solid ${s.txt}`:"1px solid #e2e8f0",borderRadius:"8px",background:data.etat===e?s.bg:"#fff",color:data.etat===e?s.txt:"#475569",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:data.etat===e?"700":"400"}}>
                    {e}
                  </button>
                );})}
              </div>
              <textarea value={data.note} onChange={e=>onChange("note",e.target.value)}
                placeholder="Observations, remarques… (optionnel)"
                style={{width:"100%",padding:"9px 11px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",color:"#0f172a",background:"#f8fafc",resize:"vertical",minHeight:"46px",boxSizing:"border-box",outline:"none",marginBottom:"12px"}}/>
            </>
          )}
          <div style={{borderTop:"1px dashed #e2e8f0",paddingTop:"10px"}}>
            <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"8px"}}>📷 Photos</div>
            <Photos list={data.photos} onAdd={ph=>onChange("photos",[...data.photos,ph])} onDel={i=>onChange("photos",data.photos.filter((_,j)=>j!==i))}/>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   PANEL PIÈCE
═══════════════════════════════════════════════════════════ */
function PanelPiece({pid,data,onChange,openKey,onToggle}){
  const els=getEls(pid);
  const grps={};
  els.forEach(el=>(grps[el.grp]=grps[el.grp]||[]).push(el));
  const getD=id=>data?.[id]||mkEl(els.find(e=>e.id===id));
  return(
    <div>
      {Object.entries(grps).map(([g,items])=>(
        <div key={g}>
          {g!=="Général"&&<div style={{display:"flex",alignItems:"center",gap:"8px",margin:"14px 0 8px"}}>
            <div style={{flex:1,height:"1px",background:"#e2e8f0"}}/>
            <span style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.1em",color:"#f59e0b",whiteSpace:"nowrap"}}>{g}</span>
            <div style={{flex:1,height:"1px",background:"#e2e8f0"}}/>
          </div>}
          {items.map(el=>{
            const key=`${pid}__${el.id}`;
            return <CarteEl key={key} el={el} data={getD(el.id)}
              onChange={(f,v)=>onChange(pid,el.id,f,v)}
              open={openKey===key} onToggle={()=>onToggle(key)}/>;
          })}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   EXPORT HTML → EMAIL
═══════════════════════════════════════════════════════════ */
function buildEmailHtml(data){
  const {infos,logement,pieces,roomData,detecteurs,cles,notesCles,eau,elec,gaz,sigLoc,sigBai,problemes}=data;
  const date=new Date().toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"});
  const ec=ETAT_COULEUR;

  const sectionStyle="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin-bottom:16px;";
  const h2="font-size:13px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#64748b;margin:0 0 14px;padding-bottom:8px;border-bottom:1px solid #f1f5f9;";
  const pill=(etat)=>{if(!etat)return"";const s=ec[etat]||{bg:"#f1f5f9",txt:"#64748b",bd:"#e2e8f0"};return`<span style="font-size:11px;padding:2px 8px;border-radius:6px;font-weight:700;background:${s.bg};color:${s.txt};border:1px solid ${s.bd};">${etat}</span>`;};

  let html=`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>État des lieux — ${infos.adresse||"Bien immobilier"}</title><style>body{font-family:Georgia,'Times New Roman',serif;background:#f8fafc;color:#0f172a;margin:0;padding:16px;}*{box-sizing:border-box;}</style></head><body>
  <div style="max-width:800px;margin:0 auto;">

  <!-- EN-TÊTE -->
  <div style="background:#0f172a;color:#f1f5f9;padding:24px 28px;border-radius:10px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;">
    <div>
      <div style="font-size:22px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;">État des Lieux</div>
      <div style="font-size:14px;color:#94a3b8;margin-top:4px;">${infos.adresse||"Adresse non renseignée"}</div>
    </div>
    <div style="text-align:right;">
      <div style="background:#f59e0b;color:#0f172a;font-size:12px;font-weight:700;padding:5px 14px;border-radius:6px;letter-spacing:0.08em;text-transform:uppercase;">${infos.type==="entree"?"Entrée":"Sortie"}</div>
      ${logement?`<div style="font-size:12px;color:#94a3b8;margin-top:6px;">${logement.icon} ${logement.label}</div>`:""}
    </div>
  </div>

  <!-- INFOS -->
  <div style="${sectionStyle}">
    <h2 style="${h2}">Informations générales</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      ${[{l:"Date",v:infos.date},{l:"Locataire",v:infos.locataire||"—"},{l:"Propriétaire / Bailleur",v:infos.proprietaire||"—"},{l:"Adresse",v:infos.adresse||"—"}].map(x=>`<div><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94a3b8;margin-bottom:3px;">${x.l}</div><div style="font-size:14px;font-weight:600;">${x.v}</div></div>`).join("")}
    </div>
  </div>

  <!-- DÉTECTEURS & CLÉS -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;">
    <div style="${sectionStyle}margin-bottom:0;">
      <h2 style="${h2}">🔥 Détecteurs de fumée</h2>
      ${detecteurs.map((d,i)=>{
        const em={present:"✓ Fonctionnel",defectueux:"⚠ Défectueux",absent:"✗ Absent"};
        const ec2={present:"#065f46",defectueux:"#a16207",absent:"#b91c1c"};
        const bg={present:"#d1fae5",defectueux:"#fef9c3",absent:"#fee2e2"};
        return `<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;">
          <div style="font-size:13px;font-weight:600;">${d.localisation||`Détecteur ${i+1}`}</div>
          ${d.etat?`<span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;background:${bg[d.etat]||"#f1f5f9"};color:${ec2[d.etat]||"#64748b"};display:inline-block;margin-top:3px;">${em[d.etat]||"—"}</span>`:`<span style="font-size:11px;color:#94a3b8;">Non renseigné</span>`}
        </div>`;
      }).join("")}
    </div>
    <div style="${sectionStyle}margin-bottom:0;">
      <h2 style="${h2}">🔑 Remise de clés <span style="color:#f59e0b;margin-left:8px;">${cles.reduce((a,c)=>a+(parseInt(c.nb)||0),0)} clés</span></h2>
      ${cles.filter(c=>c.label||c.nb>0).map(c=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px;">
        <span>${c.label||"—"}</span>
        <div style="display:flex;align-items:center;gap:8px;">${c.remarque?`<span style="font-size:11px;color:#94a3b8;">${c.remarque}</span>`:""}<span style="font-size:15px;font-weight:700;background:#f1f5f9;padding:2px 10px;border-radius:8px;">${c.nb||0}</span></div>
      </div>`).join("")}
      ${notesCles?`<div style="font-size:12px;color:#475569;margin-top:8px;font-style:italic;">${notesCles}</div>`:""}
    </div>
  </div>

  <!-- COMPTEURS -->
  <div style="${sectionStyle}">
    <h2 style="${h2}">Relevés de compteurs</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      ${[
        {d:eau, icon:"💧",label:"Eau",unit:"m³",c:"#1d4ed8",bg:"#eff6ff",bd:"#bfdbfe"},
        {d:elec,icon:"⚡",label:"Électricité",unit:"kWh",c:"#b45309",bg:"#fffbeb",bd:"#fde68a"},
        ...(gaz.present?[{d:gaz,icon:"🔥",label:"Gaz",unit:"m³",c:"#b91c1c",bg:"#fff1f2",bd:"#fecdd3"}]:[]),
      ].map(m=>`<div style="border:1px solid ${m.bd};border-radius:8px;overflow:hidden;">
        <div style="background:${m.bg};padding:8px 12px;border-bottom:1px solid ${m.bd};font-size:13px;font-weight:700;color:${m.c};">${m.icon} ${m.label}</div>
        <div style="padding:10px 12px;">
          <div style="font-size:20px;font-weight:700;color:${m.c};font-family:monospace;">${m.d.index||"—"} <span style="font-size:12px;font-weight:400;">${m.d.index?m.unit:""}</span></div>
          ${m.d.localisation?`<div style="font-size:11px;color:#94a3b8;">${m.d.localisation}</div>`:""}
        </div>
      </div>`).join("")}
    </div>
  </div>

  <!-- PIÈCES -->
  ${pieces.map(p=>{
    const els=getEls(p.id);
    const pData=roomData[p.id]||{};
    const rows=els.map(el=>{
      const d=pData[el.id]||mkEl(el);
      if(d.presence===false)return`<tr><td style="padding:7px 10px;font-size:13px;border-bottom:1px solid #f1f5f9;">${el.icon?el.icon+" ":""}<span>${el.label}</span></td><td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;"><span style="font-size:11px;color:#94a3b8;">Absent</span></td><td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;"></td></tr>`;
      if(!d.etat)return"";
      return`<tr><td style="padding:7px 10px;font-size:13px;border-bottom:1px solid #f1f5f9;">${el.icon?el.icon+" ":""}<span>${el.label}</span></td><td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;">${pill(d.etat)}</td><td style="padding:7px 10px;font-size:12px;color:#475569;border-bottom:1px solid #f1f5f9;">${d.note||""}</td></tr>`;
    }).filter(Boolean).join("");
    if(!rows)return"";
    return`<div style="${sectionStyle}">
      <h2 style="${h2}">${p.icon} ${p.label}</h2>
      <table style="width:100%;border-collapse:collapse;">
        <thead><tr>
          <th style="text-align:left;padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94a3b8;border-bottom:2px solid #e2e8f0;">Élément</th>
          <th style="text-align:left;padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94a3b8;border-bottom:2px solid #e2e8f0;">État</th>
          <th style="text-align:left;padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94a3b8;border-bottom:2px solid #e2e8f0;">Remarques</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }).join("")}

  <!-- PROBLÈMES -->
  ${problemes.length>0?`<div style="${sectionStyle}border-left:4px solid #f87171;">
    <h2 style="${h2}color:#b91c1c;">⚠ Points signalés (${problemes.length})</h2>
    ${problemes.map(pb=>{const s=ETAT_COULEUR[pb.etat];return`<div style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span style="font-size:13px;font-weight:700;">${pb.piece} <span style="color:#94a3b8;margin:0 4px;">·</span> ${pb.element}</span>
        <span style="font-size:11px;padding:2px 8px;border-radius:6px;font-weight:700;background:${s.bg};color:${s.txt};border:1px solid ${s.bd};">${pb.etat}</span>
      </div>
      ${pb.note?`<div style="font-size:12px;color:#475569;">${pb.note}</div>`:""}
    </div>`;}).join("")}
  </div>`:""}

  <!-- SIGNATURES -->
  <div style="${sectionStyle}">
    <h2 style="${h2}">Signatures électroniques</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      ${[{role:"Locataire",nom:infos.locataire,sig:sigLoc},{role:"Bailleur / Propriétaire",nom:infos.proprietaire,sig:sigBai}].map(s=>`<div style="border:1px solid ${s.sig?"#10b981":"#e2e8f0"};border-radius:8px;overflow:hidden;">
        <div style="background:${s.sig?"#d1fae5":"#f1f5f9"};padding:9px 13px;border-bottom:1px solid #e2e8f0;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:${s.sig?"#065f46":"#64748b"};">${s.role}</div>
          <div style="font-size:14px;font-weight:600;margin-top:2px;">${s.nom||s.role}</div>
        </div>
        ${s.sig?`<img src="${s.sig}" style="width:100%;height:80px;object-fit:contain;background:#f8fafc;display:block;">`:`<div style="height:80px;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:12px;font-style:italic;background:#f8fafc;">Non signé</div>`}
        <div style="padding:6px 13px;font-size:10px;color:#94a3b8;background:#f8fafc;border-top:1px solid #f1f5f9;">${s.sig?`✓ Signé le ${date}`:"En attente de signature"}</div>
      </div>`).join("")}
    </div>
  </div>

  <!-- PIED DE PAGE -->
  <div style="text-align:center;padding:20px;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;margin-top:8px;">
    Document généré le ${date} · État des lieux ${infos.type==="entree"?"d'entrée":"de sortie"}
    ${logement?` · ${logement.label} — ${infos.adresse||""}`:""} 
  </div>

  </div></body></html>`;
  return html;
}

/* ═══════════════════════════════════════════════════════════
   MODAL ENVOI EMAIL + IMPRESSION
═══════════════════════════════════════════════════════════ */
function ModalEmail({data,onClose}){
  const [emailTo,setEmailTo]=useState("");
  const [sent,setSent]=useState(false);
  const [sending,setSending]=useState(false);

  const buildHtml=()=>buildEmailHtml(data);

  const handlePrint=()=>{
    const html=buildHtml();
    // Injecte les styles CSS d'impression directement dans le HTML
    const printHtml=html.replace("</head>",`
<style>
@page {
  size: A4;
  margin: 15mm 12mm;
}
@media print {
  body { background: #fff !important; padding: 0 !important; font-size: 12px; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  /* Sauts de page avant chaque section pièce */
  .page-break { page-break-before: always; }
  /* Ne pas couper les cartes en deux */
  div[style*="border-radius:8px"], div[style*="border-radius: 8px"] { page-break-inside: avoid; }
  /* En-tête sticky ne s'imprime pas si on n'en veut pas */
  img { max-width: 100%; height: auto; }
}
</style>
</head>`);
    const win=window.open("","_blank","width=900,height=700");
    if(!win){alert("Autorisez les popups pour imprimer.");return;}
    win.document.write(printHtml);
    win.document.close();
    // Attend que les images soient chargées avant d'imprimer
    win.onload=()=>{ setTimeout(()=>{ win.focus(); win.print(); }, 400); };
  };

  const handleSend=()=>{
    if(!emailTo.trim())return;
    setSending(true);
    const html=buildHtml();
    const blob=new Blob([html],{type:"text/html"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=`etat-des-lieux-${data.infos.type}-${data.infos.date||"document"}.html`;
    a.click();
    URL.revokeObjectURL(url);
    const sujet=encodeURIComponent(`État des lieux ${data.infos.type==="entree"?"d'entrée":"de sortie"} — ${data.infos.adresse||"Bien immobilier"}`);
    const corps=encodeURIComponent(`Bonjour,\n\nVeuillez trouver ci-joint l'état des lieux ${data.infos.type==="entree"?"d'entrée":"de sortie"} pour le bien situé au :\n${data.infos.adresse||"—"}\n\nDate : ${data.infos.date||"—"}\nLocataire : ${data.infos.locataire||"—"}\nBailleur : ${data.infos.proprietaire||"—"}\n\nLe document HTML joint contient l'intégralité de l'état des lieux avec les signatures.\n\nCordialement`);
    window.location.href=`mailto:${emailTo}?subject=${sujet}&body=${corps}`;
    setTimeout(()=>{setSending(false);setSent(true);},1000);
  };

  const handleDownload=()=>{
    const html=buildHtml();
    const blob=new Blob([html],{type:"text/html"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=`etat-des-lieux-${data.infos.type}-${data.infos.date||"document"}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:9998,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px"}}>
      <div style={{background:"#fff",borderRadius:"16px",padding:"28px",maxWidth:"480px",width:"100%",boxShadow:"0 25px 50px rgba(0,0,0,0.25)",maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"20px"}}>
          <div style={{fontSize:"18px",fontWeight:"700",color:"#0f172a"}}>📤 Partager le document</div>
          <button onClick={onClose} style={{background:"transparent",border:"none",cursor:"pointer",fontSize:"22px",color:"#94a3b8",lineHeight:1}}>×</button>
        </div>

        {sent?(
          <div style={{textAlign:"center",padding:"20px 0"}}>
            <div style={{fontSize:"40px",marginBottom:"12px"}}>✅</div>
            <div style={{fontSize:"16px",fontWeight:"700",color:"#0f172a",marginBottom:"6px"}}>Document prêt !</div>
            <div style={{fontSize:"13px",color:"#64748b",marginBottom:"20px"}}>Le fichier a été téléchargé et votre client mail a été ouvert.</div>
            <button onClick={onClose} style={{padding:"12px 28px",background:"#0f172a",color:"#f1f5f9",border:"none",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",fontWeight:"700",cursor:"pointer"}}>Fermer</button>
          </div>
        ):(
          <>
            {/* IMPRESSION */}
            <div style={{marginBottom:"10px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",letterSpacing:"0.1em",textTransform:"uppercase",color:"#64748b",marginBottom:"8px"}}>🖨️ Impression</div>
              <button onClick={handlePrint}
                style={{width:"100%",padding:"14px",background:"#0f172a",color:"#f1f5f9",border:"none",borderRadius:"10px",fontSize:"14px",fontFamily:"inherit",fontWeight:"700",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",letterSpacing:"0.02em"}}>
                🖨️ Imprimer le document (A4)
              </button>
              <div style={{fontSize:"11px",color:"#94a3b8",marginTop:"6px",paddingLeft:"2px"}}>
                Ouvre l'aperçu avant impression — compatible imprimante physique et PDF.
              </div>
            </div>

            <div style={{borderTop:"1px solid #f1f5f9",margin:"18px 0"}}/>

            {/* EMAIL */}
            <div style={{marginBottom:"10px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",letterSpacing:"0.1em",textTransform:"uppercase",color:"#64748b",marginBottom:"8px"}}>📧 Envoi par e-mail</div>
              <div style={{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:"8px",padding:"12px",marginBottom:"12px",fontSize:"12px",color:"#475569",lineHeight:1.6}}>
                <strong>Comment ça marche :</strong><br/>
                1. Le document HTML complet sera téléchargé.<br/>
                2. Votre app mail s'ouvrira avec le message pré-rempli.<br/>
                3. Joignez le fichier téléchargé à l'e-mail.
              </div>
              <label style={{display:"block",fontSize:"11px",fontWeight:"700",letterSpacing:"0.08em",textTransform:"uppercase",color:"#64748b",marginBottom:"6px"}}>Adresse e-mail du destinataire</label>
              <input type="email" value={emailTo} onChange={e=>setEmailTo(e.target.value)}
                placeholder="locataire@email.com"
                style={{width:"100%",padding:"11px 13px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"14px",fontFamily:"inherit",color:"#0f172a",boxSizing:"border-box",outline:"none",marginBottom:"10px"}}/>
              <button onClick={handleSend} disabled={!emailTo.trim()||sending}
                style={{width:"100%",padding:"13px",background:emailTo.trim()?"#1d4ed8":"#e2e8f0",color:emailTo.trim()?"#fff":"#94a3b8",border:"none",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",fontWeight:"700",cursor:emailTo.trim()?"pointer":"not-allowed",letterSpacing:"0.04em",textTransform:"uppercase"}}>
                {sending?"Préparation…":"📧 Envoyer par mail"}
              </button>
            </div>

            <div style={{borderTop:"1px solid #f1f5f9",margin:"18px 0"}}/>

            {/* TÉLÉCHARGEMENT */}
            <div>
              <div style={{fontSize:"11px",fontWeight:"700",letterSpacing:"0.1em",textTransform:"uppercase",color:"#64748b",marginBottom:"8px"}}>⬇️ Télécharger</div>
              <button onClick={handleDownload}
                style={{width:"100%",padding:"12px",background:"#fff",color:"#0f172a",border:"2px solid #e2e8f0",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",fontWeight:"600",cursor:"pointer"}}>
                ⬇️ Télécharger le document HTML
              </button>
              <div style={{fontSize:"11px",color:"#94a3b8",marginTop:"6px",paddingLeft:"2px"}}>
                Fichier autonome lisible dans tout navigateur, envoyable par mail ou WhatsApp.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   APPLICATION PRINCIPALE
═══════════════════════════════════════════════════════════ */

// ── SCI pré-enregistrées ─────────────────────────────────
const SCIS = [
  {
    id: "varguale",
    nom: "SCI VARGUALE",
    icon: "🏢",
    couleur: "#1d4ed8",
    biens: [
      { adresse: "83 rue Joséphine, 27000 Évreux", ref: "VARG-001" },
    ],
  },
  {
    id: "saintgermain",
    nom: "SCI SAINT GERMAIN",
    icon: "🏛️",
    couleur: "#7c3aed",
    biens: [
      { adresse: "76 bis rue St Germain, 27000 Évreux", ref: "SGM-001" },
    ],
  },
  {
    id: "autre",
    nom: "Autre / Particulier",
    icon: "👤",
    couleur: "#64748b",
    biens: [],
  },
];

const ETAPES=[
  {id:"sci",       label:"SCI",        icon:"🏢"},
  {id:"logement",  label:"Logement",   icon:"🏠"},
  {id:"infos",     label:"Infos",      icon:"📋"},
  {id:"compteurs", label:"Compteurs",  icon:"🔢"},
  {id:"inspection",label:"Inspection", icon:"🔍"},
  {id:"signatures",label:"Signatures", icon:"✍️"},
  {id:"recap",     label:"Récap",      icon:"📄"},
];

export default function App(){
  const mobile=useIsMobile();

  /* ── State ── */
  const [etape,    setEtape]    = useState("sci");
  const [sci,      setSci]      = useState(null);
  const [bienIdx,  setBienIdx]  = useState(0);
  const [logement, setLogement] = useState(null);
  const [pieces,   setPieces]   = useState([]);
  const [roomData, setRoomData] = useState({});

  const [infos,    setInfos]    = useState({type:"entree",adresse:"",locataire:"",proprietaire:"",date:new Date().toISOString().split("T")[0]});

  const [detecteurs,setDetecteurs]=useState([{id:"d1",localisation:"",etat:null,photos:[]}]);
  const [cles,      setCles]      =useState([{id:"c1",label:"Porte d'entrée",nb:0,remarque:""},{id:"c2",label:"Boîte aux lettres",nb:0,remarque:""},{id:"c3",label:"Parking / Cave",nb:0,remarque:""}]);
  const [notesCles, setNotesCles] =useState("");

  const [eau,  setEau]  = useState({index:"",localisation:"",photos:[]});
  const [elec, setElec] = useState({index:"",localisation:"",photos:[],hp:"",hc:""});
  const [gaz,  setGaz]  = useState({index:"",localisation:"",photos:[],present:false});

  const [sigLoc,setSigLoc]=useState(null);
  const [sigBai,setSigBai]=useState(null);

  const [pidActive,setPidActive]=useState(null);
  const [listView, setListView] =useState(true);
  const [openKey,  setOpenKey]  =useState(null);
  const [showEmail,setShowEmail]=useState(false);

  // ── Historique ──────────────────────────────────────────
  const [showHistorique, setShowHistorique] = useState(false);
  const [historique,     setHistorique]     = useState([]);
  const [loadingHist,    setLoadingHist]    = useState(false);
  const [saveMsg,        setSaveMsg]        = useState(null);

  // Charger l'historique au démarrage
  useEffect(()=>{
    const load = async () => {
      try {
        const keys = await window.storage.list("edl:");
        const items = await Promise.all(
          (keys.keys||[]).map(async k=>{
            try { const r=await window.storage.get(k); return r?JSON.parse(r.value):null; } catch(e){return null;}
          })
        );
        const valid = items.filter(Boolean).sort((a,b)=>b.savedAt-a.savedAt);
        setHistorique(valid);
      } catch(e){ console.log("Storage non disponible",e); }
    };
    load();
  },[]);

  // Sauvegarder l'état des lieux courant
  const sauvegarder = async (label="") => {
    const id = `edl:${Date.now()}`;
    const snapshot = {
      id, savedAt: Date.now(),
      label: label || `${infos.adresse||"Sans adresse"} — ${infos.type==="entree"?"Entrée":"Sortie"} — ${infos.date}`,
      sci: sci ? {id:sci.id, nom:sci.nom, icon:sci.icon} : null,
      logement: logement ? {id:logement.id, label:logement.label, icon:logement.icon} : null,
      pieces: pieces.map(p=>({id:p.id,label:p.label,icon:p.icon})),
      infos, detecteurs, cles, notesCles,
      eau, elec, gaz,
      sigLoc, sigBai,
      pctTotal,
      nbProblemes: problemes.length,
      // On ne sauvegarde pas roomData complet avec photos (trop lourd) — on sauvegarde les états et notes sans photos
      roomDataLight: Object.fromEntries(
        Object.entries(roomData).map(([pid,els])=>[pid,
          Object.fromEntries(Object.entries(els).map(([eid,d])=>[eid,{etat:d.etat,note:d.note,presence:d.presence,nbPhotos:d.photos.length}]))
        ])
      ),
    };
    try {
      await window.storage.set(id, JSON.stringify(snapshot));
      setHistorique(prev=>[snapshot,...prev.filter(x=>x.id!==id)]);
      setSaveMsg("✅ Sauvegardé !");
      setTimeout(()=>setSaveMsg(null), 2500);
    } catch(e){
      setSaveMsg("❌ Erreur de sauvegarde");
      setTimeout(()=>setSaveMsg(null), 2500);
    }
  };

  // Supprimer un enregistrement
  const supprimerEdl = async (id) => {
    try {
      await window.storage.delete(id);
      setHistorique(prev=>prev.filter(x=>x.id!==id));
    } catch(e){}
  };

  /* ── Logement ── */
  const choisir=(log)=>{
    setLogement(log);setPieces(log.pieces);
    setRoomData(mkRoom(log.pieces));
    setPidActive(log.pieces[0]?.id||null);
    setOpenKey(null);setListView(true);
  };
  const toggleP=(p)=>{
    setPieces(prev=>{
      const existe=prev.find(x=>x.id===p.id);
      if(existe)return prev.filter(x=>x.id!==p.id);
      setRoomData(d=>{if(d[p.id])return d;const slot={};getEls(p.id).forEach(el=>{slot[el.id]=mkEl(el);});return{...d,[p.id]:slot};});
      return[...prev,p];
    });
  };

  /* ── Element data ── */
  const changeEl=(pid,eid,f,v)=>setRoomData(d=>{const r=d[pid]||{};const e=r[eid]||mkEl({id:eid});return{...d,[pid]:{...r,[eid]:{...e,[f]:v}}};});

  /* ── Détecteurs ── */
  const majDet=(i,f,v)=>setDetecteurs(p=>p.map((d,j)=>j===i?{...d,[f]:v}:d));
  const addPhotoDet=(i,ph)=>setDetecteurs(p=>p.map((d,j)=>j===i?{...d,photos:[...d.photos,ph]}:d));
  const delPhotoDet=(i,pi)=>setDetecteurs(p=>p.map((d,j)=>j===i?{...d,photos:d.photos.filter((_,k)=>k!==pi)}:d));

  /* ── Clés ── */
  const majCle=(i,f,v)=>setCles(p=>p.map((c,j)=>j===i?{...c,[f]:v}:c));

  /* ── Stats ── */
  const getPct=(pid)=>{
    const d=roomData[pid];if(!d)return 0;
    const els=getEls(pid);let t=0,r=0;
    els.forEach(el=>{const dd=d[el.id];if(!dd)return;
      if(el.presence){t++;if(dd.presence!==null&&dd.presence!==undefined){r++;if(dd.presence===true){t++;if(dd.etat)r++;}}}
      else{t++;if(dd.etat)r++;}
    });
    return t===0?0:Math.round(r/t*100);
  };
  const pctTotal=pieces.length===0?0:Math.round(pieces.reduce((a,p)=>a+getPct(p.id),0)/pieces.length);
  const nbPhotos=pieces.reduce((acc,p)=>acc+getEls(p.id).reduce((a,el)=>a+(roomData[p.id]?.[el.id]?.photos.length||0),0),0)+eau.photos.length+elec.photos.length+gaz.photos.length+detecteurs.reduce((a,d)=>a+d.photos.length,0);
  const problemes=[];pieces.forEach(p=>getEls(p.id).forEach(el=>{const d=roomData[p.id]?.[el.id];if(d&&(d.etat==="À signaler"||d.etat==="Dégradé"))problemes.push({piece:p.label,element:el.label,etat:d.etat,note:d.note,photos:d.photos});}));
  const totalCles=cles.reduce((a,c)=>a+(parseInt(c.nb)||0),0);
  const deuxSigns=sigLoc&&sigBai;
  const pieceObj=pieces.find(p=>p.id===pidActive)||pieces[0]||null;

  /* ── Email data ── */
  const emailData={infos,logement,pieces,roomData,detecteurs,cles,notesCles,eau,elec,gaz,sigLoc,sigBai,problemes};

  /* ── Styles ── */
  const card={background:"#fff",border:"1px solid #e2e8f0",borderRadius:"12px",padding:mobile?"14px":"22px",marginBottom:"14px",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"};
  const sec={fontSize:"11px",fontWeight:"700",letterSpacing:"0.12em",textTransform:"uppercase",color:"#64748b",marginBottom:"14px",paddingBottom:"8px",borderBottom:"1px solid #f1f5f9"};
  const inp={width:"100%",padding:"11px 13px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"15px",fontFamily:"inherit",background:"#f8fafc",color:"#0f172a",boxSizing:"border-box",outline:"none"};
  const lbl={display:"block",fontSize:"11px",fontWeight:"700",letterSpacing:"0.08em",textTransform:"uppercase",color:"#475569",marginBottom:"5px"};
  const btnP={background:"#0f172a",color:"#f1f5f9",border:"none",padding:"13px 18px",fontSize:"12px",fontFamily:"inherit",letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",borderRadius:"8px",fontWeight:"700",flex:1};
  const btnS={background:"#f59e0b",color:"#0f172a",border:"none",padding:"13px 18px",fontSize:"12px",fontFamily:"inherit",letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",borderRadius:"8px",fontWeight:"700",flex:1};

  /* ══════════════════════════════════════
     RENDU
  ══════════════════════════════════════ */
  return(
    <div style={{minHeight:"100vh",background:"#f1f5f9",fontFamily:"Georgia,'Times New Roman',serif",color:"#0f172a"}}>

      {/* HEADER */}
      <div style={{background:"#0f172a",padding:mobile?"12px 14px":"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 8px rgba(0,0,0,0.2)"}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <span style={{color:"#f1f5f9",fontSize:mobile?"14px":"16px",fontWeight:"700",letterSpacing:"0.08em",textTransform:"uppercase"}}>État des Lieux</span>
          {sci&&sci.id!=="autre"&&<span style={{color:"#f59e0b",fontSize:"11px",fontWeight:"700"}}>{sci.icon} {sci.nom}</span>}
          {logement&&<span style={{color:"#94a3b8",fontSize:"11px"}}>{logement.icon} {logement.label}</span>}
          {nbPhotos>0&&<span style={{color:"#94a3b8",fontSize:"11px"}}>📷 {nbPhotos}</span>}
        </div>
        <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
          {/* Bouton sauvegarde dans le récap */}
          {etape==="recap"&&(
            <button onClick={()=>sauvegarder()}
              style={{padding:"7px 14px",background:saveMsg?"#10b981":"#1e293b",color:"#f1f5f9",border:"1px solid #334155",borderRadius:"6px",fontSize:"12px",fontFamily:"inherit",fontWeight:"700",cursor:"pointer",transition:"background 0.3s"}}>
              {saveMsg||"💾 Sauvegarder"}
            </button>
          )}
          {/* Historique */}
          <button onClick={()=>setShowHistorique(true)}
            style={{padding:"7px 12px",background:"#1e293b",color:"#94a3b8",border:"1px solid #334155",borderRadius:"6px",fontSize:"12px",fontFamily:"inherit",fontWeight:"600",cursor:"pointer",display:"flex",alignItems:"center",gap:"5px"}}>
            📋 {historique.length>0&&<span style={{background:"#f59e0b",color:"#0f172a",borderRadius:"10px",padding:"0px 6px",fontSize:"10px",fontWeight:"700"}}>{historique.length}</span>}
          </button>
          {etape==="recap"&&<button onClick={()=>setShowEmail(true)}
            style={{padding:"7px 14px",background:"#f59e0b",color:"#0f172a",border:"none",borderRadius:"6px",fontSize:"12px",fontFamily:"inherit",fontWeight:"700",cursor:"pointer",display:"flex",alignItems:"center",gap:"5px"}}>
          📤 Partager</button>}
          <span style={{background:"#f59e0b",color:"#0f172a",fontSize:"10px",fontWeight:"700",padding:"4px 10px",borderRadius:"5px",letterSpacing:"0.08em",textTransform:"uppercase"}}>
            {infos.type==="entree"?"Entrée":"Sortie"}
          </span>
        </div>
      </div>

      {/* ONGLETS */}
      <div style={{background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",overflowX:"auto",WebkitOverflowScrolling:"touch",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
        {ETAPES.map((e,i)=>{
          const done=ETAPES.findIndex(x=>x.id===etape)>i;
          const active=etape===e.id;
          return(
            <button key={e.id} onClick={()=>setEtape(e.id)}
              style={{flex:"none",padding:mobile?"10px 12px":"12px 16px",border:"none",background:"transparent",fontSize:"12px",fontFamily:"inherit",letterSpacing:"0.04em",cursor:"pointer",whiteSpace:"nowrap",
                color:active?"#0f172a":done?"#10b981":"#94a3b8",
                borderBottom:active?"2px solid #f59e0b":done?"2px solid #10b981":"2px solid transparent",
                fontWeight:active?"700":"400",transition:"all 0.15s"}}>
              <span style={{marginRight:"5px"}}>{done&&!active?"✓":e.icon}</span>
              {!mobile&&e.label}{mobile&&i+1}
            </button>
          );
        })}
      </div>

      {/* CONTENU */}
      <div style={{maxWidth:"920px",margin:"0 auto",padding:mobile?"12px 10px":"24px 20px"}}>

        {/* ═══ SCI ═══ */}
        {etape==="sci"&&(
          <>
            <div style={{textAlign:"center",padding:mobile?"18px 0 14px":"28px 0 20px"}}>
              <div style={{fontSize:mobile?"40px":"56px",marginBottom:"10px"}}>🏢</div>
              <div style={{fontSize:mobile?"20px":"26px",fontWeight:"700",marginBottom:"6px",letterSpacing:"-0.02em"}}>Qui est le bailleur ?</div>
              <div style={{fontSize:"14px",color:"#64748b"}}>Sélectionnez la SCI ou le bailleur pour pré-remplir les informations</div>
            </div>

            {/* Cartes SCI */}
            <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"repeat(3,1fr)",gap:"12px",marginBottom:"20px"}}>
              {SCIS.map(s=>{
                const sel=sci?.id===s.id;
                return(
                  <button key={s.id} onClick={()=>{
                    setSci(s);
                    // Pré-remplit les infos si bailleur connu
                    if(s.id!=="autre"){
                      const bien=s.biens[0];
                      setInfos(p=>({...p, proprietaire:s.nom, adresse:bien?.adresse||p.adresse}));
                      setBienIdx(0);
                    }
                  }}
                    style={{padding:"22px 16px",border:sel?`2px solid ${s.couleur}`:"1px solid #e2e8f0",borderRadius:"14px",background:sel?"#0f172a":"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"center",position:"relative",boxShadow:sel?"0 6px 20px rgba(0,0,0,0.15)":"0 1px 3px rgba(0,0,0,0.04)",transition:"all 0.2s"}}>
                    {sel&&<div style={{position:"absolute",top:"10px",right:"12px",fontSize:"13px",color:"#f59e0b",fontWeight:"700"}}>✓</div>}
                    <div style={{fontSize:"40px",marginBottom:"10px"}}>{s.icon}</div>
                    <div style={{fontSize:"16px",fontWeight:"700",color:sel?"#f1f5f9":"#0f172a",marginBottom:"6px"}}>{s.nom}</div>
                    {s.biens.length>0&&(
                      <div style={{fontSize:"12px",color:sel?"rgba(241,245,249,0.6)":"#64748b",lineHeight:1.5}}>
                        {s.biens.map((b,i)=><div key={i}>{b.adresse}</div>)}
                      </div>
                    )}
                    {s.id==="autre"&&<div style={{fontSize:"12px",color:sel?"rgba(241,245,249,0.5)":"#94a3b8"}}>Saisie manuelle</div>}
                  </button>
                );
              })}
            </div>

            {/* Sélection du bien si plusieurs biens dans la SCI */}
            {sci&&sci.id!=="autre"&&sci.biens.length>1&&(
              <div style={{...card,marginBottom:"16px"}}>
                <div style={sec}>Sélectionnez le bien</div>
                <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
                  {sci.biens.map((b,i)=>(
                    <button key={i} onClick={()=>{
                      setBienIdx(i);
                      setInfos(p=>({...p,adresse:b.adresse}));
                    }}
                      style={{display:"flex",alignItems:"center",gap:"12px",padding:"13px 16px",border:bienIdx===i?`2px solid ${sci.couleur}`:"1px solid #e2e8f0",borderRadius:"10px",background:bienIdx===i?"#f8fafc":"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
                      <span style={{fontSize:"20px"}}>🏠</span>
                      <div>
                        <div style={{fontSize:"14px",fontWeight:"600",color:"#0f172a"}}>{b.adresse}</div>
                        {b.ref&&<div style={{fontSize:"11px",color:"#94a3b8",marginTop:"2px"}}>Réf. {b.ref}</div>}
                      </div>
                      {bienIdx===i&&<span style={{marginLeft:"auto",color:sci.couleur,fontWeight:"700",fontSize:"16px"}}>✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Résumé pré-rempli */}
            {sci&&sci.id!=="autre"&&(
              <div style={{background:`linear-gradient(135deg,${sci.couleur}15,${sci.couleur}05)`,border:`1px solid ${sci.couleur}40`,borderRadius:"12px",padding:"16px 20px",marginBottom:"16px",display:"flex",alignItems:"center",gap:"14px"}}>
                <span style={{fontSize:"28px"}}>{sci.icon}</span>
                <div>
                  <div style={{fontSize:"13px",fontWeight:"700",color:sci.couleur,letterSpacing:"0.04em",textTransform:"uppercase",marginBottom:"3px"}}>{sci.nom}</div>
                  <div style={{fontSize:"14px",fontWeight:"600",color:"#0f172a"}}>{sci.biens[bienIdx]?.adresse}</div>
                  <div style={{fontSize:"12px",color:"#64748b",marginTop:"2px"}}>Les informations seront pré-remplies automatiquement ✓</div>
                </div>
              </div>
            )}

            <button onClick={()=>sci&&setEtape("logement")}
              style={{...btnS,flex:"none",width:"100%",opacity:sci?1:0.4,cursor:sci?"pointer":"not-allowed",fontSize:"14px",padding:"15px"}}>
              {sci?`Continuer avec ${sci.nom} →`:"Sélectionnez un bailleur pour continuer"}
            </button>
          </>
        )}

        {/* ═══ LOGEMENT ═══ */}
        {etape==="logement"&&(
          <>
            <div style={{textAlign:"center",padding:mobile?"18px 0 14px":"28px 0 20px"}}>
              <div style={{fontSize:mobile?"40px":"56px",marginBottom:"10px"}}>🏠</div>
              <div style={{fontSize:mobile?"20px":"26px",fontWeight:"700",marginBottom:"6px",letterSpacing:"-0.02em"}}>Quel type de logement ?</div>
              <div style={{fontSize:"14px",color:"#64748b"}}>Les pièces à inspecter s'adaptent automatiquement</div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:mobile?"1fr 1fr":"repeat(4,1fr)",gap:"10px",marginBottom:"18px"}}>
              {LOGEMENTS.map(log=>{
                const sel=logement?.id===log.id;
                return(
                  <button key={log.id} onClick={()=>choisir(log)}
                    style={{padding:mobile?"12px 8px":"16px 10px",border:sel?"2px solid #f59e0b":"1px solid #e2e8f0",borderRadius:"12px",background:sel?"#0f172a":"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"center",position:"relative",boxShadow:sel?"0 4px 14px rgba(0,0,0,0.15)":"0 1px 3px rgba(0,0,0,0.04)",transition:"all 0.15s"}}>
                    {sel&&<div style={{position:"absolute",top:"8px",right:"8px",fontSize:"11px",color:"#f59e0b",fontWeight:"700"}}>✓</div>}
                    <div style={{fontSize:mobile?"26px":"34px",marginBottom:"6px"}}>{log.icon}</div>
                    <div style={{fontSize:"16px",fontWeight:"700",color:sel?"#f1f5f9":"#0f172a",marginBottom:"3px"}}>{log.label}</div>
                    <div style={{fontSize:"10px",color:sel?"rgba(241,245,249,0.6)":"#94a3b8",lineHeight:1.3,marginBottom:"6px"}}>{log.desc}</div>
                    <div style={{fontSize:"10px",fontWeight:"700",background:sel?"rgba(245,158,11,0.2)":"#f1f5f9",color:sel?"#f59e0b":"#64748b",padding:"2px 8px",borderRadius:"10px",display:"inline-block"}}>{log.surface}</div>
                  </button>
                );
              })}
            </div>

            {logement&&(
              <div style={card}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"14px"}}>
                  <div style={sec}>Pièces incluses</div>
                  <span style={{fontSize:"12px",color:"#f59e0b",fontWeight:"700"}}>{pieces.length} pièce{pieces.length>1?"s":""}</span>
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"7px",marginBottom:"16px"}}>
                  {pieces.map(p=>(
                    <div key={p.id} style={{display:"flex",alignItems:"center",gap:"5px",padding:"5px 11px",background:"#ecfdf5",border:"1px solid #6ee7b7",borderRadius:"20px"}}>
                      <span style={{fontSize:"13px"}}>{p.icon}</span>
                      <span style={{fontSize:"12px",fontWeight:"600",color:"#065f46"}}>{p.label}</span>
                      <button onClick={()=>toggleP(p)} style={{background:"none",border:"none",cursor:"pointer",color:"#6ee7b7",fontSize:"15px",fontWeight:"700",padding:"0 0 0 2px",lineHeight:1}}>×</button>
                    </div>
                  ))}
                </div>
                <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"10px"}}>+ Ajouter des pièces</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                  {PIECES_EXTRA.filter(p=>!pieces.find(x=>x.id===p.id)).map(p=>(
                    <button key={p.id} onClick={()=>toggleP(p)}
                      style={{display:"flex",alignItems:"center",gap:"5px",padding:"5px 11px",background:"#f8fafc",border:"1px dashed #e2e8f0",borderRadius:"20px",fontSize:"12px",cursor:"pointer",color:"#475569",fontFamily:"inherit",fontWeight:"500"}}>
                      <span>{p.icon}</span><span>{p.label}</span><span style={{color:"#f59e0b",fontWeight:"700"}}>+</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{display:"flex",gap:"10px"}}>
              <button onClick={()=>setEtape("sci")}
                style={{...btnP,opacity:0.7,flex:"none",padding:"13px 20px"}}>← Bailleur</button>
              <button onClick={()=>logement&&setEtape("infos")}
                style={{...btnS,opacity:logement?1:0.4,cursor:logement?"pointer":"not-allowed",fontSize:"14px",padding:"15px"}}>
                {logement?`Continuer avec ${logement.label} (${pieces.length} pièces) →`:"Sélectionnez un logement"}
              </button>
            </div>
          </>
        )}

        {/* ═══ INFOS ═══ */}
        {etape==="infos"&&(
          <div style={card}>
            {/* Type */}
            <div style={sec}>Type d'état des lieux</div>
            <div style={{display:"flex",gap:"10px",marginBottom:"22px"}}>
              {["entree","sortie"].map(t=>(
                <button key={t} onClick={()=>setInfos(p=>({...p,type:t}))}
                  style={{flex:1,padding:"14px 8px",border:infos.type===t?"2px solid #0f172a":"2px solid #e2e8f0",borderRadius:"10px",background:infos.type===t?"#0f172a":"#fff",color:infos.type===t?"#f1f5f9":"#475569",fontSize:"13px",fontFamily:"inherit",cursor:"pointer",fontWeight:infos.type===t?"700":"400",transition:"all 0.15s"}}>
                  {t==="entree"?"🔑 État d'entrée":"🚪 État de sortie"}
                </button>
              ))}
            </div>

            {/* Badge SCI si sélectionnée */}
            {sci&&sci.id!=="autre"&&(
              <div style={{background:`${sci.couleur}10`,border:`1px solid ${sci.couleur}30`,borderRadius:"10px",padding:"12px 16px",marginBottom:"18px",display:"flex",alignItems:"center",gap:"12px"}}>
                <span style={{fontSize:"22px"}}>{sci.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:"12px",fontWeight:"700",color:sci.couleur,textTransform:"uppercase",letterSpacing:"0.06em"}}>{sci.nom}</div>
                  <div style={{fontSize:"13px",color:"#0f172a",marginTop:"2px"}}>{sci.biens[bienIdx]?.adresse}</div>
                </div>
                <button onClick={()=>setEtape("sci")} style={{background:"transparent",border:`1px solid ${sci.couleur}40`,borderRadius:"6px",padding:"5px 10px",fontSize:"11px",cursor:"pointer",color:sci.couleur,fontFamily:"inherit",fontWeight:"600"}}>Changer</button>
              </div>
            )}

            {/* Infos générales */}
            <div style={sec}>Informations générales</div>
            {[{k:"adresse",l:"Adresse du bien",p:"12 rue des Lilas, 75011 Paris"},{k:"locataire",l:"Locataire",p:"Nom complet du locataire"},{k:"proprietaire",l:"Propriétaire / Bailleur",p:"Nom complet du propriétaire"}].map(f=>(
              <div key={f.k} style={{marginBottom:"12px"}}>
                <label style={lbl}>{f.l}</label>
                <input style={{...inp, background: sci&&sci.id!=="autre"&&(f.k==="adresse"||f.k==="proprietaire")?"#f0f9ff":"#f8fafc"}} placeholder={f.p} value={infos[f.k]} onChange={e=>setInfos(p=>({...p,[f.k]:e.target.value}))}/>
              </div>
            ))}
            <div style={{marginBottom:"22px"}}>
              <label style={lbl}>Date de l'état des lieux</label>
              <input type="date" style={{...inp,maxWidth:"220px"}} value={infos.date} onChange={e=>setInfos(p=>({...p,date:e.target.value}))}/>
            </div>

            {/* DÉTECTEURS */}
            <div style={{borderTop:"1px solid #f1f5f9",paddingTop:"20px",marginBottom:"20px"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"14px"}}>
                <div>
                  <div style={{fontSize:"14px",fontWeight:"700",color:"#0f172a",marginBottom:"2px"}}>🔥 Détecteurs de fumée (DAAF)</div>
                  <div style={{fontSize:"12px",color:"#64748b"}}>Obligatoires dans chaque logement</div>
                </div>
                <button onClick={()=>setDetecteurs(p=>[...p,{id:`d${Date.now()}`,localisation:"",etat:null,photos:[]}])}
                  style={{padding:"7px 14px",border:"1px dashed #f59e0b",borderRadius:"8px",background:"#fffbeb",color:"#92400e",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:"600"}}>+ Ajouter</button>
              </div>
              {detecteurs.map((det,idx)=>(
                <div key={det.id} style={{border:"1px solid #e2e8f0",borderRadius:"10px",padding:"14px",marginBottom:"10px",background:"#f8fafc"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"12px"}}>
                    <span style={{fontSize:"13px",fontWeight:"700",color:"#0f172a"}}>Détecteur {idx+1}</span>
                    {detecteurs.length>1&&<button onClick={()=>setDetecteurs(p=>p.filter((_,i)=>i!==idx))} style={{background:"transparent",border:"none",cursor:"pointer",color:"#ef4444",fontSize:"12px",fontWeight:"700"}}>× Supprimer</button>}
                  </div>
                  <div style={{marginBottom:"10px"}}>
                    <label style={lbl}>Localisation</label>
                    <input style={inp} placeholder="Couloir, chambre 1, salon…" value={det.localisation} onChange={e=>majDet(idx,"localisation",e.target.value)}/>
                  </div>
                  <div style={{marginBottom:"10px"}}>
                    <label style={lbl}>État</label>
                    <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
                      {[{v:"present",l:"✓ Fonctionnel",bg:"#d1fae5",bd:"#10b981",tc:"#065f46"},{v:"defectueux",l:"⚠ Défectueux",bg:"#fef9c3",bd:"#eab308",tc:"#a16207"},{v:"absent",l:"✗ Absent",bg:"#fee2e2",bd:"#f87171",tc:"#b91c1c"}].map(o=>(
                        <button key={o.v} onClick={()=>majDet(idx,"etat",det.etat===o.v?null:o.v)}
                          style={{padding:"7px 12px",border:`2px solid ${det.etat===o.v?o.bd:"#e2e8f0"}`,borderRadius:"20px",background:det.etat===o.v?o.bg:"#fff",color:det.etat===o.v?o.tc:"#64748b",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:det.etat===o.v?"700":"400"}}>
                          {o.l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{borderTop:"1px dashed #e2e8f0",paddingTop:"10px"}}>
                    <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"8px"}}>📷 Photo{det.photos.length>0?` (${det.photos.length})`:""}</div>
                    <Photos list={det.photos} onAdd={ph=>addPhotoDet(idx,ph)} onDel={pi=>delPhotoDet(idx,pi)}/>
                  </div>
                </div>
              ))}
            </div>

            {/* CLÉS */}
            <div style={{borderTop:"1px solid #f1f5f9",paddingTop:"20px",marginBottom:"20px"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"14px"}}>
                <div>
                  <div style={{fontSize:"14px",fontWeight:"700",color:"#0f172a",marginBottom:"2px"}}>🔑 Remise de clés</div>
                  <div style={{fontSize:"12px",color:"#64748b"}}>Nombre de clés remises par accès</div>
                </div>
                <button onClick={()=>setCles(p=>[...p,{id:`c${Date.now()}`,label:"",nb:0,remarque:""}])}
                  style={{padding:"7px 14px",border:"1px dashed #f59e0b",borderRadius:"8px",background:"#fffbeb",color:"#92400e",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:"600"}}>+ Ajouter</button>
              </div>
              <div style={{border:"1px solid #e2e8f0",borderRadius:"10px",overflow:"hidden",marginBottom:"10px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 90px 1fr",background:"#f1f5f9",padding:"8px 12px",borderBottom:"1px solid #e2e8f0"}}>
                  {["Accès","Nb clés","Remarque"].map(h=><div key={h} style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#64748b"}}>{h}</div>)}
                </div>
                {cles.map((c,idx)=>(
                  <div key={c.id} style={{display:"grid",gridTemplateColumns:"1fr 90px 1fr",padding:"8px 12px",borderBottom:"1px solid #f8fafc",alignItems:"center",background:"#fff"}}>
                    <input value={c.label} onChange={e=>majCle(idx,"label",e.target.value)} placeholder="Porte d'entrée…"
                      style={{border:"none",outline:"none",fontSize:"13px",fontFamily:"inherit",color:"#0f172a",background:"transparent",paddingRight:"8px"}}/>
                    <div style={{display:"flex",alignItems:"center",gap:"4px",justifyContent:"center"}}>
                      <button onClick={()=>majCle(idx,"nb",Math.max(0,(c.nb||0)-1))} style={{width:"26px",height:"26px",border:"1px solid #e2e8f0",borderRadius:"5px",background:"#fff",cursor:"pointer",fontSize:"16px",fontWeight:"700",color:"#0f172a",display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
                      <div style={{width:"28px",textAlign:"center",fontSize:"16px",fontWeight:"700",color:"#0f172a"}}>{c.nb||0}</div>
                      <button onClick={()=>majCle(idx,"nb",(c.nb||0)+1)} style={{width:"26px",height:"26px",border:"1px solid #e2e8f0",borderRadius:"5px",background:"#fff",cursor:"pointer",fontSize:"16px",fontWeight:"700",color:"#0f172a",display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
                      <input value={c.remarque} onChange={e=>majCle(idx,"remarque",e.target.value)} placeholder="Badge, télécommande…"
                        style={{border:"none",outline:"none",fontSize:"12px",fontFamily:"inherit",color:"#64748b",background:"transparent",flex:1}}/>
                      {cles.length>1&&<button onClick={()=>setCles(p=>p.filter((_,i)=>i!==idx))} style={{background:"transparent",border:"none",cursor:"pointer",color:"#ef4444",fontSize:"15px",fontWeight:"700",flexShrink:0}}>×</button>}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:"8px",padding:"8px 12px",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:"8px",marginBottom:"10px"}}>
                <span style={{fontSize:"12px",color:"#64748b"}}>Total remis :</span>
                <span style={{fontSize:"20px",fontWeight:"700",color:"#0f172a"}}>{totalCles} clé{totalCles>1?"s":""}</span>
              </div>
              <div>
                <label style={lbl}>Note générale (optionnel)</label>
                <textarea value={notesCles} onChange={e=>setNotesCles(e.target.value)} placeholder="Clés à remettre en fin de bail…"
                  style={{width:"100%",padding:"9px 11px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",color:"#0f172a",background:"#f8fafc",resize:"vertical",minHeight:"44px",boxSizing:"border-box",outline:"none"}}/>
              </div>
            </div>

            <div style={{display:"flex",gap:"10px"}}>
              <button style={{...btnP,opacity:0.7}} onClick={()=>setEtape("logement")}>← Logement</button>
              <button style={btnS} onClick={()=>setEtape("compteurs")}>Compteurs →</button>
            </div>
          </div>
        )}

        {/* ═══ COMPTEURS ═══ */}
        {etape==="compteurs"&&(
          <>
            {[
              {st:eau,set:setEau,icon:"💧",titre:"Eau",unit:"m³",c:"#1d4ed8",bg:"#eff6ff",bd:"#bfdbfe"},
              {st:elec,set:setElec,icon:"⚡",titre:"Électricité",unit:"kWh",c:"#b45309",bg:"#fffbeb",bd:"#fde68a",hphc:true},
            ].map(m=>(
              <div key={m.titre} style={{border:`1px solid ${m.bd}`,borderRadius:"12px",overflow:"hidden",marginBottom:"14px",background:"#fff",boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
                <div style={{background:m.bg,padding:"14px 18px",display:"flex",alignItems:"center",gap:"12px",borderBottom:`1px solid ${m.bd}`}}>
                  <span style={{fontSize:"26px"}}>{m.icon}</span>
                  <div><div style={{fontSize:"16px",fontWeight:"700",color:m.c}}>{m.titre}</div><div style={{fontSize:"11px",color:m.c,opacity:0.7}}>Relevé en {m.unit}</div></div>
                </div>
                <div style={{padding:"16px"}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"12px"}}>
                    <div>
                      <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#475569",marginBottom:"5px"}}>Index ({m.unit})</div>
                      <input type="number" inputMode="decimal" placeholder="000000" value={m.st.index}
                        onChange={e=>m.set(s=>({...s,index:e.target.value}))}
                        style={{width:"100%",padding:"10px",border:`1px solid ${m.bd}`,borderRadius:"8px",fontSize:"22px",fontWeight:"700",textAlign:"center",fontFamily:"monospace",color:m.c,background:m.bg,boxSizing:"border-box",outline:"none"}}/>
                    </div>
                    <div>
                      <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#475569",marginBottom:"5px"}}>Localisation</div>
                      <input type="text" placeholder="Cave, sous-sol, entrée…" value={m.st.localisation}
                        onChange={e=>m.set(s=>({...s,localisation:e.target.value}))}
                        style={{width:"100%",padding:"10px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"14px",fontFamily:"inherit",color:"#0f172a",background:"#f8fafc",boxSizing:"border-box",outline:"none"}}/>
                    </div>
                  </div>
                  {m.hphc&&(
                    <div style={{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:"8px",padding:"12px",marginBottom:"12px"}}>
                      <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#64748b",marginBottom:"10px"}}>Heures Pleines / Heures Creuses (optionnel)</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
                        {[{k:"hp",l:"HP (kWh)",c:"#b45309"},{k:"hc",l:"HC (kWh)",c:"#1d4ed8"}].map(f=>(
                          <div key={f.k}>
                            <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:f.c,marginBottom:"4px"}}>{f.l}</div>
                            <input type="number" inputMode="decimal" placeholder="—" value={m.st[f.k]||""}
                              onChange={e=>m.set(s=>({...s,[f.k]:e.target.value}))}
                              style={{width:"100%",padding:"9px",border:"1px solid #e2e8f0",borderRadius:"6px",fontSize:"14px",textAlign:"center",fontFamily:"monospace",color:f.c,boxSizing:"border-box",outline:"none"}}/>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {m.st.index&&<div style={{background:m.bg,border:`1px solid ${m.bd}`,borderRadius:"8px",padding:"10px 14px",marginBottom:"12px",display:"flex",alignItems:"center",gap:"10px"}}>
                    <span style={{fontSize:"18px"}}>📊</span>
                    <div>
                      <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:m.c}}>Index relevé</div>
                      <div style={{fontSize:"24px",fontWeight:"700",color:m.c,fontFamily:"monospace"}}>{m.st.index} <span style={{fontSize:"13px",fontWeight:"400"}}>{m.unit}</span></div>
                    </div>
                  </div>}
                  <div style={{borderTop:"1px dashed #e2e8f0",paddingTop:"10px"}}>
                    <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"8px"}}>📷 Photo du compteur{m.st.photos.length>0?` (${m.st.photos.length})`:""}</div>
                    <Photos list={m.st.photos} onAdd={ph=>m.set(s=>({...s,photos:[...s.photos,ph]}))} onDel={i=>m.set(s=>({...s,photos:s.photos.filter((_,j)=>j!==i)}))}/>
                  </div>
                </div>
              </div>
            ))}
            {/* GAZ */}
            <div style={{border:"1px solid #fecdd3",borderRadius:"12px",overflow:"hidden",marginBottom:"14px",background:"#fff"}}>
              <div style={{background:"#fff1f2",padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #fecdd3"}}>
                <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                  <span style={{fontSize:"26px"}}>🔥</span>
                  <div><div style={{fontSize:"16px",fontWeight:"700",color:"#b91c1c"}}>Gaz</div><div style={{fontSize:"11px",color:"#b91c1c",opacity:0.7}}>Optionnel</div></div>
                </div>
                <button onClick={()=>setGaz(s=>({...s,present:!s.present}))}
                  style={{padding:"8px 16px",border:`2px solid ${gaz.present?"#b91c1c":"#e2e8f0"}`,borderRadius:"20px",background:gaz.present?"#b91c1c":"#fff",color:gaz.present?"#fff":"#64748b",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",fontWeight:"700"}}>
                  {gaz.present?"✓ Présent":"+ Ajouter"}
                </button>
              </div>
              {gaz.present&&<div style={{padding:"16px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"12px"}}>
                  <div>
                    <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#475569",marginBottom:"5px"}}>Index (m³)</div>
                    <input type="number" inputMode="decimal" placeholder="000000" value={gaz.index}
                      onChange={e=>setGaz(s=>({...s,index:e.target.value}))}
                      style={{width:"100%",padding:"10px",border:"1px solid #fecdd3",borderRadius:"8px",fontSize:"22px",fontWeight:"700",textAlign:"center",fontFamily:"monospace",color:"#b91c1c",background:"#fff1f2",boxSizing:"border-box",outline:"none"}}/>
                  </div>
                  <div>
                    <div style={{fontSize:"11px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#475569",marginBottom:"5px"}}>Localisation</div>
                    <input type="text" placeholder="Cave, extérieur…" value={gaz.localisation}
                      onChange={e=>setGaz(s=>({...s,localisation:e.target.value}))}
                      style={{width:"100%",padding:"10px",border:"1px solid #e2e8f0",borderRadius:"8px",fontSize:"14px",fontFamily:"inherit",color:"#0f172a",background:"#f8fafc",boxSizing:"border-box",outline:"none"}}/>
                  </div>
                </div>
                <div style={{borderTop:"1px dashed #e2e8f0",paddingTop:"10px"}}>
                  <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"8px"}}>📷 Photo{gaz.photos.length>0?` (${gaz.photos.length})`:""}</div>
                  <Photos list={gaz.photos} onAdd={ph=>setGaz(s=>({...s,photos:[...s.photos,ph]}))} onDel={i=>setGaz(s=>({...s,photos:s.photos.filter((_,j)=>j!==i)}))}/>
                </div>
              </div>}
            </div>
            <div style={{display:"flex",gap:"10px"}}>
              <button style={{...btnP,opacity:0.7}} onClick={()=>setEtape("infos")}>← Infos</button>
              <button style={btnS} onClick={()=>setEtape("inspection")}>Inspection →</button>
            </div>
          </>
        )}

        {/* ═══ INSPECTION ═══ */}
        {etape==="inspection"&&(
          <>
            <div style={{marginBottom:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"5px"}}>
                <span style={{fontSize:"12px",color:"#475569"}}>Progression</span>
                <span style={{fontSize:"12px",fontWeight:"700",color:pctTotal===100?"#10b981":"#0f172a"}}>{pctTotal}%</span>
              </div>
              <div style={{height:"6px",background:"#e2e8f0",borderRadius:"3px",overflow:"hidden"}}>
                <div style={{height:"100%",width:`${pctTotal}%`,background:pctTotal===100?"#10b981":"#f59e0b",transition:"width 0.4s",borderRadius:"3px"}}/>
              </div>
            </div>

            {mobile?(
              listView?(
                <div>
                  {pieces.map(p=>{
                    const pct=getPct(p.id);
                    const np=getEls(p.id).reduce((a,el)=>a+(roomData[p.id]?.[el.id]?.photos.length||0),0);
                    return(
                      <button key={p.id} onClick={()=>{setPidActive(p.id);setListView(false);setOpenKey(null);}}
                        style={{display:"flex",alignItems:"center",gap:"12px",width:"100%",padding:"14px 16px",marginBottom:"8px",border:`1px solid ${pct===100?"#6ee7b7":"#e2e8f0"}`,borderRadius:"12px",background:"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"left",position:"relative",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
                        <span style={{fontSize:"24px"}}>{p.icon}</span>
                        <div style={{flex:1}}>
                          <div style={{fontSize:"14px",fontWeight:"600",color:"#0f172a",display:"flex",alignItems:"center",gap:"6px"}}>
                            {p.label}
                            {ELS_SPEC[p.id]&&<span style={{fontSize:"9px",background:"#fffbeb",color:"#92400e",padding:"1px 5px",borderRadius:"4px",fontWeight:"700"}}>+spéc.</span>}
                          </div>
                          <div style={{fontSize:"11px",color:"#94a3b8",marginTop:"3px"}}>{pct}% complété{np>0?` · 📷${np}`:""}</div>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                          {pct===100&&<span style={{fontSize:"16px"}}>✅</span>}
                          <span style={{fontSize:"18px",color:"#cbd5e1"}}>›</span>
                        </div>
                        <div style={{position:"absolute",bottom:0,left:0,height:"3px",width:`${pct}%`,background:pct===100?"#10b981":"#f59e0b"}}/>
                      </button>
                    );
                  })}
                  <div style={{display:"flex",gap:"10px",marginTop:"8px"}}>
                    <button style={{...btnP,opacity:0.7}} onClick={()=>setEtape("compteurs")}>← Compteurs</button>
                    <button style={btnS} onClick={()=>setEtape("signatures")}>Signatures →</button>
                  </div>
                </div>
              ):(
                <div>
                  <button onClick={()=>setListView(true)} style={{background:"transparent",border:"none",cursor:"pointer",color:"#475569",fontSize:"13px",fontFamily:"inherit",marginBottom:"12px",padding:0,display:"flex",alignItems:"center",gap:"4px"}}>
                    ‹ <span style={{fontWeight:"600"}}>Toutes les pièces</span>
                  </button>
                  {pieceObj&&<>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                        <span style={{fontSize:"26px"}}>{pieceObj.icon}</span>
                        <span style={{fontSize:"18px",fontWeight:"700"}}>{pieceObj.label}</span>
                      </div>
                      <span style={{fontSize:"13px",fontWeight:"700",color:getPct(pieceObj.id)===100?"#10b981":"#64748b"}}>{getPct(pieceObj.id)}%</span>
                    </div>
                    <PanelPiece pid={pieceObj.id} data={roomData[pieceObj.id]||{}} onChange={changeEl} openKey={openKey} onToggle={k=>setOpenKey(v=>v===k?null:k)}/>
                  </>}
                  <div style={{display:"flex",gap:"10px",marginTop:"14px"}}>
                    <button style={{...btnP,opacity:0.7}} onClick={()=>setListView(true)}>‹ Pièces</button>
                    <button style={btnS} onClick={()=>setEtape("signatures")}>Signatures →</button>
                  </div>
                </div>
              )
            ):(
              <div style={{display:"grid",gridTemplateColumns:"210px 1fr",gap:"16px"}}>
                <div style={{display:"flex",flexDirection:"column",gap:"5px"}}>
                  {pieces.map(p=>{
                    const pct=getPct(p.id),actif=p.id===pieceObj?.id;
                    const np=getEls(p.id).reduce((a,el)=>a+(roomData[p.id]?.[el.id]?.photos.length||0),0);
                    return(
                      <button key={p.id} onClick={()=>{setPidActive(p.id);setOpenKey(null);}}
                        style={{display:"flex",alignItems:"center",gap:"8px",padding:"10px 12px",border:actif?"2px solid #f59e0b":"1px solid #e2e8f0",borderRadius:"10px",background:actif?"#0f172a":"#fff",color:actif?"#f1f5f9":"#475569",cursor:"pointer",fontSize:"12px",fontFamily:"inherit",textAlign:"left",position:"relative",overflow:"hidden",transition:"all 0.15s"}}>
                        <span style={{fontSize:"16px"}}>{p.icon}</span>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:"600"}}>{p.label}</div>
                          <div style={{fontSize:"10px",opacity:0.7,marginTop:"1px"}}>{pct}%{np>0?` · 📷${np}`:""}</div>
                        </div>
                        {pct===100&&<span style={{fontSize:"11px"}}>✅</span>}
                        <div style={{position:"absolute",bottom:0,left:0,height:"3px",width:`${pct}%`,background:pct===100?"#10b981":"#f59e0b"}}/>
                      </button>
                    );
                  })}
                </div>
                {pieceObj&&(
                  <div style={{...card,maxHeight:"76vh",overflowY:"auto"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"14px",paddingBottom:"10px",borderBottom:"1px solid #f1f5f9"}}>
                      <span style={{fontSize:"22px"}}>{pieceObj.icon}</span>
                      <span style={{fontSize:"15px",fontWeight:"700"}}>{pieceObj.label}</span>
                      <span style={{marginLeft:"auto",fontSize:"11px",color:"#94a3b8"}}>{getEls(pieceObj.id).length} éléments</span>
                    </div>
                    <PanelPiece pid={pieceObj.id} data={roomData[pieceObj.id]||{}} onChange={changeEl} openKey={openKey} onToggle={k=>setOpenKey(v=>v===k?null:k)}/>
                  </div>
                )}
              </div>
            )}
            {!mobile&&<div style={{display:"flex",gap:"10px",justifyContent:"flex-end",marginTop:"14px"}}>
              <button style={{...btnP,flex:"none",opacity:0.7}} onClick={()=>setEtape("compteurs")}>← Compteurs</button>
              <button style={{...btnS,flex:"none"}} onClick={()=>setEtape("signatures")}>Signatures →</button>
            </div>}
          </>
        )}

        {/* ═══ SIGNATURES ═══ */}
        {etape==="signatures"&&(
          <>
            <div style={card}>
              <div style={sec}>Signatures électroniques</div>
              <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:"8px",padding:"12px 14px",marginBottom:"18px",fontSize:"13px",color:"#92400e",lineHeight:1.6}}>
                ⚠️ Les signatures ci-dessous ont valeur légale et engagent les deux parties sur le contenu de cet état des lieux.
              </div>
              <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:"10px",marginBottom:"18px"}}>
                {[{l:"Adresse",v:infos.adresse||"—"},{l:"Date",v:infos.date},{l:"Locataire",v:infos.locataire||"—"},{l:"Bailleur",v:infos.proprietaire||"—"}].map(x=>(
                  <div key={x.l} style={{background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:"8px",padding:"10px 13px"}}>
                    <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"3px"}}>{x.l}</div>
                    <div style={{fontSize:"14px",fontWeight:"600"}}>{x.v}</div>
                  </div>
                ))}
              </div>
              <Signature role="Locataire" nom={infos.locataire} onChange={setSigLoc}/>
              <Signature role="Bailleur / Propriétaire" nom={infos.proprietaire} onChange={setSigBai}/>
              <div style={{padding:"12px 14px",borderRadius:"10px",background:deuxSigns?"#d1fae5":"#f1f5f9",border:`1px solid ${deuxSigns?"#10b981":"#e2e8f0"}`,display:"flex",alignItems:"center",gap:"12px"}}>
                <span style={{fontSize:"22px"}}>{deuxSigns?"✅":"✍️"}</span>
                <div>
                  <div style={{fontSize:"14px",fontWeight:"700",color:deuxSigns?"#065f46":"#0f172a"}}>{deuxSigns?"Document signé par les deux parties":"En attente de signature(s)"}</div>
                  <div style={{fontSize:"12px",color:"#64748b",marginTop:"2px"}}>
                    {!sigLoc&&!sigBai&&"Aucune signature apposée"}{sigLoc&&!sigBai&&"En attente de la signature du bailleur"}{!sigLoc&&sigBai&&"En attente de la signature du locataire"}
                    {deuxSigns&&`Signé le ${new Date().toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"})}`}
                  </div>
                </div>
              </div>
            </div>
            <div style={{display:"flex",gap:"10px"}}>
              <button style={{...btnP,opacity:0.7}} onClick={()=>setEtape("inspection")}>← Inspection</button>
              <button style={btnS} onClick={()=>setEtape("recap")}>Récapitulatif →</button>
            </div>
          </>
        )}

        {/* ═══ RÉCAP ═══ */}
        {etape==="recap"&&(
          <>
            {/* CTA Envoi */}
            <div style={{background:"linear-gradient(135deg,#0f172a,#1e293b)",borderRadius:"12px",padding:"20px 24px",marginBottom:"18px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px",flexWrap:"wrap"}}>
              <div>
                <div style={{fontSize:"16px",fontWeight:"700",color:"#f1f5f9",marginBottom:"4px"}}>État des lieux finalisé</div>
                <div style={{fontSize:"12px",color:"#94a3b8"}}>{deuxSigns?"✓ Signé par les deux parties":"En attente de signature(s)"} · {pctTotal}% complété · {nbPhotos} photo{nbPhotos>1?"s":""}</div>
              </div>
              <button onClick={()=>setShowEmail(true)}
                style={{padding:"12px 20px",background:"#f59e0b",color:"#0f172a",border:"none",borderRadius:"8px",fontSize:"13px",fontFamily:"inherit",fontWeight:"700",cursor:"pointer",display:"flex",alignItems:"center",gap:"8px",whiteSpace:"nowrap"}}>
                📤 Imprimer / Envoyer / Télécharger
              </button>
            </div>

            {/* Synthèse */}
            <div style={card}>
              <div style={sec}>Synthèse du document</div>
              <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:"10px"}}>
                {[{l:"Logement",v:logement?`${logement.icon} ${logement.label} — ${logement.desc}`:"—"},{l:"Type",v:`État des lieux d'${infos.type==="entree"?"entrée":"sortie"} — ${infos.date}`},{l:"Adresse",v:infos.adresse||"—"},{l:"Locataire",v:infos.locataire||"—"},{l:"Propriétaire",v:infos.proprietaire||"—"}].map(x=>(
                  <div key={x.l}><div style={{fontSize:"10px",color:"#94a3b8",marginBottom:"2px",textTransform:"uppercase",letterSpacing:"0.06em"}}>{x.l}</div><div style={{fontSize:"14px",fontWeight:"600"}}>{x.v}</div></div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"14px"}}>
              {[{n:pctTotal+"%",l:"Complété",c:"#0f172a"},{n:nbPhotos,l:"Photos",c:"#f59e0b"},{n:problemes.filter(p=>p.etat==="Dégradé").length,l:"Dégradations",c:problemes.filter(p=>p.etat==="Dégradé").length>0?"#ef4444":"#0f172a"},{n:problemes.filter(p=>p.etat==="À signaler").length,l:"À signaler",c:problemes.filter(p=>p.etat==="À signaler").length>0?"#f97316":"#0f172a"}].map((s,i)=>(
                <div key={i} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:"10px",padding:"14px",textAlign:"center",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
                  <div style={{fontSize:"28px",fontWeight:"700",color:s.c,lineHeight:1}}>{s.n}</div>
                  <div style={{fontSize:"10px",color:"#94a3b8",marginTop:"4px",textTransform:"uppercase",letterSpacing:"0.06em"}}>{s.l}</div>
                </div>
              ))}
            </div>

            {/* Détecteurs & Clés */}
            <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:"14px",marginBottom:"14px"}}>
              <div style={{...card,marginBottom:0}}>
                <div style={sec}>🔥 Détecteurs de fumée</div>
                {detecteurs.map((d,i)=>{
                  const em={present:"✓ Fonctionnel",defectueux:"⚠ Défectueux",absent:"✗ Absent"};
                  const tc={present:"#065f46",defectueux:"#a16207",absent:"#b91c1c"};
                  const bg={present:"#d1fae5",defectueux:"#fef9c3",absent:"#fee2e2"};
                  return(
                    <div key={d.id} style={{marginBottom:"14px",paddingBottom:"14px",borderBottom:"1px solid #f1f5f9"}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"8px"}}>
                        <div style={{fontSize:"13px",fontWeight:"700",color:"#0f172a"}}>{d.localisation||`Détecteur ${i+1}`}</div>
                        {d.etat
                          ? <span style={{fontSize:"11px",fontWeight:"700",padding:"3px 9px",borderRadius:"8px",background:bg[d.etat]||"#f1f5f9",color:tc[d.etat]||"#64748b"}}>{em[d.etat]}</span>
                          : <span style={{fontSize:"11px",color:"#94a3b8"}}>Non renseigné</span>}
                      </div>
                      {d.photos.length>0&&(
                        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:"6px"}}>
                          {d.photos.map((ph,j)=>(
                            <div key={j} style={{position:"relative",paddingBottom:"75%",borderRadius:"8px",overflow:"hidden",border:"1px solid #e2e8f0",boxShadow:"0 1px 4px rgba(0,0,0,0.08)",cursor:"pointer"}}
                              onClick={()=>{const w=window.open("","_blank");if(w){w.document.write(`<html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${ph.src}" style="max-width:100%;max-height:100vh;object-fit:contain;"/></body></html>`);w.document.close();}}}>
                              <img src={ph.src} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
                              <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.4) 0%,transparent 50%)",pointerEvents:"none"}}/>
                              <div style={{position:"absolute",top:"6px",right:"6px",background:"rgba(0,0,0,0.5)",borderRadius:"50%",width:"22px",height:"22px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",pointerEvents:"none"}}>🔍</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{...card,marginBottom:0}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"12px",paddingBottom:"8px",borderBottom:"1px solid #f1f5f9"}}>
                  <div style={sec}>🔑 Remise de clés</div>
                  <div style={{fontSize:"20px",fontWeight:"700",color:"#0f172a"}}>{totalCles}<span style={{fontSize:"11px",fontWeight:"400",color:"#94a3b8",marginLeft:"4px"}}>clé{totalCles>1?"s":""}</span></div>
                </div>
                {cles.filter(c=>c.nb>0||c.label).map((c,i)=>(
                  <div key={c.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #f8fafc"}}>
                    <span style={{fontSize:"13px",color:"#0f172a"}}>{c.label||`Accès ${i+1}`}</span>
                    <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                      {c.remarque&&<span style={{fontSize:"11px",color:"#94a3b8"}}>{c.remarque}</span>}
                      <span style={{fontSize:"16px",fontWeight:"700",background:"#f1f5f9",padding:"2px 10px",borderRadius:"8px"}}>{c.nb}</span>
                    </div>
                  </div>
                ))}
                {notesCles&&<div style={{fontSize:"12px",color:"#475569",marginTop:"8px",fontStyle:"italic"}}>{notesCles}</div>}
              </div>
            </div>

            {/* Compteurs */}
            <div style={card}>
              <div style={sec}>Relevés de compteurs</div>
              <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"repeat(3,1fr)",gap:"16px"}}>
                {[{d:eau,icon:"💧",l:"Eau",u:"m³",c:"#1d4ed8",bd:"#bfdbfe",bg:"#eff6ff"},{d:elec,icon:"⚡",l:"Électricité",u:"kWh",c:"#b45309",bd:"#fde68a",bg:"#fffbeb"},...(gaz.present?[{d:gaz,icon:"🔥",l:"Gaz",u:"m³",c:"#b91c1c",bd:"#fecdd3",bg:"#fff1f2"}]:[])].map(m=>(
                  <div key={m.l} style={{border:`1px solid ${m.bd}`,borderRadius:"10px",overflow:"hidden"}}>
                    <div style={{background:m.bg,padding:"10px 14px",borderBottom:`1px solid ${m.bd}`,display:"flex",alignItems:"center",gap:"8px"}}>
                      <span style={{fontSize:"20px"}}>{m.icon}</span>
                      <div>
                        <div style={{fontSize:"14px",fontWeight:"700",color:m.c}}>{m.l}</div>
                        {m.d.index&&<div style={{fontSize:"20px",fontWeight:"700",color:m.c,fontFamily:"monospace",lineHeight:1.2}}>{m.d.index} <span style={{fontSize:"12px",fontWeight:"400"}}>{m.u}</span></div>}
                        {!m.d.index&&<div style={{fontSize:"13px",color:m.c,opacity:0.6}}>Non renseigné</div>}
                      </div>
                    </div>
                    <div style={{padding:"10px 14px"}}>
                      {m.d.localisation&&<div style={{fontSize:"11px",color:"#94a3b8",marginBottom:"8px"}}>📍 {m.d.localisation}</div>}
                      {m.d.photos.length>0?(
                        <div style={{display:"grid",gridTemplateColumns:m.d.photos.length===1?"1fr":"repeat(2,1fr)",gap:"6px"}}>
                          {m.d.photos.map((ph,j)=>(
                            <div key={j} style={{position:"relative",paddingBottom:"75%",borderRadius:"8px",overflow:"hidden",border:`1px solid ${m.bd}`,boxShadow:"0 1px 4px rgba(0,0,0,0.08)",cursor:"pointer"}}
                              onClick={()=>{const w=window.open("","_blank");if(w){w.document.write(`<html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${ph.src}" style="max-width:100%;max-height:100vh;object-fit:contain;"/></body></html>`);w.document.close();}}}>
                              <img src={ph.src} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
                              <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.35) 0%,transparent 50%)",pointerEvents:"none"}}/>
                              <div style={{position:"absolute",bottom:"5px",right:"5px",background:"rgba(0,0,0,0.5)",color:"#fff",fontSize:"9px",padding:"2px 6px",borderRadius:"8px",fontWeight:"600",pointerEvents:"none"}}>{j+1}/{m.d.photos.length}</div>
                              <div style={{position:"absolute",top:"6px",right:"6px",background:"rgba(0,0,0,0.5)",borderRadius:"50%",width:"22px",height:"22px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",pointerEvents:"none"}}>🔍</div>
                            </div>
                          ))}
                        </div>
                      ):(
                        <div style={{height:"60px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"12px",color:"#94a3b8",fontStyle:"italic",background:"#f8fafc",borderRadius:"6px"}}>Aucune photo</div>
                      )}
                    </div>
                  </div>
                ))}
                {!gaz.present&&<div style={{border:"1px dashed #e2e8f0",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",padding:"24px",color:"#94a3b8",fontSize:"12px",fontStyle:"italic"}}>🔥 Gaz non renseigné</div>}
              </div>
            </div>

            {/* Équipements cuisine */}
            {pieces.find(p=>p.id==="cuisine")&&(
              <div style={card}>
                <div style={sec}>Équipements cuisine</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"8px"}}>
                  {(ELS_SPEC.cuisine||[]).filter(el=>el.presence).map(el=>{
                    const pr=roomData.cuisine?.[el.id]?.presence;
                    return(<span key={el.id} style={{padding:"5px 12px",borderRadius:"20px",fontSize:"12px",fontWeight:"600",background:pr===true?"#d1fae5":pr===false?"#f1f5f9":"#fffbeb",color:pr===true?"#065f46":pr===false?"#94a3b8":"#92400e",border:`1px solid ${pr===true?"#6ee7b7":pr===false?"#e2e8f0":"#fde68a"}`}}>
                      {el.icon} {el.label} {pr===true?"✓":pr===false?"✗":"?"}
                    </span>);
                  })}
                </div>
              </div>
            )}

            {/* Problèmes */}
            {problemes.length>0?(
              <div style={{...card,borderLeft:"4px solid #f87171"}}>
                <div style={{...sec,color:"#b91c1c"}}>⚠ Points signalés ({problemes.length})</div>
                {problemes.map((pb,i)=>{const s=ETAT_COULEUR[pb.etat];return(
                  <div key={i} style={{borderBottom:"1px solid #f1f5f9",paddingBottom:"12px",marginBottom:"12px"}}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"8px",marginBottom:"5px"}}>
                      <div style={{fontSize:"13px"}}><span style={{fontWeight:"700"}}>{pb.piece}</span><span style={{color:"#94a3b8",margin:"0 5px"}}>·</span><span>{pb.element}</span></div>
                      <span style={{fontSize:"10px",padding:"2px 8px",borderRadius:"8px",fontWeight:"700",background:s.bg,color:s.txt,border:`1px solid ${s.bd}`,whiteSpace:"nowrap",flexShrink:0}}>{pb.etat}</span>
                    </div>
                    {pb.note&&<div style={{fontSize:"12px",color:"#475569",marginBottom:"8px"}}>{pb.note}</div>}
                    {pb.photos.length>0&&(
                      <div style={{display:"grid",gridTemplateColumns:pb.photos.length===1?"1fr":"repeat(2,1fr)",gap:"8px",marginTop:"8px"}}>
                        {pb.photos.map((ph,j)=>(
                          <div key={j} style={{position:"relative",paddingBottom:"75%",borderRadius:"10px",overflow:"hidden",border:"2px solid #fca5a5",boxShadow:"0 2px 8px rgba(0,0,0,0.1)",cursor:"pointer"}}
                            onClick={()=>{const w=window.open("","_blank");if(w){w.document.write(`<html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${ph.src}" style="max-width:100%;max-height:100vh;object-fit:contain;"/></body></html>`);w.document.close();}}}>
                            <img src={ph.src} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
                            <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.5) 0%,transparent 50%)",pointerEvents:"none"}}/>
                            <div style={{position:"absolute",bottom:"8px",right:"10px",background:"rgba(0,0,0,0.6)",color:"#fff",fontSize:"10px",padding:"2px 7px",borderRadius:"10px",fontWeight:"600",pointerEvents:"none"}}>{j+1}/{pb.photos.length}</div>
                            <div style={{position:"absolute",top:"8px",right:"8px",background:"rgba(0,0,0,0.5)",borderRadius:"50%",width:"28px",height:"28px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px",pointerEvents:"none"}}>🔍</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );})}
              </div>
            ):(
              <div style={{...card,textAlign:"center",padding:"32px 16px"}}>
                <div style={{fontSize:"32px",marginBottom:"10px"}}>✅</div>
                <div style={{fontSize:"15px",fontWeight:"700"}}>Aucun problème signalé</div>
                <div style={{fontSize:"13px",color:"#94a3b8",marginTop:"4px"}}>Tout est en bon état ou à l'usure normale.</div>
              </div>
            )}

            {/* Photos par pièce */}
            {nbPhotos > 0 && (
              <div style={card}>
                <div style={sec}>📷 Photos ({nbPhotos} au total)</div>
                {pieces.map(p => {
                  const elsAvecPhotos = getEls(p.id).filter(el => (roomData[p.id]?.[el.id]?.photos.length || 0) > 0);
                  if (elsAvecPhotos.length === 0) return null;
                  const totalPiece = elsAvecPhotos.reduce((a,el)=>a+(roomData[p.id]?.[el.id]?.photos.length||0),0);
                  return (
                    <div key={p.id} style={{marginBottom:"24px"}}>
                      {/* En-tête pièce */}
                      <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px",paddingBottom:"10px",borderBottom:"2px solid #f1f5f9"}}>
                        <span style={{fontSize:"22px"}}>{p.icon}</span>
                        <span style={{fontSize:"16px",fontWeight:"700",color:"#0f172a"}}>{p.label}</span>
                        <span style={{fontSize:"12px",color:"#94a3b8",marginLeft:"auto",background:"#f1f5f9",padding:"3px 10px",borderRadius:"10px"}}>
                          {totalPiece} photo{totalPiece>1?"s":""}
                        </span>
                      </div>
                      {/* Éléments avec photos */}
                      {elsAvecPhotos.map(el => {
                        const d = roomData[p.id]?.[el.id];
                        if (!d || !d.photos.length) return null;
                        const ec = d.etat ? ETAT_COULEUR[d.etat] : null;
                        return (
                          <div key={el.id} style={{marginBottom:"18px"}}>
                            {/* Label élément */}
                            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"10px",padding:"8px 12px",background:"#f8fafc",borderRadius:"8px",border:"1px solid #f1f5f9"}}>
                              {el.icon && <span style={{fontSize:"15px"}}>{el.icon}</span>}
                              <span style={{fontSize:"13px",fontWeight:"700",color:"#0f172a"}}>{el.label}</span>
                              {ec && (
                                <span style={{fontSize:"11px",padding:"3px 9px",borderRadius:"6px",fontWeight:"700",background:ec.bg,color:ec.txt,border:`1px solid ${ec.bd}`}}>{d.etat}</span>
                              )}
                              {d.note && (
                                <span style={{fontSize:"11px",color:"#64748b",fontStyle:"italic",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>· {d.note}</span>
                              )}
                              <span style={{fontSize:"11px",color:"#94a3b8",flexShrink:0}}>{d.photos.length} 📷</span>
                            </div>
                            {/* Grille photos grandes - même format que compteurs */}
                            <div style={{display:"grid",gridTemplateColumns:d.photos.length===1?"1fr":"repeat(2,1fr)",gap:"8px"}}>
                              {d.photos.map((ph, j) => (
                                <div key={j} style={{position:"relative",paddingBottom:"75%",borderRadius:"10px",overflow:"hidden",border:"2px solid #e2e8f0",boxShadow:"0 2px 8px rgba(0,0,0,0.1)",cursor:"pointer"}}
                                  onClick={()=>{
                                    const win=window.open("","_blank");
                                    if(win){win.document.write(`<html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${ph.src}" style="max-width:100%;max-height:100vh;object-fit:contain;"/></body></html>`);win.document.close();}
                                  }}>
                                  <img src={ph.src} alt={`${el.label} ${j+1}`}
                                    style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
                                  <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.5) 0%,transparent 50%)",pointerEvents:"none"}}/>
                                  <div style={{position:"absolute",bottom:"8px",left:"10px",right:"10px",display:"flex",justifyContent:"space-between",alignItems:"flex-end",pointerEvents:"none"}}>
                                    <span style={{color:"#fff",fontSize:"12px",fontWeight:"600",textShadow:"0 1px 3px rgba(0,0,0,0.8)"}}>{el.label}</span>
                                    <span style={{background:"rgba(0,0,0,0.6)",color:"#fff",fontSize:"10px",padding:"2px 7px",borderRadius:"10px",fontWeight:"600"}}>{j+1}/{d.photos.length}</span>
                                  </div>
                                  <div style={{position:"absolute",top:"8px",right:"8px",background:"rgba(0,0,0,0.5)",borderRadius:"50%",width:"28px",height:"28px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px",pointerEvents:"none"}}>🔍</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Détail pièces */}
            <div style={card}>
              <div style={sec}>Détail par pièce</div>
              {pieces.map(p=>{
                const pct=getPct(p.id),np=getEls(p.id).reduce((a,el)=>a+(roomData[p.id]?.[el.id]?.photos.length||0),0),nb=problemes.filter(pb=>pb.piece===p.label).length;
                // Éléments renseignés pour cette pièce
                const elsRenseignes = getEls(p.id).filter(el => {
                  const d = roomData[p.id]?.[el.id];
                  return d && (d.etat || d.presence === false);
                });
                const [expanded, setExpanded] = [false, ()=>{}]; // stateless display
                return(
                  <div key={p.id} style={{marginBottom:"12px",borderBottom:"1px solid #f1f5f9",paddingBottom:"12px"}}>
                    {/* En-tête pièce */}
                    <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px"}}>
                      <span style={{fontSize:"17px"}}>{p.icon}</span>
                      <span style={{flex:1,fontSize:"13px",fontWeight:"700",color:"#0f172a"}}>{p.label}</span>
                      {np>0&&<span style={{fontSize:"11px",color:"#64748b",flexShrink:0}}>📷{np}</span>}
                      <div style={{width:"70px",height:"5px",background:"#e2e8f0",borderRadius:"3px",overflow:"hidden",flexShrink:0}}>
                        <div style={{height:"100%",width:`${pct}%`,background:pct===100?"#10b981":"#f59e0b",borderRadius:"3px"}}/>
                      </div>
                      <span style={{fontSize:"11px",color:"#94a3b8",width:"28px",textAlign:"right",flexShrink:0}}>{pct}%</span>
                      {nb>0&&<span style={{fontSize:"10px",background:"#fee2e2",color:"#b91c1c",padding:"2px 6px",borderRadius:"6px",fontWeight:"700",flexShrink:0}}>{nb}⚠</span>}
                    </div>
                    {/* Tableau des éléments renseignés */}
                    {elsRenseignes.length > 0 && (
                      <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:"0",background:"#f8fafc",borderRadius:"8px",overflow:"hidden",border:"1px solid #f1f5f9"}}>
                        {elsRenseignes.map((el,i) => {
                          const d = roomData[p.id]?.[el.id];
                          const ec = ETAT_COULEUR[d?.etat];
                          return (
                            <div key={el.id} style={{display:"contents"}}>
                              <div style={{padding:"6px 10px",fontSize:"12px",color:"#475569",borderBottom:i<elsRenseignes.length-1?"1px solid #f1f5f9":"none",display:"flex",alignItems:"center",gap:"5px"}}>
                                {el.icon&&<span style={{fontSize:"12px"}}>{el.icon}</span>}
                                {el.label}
                                {d?.note&&<span style={{fontSize:"10px",color:"#94a3b8",fontStyle:"italic",marginLeft:"4px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>· {d.note}</span>}
                              </div>
                              <div style={{padding:"6px 10px",borderBottom:i<elsRenseignes.length-1?"1px solid #f1f5f9":"none",display:"flex",alignItems:"center",justifyContent:"flex-end"}}>
                                {d?.presence===false
                                  ? <span style={{fontSize:"10px",background:"#f1f5f9",color:"#94a3b8",padding:"2px 7px",borderRadius:"6px",fontWeight:"700"}}>Absent</span>
                                  : d?.etat
                                    ? <span style={{fontSize:"10px",padding:"2px 7px",borderRadius:"6px",fontWeight:"700",background:ec.bg,color:ec.txt,border:`1px solid ${ec.bd}`,whiteSpace:"nowrap"}}>{d.etat}</span>
                                    : <span style={{fontSize:"10px",color:"#cbd5e1"}}>—</span>
                                }
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Signatures */}
            <div style={card}>
              <div style={sec}>Signatures électroniques</div>
              <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:"12px"}}>
                {[{r:"Locataire",n:infos.locataire,s:sigLoc},{r:"Bailleur",n:infos.proprietaire,s:sigBai}].map(sg=>(
                  <div key={sg.r} style={{border:`1px solid ${sg.s?"#10b981":"#e2e8f0"}`,borderRadius:"10px",overflow:"hidden"}}>
                    <div style={{background:sg.s?"#d1fae5":"#f1f5f9",padding:"9px 13px",borderBottom:"1px solid #e2e8f0"}}>
                      <div style={{fontSize:"10px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.1em",color:sg.s?"#065f46":"#64748b"}}>{sg.r}</div>
                      <div style={{fontSize:"14px",fontWeight:"600",marginTop:"2px"}}>{sg.n||sg.r}</div>
                    </div>
                    {sg.s?<img src={sg.s} alt="sig" style={{width:"100%",height:"85px",objectFit:"contain",background:"#f8fafc",display:"block"}}/>:<div style={{height:"85px",display:"flex",alignItems:"center",justifyContent:"center",color:"#94a3b8",fontSize:"12px",fontStyle:"italic",background:"#f8fafc"}}>Non signé</div>}
                    <div style={{padding:"7px 13px",fontSize:"10px",color:"#94a3b8",background:"#f8fafc",borderTop:"1px solid #f1f5f9"}}>
                      {sg.s?`✓ Signé le ${new Date().toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"})}`:"En attente de signature"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{display:"flex",gap:"10px",paddingBottom:"32px"}}>
              <button style={{...btnP,opacity:0.7}} onClick={()=>setEtape("signatures")}>← Signatures</button>
              <button style={{...btnP,flex:"none",padding:"13px 18px"}} onClick={()=>sauvegarder()}>
                {saveMsg||"💾 Sauvegarder"}
              </button>
              <button style={btnS} onClick={()=>setShowEmail(true)}>📤 Imprimer / Envoyer / Télécharger</button>
            </div>

      {/* MODAL HISTORIQUE */}
      {showHistorique&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:9997,display:"flex",alignItems:"flex-end",justifyContent:"center",padding:"0"}}>
          <div style={{background:"#fff",borderRadius:"16px 16px 0 0",padding:"0",maxWidth:"600px",width:"100%",maxHeight:"85vh",display:"flex",flexDirection:"column",boxShadow:"0 -10px 40px rgba(0,0,0,0.2)"}}>
            {/* Header modal */}
            <div style={{padding:"20px 20px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #f1f5f9"}}>
              <div>
                <div style={{fontSize:"18px",fontWeight:"700",color:"#0f172a"}}>📋 Historique</div>
                <div style={{fontSize:"12px",color:"#94a3b8",marginTop:"2px"}}>{historique.length} état{historique.length>1?"s":""} des lieux sauvegardé{historique.length>1?"s":""}</div>
              </div>
              <button onClick={()=>setShowHistorique(false)} style={{background:"#f1f5f9",border:"none",cursor:"pointer",fontSize:"18px",color:"#64748b",width:"36px",height:"36px",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
            </div>

            {/* Liste */}
            <div style={{overflowY:"auto",flex:1,padding:"12px 20px 20px"}}>
              {historique.length===0?(
                <div style={{textAlign:"center",padding:"40px 20px",color:"#94a3b8"}}>
                  <div style={{fontSize:"36px",marginBottom:"12px"}}>📭</div>
                  <div style={{fontSize:"14px",fontWeight:"600",marginBottom:"6px"}}>Aucun état des lieux sauvegardé</div>
                  <div style={{fontSize:"12px"}}>Finalisez un état des lieux et cliquez sur "Sauvegarder"</div>
                </div>
              ):(
                historique.map((edl,i)=>(
                  <div key={edl.id} style={{border:"1px solid #e2e8f0",borderRadius:"12px",padding:"14px 16px",marginBottom:"10px",background:"#fafafa"}}>
                    {/* En-tête */}
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"8px",marginBottom:"10px"}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:"14px",fontWeight:"700",color:"#0f172a",marginBottom:"3px"}}>
                          {edl.logement?.icon} {edl.infos?.adresse||"Sans adresse"}
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:"6px",flexWrap:"wrap"}}>
                          {edl.sci&&edl.sci.id!=="autre"&&<span style={{fontSize:"11px",background:"#eff6ff",color:"#1d4ed8",padding:"2px 8px",borderRadius:"8px",fontWeight:"600"}}>{edl.sci.icon} {edl.sci.nom}</span>}
                          <span style={{fontSize:"11px",background:edl.infos?.type==="entree"?"#ecfdf5":"#fff7ed",color:edl.infos?.type==="entree"?"#065f46":"#c2410c",padding:"2px 8px",borderRadius:"8px",fontWeight:"600"}}>
                            {edl.infos?.type==="entree"?"🔑 Entrée":"🚪 Sortie"}
                          </span>
                          <span style={{fontSize:"11px",color:"#94a3b8"}}>{edl.infos?.date}</span>
                        </div>
                      </div>
                      <button onClick={()=>supprimerEdl(edl.id)}
                        style={{background:"transparent",border:"none",cursor:"pointer",color:"#ef4444",fontSize:"18px",flexShrink:0,padding:"0",lineHeight:1}}>🗑</button>
                    </div>

                    {/* Infos parties */}
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"10px"}}>
                      {[{l:"Locataire",v:edl.infos?.locataire},{l:"Bailleur",v:edl.infos?.proprietaire}].map(x=>(
                        <div key={x.l} style={{background:"#fff",border:"1px solid #f1f5f9",borderRadius:"8px",padding:"8px 10px"}}>
                          <div style={{fontSize:"9px",fontWeight:"700",textTransform:"uppercase",letterSpacing:"0.08em",color:"#94a3b8",marginBottom:"2px"}}>{x.l}</div>
                          <div style={{fontSize:"12px",fontWeight:"600",color:"#0f172a"}}>{x.v||"—"}</div>
                        </div>
                      ))}
                    </div>

                    {/* Stats */}
                    <div style={{display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",marginBottom:"10px"}}>
                      {edl.pctTotal!==undefined&&<span style={{fontSize:"11px",background:"#f1f5f9",color:"#475569",padding:"2px 8px",borderRadius:"8px",fontWeight:"600"}}>{edl.pctTotal}% complété</span>}
                      {edl.pieces?.length>0&&<span style={{fontSize:"11px",color:"#94a3b8"}}>{edl.pieces.length} pièce{edl.pieces.length>1?"s":""}</span>}
                      {edl.nbProblemes>0&&<span style={{fontSize:"11px",background:"#fee2e2",color:"#b91c1c",padding:"2px 8px",borderRadius:"8px",fontWeight:"600"}}>{edl.nbProblemes} problème{edl.nbProblemes>1?"s":""}</span>}
                      {edl.sigLoc&&edl.sigBai&&<span style={{fontSize:"11px",background:"#d1fae5",color:"#065f46",padding:"2px 8px",borderRadius:"8px",fontWeight:"600"}}>✓ Signé</span>}
                    </div>

                    {/* Pièces */}
                    {edl.pieces?.length>0&&(
                      <div style={{display:"flex",flexWrap:"wrap",gap:"4px",marginBottom:"10px"}}>
                        {edl.pieces.map(p=>(
                          <span key={p.id} style={{fontSize:"11px",background:"#f8fafc",border:"1px solid #e2e8f0",color:"#475569",padding:"2px 8px",borderRadius:"8px"}}>
                            {p.icon} {p.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Date sauvegarde + actions */}
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:"10px",borderTop:"1px solid #f1f5f9"}}>
                      <span style={{fontSize:"10px",color:"#94a3b8"}}>
                        Sauvegardé le {new Date(edl.savedAt).toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}
                      </span>
                      <div style={{display:"flex",gap:"6px"}}>
                        <button
                          onClick={()=>{
                            // Générer et télécharger un résumé HTML de cet EDL archivé
                            const html=`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>EDL — ${edl.infos?.adresse}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:0 auto;padding:24px;background:#f8fafc;}h1{font-size:22px;color:#0f172a;}table{width:100%;border-collapse:collapse;}td,th{padding:8px 12px;border:1px solid #e2e8f0;font-size:13px;}th{background:#f1f5f9;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;}</style></head><body>
                            <h1>${edl.logement?.icon||""} État des lieux — ${edl.infos?.adresse||"—"}</h1>
                            <p><strong>Type :</strong> ${edl.infos?.type==="entree"?"Entrée":"Sortie"} · <strong>Date :</strong> ${edl.infos?.date||"—"}<br>
                            <strong>Locataire :</strong> ${edl.infos?.locataire||"—"} · <strong>Bailleur :</strong> ${edl.infos?.proprietaire||"—"}</p>
                            <h2>Détail par pièce</h2>
                            ${Object.entries(edl.roomDataLight||{}).map(([pid,els])=>{
                              const piece=edl.pieces?.find(p=>p.id===pid);
                              const rows=Object.entries(els).filter(([,d])=>d.etat).map(([eid,d])=>`<tr><td>${eid}</td><td>${d.etat}</td><td>${d.note||""}</td></tr>`).join("");
                              return rows?`<h3>${piece?.icon||""} ${piece?.label||pid}</h3><table><tr><th>Élément</th><th>État</th><th>Note</th></tr>${rows}</table>`:"";
                            }).join("")}
                            <p style="color:#94a3b8;font-size:11px;">Sauvegardé le ${new Date(edl.savedAt).toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"})}</p>
                            </body></html>`;
                            const blob=new Blob([html],{type:"text/html"});
                            const url=URL.createObjectURL(blob);
                            const a=document.createElement("a");
                            a.href=url;a.download=`edl-${edl.infos?.date||"archive"}-${edl.infos?.adresse?.replace(/[^a-z0-9]/gi,"-")||"bien"}.html`;
                            a.click();URL.revokeObjectURL(url);
                          }}
                          style={{padding:"5px 12px",background:"#fff",border:"1px solid #e2e8f0",borderRadius:"6px",fontSize:"11px",cursor:"pointer",fontFamily:"inherit",fontWeight:"600",color:"#475569"}}>
                          ⬇️ Exporter
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
          </>
        )}
      </div>

      {/* MODAL EMAIL */}
      {showEmail&&<ModalEmail data={emailData} onClose={()=>setShowEmail(false)}/>}
    </div>
  );
}
