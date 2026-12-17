import {useRef} from "react";
import {toast} from "sonner";
import {uploadImage} from "@/lib/upload-image";

export function Formatting({setText,busy,setBusy}:{setText:(value:string)=>void;busy:boolean;setBusy:(v:boolean)=>void}){
  const picker=useRef<HTMLInputElement>(null);
  function insert(before:string,after="",placeholder="",replace=false){
    const area=document.querySelector("[data-studio-copy]") as HTMLTextAreaElement|null;
    if(!area)return;
    const {selectionStart:start,selectionEnd:end,value}=area;
    const chosen=replace?"":value.slice(start,end)||placeholder;
    setText(value.slice(0,start)+before+chosen+after+value.slice(end));
    requestAnimationFrame(()=>{
      area.focus();
      area.setSelectionRange(start+before.length,start+before.length+chosen.length);
    });
  }
  async function images(files:File[]){
    if(!files.length)return;
    if(files.some(f=>!/^image\/(webp|png|jpeg)$/.test(f.type)||f.size>3000000)){
      toast.error("Choose JPEG, PNG or WebP images under 3 MB each.");return;
    }
    setBusy(true);
    const blocks:string[]=[];
    try{
      for(const file of files){
        const url=await uploadImage(file);
        const alt=file.name.replace(/\.[^.]+$/,"").replace(/[^\w -]/g," ");
        blocks.push("!["+alt+"]("+encodeURI(url).replaceAll(")","%29")+")");
      }
    }catch{toast.error("An upload failed. Successfully uploaded images were inserted.");}
    finally{
      if(blocks.length)insert("\n\n"+blocks.join("\n\n")+"\n\n","","",true);
      setBusy(false);
    }
  }
  const tools=[["Heading","\n\n## ","\n","Heading"],["Bold","**","**","Bold text"],["Italic","*","*","Emphasis"],["List","\n- ","","Item"],["Link","[","](https://)","Link text"],["Code","\n\n```\n","\n```\n","Code"]];
  return <div className="tools" role="group" aria-label="Format text">
    {tools.map(([title,start,end,label])=><button key={title} type="button" disabled={busy} onClick={()=>insert(start,end,label)}>{title}</button>)}
    <button type="button" disabled={busy} onClick={()=>picker.current?.click()}>{busy?"Uploading…":"+ Images"}</button>
    <input ref={picker} hidden multiple type="file" accept="image/webp,image/jpeg,image/png" onChange={e=>{images(Array.from(e.target.files??[]));e.target.value=""}}/>
  </div>;
}
