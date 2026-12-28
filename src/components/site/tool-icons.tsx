import {
  siClaude,
  siElevenlabs,
  siFigma,
  siN8n,
  siZapier,
  siMake,
  siNotion,
  siGithub,
  siVercel,
} from "simple-icons";
import { tools } from "@/lib/content";
import {
  Aperture,
  Sailboat,
  Clapperboard,
  Sparkles,
  Scissors,
  Palette,
  PenTool,
  type LucideIcon,
} from "lucide-react";

type Icon = { path: string; hex: string };
const logos: Record<string, Icon> = {
  Claude: siClaude,
  ElevenLabs: siElevenlabs,
  Figma: siFigma,
  n8n: siN8n,
  Zapier: siZapier,
  Make: siMake,
  Notion: siNotion,
  GitHub: siGithub,
  Vercel: siVercel,
};
const symbols: Record<string, LucideIcon> = {
  ChatGPT: Aperture,
  Midjourney: Sailboat,
  Runway: Clapperboard,
  Leonardo: Sparkles,
  CapCut: Scissors,
  Canva: Palette,
  Adobe: PenTool,
};

export function ToolIcons() {
  return (
    <ul className="tk-grid">
      {tools.map(([name, use], i) => {
        const logo = logos[name];
        const Symbol = symbols[name] ?? Sparkles;
        return (
          <li
            className="tk"
            data-tool={name.toLowerCase()}
            data-reveal
            key={name}
            style={{ ["--i" as string]: i }}
          >
            <span className="tk-ic" aria-hidden="true">
              {logo ? (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                  <path d={logo.path} />
                </svg>
              ) : (
                <Symbol size={28} strokeWidth={1.7} />
              )}
            </span>
            <span className="tk-n">{name}</span>
            <span className="tk-u mono">{use}</span>
          </li>
        );
      })}
    </ul>
  );
}
