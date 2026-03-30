import { FamilyMember, FamilyTree, Tree } from '@/types/family';

interface FamilyTreeSVGProps {
  familyTree: Tree;
  memberPositions: Record<string, { x: number; y: number }>;
  highlightedIds?: Set<string>;
  relatedIds?: Set<string>;
}

export const FamilyTreeSVG = ({
  familyTree,
  memberPositions,
  highlightedIds,
  relatedIds
}: FamilyTreeSVGProps) => {
  const CARD_WIDTH = 130;
  const CARD_HEIGHT = 180;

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

  // Taille de la flèche
  const arrowWidth = 8;
  const arrowHeight = 12;

  return (
    <g key={`line-${xStart}-${yStart}-${xChild}-${yChild}`}>
      {/* Lignes droites */}
    <line x1={xStart} y1={yStart} x2={xStart} y2={midY} stroke={color} strokeWidth="2" strokeDasharray={dash} />
      <line x1={xStart} y1={midY} x2={xChild} y2={midY} stroke={color} strokeWidth="2" strokeDasharray={dash} />
      <line x1={xChild} y1={midY} x2={xChild} y2={yChild} stroke={color} strokeWidth="2" strokeDasharray={dash} />
{/* <path
  d={`M ${xStart} ${yStart} Q ${xStart} ${(yStart + yChild)/2} ${xChild} ${yChild}`}
  stroke={color}
  strokeWidth={2}
  fill="none"
/> */}


      {/* Triangle pour flèche */}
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

  const drawMarriageHeart = (x1: number, x2: number, y: number) => {
    const heartX = (x1 + x2) / 2;
    const heartY = y + CARD_HEIGHT / 2  + 0;
    return { heartX, heartY, element: (
      <text x={heartX} y={heartY} fontSize="20" textAnchor="middle" dominantBaseline="middle" fill="red">❤️</text>
    )};
  };

  // Calcul automatique de la largeur et hauteur nécessaires
  const maxX = Math.max(...familyTree.members.map(m => (memberPositions[m.id]?.x || 0) + CARD_WIDTH)) + 50;
  const maxY = Math.max(...familyTree.members.map(m => (memberPositions[m.id]?.y || 0) + CARD_HEIGHT)) + 50;

  return (
    <svg width={maxX} height={maxY} className="absolute top-0 left-0 pointer-events-none" style={{ zIndex: 1 }}>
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

        const lines = parent.childrenIds.map(childId => {
          const child = familyTree.members.find(m => m.id === childId);
          if (!child) return null;
          const childPos = memberPositions[child.id];
          if (!childPos) return null;

          const childX = childPos.x + CARD_WIDTH / 2;
          const childY = childPos.y;

          const isHighlighted = (highlightedIds && (highlightedIds.has(parent.id) || highlightedIds.has(child.id))) ||
                                (relatedIds && (relatedIds.has(parent.id) || relatedIds.has(child.id)));

          return drawParentToChildLine(heartX, heartY + 10, childX, childY, isHighlighted);
        });

        return (
          <g key={`marriage-${parent.id}-${spouse?.id || 'none'}`}>
            {heartElement}
            {lines}
          </g>
        );
      })}
    </svg>
  );
};


