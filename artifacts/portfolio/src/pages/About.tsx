import { motion } from "framer-motion";
import { Terminal } from "lucide-react";
import { useSection } from "@/hooks/useSection";

export default function About() {
  const aboutIntro = useSection("about_intro", "I am a passionate Electrical Engineer who finds beauty in the intersection of hardware and software. There is nothing quite like the feeling of designing a circuit on a screen, holding the fabricated PCB in your hands, and writing the code that brings it to life.");
  
  const aboutPhilosophyRaw = useSection("about_philosophy", "Embedded systems engineering is more than just connecting pins and writing loops. It's about constraints — power, memory, timing, and cost. It's about understanding the physics of the signals travelling across your traces, while simultaneously managing complex state machines in C/C++.\n\nI approach every project with a system-level mindset. A brilliant piece of firmware is useless if the hardware design introduces noise, and a perfect PCB layout cannot save inefficient code. My goal is always harmony between the physical board and the digital logic.");
  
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
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-8">About Me</h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl font-light">
            {aboutIntro}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[270px] md:max-w-none rounded-3xl border border-primary/40 bg-card p-2 shadow-[0_16px_45px_rgba(6,182,212,0.12)]">
          <img
            src="/precision/Saleem-Shahzad.webp"
            width={1168}
            height={1346}
            alt="Saleem Shahzad"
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
              The Philosophy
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
