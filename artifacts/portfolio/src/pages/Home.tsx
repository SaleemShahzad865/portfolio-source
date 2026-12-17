import { SkillsStrip } from "@/components/SkillsStrip";
import { useCareerTimeline } from "@/hooks/useCareerTimeline";
import { useEffect, useState, type FormEvent, type CSSProperties } from "react";
import { useListProjects, useListPosts, type Project } from "@workspace/api-client-react";
import { useSection } from "@/hooks/useSection";
import { useSectionJson } from "@/hooks/useSectionJson";
import { normalizeList } from "@/lib/normalize-list";
import { imageProps, isPublishedProject } from "@/lib/portfolio";

const profile={
 name:'Saleem Shahzad',role:'Embedded Systems & Hardware Design Engineer',
 intro:'Transforming complex concepts into production-ready PCBs, resilient firmware, and scalable IoT hardware.',
 bio:'I’m Saleem, an electrical engineer working with startups and enterprise teams to turn product requirements into hardware they can build, test and maintain. I work across the board and firmware, so decisions about power, connectivity and cost stay connected from the first schematic through production.',
 email:'',LinkedIn:'',GitHub:'',cv:'',
 services:[
 ['PCB Design & Layout','High-speed multilayer routing, RF and mixed-signal design, and DFM/DFA reviews in Altium Designer and KiCad.'],
 ['Embedded Firmware','Bare-metal C/C++, FreeRTOS and Zephyr. Custom drivers for ARM Cortex-M, STM32 and ESP32.'],
 ['IoT & Wireless Systems','BLE, Wi-Fi, LoRaWAN and MQTT integration, edge computing and battery optimization.'],
 ['Prototyping & Bring-Up','Schematic capture, BOM optimization, bench debugging and EMC/EMI compliance preparation.']],
}
const icons=['M3 3H21V21H3ZM8 8H16V16H8ZM3 8H8M16 16H21M12 3V8M12 16V21','M7 6L1 12 7 18M17 6L23 12 17 18M14 3L10 21','M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M11 20H13','M1 12H6L10 3 14 21 18 12H23']

function Board(){
  const pieces: React.ReactNode[] = [];
  function part(x:number,y:number,w:number,h:number,z:number,background:string,label="",pins=false){
    pieces.push(<div className="part" key={x+":"+y} style={{left:x+"%",top:y+"%",width:w+"%",height:h+"%","--z":z+"cqw",background} as CSSProperties}>
      {label}
      <i style={{position:"absolute",inset:"100% 0 auto",height:"var(--z)",transformOrigin:"top",transform:"rotateX(-90deg)",background:pins?"repeating-linear-gradient(90deg,#181d23 0 5%,#ccc 5% 8%)":"#26313b"}}/>
      <i style={{position:"absolute",inset:"0 auto 0 100%",width:"var(--z)",transformOrigin:"left",transform:"rotateY(90deg)",background:"#414b52"}}/>
      <i style={{position:"absolute",inset:"0 100% 0 auto",width:"var(--z)",transformOrigin:"right",transform:"rotateY(-90deg)",background:"#18222b"}}/>
    </div>);
  }
  for(const x of [5,95])for(const y of [7,93])pieces.push(<i className="hole" key={x+":"+y} style={{left:x+"%",top:y+"%"}}/>);
  for(let i=0;i<16;i++)part(17+i*4.2,94,2.6,6,.2,"#efbb66");
  for(let i=0;i<9;i++)for(const y of [11,77])part(22+i*4,y,2,5,1.2,"linear-gradient(#ddd 22%,#96775a 22% 78%,#ccc 78%)");
  part(31,29,27,37,3,"#171e26","SS • 01",true);
  part(9,35,13,18,2,"#202830","U2",true);
  part(1,62,16,17,5,"linear-gradient(110deg,#7e909e,#fff,#89959f)");
  part(66,18,24,41,4,"linear-gradient(130deg,#566876,#bccbd1,#63737e)","RF");
  for(let i=0;i<6;i++)part(64+i*5,72,3,5,4,"#eeb65e");
  return <div className="stage" aria-hidden="true"><div className="pcb">{pieces}</div></div>;
}

