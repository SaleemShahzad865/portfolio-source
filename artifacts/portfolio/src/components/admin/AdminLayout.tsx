import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { LogOut, LayoutDashboard, FileText, Cpu, PanelsTopLeft, Activity, Inbox, ExternalLink, CircuitBoard } from "lucide-react";
import "./studio.css";

const nav = [
  {href:"/admin", label:"Overview", icon:LayoutDashboard},
  {href:"/admin/sections", label:"Site editor", icon:PanelsTopLeft},
  {href:"/admin/projects", label:"Projects", icon:Cpu},
  {href:"/admin/posts", label:"Blog", icon:FileText},
  {href:"/admin/skills", label:"Skills", icon:Activity},
  {href:"/admin/messages", label:"Inbox", icon:Inbox},
];

export function AdminLayout({children}:{children:ReactNode}) {
  const [path]=useLocation();
  const {logout}=useAuth();
  const current=nav.find(item=>path===item.href || (item.href!=="/admin" && path.startsWith(item.href+"/")));
  return <div className="studio dark">
    <aside>
      <Link href="/admin" className="studio-logo"><CircuitBoard/>Portfolio studio</Link>
      <nav aria-label="Admin navigation">{nav.map(item=>
        <Link key={item.href} href={item.href} aria-current={current===item?"page":undefined}>
          <item.icon size={17}/>{item.label}
        </Link>)}</nav>
      <button className="signout" onClick={()=>logout()}><LogOut size={16}/> Sign out</button>
    </aside>
    <div className="studio-body">
      <header><span>Saleem Shahzad <i>/</i> {current?.label}</span>
        <a href="/" target="_blank" rel="noreferrer">View site <ExternalLink size={15}/></a>
      </header>
      <main>{children}</main>
    </div>
  </div>;
}
