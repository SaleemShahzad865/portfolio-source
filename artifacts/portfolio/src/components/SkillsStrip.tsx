import { useSite } from "@/hooks/useSite";
import { useState, useEffect } from "react";
import { Pause, Play } from "lucide-react";
import { useGetSkills, type SkillCategory } from "@workspace/api-client-react";
import { normalizeList } from "@/lib/normalize-list";
import { motion, useReducedMotion } from "framer-motion";

export function SkillsStrip() {
  const {values:v}=useSite();
  const { data } = useGetSkills();
  const [paused, setPaused] = useState(v.strip_mode==="paused");
  useEffect(()=>setPaused(v.strip_mode==="paused"),[v.strip_mode]);
  const reduce = useReducedMotion();
  const groups = normalizeList<SkillCategory>(data?.categories);
  // Interleave categories so the first screen shows a mix of disciplines.
  const items = groups.flatMap(({skills}) => skills.map((skill, index) => ({...skill, index})))
    .sort((a,b) => a.index - b.index);
  if (!items.length) return null;
  return (
    <div className="skills-strip" role="region" aria-label="Technical skills">
      <div className="wrap">
        <a href="/skills">Skills ↗</a>
        <div className="skills-window">
          <div className="skills-track" style={{animationDuration: Math.max(32, items.length * (Number(v.strip_speed)||4)) + "s", animationPlayState: paused ? "paused" : "running"}}>
            {[0,1].map(copy => (
              <ul key={copy} aria-hidden={copy===1}>
                {items.map((skill,i) => (
                  <li key={i}>{skill.name}
                    <motion.div aria-hidden="true" initial={{scaleX:reduce?1:0}} animate={{scaleX:1}}
                      transition={{duration: reduce?0:0.9,delay:reduce?0:0.08*(i%5)}}
                      style={{width:Math.max(0,Math.min(100,skill.level))+"%"}} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <button type="button" onClick={()=>setPaused(!paused)} aria-label={paused?"Play skills animation":"Pause skills animation"}>
          {paused?<Play/>:<Pause/>}
        </button>
      </div>
    </div>
  );
}
