import { useSectionJson } from "./useSectionJson";

type Entry = {role: string; period: string; desc: string; active?: boolean};

// Only replace the original wording so future edits in the dashboard take precedence.
const revisions = new Map([
  ["I am currently working as Research Engineer at Blue Surge (Pvt) Limited.", "I research applications of artificial intelligence in embedded systems at Blue Surge (Pvt) Limited."],
  ["I worked on LoRa WAN Technologies and SOS and PA Devices in capital smart city.", "I worked on LoRaWAN connectivity, SOS alert devices and public address systems for Capital Smart City."],
  ["I do Embedded Engineering freelance work at Fiverr.", "I help clients on Fiverr turn prototypes into custom PCBs and develop firmware for embedded devices."],
]);

const startYear = (period: string) => Number(period.match(/\d{4}/)?.[0] || 0);

export function useCareerTimeline() {
  const items = useSectionJson<Entry[]>("about_timeline", []);
  if (!Array.isArray(items)) return [];
  return items.filter(item => item?.role && item.period)
    .map(item => ({
      ...item,
      role: item.role.replace(/(\w)\(/g, "$1 ("),
      period: item.period.replace(/\s*[-–]\s*/g, " – "),
      desc: revisions.get(item.desc?.trim()) ?? item.desc,
    }))
    .sort((a,b) => startYear(b.period) - startYear(a.period));
}
