import { tr } from '@/i18n';
import type { Project } from '@/data/projects';
import { Database, Globe, Bot, Server, Cloud, ArrowRight } from 'lucide-react';

const ICONS = { client: Globe, server: Server, ai: Bot, service: Cloud, data: Database };
const LABELS = { client: 'Interface', server: 'Traitement', ai: 'IA', service: 'Service', data: 'Données' };

export function ArchitectureDiagram({ project }: { project: Project }) {
  const nodes=project.architecture;
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const extra=project.flow.filter(([from,to])=>nodes.findIndex(n=>n.id===to)!==nodes.findIndex(n=>n.id===from)+1);
  return <div className="fg-architecture-v2">
    <ol className="fg-architecture-nodes" aria-label={tr("Chaîne fonctionnelle")}>
      {nodes.map((n,i)=>{const Icon=ICONS[n.kind];const next=nodes[i+1];const connected=next&&project.flow.some(([a,b])=>a===n.id&&b===next.id);return <li key={n.id} className={`fg-architecture-node fg-arch-${n.kind}`}><div className="fg-arch-meta"><span>{tr(String(i+1).padStart(2,'0'))}</span><span>{tr(LABELS[n.kind])}</span></div><div className="fg-arch-icon"><Icon size={22} strokeWidth={1.5} aria-hidden/></div><h3>{tr(n.label)}</h3><p>{tr(n.detail)}</p>{connected&&<span className="fg-arch-next" aria-label={tr(`Vers ${next.label}`)}><ArrowRight size={14}/></span>}</li>})}
    </ol>
    {extra.length>0&&<div className="fg-arch-extra"><span>{tr("Connexions complémentaires")}</span>{extra.map(([a,b])=><div key={`${a}-${b}`}><b>{tr(byId.get(a)?.label??a)}</b><ArrowRight size={15}/><b>{tr(byId.get(b)?.label??b)}</b></div>)}</div>}
    <p className="fg-arch-caption">{tr("Schéma fonctionnel - représentation des flux décrits dans le projet, et non de son infrastructure en direct.")}</p>
  </div>;
}
