import { useListPosts,useListProjects,useGetSkills,useListContactMessages,getListContactMessagesQueryKey,getListPostsQueryKey,type ContactMessage,type Project,type Post } from "@workspace/api-client-react";
import { Link } from "wouter";
import { normalizeList } from "@/lib/normalize-list";
import { isPublishedProject } from "@/lib/portfolio";
import { ArrowUpRight, Plus } from "lucide-react";

export default function Dashboard(){
  const blog=useListPosts({includeUnpublished:true},{query:{queryKey:getListPostsQueryKey({includeUnpublished:true})}});
  const work=useListProjects();
  const skills=useGetSkills();
  const inbox=useListContactMessages({unreadOnly:false},{query:{queryKey:getListContactMessagesQueryKey({unreadOnly:false})}});
  const messages=normalizeList<ContactMessage>(inbox.data);
  const posts=normalizeList<Post>(blog.data);
  const projects=normalizeList<Project>(work.data).filter(isPublishedProject);
  const drafts=posts.filter(p=>!p.isPublished);
  const stats=[
    {name:"Public projects",n:projects.length,path:"projects",q:work},
    {name:"Published posts",n:posts.length-drafts.length,path:"posts",q:blog},
    {name:"Skills",n:skills.data?.categories?.reduce((n,c)=>n+c.skills.length,0)??0,path:"skills",q:skills},
    {name:"Unread inquiries",n:messages.filter(m=>!m.isRead).length,path:"messages",q:inbox},
  ];
  return <>
    <div className="studio-title"><div><h1>Portfolio overview</h1><p>Manage your work, writing and client inquiries.</p></div>
      <Link className="primary" href="/admin/projects/new"><Plus size={16}/> New project</Link></div>
    <div className="metrics">{stats.map(({name,n,path,q})=><Link key={name} href={"/admin/"+path}>
      <span>{name}<ArrowUpRight size={17}/></span><strong>{q.isError?"Unavailable":q.isLoading?"…":n}</strong>
    </Link>)}</div>
    <div className="desk">
      <section><h2>Recent inquiries</h2>
        {inbox.isError?<p>Unable to load inquiries.</p>:inbox.isLoading?<p>Loading…</p>:!messages.length?<p>No inquiries yet.</p>:
          messages.slice(0,5).map(m=><Link className="studio-row" key={m.id} href={"/admin/messages?message="+m.id}><div><b>{m.name}</b><p>{m.subject}</p></div><small>{m.isRead?"Read":"Unread"}</small></Link>)}
        <Link className="more" href="/admin/messages">Open inbox →</Link>
      </section>
      <section><h2>Writing desk</h2>
        {blog.isError?<p>Unable to load posts.</p>:blog.isLoading?<p>Loading…</p>:drafts.length?drafts.slice(0,4).map(p=><Link className="studio-row" key={p.id} href={"/admin/posts/"+p.id}><b>{p.title}</b><small>Draft</small></Link>):<p>No unfinished drafts.</p>}
        <Link className="more" href="/admin/posts/new">Write a post →</Link>
      </section>
      <section><h2>Website content</h2><p>Edit the homepage, services, portrait, timeline, contact links and search description.</p><Link className="more" href="/admin/sections">Open site editor →</Link></section>
      <section><h2>Project library</h2>{projects.slice(0,4).map(p=><Link key={p.id} className="studio-row" href={"/admin/projects/"+p.id}><b>{p.title}</b><small>Edit</small></Link>)}<Link className="more" href="/admin/projects">All projects →</Link></section>
    </div>
  </>;
}
