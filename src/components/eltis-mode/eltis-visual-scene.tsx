"use client";

import type { EltisVisualScene } from "@/lib/eltis-coach-types";
import { targetText } from "@/lib/interface-language";

const SCENE_KIND_LABEL: Record<EltisVisualScene["kind"], string> = {
  whiteboard: "Whiteboard",
  "lab-bench": "Lab Station",
  "school-map": "School Map",
  "desk-layout": "Classroom Layout",
  "notice-board": "Notice Board",
};

export function EltisVisualSceneCard({ scene }: { scene: EltisVisualScene }) {
  return (
    <figure className={`eltis-visual-scene is-${scene.kind}`} aria-label={scene.title}>
      <figcaption className="eltis-visual-scene-head">
        <span className="eyebrow">{SCENE_KIND_LABEL[scene.kind]}</span>
        <strong lang="en">{targetText(scene.title)}</strong>
        {scene.subtitle && <small lang="en">{targetText(scene.subtitle)}</small>}
      </figcaption>

      <div className="eltis-visual-scene-diagram" aria-hidden="true">
        {scene.kind === "lab-bench" && (
          <svg viewBox="0 0 260 68" className="eltis-scene-svg">
            <rect x="6" y="46" width="248" height="14" rx="4" fill="currentColor" opacity="0.14" />
            <rect x="20" y="18" width="44" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="30" y1="32" x2="54" y2="32" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
            <path d="M96 14 L96 40 L122 40 L122 14" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M150 22 L176 22 L182 44 L144 44 Z" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="204" y="14" width="34" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
        {scene.kind === "whiteboard" && (
          <svg viewBox="0 0 260 68" className="eltis-scene-svg">
            <rect x="10" y="8" width="240" height="48" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="26" y1="22" x2="120" y2="22" stroke="currentColor" strokeWidth="2" />
            <line x1="26" y1="34" x2="210" y2="34" stroke="currentColor" strokeWidth="1.5" opacity="0.65" />
            <line x1="26" y1="44" x2="170" y2="44" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          </svg>
        )}
        {scene.kind === "school-map" && (
          <svg viewBox="0 0 260 68" className="eltis-scene-svg">
            <rect x="12" y="10" width="66" height="46" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="96" y="10" width="68" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="96" y="38" width="68" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="182" y="10" width="66" height="46" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="78" y1="33" x2="96" y2="33" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1="164" y1="33" x2="182" y2="33" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        )}
        {(scene.kind === "desk-layout" || scene.kind === "notice-board") && (
          <svg viewBox="0 0 260 68" className="eltis-scene-svg">
            <rect x="16" y="12" width="52" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="82" y="12" width="52" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="148" y="12" width="52" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="46" y="40" width="76" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <rect x="138" y="40" width="76" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        )}
      </div>

      <div className="eltis-visual-scene-grid" lang="en">
        {scene.items.map((node, idx) => (
          <div key={`${node.label}-${idx}`} className="eltis-visual-scene-node">
            <div className="eltis-visual-scene-node-head">
              <strong>{targetText(node.label)}</strong>
              {node.badge && <span className="eltis-visual-scene-badge">{targetText(node.badge)}</span>}
            </div>
            {node.detail && <small>{targetText(node.detail)}</small>}
          </div>
        ))}
      </div>
    </figure>
  );
}
