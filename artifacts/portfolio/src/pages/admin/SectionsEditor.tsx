import {useEffect,useState} from "react";
import {useListProjects,useUpsertSection,type Project} from "@workspace/api-client-react";
import {Link} from "wouter";
import {toast} from "sonner";
import {useSite,groups,fields,decode,defaults,type Values} from "@/hooks/useSite";
import {useCareerTimeline} from "@/hooks/useCareerTimeline";
import {normalizeList} from "@/lib/normalize-list";
import {isPublishedProject} from "@/lib/portfolio";
import {uploadImage} from "@/lib/upload-image";

const choices:Record<string,string[][]>={
  art:[["board","3D circuit board"],["photo","Custom image"]],
  animation:[["animated","Play automatically"],["paused","Start paused"],["hidden","Hide skills strip"]],
  speed:[["6","Slow"],["4","Normal"],["2","Fast"]],
  count:[["3","3 articles"],["6","6 articles"],["9","9 articles"]],
};
const destinations:Record<string,string>={Homepage:"/",Services:"/#services",About:"/about",Skills:"/skills",Projects:"/#projects",Blog:"/#blog",Contact:"/#contact",SEO:"/"};

export default function SectionsEditor(){
  const {values,query}=useSite();
  const timeline=useCareerTimeline();
  const work=useListProjects();
  const projects=normalizeList<Project>(work.data).filter(isPublishedProject);
  const upsert=useUpsertSection();
  const [tab,setTab]=useState<keyof typeof groups>("Homepage");
  const [pending,setPending]=useState<Values>({});
  const [busy,setBusy]=useState(false);
  const [uploading,setUploading]=useState("");
  const keys=Object.keys(pending);
  useEffect(()=>{
    if(!keys.length)return;
    const leave=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};
    const navigate=(e:MouseEvent)=>{
      const link=(e.target as Element)?.closest("a");
      if(link && !link.target && !e.ctrlKey && !e.metaKey && !window.confirm("Leave without saving your changes?")){
        e.preventDefault();e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload",leave);
    document.addEventListener("click",navigate,true);
    return ()=>{window.removeEventListener("beforeunload",leave);document.removeEventListener("click",navigate,true)};
  },[keys.length]);
  if(query.isLoading)return <p>Loading content…</p>;
  if(query.isError)return <button className="tool" onClick={()=>query.refetch()}>Retry loading content</button>;
  function change(key:string,value:string){
    setPending(old=>{
      const copy={...old,[key]:value};
      if(value===values[key])delete copy[key];
      return copy;
    });
  }
  async function save(){
    for(const key of keys){
      const value=pending[key].trim(),[label,,type]=fields[key];
      if(!value || (type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
        (type==="url"&&!/^https:\/\/[^\s/]+/.test(value)) ||
        (type==="image"&&!/^(?:\/(?!\/)|https:\/\/)[^\s]+$/.test(value)) ||
        (type==="list"&&decode<string[][]>(value,[]).some(row=>row.some(x=>!x.trim()))) ||
        (type==="timeline"&&decode<{role:string;period:string}[]>(value,[]).some(row=>!row.role.trim()||!row.period.trim()))){
        toast.error("Check "+label+" before saving.");return;
      }
    }
    setBusy(true);
    const saved:string[]=[];
    try{
      for(const key of keys){
        await upsert.mutateAsync({key,data:{value:pending[key].trim()}});
        saved.push(key);
      }
      toast.success("Website updated");
    }catch{toast.error("Saved "+saved.length+" of "+keys.length+". Please retry remaining changes.");}
    finally{
      await query.refetch();
      setPending(old=>Object.fromEntries(Object.entries(old).filter(([key])=>!saved.includes(key))));
      setBusy(false);
    }
  }
  async function upload(key:string,file:File){
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>3000000){toast.error("Choose a JPEG, PNG or WebP under 3 MB.");return;}
    setUploading(key);
    try{change(key,await uploadImage(file));toast.success("Image uploaded. Save to publish it.");}
    catch{toast.error("Upload failed. Try a smaller image.");}finally{setUploading("");}
  }
  function field(key:string){
    const [label,,type]=fields[key];
    const value=pending[key]??values[key];
    const set=(v:string)=>change(key,v);
    if(type==="projects"){
      const selected=decode<number[]>(value,[]);
      return <div className="wide" key={key}><h2>{label}</h2><p className="hint">Select projects in display order. Clear the selection to use the first six public projects.</p>
        {work.isLoading?"Loading…":work.isError?"Unable to load projects":projects.map(p=><label key={p.id} className="settings-row">
          <input type="checkbox" checked={selected.includes(p.id)} onChange={e=>set(JSON.stringify(e.target.checked?[...selected,p.id]:selected.filter(id=>id!==p.id)))}/> {selected.includes(p.id)?(selected.indexOf(p.id)+1)+". ":""}{p.title}
        </label>)}
        <button type="button" className="tool" onClick={()=>set("[]")}>Use automatic selection</button>
      </div>;
    }
    if(type==="list"||type==="timeline"){
      const service=type==="list";
      const rows=service?decode<string[][]>(value,[]).map(([role,desc])=>({role,desc,period:""})):
        (pending[key]===undefined?timeline:decode<typeof timeline>(value,[]));
      const write=(next:typeof rows)=>set(JSON.stringify(service?next.map(r=>[r.role,r.desc]):next));
      return <div key={key} className="wide"><h2>{label}</h2>
        <p className="hint">{service?"The inquiry form uses these service names too.":"Entries are displayed on the homepage by start year, newest first."}</p>
        {rows.map((row,i)=><div className="settings-row" key={i}>
          <div className="field-grid">
            {(["role","period","desc"] as const).filter(k=>!service||k!=="period").map(k=>{
              const input={value:row[k]??"",onChange:(e:{target:{value:string}})=>write(rows.map((r,j)=>j===i?{...r,[k]:e.target.value}:r))};
              return <label key={k} className={service||k==="desc"?"wide":""}>{k==="desc"?"Description":k==="period"?"Period":service?"Service":"Role"}
                {k==="desc"?<textarea {...input}/>:<input {...input}/>}</label>;
            })}
          </div>
          <div className="actions-row mt-3">
            {service&&i>0&&<button className="tool" onClick={()=>{const next=[...rows];[next[i-1],next[i]]=[next[i],next[i-1]];write(next)}}>Move up</button>}
            <button className="tool" disabled={service&&rows.length===1} onClick={()=>write(rows.filter((_,j)=>j!==i))}>Remove</button>
          </div>
        </div>)}
        <button className="tool" onClick={()=>write([...rows,{role:"",desc:"",period:""}])}>+ Add {service?"service":"role"}</button>
      </div>;
    }
    const input={value,onChange:(e:{target:{value:string}})=>set(e.target.value)};
    if(type==="image")return <div key={key} className="wide">
      <label>{label}<input {...input}/></label>
      {/^\/(?!\/)|^https:\/\//.test(value)&&<img src={value} alt={label}/>}
      <div className="actions-row"><label className="tool">{uploading===key?"Uploading…":"Upload image"}<input type="file" style={{display:"none"}} accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)upload(key,f);e.target.value=""}}/></label>
      <button className="tool" onClick={()=>set(defaults[key])}>Restore original</button></div></div>;
    return <label key={key} className={type==="long"?"wide":""}>{label}
      {choices[type]?<select {...input}>{choices[type].map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>:
        type==="long"?<textarea {...input} rows={key==="about_philosophy"?8:3}/>:<input type={type||"text"} {...input}/>}
    </label>;
  }
  return <>
    <div className="studio-title"><div><h1>Site editor</h1><p>Changes go live when you save.</p></div><a className="tool" href={destinations[tab]} target="_blank" rel="noreferrer">View live page ↗</a></div>
    <div className="tabs">{(Object.keys(groups) as (keyof typeof groups)[]).map(group=><button key={group} className="tool" aria-pressed={tab===group} onClick={()=>setTab(group)}>{group}{Object.keys(groups[group]).some(k=>k in pending)?" •":""}</button>)}</div>
    <fieldset className="editor-panel min-w-0" disabled={busy||!!uploading}>
      <h2>{tab}</h2>
      {tab==="Contact"&&<p className="hint">These details are public. Changing the display email does not change your message delivery settings.</p>}
      {tab==="SEO"&&<p className="hint">Updates the browser title and description after the page loads. Some social crawlers use the static HTML instead.</p>}
      {tab==="Skills"&&<Link className="more" href="/admin/skills">Edit skill names and levels →</Link>}
      <div className="field-grid mt-5">{Object.keys(groups[tab]).map(field)}</div>
    </fieldset>
    <div className="settings-bar"><span>{keys.length?keys.length+" unsaved fields across all tabs":"All changes saved"}</span>
      <button className="tool" disabled={!keys.length||busy||!!uploading} onClick={()=>setPending({})}>Discard changes</button>
      <button className="primary" disabled={!keys.length||busy||!!uploading} onClick={save}>{busy?"Saving…":"Save changes"}</button>
    </div>
  </>;
}