function Inquiry({email}:{email:string}){
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy)return;
    const form=event.currentTarget;
    const data=new FormData(form);
    const message=[data.get("message"),data.get("organization") && "Company: "+data.get("organization"),data.get("budget") && "Budget / timeline: "+data.get("budget")].filter(Boolean).join("\n");
    setBusy(true);
    setStatus("");
    try{
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        name:data.get("name"), email:data.get("email"), subject:"Project inquiry – "+data.get("type"), message, company:""
      })});
      if(!response.ok || !(await response.json()).ok)throw new Error();
      form.reset();
      setStatus("Thank you. Your inquiry was sent.");
    }catch{setStatus("Unable to send. Please email "+email);}
    finally{setBusy(false);}
  }
  return <form className="card grid two" id="inquiry" onSubmit={submit}>
    <label>Name *<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
    <label>Email *<input type="email" name="email" autoComplete="email" required maxLength={250}/></label>
    <label>Company<input name="organization" maxLength={150}/></label>
    <label>Project type *<select name="type" required defaultValue=""><option value="">Select a service</option>{profile.services.map(([title])=><option key={title}>{title}</option>)}<option>Other</option></select></label>
    <label className="wide">Budget / Timeline<input name="budget" maxLength={150}/></label>
    <label className="wide">Message *<textarea name="message" required minLength={10} maxLength={4600}/></label>
    <button disabled={busy} className="btn wide">{busy?"Sending…":"Send inquiry ↗"}</button>
    <output className="wide" aria-live="polite">{status}</output>
  </form>;
}

