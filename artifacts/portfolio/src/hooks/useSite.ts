import {useListSections} from "@workspace/api-client-react";
import {normalizeList} from "@/lib/normalize-list";

export const groups = {
  Homepage: {
    home_name:["Name","Saleem Shahzad"],
    eyebrow:["Professional title","Electrical Engineer"],
    home_role:["Headline","Embedded Systems & Hardware Design Engineer"],
    home_tagline:["Introduction","I turn ESP32 breadboard prototypes into custom PCBs. You get the schematic, board layout, bill of materials and Gerber files for fabrication.","long"],
    explore_label:["Projects button","Explore Projects ↓"],
    inquiry_label:["Inquiry button","Start a Project ↗"],
    hero_art:["Hero artwork","board","art"],
    custom_hero:["Custom artwork","/precision/hero.webp","image"],
    strip_mode:["Skills animation","animated","animation"],
    strip_speed:["Scrolling speed","4","speed"],
  },
  Services:{
    services_title:["Section heading","Core capabilities"],
    service_cards:["Service cards","[[\"PCB Design & Layout\", \"High-speed multilayer routing, RF and mixed-signal design, and DFM/DFA reviews in Altium Designer and KiCad.\"], [\"Embedded Firmware\", \"Bare-metal C/C++, FreeRTOS and Zephyr. Custom drivers for ARM Cortex-M, STM32 and ESP32.\"], [\"IoT & Wireless Systems\", \"BLE, Wi-Fi, LoRaWAN and MQTT integration, edge computing and battery optimization.\"], [\"Prototyping & Bring-Up\", \"Schematic capture, BOM optimization, bench debugging and EMC/EMI compliance preparation.\"]]","list"],
  },
  Projects:{
    work_title:["Homepage heading","Featured projects"],
    projects_title:["Projects page heading","Hardware & Systems"],
    projects_summary:["Introduction","A selection of projects showcasing expertise across schematic design, PCB layout, and firmware engineering.","long"],
    home_featured_projects:["Featured projects","[]","projects"],
  },
  Blog:{
    posts_title:["Homepage heading","Latest articles"],
    article_count:["Latest articles to display","3","count"],
    blog_title:["Blog heading","Engineering Log"],
    blog_summary:["Introduction","Deep dives into hardware design, firmware optimization, and the realities of building embedded systems.","long"],
  },
  About:{
    about_title:["Page heading","About Me"],
    about_portrait:["Portrait","/precision/Saleem-Shahzad.webp","image"],
    about_intro:["Biography on both pages","I\u2019m Saleem, an electrical engineer working with startups and enterprise teams to turn product requirements into hardware they can build, test and maintain. I work across the board and firmware, so decisions about power, connectivity and cost stay connected from the first schematic through production.","long"],
    philosophy_title:["Philosophy heading","The Philosophy"],
    about_philosophy:["Philosophy","Embedded systems engineering is more than just connecting pins and writing loops. It's about constraints — power, memory, timing, and cost. It's about understanding the physics of the signals travelling across your traces, while simultaneously managing complex state machines in C/C++.\n\nI approach every project with a system-level mindset. A brilliant piece of firmware is useless if the hardware design introduces noise, and a perfect PCB layout cannot save inefficient code. My goal is always harmony between the physical board and the digital logic.","long"],
    timeline_title:["Homepage timeline heading","Career timeline"],
    about_timeline:["Career entries","[]","timeline"],
  },
  Skills:{
    skills_title:["Skills page heading","Technical Skills"],
    skills_summary:["Introduction","The tools, languages, and protocols I use to architect robust hardware and firmware systems.","long"],
  },
  Contact:{
    contact_title:["Form heading","Start a project"],
    contact_intro:["Introduction","Share your hardware requirements, constraints and target dates. I’ll follow up by email.","long"],
    contact_email:["Displayed email","saleemwork123@gmail.com","email"],
    contact_location:["Location","Pakistan · UTC+5"],
    contact_github:["GitHub","https://github.com/SaleemShahzad865","url"],
    contact_linkedin:["LinkedIn","https://linkedin.com/in/saleemshahzad","url"],
    talk_label:["Navigation button","Let’s talk ↗"],
    send_label:["Submit button","Send inquiry ↗"],
  },
  SEO:{
    site_title:["Browser title","Saleem Shahzad | Custom PCB Design & ESP32 Firmware"],
    site_summary:["Meta description","Hire Saleem Shahzad for custom PCB design, ESP32 firmware and IoT prototypes. Get schematics, board layouts, Gerber files and a bill of materials.","long"],
  },
};
export type Values = Record<string,string>;
export const fields:Record<string,string[]> = Object.assign({}, ...Object.values(groups));
export const defaults:Values = Object.fromEntries(Object.entries(fields).map(([key,f])=>[key,f[1]]));
export function decode<T>(value:string,fallback:T):T {
  try {const result=JSON.parse(value);return Array.isArray(result)?result as T:fallback;} catch{return fallback;}
}
export function useSite(){
  const query=useListSections();
  const values={...defaults};
  for(const {key,value} of normalizeList<{key:string;value:string}>(query.data)){
    if(Object.prototype.hasOwnProperty.call(defaults,key) && value?.trim()) values[key]=value;
  }
  if(values.home_role==="Electrical Engineer — Embedded Systems") values.home_role=defaults.home_role;
  if(values.home_tagline.startsWith("I specialize in turning complex ideas into robust, production-ready hardware. From intricate PCB designs to scalable IoT solutions with advanced microcontrollers." ) && values.home_tagline.endsWith("advanced microcontrollers.")) values.home_tagline=defaults.home_tagline;
  if(values.contact_location==="San Francisco, CA") values.contact_location=defaults.contact_location;
  if(/^https:\/\/github.com\/saleemshahzad\/?$/i.test(values.contact_github)) values.contact_github=defaults.contact_github;
  for(const key of ["contact_github","contact_linkedin"]) if(!/^https:\/\//i.test(values[key]))values[key]=defaults[key];
  for(const key of ["custom_hero","about_portrait"]) if(!/^(?:\/(?!\/)|https:\/\/)/.test(values[key]))values[key]=defaults[key];
  return {values,query};
}
