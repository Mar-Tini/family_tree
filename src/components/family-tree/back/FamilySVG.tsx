// FamilySVG.tsx
import { Tree } from '@/types/family';

interface FamilySVGProps {
  familyTree: Tree;
  memberPositions: Record<string, { x: number; y: number }>;
  highlightedIds?: Set<string>;
  relatedIds?: Set<string>;
}

export const FamilySVG = ({
  familyTree,
  memberPositions,
  highlightedIds,
  relatedIds
}: FamilySVGProps) => {
  const CARD_WIDTH = 130;
  const CARD_HEIGHT = 140;

 

  const drawMarriageHeart = (x1: number, x2: number, y: number) => {
    const heartX = (x1 + x2) / 2;
    const heartY = y + CARD_HEIGHT / 2 + 10;
    return {
      heartX,
      heartY,
      element: (
        <text x={heartX} y={heartY} fontSize="20" textAnchor="middle" dominantBaseline="middle" fill="red">
          ❤️
        </text>
      )
    };
  };

  const drawParentToChildLine = (
    xStart: number,
    yStart: number,
    xChild: number,
    yChild: number,
    isHighlighted: boolean
  ) => {
    const midY = yStart + (yChild - yStart) / 2;
    const dash = isHighlighted ? '4 4' : undefined;
    const color = isHighlighted ? 'orange' : '#007bff';
    const arrowWidth = 8;
    const arrowHeight = 12;

    return (
      <g key={`line-${xStart}-${yStart}-${xChild}-${yChild}`}>
        <line x1={xStart} y1={yStart} x2={xStart} y2={midY} stroke={color} strokeWidth={2} strokeDasharray={dash} />
        <line x1={xStart} y1={midY} x2={xChild} y2={midY} stroke={color} strokeWidth={2} strokeDasharray={dash} />
        <line x1={xChild} y1={midY} x2={xChild} y2={yChild} stroke={color} strokeWidth={2} strokeDasharray={dash} />
        <polygon
          points={`
            ${xChild - arrowWidth / 2},${yChild - arrowHeight} 
            ${xChild + arrowWidth / 2},${yChild - arrowHeight} 
            ${xChild},${yChild}
          `}
          fill={color}
        />
      </g>
    );
  };

  const maxX = Math.max(...familyTree.members.map(m => (memberPositions[m.id]?.x || 0) + CARD_WIDTH)) + 50;
  const maxY = Math.max(...familyTree.members.map(m => (memberPositions[m.id]?.y || 0) + CARD_HEIGHT)) + 50;

  return (
    <svg width={maxX} height={maxY} className="absolute top-0 left-0 pointer-events-none" style={{ zIndex: 1 }}>
      {/* Parent → Children lines */}
      {familyTree.members.map(parent => {
        if (!parent.childrenIds || parent.childrenIds.length === 0) return null;

        const spouse = parent.spouseId ? familyTree.members.find(m => m.id === parent.spouseId) : null;
        const parentPos = memberPositions[parent.id];
        const spousePos = spouse ? memberPositions[spouse.id] : null;
        if (!parentPos || (spouse && !spousePos)) return null;

        const parentX = parentPos.x + CARD_WIDTH / 2;
        const parentY = parentPos.y + CARD_HEIGHT / 2;
        const spouseX = spousePos ? spousePos.x + CARD_WIDTH / 2 : parentX;
        const spouseY = spousePos ? spousePos.y + CARD_HEIGHT / 2 : parentY;

        const { heartX, heartY, element: heartElement } = drawMarriageHeart(parentX, spouseX, Math.max(parentY, spouseY));

        return (
          <g key={`marriage-${parent.id}-${spouse?.id || 'none'}`}>
            {heartElement}
            {parent.childrenIds.map(childId => {
              const child = familyTree.members.find(m => m.id === childId);
              if (!child) return null;
              const childPos = memberPositions[child.id];
              if (!childPos) return null;

              const childX = childPos.x + CARD_WIDTH / 2;
              const childY = childPos.y;

              const isHighlighted =
                (highlightedIds && (highlightedIds.has(parent.id) || highlightedIds.has(child.id))) ||
                (relatedIds && (relatedIds.has(parent.id) || relatedIds.has(child.id)));

              return drawParentToChildLine(heartX, heartY + 10, childX, childY, isHighlighted);
            })}
          </g>
        );
      })}

      {/* Marriage lines with heart */}
      {familyTree.members.map(member => {
        if (!member.spouseId) return null;
        const a = memberPositions[member.id];
        const b = memberPositions[member.spouseId];
        if (!a || !b) return null;

        const x1 = a.x + CARD_WIDTH / 2;
        const y1 = a.y + CARD_HEIGHT / 2;
        const x2 = b.x + CARD_WIDTH / 2;
        const y2 = b.y + CARD_HEIGHT / 2;

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;

        return (
          <g key={`${member.id}-${member.spouseId}-line`}>
             {/* <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="red" strokeWidth={2} />
            <text x={midX} y={midY - 10} textAnchor="middle" fontSize="18" fill="red">
              ♥
            </text> */}
          </g>
        );
      })}
    </svg>
  );
};