export default function Home(){
  const name=useSection("home_name",profile.name).replace(/\s+/g," ");
  const role=useSection("home_role",profile.role).replace("Electrical Engineer — Embedded Systems",profile.role);
  const entries = useCareerTimeline();
  const bio=useSection("about_intro",profile.bio);
  const email=useSection("contact_email","saleemwork123@gmail.com");
  const linkedin=useSection("contact_linkedin","https://linkedin.com/in/saleemshahzad");
  const defaultOffer = "I turn ESP32 breadboard prototypes into custom PCBs. You get the schematic, board layout, bill of materials and Gerber files for fabrication.";
  const savedOffer = useSection("home_tagline", defaultOffer);
  const homeTagline = savedOffer === "I specialize in turning complex ideas into robust, production-ready hardware. From intricate PCB designs to scalable IoT solutions with advanced microcontrollers." ? defaultOffer : savedOffer;
  const {data,isLoading,isError}=useListProjects();
  const ids=useSectionJson<number[]>("home_featured_projects",[]);
  const posts = useListPosts();
  // The project and article grids change the vertical position of the form.
  useEffect(() => {
    if (isLoading || posts.isLoading || window.location.hash !== "#contact") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("contact")?.scrollIntoView({behavior:"instant"});
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoading, posts.isLoading]);
  const latest = normalizeList(posts.data).filter(post => post.slug && post.publishedAt)
    .sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0,3);
  const list=normalizeList<Project>(data).filter(isPublishedProject).sort((a,b)=>a.sortOrder-b.sortOrder);
  const selected=ids.flatMap(id=>list.filter(p=>p.id===id));
  const projects=selected.length?selected:list.slice(0,6);
  const [filter,setFilter]=useState("All");
  const filters=["All",...new Set(projects.map(p=>p.category))];
  return <>
    <div className="hero">
      <div className="art"/><Board/>
      <div className="wrap lead">
        <div className="label">Electrical Engineer</div>
        <h1>{name}<span className="sr"> — </span><strong>{role}</strong></h1>
        <p>{homeTagline}</p>
        <div className="actions"><a className="btn" href="#projects">Explore Projects ↓</a><a className="edge" href="#contact">Start a Project ↗</a></div>
      </div>
      <div className="signal" aria-hidden="true"><svg viewBox="0 0 300 48"><path d="M0 24H60V7H97V39H134V7H171V39H208V24H300"/></svg>CH 01 &nbsp; / &nbsp; 3.3 V</div>
    </div>
    <SkillsStrip />
    <section id="services"><div className="wrap">
      <div className="label">Expertise</div><h2>Core capabilities</h2>
      <div className="grid">{profile.services.map(([title,description],i)=><div className="card" key={title}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[i]}/></svg><h3>{title}</h3><p>{description}</p>
      </div>)}</div>
    </div></section>
    <section id="projects"><div className="wrap">
      <div className="label">Portfolio</div><h2>Featured projects</h2>
      <div className="actions" id="filters">{filters.map(key=><button key={key} className={filter===key?"active":""} aria-pressed={key===filter} onClick={()=>setFilter(key)}>{key==="pcb"?"PCB":key}</button>)}</div>
      {isLoading?<p>Loading projects…</p>:isError?<p>Projects are temporarily unavailable.</p>:null}
      <div className="grid two">{projects.filter(p=>filter==="All"||filter===p.category).map(p=>
        <a className="card project" href={"/projects/"+p.id} key={p.id}>
          <img src={p.image} alt={p.title} {...imageProps(p.image)} sizes="(max-width:700px) 89vw, (max-width:1300px) 44vw, 576px"/>
          <div className="pad"><div className="label">{p.category}</div><h3>{p.title}</h3>
            {p.tags.map(tag=><small key={tag}>{tag}</small>)}<p>{p.description}</p><span>View Project ↗</span>
          </div>
        </a>)}</div>
      <div className="actions"><a className="edge" href="/projects">All projects ↗</a></div>
    </div></section>
    <section id="blog"><div className="wrap">
      <div className="label">Blog</div><h2>Latest articles</h2>
      {posts.isLoading ? <p>Loading articles…</p> : posts.isError ? <p>Articles are temporarily unavailable.</p> :
        !latest.length ? <p>No articles published yet.</p> :
        <div className="article-grid">{latest.map(post => (
          <a className="card project" key={post.slug} href={"/blog/"+post.slug}>
            {post.coverImage && <img src={post.coverImage} alt="" {...imageProps(post.coverImage)} />}
            <div className="pad">
              <time dateTime={post.publishedAt}>{post.publishedAt.slice(0,10)}</time>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <span>Read article ↗</span>
            </div>
          </a>
        ))}</div>}
      <div className="actions"><a className="edge" href="/blog">View all articles ↗</a></div>
    </div></section>
    <section id="about"><div className="wrap grid two">
      <div><div className="label">About</div><h2>{name}</h2><p>{bio}</p><a className="edge" href="/about">More about me ↗</a></div>
      <div className="career">
        <h3 className="label">Career timeline</h3>
        {entries.length ? <ol>
          {entries.map(({role,period,desc},index) => (
            <li key={role + period + index}>
              <span>{period.replace(/\s*[-–]\s*/g, " – ")}</span>
              <h4>{role.replace(/(\w)\(/g, "$1 (")}</h4>
              {desc && <p>{desc}</p>}
            </li>
          ))}
        </ol> : <a href="/about">View career timeline ↗</a>}
      </div>
    </div></section>
    <section id="contact"><div className="wrap grid two">
      <div><div className="label">Contact</div><h2>Start a project</h2><p>Share your hardware requirements, constraints and target dates. I’ll follow up by email.</p>
      <div className="actions" id="links"><a href={"mailto:"+email}>{email} ↗</a><a href="https://github.com/SaleemShahzad865">GitHub ↗</a>{linkedin.startsWith("https://")&&<a href={linkedin}>LinkedIn ↗</a>}</div></div>
      <Inquiry email={email}/>
    </div></section>
  </>;
}
