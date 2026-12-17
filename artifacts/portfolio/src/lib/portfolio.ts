export function isPublishedProject(project: {title: string; description: string}) {
  return !/^Demo .+ Project \d+$/i.test(project.title.trim()) &&
    !project.description.includes("Demo project entry used to populate the portfolio");
}

export function hasSource(link?: string | null) {
  if (!link) return false;
  try {
    const url = new URL(link);
    return url.protocol === "https:" && !/(^|\.)example\.(com|org|net)$/i.test(url.hostname);
  } catch {
    return false;
  }
}

export function imageProps(src?: string | null, layout: "card" | "portrait" | "wide" = "card") {
  const priority = layout !== "card";
  const defaults = {
    loading: priority ? "eager" as const : "lazy" as const,
    fetchPriority: priority ? "high" as const : "auto" as const,
    decoding: "async" as const,
  };
  if (!src || !/^\/(uploads|images)\/[^?]+\.(png|jpe?g|webp)$/i.test(src) || !import.meta.env.PROD) return defaults;
  const widths = layout === "portrait" ? [320, 480, 640] :
    layout === "wide" ? [480, 800, 1200, 1600] : [320, 480, 640, 800];
  return {
    ...defaults,
    sizes: layout === "portrait" ? "(min-width: 960px) 450px, 90vw" :
      layout === "wide" ? "(min-width: 1152px) 1120px, 95vw" :
      "(min-width: 1280px) 410px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 94vw",
    srcSet: widths.map(width => "/_vercel/image?url=" + encodeURIComponent(src) + "&w=" + width + "&q=80 " + width + "w").join(", "),
    onError: (event: {currentTarget: HTMLImageElement}) => {
      const image = event.currentTarget;
      if (image.hasAttribute("srcset")) {
        image.removeAttribute("srcset");
        image.src = src;
      }
    },
  };
}

const studies = [
  {
    "title": "Transformerless Power Supply",
    "fingerprint": 3696030799,
    "copy": "## Compact AC-to-DC supply\n\nThe goal was to fit a transformerless capacitor-dropper circuit onto a compact through-hole board. I grouped the components by function and reviewed the routing and component clearances in the PCB layout and 3D view.\n\n### Design status\n\nThis is a layout study. The circuit does not provide galvanic isolation from mains. The render documents placement only. Electrical safety, regulation and thermal performance have not been demonstrated here."
  },
  {
    "title": "Servo Motor Tester",
    "fingerprint": 308816951,
    "copy": "## Standalone servo tester\n\nThe design lets a user adjust a servo control signal with a knob without writing microcontroller firmware.\n\n### Board layout\n\nI used an NE555 timer and a potentiometer for adjustable pulses. The board combines a servo header, a power terminal and a power indicator with through-hole parts.\n\n### Design status\n\nThe layout and 3D model show component placement. Bench measurements of pulse width, frequency and behavior under servo load are still needed to document performance."
  },
  {
    "title": "30A ESP32 Based Home Automation",
    "fingerprint": 1047743913,
    "copy": "## ESP32 Wi-Fi relay controller\n\nThe design brings wireless control and relay outputs together on one PCB. I grouped the ESP32 control circuitry separately from the switching section and arranged screw terminals for wiring and LEDs for channel status.\n\n### What the rating means\n\n30 A refers to the relay specification. A continuous current rating for the assembled PCB has not been established here.\n\n### Design status\n\nThis KiCad layout is presented for design review. No measured temperature rise, load endurance or isolation test results are supplied. The render does not establish suitability for mains use."
  }
];

// Preserve subsequent edits from the project editor.
export function studyText(project: {title: string; details?: string | null; description: string}) {
  const original = project.details?.trim() ?? "";
  const fingerprint = Array.from(original).reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 0);
  const study = studies.find(s => s.title === project.title && s.fingerprint === fingerprint);
  return study?.copy || original || project.description;
}
