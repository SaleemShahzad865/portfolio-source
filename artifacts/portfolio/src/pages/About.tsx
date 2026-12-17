import { useSite } from "@/hooks/useSite";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";


export default function About() {
  const {values:v}=useSite();
  const {about_intro:aboutIntro,about_philosophy:aboutPhilosophyRaw}=v;
  const philosophyParagraphs = aboutPhilosophyRaw.split("\n\n").filter(p => p.trim() !== "");

  return (
    <div className="container mx-auto px-4 py-24 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-20 grid items-center gap-9 md:grid-cols-[1fr_30%] md:gap-14"
      >
        <div>
          <div className="flex items-center gap-3 text-primary font-mono mb-6 text-sm tracking-wider uppercase">
            <Terminal className="w-4 h-4" />
            <span>System.whoami()</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-8">{v.about_title}</h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl font-light">
            {aboutIntro}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[270px] md:max-w-none rounded-3xl border border-primary/40 bg-card p-2 shadow-[0_16px_45px_rgba(6,182,212,0.12)]">
          <img
            src={v.about_portrait}
            width={1168}
            height={1346}
            alt={v.home_name}
            fetchPriority="high"
            decoding="async"
            className="block w-full h-auto rounded-2xl"
          />
        </div>
      </motion.div>

      <div className="space-y-24">
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid md:grid-cols-12 gap-8 md:gap-16"
        >
          <div className="md:col-span-4">
            <h2 className="text-2xl font-display font-bold sticky top-24 text-foreground/90">
              {v.philosophy_title}
            </h2>
          </div>
          <div className="md:col-span-8 prose prose-lg dark:prose-invert max-w-none text-muted-foreground font-light">
            {philosophyParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
