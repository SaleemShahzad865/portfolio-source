import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "wouter";
import "../../precision.css";

const links = [["Home","/"],["Services","/#services"],["Projects","/projects"],["About","/about"],["Skills","/skills"],["Blog","/blog"]];

export function Layout({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const readingPage = /^\/(projects|blog)(\/|$)/.test(path);
  const [open,setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0,0);
  }, [path]);
  return <div className="site dark" id="home">
    <header className="precision" onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
      <div className="wrap bar">
        <a className="brand" href="/"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 36 11V29L20 38 4 29V11Z M28 15 20 10 12 15 28 25 20 30 12 25"/></svg>Saleem Shahzad</a>
        <nav id="nav" className={open?"open":""}>{links.map(([label,url])=><a key={url} href={url} onClick={()=>setOpen(false)} className={path===url?"selected":""}>{label}</a>)}</nav>
        <a className="edge" href={path==="/"?"#contact":"/contact"} onClick={()=>setOpen(false)}>Let’s talk ↗</a>
        <button id="menu" aria-controls="nav" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"×":"☰"}</button>
      </div>
    </header>
    <main className={path==="/"?"precision":readingPage?"inner reading-page":"inner"}>{children}</main>
    <footer className="precision"><div className="wrap bar"><span>© {new Date().getFullYear()} Saleem Shahzad</span>
      <div className="footlinks"><a href="https://github.com/SaleemShahzad865">GitHub</a><a href="mailto:saleemwork123@gmail.com">Email</a><a href="#home">Back to top ↑</a></div>
    </div></footer>
  </div>;
}
