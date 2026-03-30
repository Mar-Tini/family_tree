import { useState, useRef, useEffect } from 'react';
import { FamilyMember, Tree } from '@/types/family';
import { FamilyMemberCard } from '../FamilyMemberCard';
import { FamilyMemberModal } from '../FamilyMemberModal';
import { FamilySVG } from './FamilySVG';
import { AddMemberModal } from '../AddMemberModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ZoomIn, ZoomOut, RotateCcw, Search, UserPlus } from 'lucide-react';

interface FamilyTreeProps {
  user: any;
}

export const FamilyTrees = ({ user }: FamilyTreeProps) => {
  const [familyTree, setFamilyTree] = useState<Tree | null>(null);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  const CARD_WIDTH = 120;
  const CARD_HEIGHT = 160;
  const COUPLE_GAP =-40;
  const CHILD_GAP = 40;
  const GENERATION_GAP = 200;
  const containerWidth = 800;
  const containerHeight = 1200;
 

  // ===== Fetch family tree =====
  useEffect(() => {
    if (!user?.userId) return;
    const fetchTree = async () => {
      try {
        const res = await fetch(`${apiUrl}/trees/familytree/${user.userId}`);
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        const data: Tree = await res.json();
        setFamilyTree(data);
      } catch (err) {
        console.error("Erreur fetch family tree:", err);
      }
    };
    fetchTree();
  }, [user , familyTree]);

  // ===== Zoom / Pan =====
  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.3));
  const handleReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setIsDragging(false);

  if (!familyTree) {
    return <div className="">
      <div className="m-4 p-4 shadow-card flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un membre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <UserPlus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleZoomOut}><ZoomOut className="w-4 h-4" /></Button>
          <span className="text-sm font-medium px-2">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="sm" onClick={handleZoomIn}><ZoomIn className="w-4 h-4" /></Button>
          <Button variant="outline" size="sm" onClick={handleReset}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </div>
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        familyTree={familyTree}
        setFamilyTree={setFamilyTree}
        user={user}
      />
    </div>;
  }

  // ===== Placement des membres =====
  const memberPositions: Record<string, { x: number; y: number }> = {};

  const calculateSubtreeWidth = (memberId: string): number => {
    const member = familyTree.members.find(m => m.id === memberId);
    if (!member) return 0;

    const children = member.childrenIds
      ?.map(id => familyTree.members.find(m => m.id === id))
      .filter(Boolean) as FamilyMember[];

    if (!children || children.length === 0) {
      return member.spouseId ? CARD_WIDTH * 2 + COUPLE_GAP : CARD_WIDTH;
    }

    const childrenWidths = children.map(c => calculateSubtreeWidth(c.id));
    return Math.max(
      member.spouseId ? CARD_WIDTH * 2 + COUPLE_GAP : CARD_WIDTH,
      childrenWidths.reduce((a, b) => a + b, 0) + CHILD_GAP * (children.length - 1)
    );
  };

  const placeCouple = (a: FamilyMember, b: FamilyMember, xCenter: number, y: number) => {
    const man = a.gender === 'male' ? a : b;
    const woman = a.gender === 'female' ? a : b;
    const totalWidth = CARD_WIDTH * 2 + COUPLE_GAP;
    const startX = xCenter - totalWidth / 2;
    memberPositions[man.id] = { x: startX, y };
    memberPositions[woman.id] = { x: startX + CARD_WIDTH + COUPLE_GAP, y };
  };

  const placeMember = (member: FamilyMember, xCenter: number, y: number) => {
    memberPositions[member.id] = { x: xCenter - CARD_WIDTH / 2, y };
  };

  const placeSubtree = (memberId: string, xCenter: number, y: number) => {
    const member = familyTree.members.find(m => m.id === memberId);
    if (!member) return;

    if (member.spouseId) {
      const spouse = familyTree.members.find(m => m.id === member.spouseId);
      if (spouse) placeCouple(member, spouse, xCenter, y);
      else placeMember(member, xCenter, y);
    } else placeMember(member, xCenter, y);

    const children = member.childrenIds
      ?.map(id => familyTree.members.find(m => m.id === id))
      .filter(Boolean) as FamilyMember[];
    if (!children || children.length === 0) return;

    const childrenWidths = children.map(c => calculateSubtreeWidth(c.id));
    const totalWidth = childrenWidths.reduce((a, b) => a + b, 0) + CHILD_GAP * (children.length - 1);
    let startX = xCenter - totalWidth / 2;

    children.forEach((child, i) => {
      const childWidth = childrenWidths[i];
      const childCenter = startX + childWidth / 2;
      placeSubtree(child.id, childCenter, y + GENERATION_GAP);
      startX += childWidth + CHILD_GAP;
    });
  };

  const rootMembers = familyTree.members.filter(m => m.generation === 1);
  const totalRootWidth =
    rootMembers.reduce((sum, r) => sum + calculateSubtreeWidth(r.id), 0) +
    CHILD_GAP * (rootMembers.length - 1);
  let startX = (containerWidth - totalRootWidth) / 2;
  rootMembers.forEach(root => {
    const subtreeWidth = calculateSubtreeWidth(root.id);
    const centerX = startX + subtreeWidth / 2;
    placeSubtree(root.id, centerX, 50);
    startX += subtreeWidth + CHILD_GAP;
  });

  // ===== Recherche =====
  const highlightedIds = new Set<string>();
  const relatedIds = new Set<string>();
  if (searchQuery) {
    familyTree.members.forEach(member => {
      const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
      if (fullName === searchQuery.toLowerCase()) {
        highlightedIds.add(member.id);
        if (member.spouseId) relatedIds.add(member.spouseId);
        member.childrenIds?.forEach(c => relatedIds.add(c));
        member.parentIds?.forEach(p => relatedIds.add(p));
      } else if (fullName.includes(searchQuery.toLowerCase())) {
        highlightedIds.add(member.id);
      }
    });
  }

  const maxY =
    Math.max(...familyTree.members.map(m => memberPositions[m.id]?.y || 0)) +
    CARD_HEIGHT + 50;

  return (
    <div className="w-full h-screen flex flex-col bg-gradient-warm">
      {/* Toolbar */}
      <div className="m-4 p-4 shadow-card flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un membre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <UserPlus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleZoomOut}><ZoomOut className="w-4 h-4" /></Button>
          <span className="text-sm font-medium px-2">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="sm" onClick={handleZoomIn}><ZoomIn className="w-4 h-4" /></Button>
          <Button variant="outline" size="sm" onClick={handleReset}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 relative overflow-y-auto overflow-x-hidden mx-4 mb-4 scrollbar-hide">
        <div
          ref={containerRef}
          className="w-full relative cursor-move"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            minHeight: maxY,
          }}
        >
          <FamilySVG
            familyTree={familyTree}
            memberPositions={memberPositions}
            highlightedIds={highlightedIds.size > 0 ? highlightedIds : undefined}
            relatedIds={relatedIds.size > 0 ? relatedIds : undefined}
          />
          <div className="relative" style={{ width: containerWidth, height: containerHeight }}>
            {familyTree.members.map((member) => {
              const isExact = highlightedIds.has(member.id);
              const isRelated = relatedIds.has(member.id);
              return (
                <div
                  key={member.id}
                  className="absolute cursor-pointer z-20"
                  style={{
                    left: memberPositions[member.id]?.x || 0,
                    top: memberPositions[member.id]?.y || 0,
                    border: isExact && !isRelated
                      ? '2px solid green'
                      : isExact && isRelated
                      ? '2px solid orange'
                      : isRelated
                      ? '2px solid orange'
                      : 'none',
                  }}
                  onDoubleClick={(e) => { e.stopPropagation(); setSelectedMember(member); }}
                >
                  <FamilyMemberCard
                    member={member}
                    onDoubleClick={() => setSelectedMember(member)}
                    isSelected={selectedMember?.id === member.id}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modals */}
      <FamilyMemberModal 
        member={selectedMember} 
        familyTree={familyTree} 
        onClose={() => setSelectedMember(null)} 
      />

      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        familyTree={familyTree}
        setFamilyTree={setFamilyTree}
        user={user}
      />
    </div>
  );
};
