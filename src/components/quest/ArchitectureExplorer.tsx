import { useState, type FC, type KeyboardEvent } from 'react';
import {
  type ArchitectureDiagram,
  type ArchitectureNode,
} from '../../data/projectsData';
import { useAudioContext } from '../../hooks/useAudioContext';
import { PlateList, PlateTags } from '../shared/PlateEntry';

/**
 * System diagram of a project. Geometry is pure data (1000 x 520 canvas) from
 * projectsData.ts. Built components are filled plates; planned ones are dashed
 * outlines and say so.
 */

const NODE_W = 208;
const NODE_H = 72;

interface ArchitectureExplorerProps {
  diagram: ArchitectureDiagram;
  /** Shown in the aria-label so screen readers know which system this is. */
  systemName: string;
}

/** Line endpoints clipped to the two node rectangles, with a small gap. */
function edgePoints(a: ArchitectureNode, b: ArchitectureNode) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // Distance from a node's centre to its border along the edge
  const t = Math.min(NODE_W / 2 / Math.abs(ux), NODE_H / 2 / Math.abs(uy)) + 7;
  return { x1: a.x + ux * t, y1: a.y + uy * t, x2: b.x - ux * t, y2: b.y - uy * t };
}

const statusText = (node: ArchitectureNode) => (node.status === 'PLANNED' ? 'Planned' : 'Implemented');

export const ArchitectureExplorer: FC<ArchitectureExplorerProps> = ({ diagram, systemName }) => {
  const { playSfx } = useAudioContext();
  const [selectedId, setSelectedId] = useState(diagram.nodes[0].id);

  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
  const selected = nodeMap.get(selectedId) ?? diagram.nodes[0];
  const linked = (ids: string[]) => ids.flatMap((id) => nodeMap.get(id) ?? []);
  const incoming = linked(diagram.edges.filter((e) => e.to === selectedId).map((e) => e.from));
  const outgoing = linked(diagram.edges.filter((e) => e.from === selectedId).map((e) => e.to));

  // Frame the nodes only; the 1000x520 canvas leaves an empty band around them
  const ys = diagram.nodes.map((n) => n.y);
  const top = Math.min(...ys) - NODE_H;
  const bottom = Math.max(...ys) + NODE_H;

  const pick = (id: string) => {
    playSfx('select');
    setSelectedId(id);
  };

  const handleNodeKeyDown = (e: KeyboardEvent<SVGGElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(diagram.nodes[index].id);
    } else if (step) {
      e.preventDefault();
      const count = diagram.nodes.length;
      document.getElementById(`qa-node-${diagram.nodes[(index + step + count) % count].id}`)?.focus();
    }
  };

  return (
    <div className="qa">
      {/* Scrolls sideways on phones so the labels stay readable */}
      <div className="qa-scroll" role="group" aria-label={`${systemName}: ${diagram.title}. Pick a part to read about it.`}>
        <svg className="qa-svg" viewBox={`0 ${top} 1000 ${bottom - top}`}>
          <defs>
            <marker id="qa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
          </defs>

          {diagram.edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                {...edgePoints(from, to)}
                className={`qa-edge ${edge.dashed ? 'is-planned' : ''}`}
                markerEnd="url(#qa-arrow)"
              />
            );
          })}

          {diagram.nodes.map((node, i) => (
            <g
              key={node.id}
              id={`qa-node-${node.id}`}
              className={`qa-node ${node.status === 'PLANNED' ? 'is-planned' : ''} ${node.id === selectedId ? 'is-selected' : ''}`}
              transform={`translate(${node.x}, ${node.y})`}
              tabIndex={0}
              role="button"
              aria-label={`${node.label}, ${statusText(node).toLowerCase()}`}
              aria-pressed={node.id === selectedId}
              onClick={() => pick(node.id)}
              onMouseEnter={() => playSfx('hover')}
              onKeyDown={(e) => handleNodeKeyDown(e, i)}
            >
              <rect className="qa-node-edge" x={-NODE_W / 2 - 7} y={-NODE_H / 2 + 7} width={NODE_W} height={NODE_H} transform="skewX(-14)" />
              <rect x={-NODE_W / 2} y={-NODE_H / 2} width={NODE_W} height={NODE_H} transform="skewX(-14)" />
              <text y={node.status === 'PLANNED' ? -3 : 6} textAnchor="middle">{node.label}</text>
              {node.status === 'PLANNED' && <text className="qa-node-status" y={19} textAnchor="middle">Planned</text>}
            </g>
          ))}
        </svg>
      </div>

      <div key={selected.id} className="qa-detail" aria-live="polite">
        <div className="qa-detail-head">
          <h3>{selected.label}</h3>
          <p className="qa-detail-status">{statusText(selected)}</p>
          <p>{selected.purpose}</p>
          <p>{selected.flow}</p>
        </div>
        <div className="qa-detail-io">
          <div>
            <h4>Takes in</h4>
            <PlateList items={selected.inputs} />
          </div>
          <div>
            <h4>Gives out</h4>
            <PlateList items={selected.outputs} />
          </div>
          <PlateTags label="Technologies" items={selected.tech} />
          {incoming.length + outgoing.length > 0 && (
            <div className="qa-links">
              <h4>Connected to</h4>
              {[...incoming, ...outgoing].map((node, i) => (
                <button key={`${node.id}-${i}`} type="button" className="pl-link" onClick={() => pick(node.id)}>
                  {node.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
