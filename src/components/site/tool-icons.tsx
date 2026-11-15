import { siClaude, siElevenlabs, siFigma, siN8n, siZapier, siMake, siNotion, siGithub, siVercel } from "simple-icons";
import { tools } from "@/lib/content";

type Icon = { path: string; hex: string };
const logos: Record<string, Icon> = { Claude: siClaude, ElevenLabs: siElevenlabs, Figma: siFigma, n8n: siN8n, Zapier: siZapier, Make: siMake, Notion: siNotion, GitHub: siGithub, Vercel: siVercel };
const tints: Record<string, string> = { ChatGPT: "10A37F", Midjourney: "F2F0EA", Runway: "F2F0EA", Leonardo: "A855F7", CapCut: "F2F0EA", Canva: "00C4CC", Adobe: "FF0000" };

export function ToolIcons() {
  return (
    <ul className="tk-grid">
      {tools.map(([name, use], i) => {
        const logo = logos[name];
        const hex = logo?.hex ?? tints[name] ?? "ff5a2a";
        const c = ["000000", "181717", "FFFFFF"].includes(hex.toUpperCase()) ? "F2F0EA" : hex;
        return (
          <li className="tk" data-reveal key={name} style={{ ["--c" as string]: `#${c}`, ["--i" as string]: i }}>
            <span className="tk-ic" aria-hidden="true">
              {logo ? <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d={logo.path} /></svg> : <b>{name.slice(0, 2)}</b>}
            </span>
            <span className="tk-n">{name}</span>
            <span className="tk-u mono">{use}</span>
          </li>
        );
      })}
    </ul>
  );
}
