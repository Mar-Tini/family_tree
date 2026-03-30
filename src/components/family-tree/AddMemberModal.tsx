import { useState, useEffect } from 'react';
import { FamilyMember, Tree } from '@/types/family';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Modal } from '../ui/modal';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  familyTree: Tree | null;
  setFamilyTree: (tree: Tree) => void;
  user: any;
}

export const AddMemberModal = ({ isOpen, onClose, familyTree, setFamilyTree, user }: AddMemberModalProps) => {
  const [memberType, setMemberType] = useState<'child' | 'spouse' | 'root'>('root');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [generation, setGeneration] = useState<string>('1');
  const [parentIds, setParentIds] = useState<string[]>([]);
  const [selectedSingleId, setSelectedSingleId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ firstName?: string; lastName?: string }>({});

  const apiUrl = import.meta.env.VITE_API_URL;
  const members = familyTree?.members ?? [];
  const maxGeneration = members.length ? Math.max(...members.map(m => m.generation)) : 1;
  const prevGeneration = Number(generation) - 1;

  const possibleParentCouples = members
    .filter(m => m.generation === prevGeneration && m.spouseId)
    .filter(p => !p.spouseId || p.id < (p.spouseId ?? ''));

  const possibleSingles = members.filter(m => m.generation === Number(generation) && !m.spouseId);
  const isTreeEmpty = members.length === 0;
  const isRootExists = members.some(m => m.generation === 1);

  useEffect(() => {

    if (memberType === 'child' && possibleParentCouples.length === 1) {
      const parent = possibleParentCouples[0];
      const spouse = members.find(m => m.id === parent.spouseId!);
      if (spouse) setParentIds([parent.id, spouse.id]);
    }


    if (memberType === 'spouse' && selectedSingleId) {
      const selected = members.find(m => m.id === selectedSingleId);
      if (selected) setGender(selected.gender === 'male' ? 'female' : 'male');
    }
  }, [memberType, possibleParentCouples, selectedSingleId, members]);

  const handleSubmit = async () => {
    const newErrors: typeof errors = {};
    if (!firstName) newErrors.firstName = "Prénom obligatoire";
    if (!lastName) newErrors.lastName = "Nom obligatoire";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const newMember: FamilyMember = {
      id: `${firstName.toLowerCase()}-${Date.now()}`,
      firstName,
      lastName,
      gender,
      generation: Number(generation),
      birthDate: birthDate || undefined,
      childrenIds: [],
      parentIds: memberType === 'child' ? parentIds : [],
      spouseId: memberType === 'spouse' && selectedSingleId ? selectedSingleId : undefined,
      userId: user.userId,
    };

    try {
      const res = await fetch(`${apiUrl}/members/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember),
      });

      if (!res.ok) throw new Error("Erreur API lors de l'ajout du membre");
      const createdMember: FamilyMember = await res.json();

      let updatedMarriages = familyTree?.relationships?.marriages ?? [];
      let updatedParentChild = familyTree?.relationships?.parentChild ?? [];

      if (memberType === 'child' && parentIds.length === 2) {
        for (const pid of parentIds) {
          const pcId = `pc-${pid}-${createdMember.id}`;
          await fetch(`${apiUrl}/parentchild/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: pcId, parentId: pid, childId: createdMember.id, userId: user.userId }),
          });
          updatedParentChild.push({ id: pcId, parentId: pid, childId: createdMember.id, userId: user.userId });
        }
      }

      if (memberType === 'spouse' && selectedSingleId) {
        const marId = `mar-${selectedSingleId}-${createdMember.id}`;
        await fetch(`${apiUrl}/marriages/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: marId,
            spouseIds: [selectedSingleId, createdMember.id],
            marriageDate: new Date().toISOString().split('T')[0],
            userId: user.userId
          }),
        });
        updatedMarriages.push({ id: marId, spouseIds: [selectedSingleId, createdMember.id], userId: user.userId });
      }
      onClose();
      setFirstName('');
      setLastName('');
      setBirthDate('');
      setParentIds([]);
      setSelectedSingleId(null);
      setMemberType('child');
      setErrors({});
    } catch (err) {
      console.error("Erreur ajout membre:", err);
      alert("Erreur lors de l'ajout du membre, voir console.");
    }
  };

  const renderAvatar = (gender: 'male' | 'female') => (
    <div className={cn('w-12 h-12 rounded-full flex items-center justify-center border-2',
      gender === 'male' ? 'tree-male' : 'tree-female')}>
      <User className="w-6 h-6 text-white" />
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajouter un membre">
      <Card className="p-6 w-full max-w-md mx-auto shadow-xl bg-white rounded-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex flex-col gap-5">
          <div className="flex justify-center mb-3">{renderAvatar(gender)}</div>



          {/* Génération */}
          <Select value={generation} onValueChange={(v) => setGeneration(v)}>
            <SelectTrigger className="w-full py-3 px-4 border rounded-xl bg-gray-100 text-gray-900 font-medium">
              <span>Génération {generation}</span>
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: maxGeneration }, (_, i) => i + 1).map(g => (
                <SelectItem key={g} value={g.toString()}>Génération {g}</SelectItem>
              ))}
              <SelectItem key={maxGeneration + 1} value={(maxGeneration + 1).toString()}>
                Génération {maxGeneration + 1} (nouvelle)
              </SelectItem>
            </SelectContent>
          </Select>

          
          {/* Type */}
          <Select
            value={memberType}
            onValueChange={(v) => setMemberType(v as 'child' | 'spouse' | 'root')}
            disabled={isTreeEmpty && memberType !== 'root'}
          >
            <SelectTrigger className="w-full py-3 px-4 border rounded-xl bg-gray-100 text-gray-900 font-medium">
              <span>
                {isRootExists && memberType === 'root' ? 'Enfant' :
                 memberType === 'child' ? 'Enfant' :
                 memberType === 'spouse' ? 'Conjoint' : 'Racine'}
              </span>
            </SelectTrigger>
            <SelectContent>
              {!isRootExists && <SelectItem value="root">Racine</SelectItem>}
              <SelectItem value="child">Enfant</SelectItem>
              <SelectItem value="spouse">Conjoint</SelectItem>
            </SelectContent>
          </Select>


          {/* Parents */}
          {memberType === 'child' && Number(generation) > 1 && possibleParentCouples.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-gray-700">Sélectionner le couple parent :</p>
              {possibleParentCouples.map(parent => {
                const spouse = members.find(m => m.id === parent.spouseId!);
                if (!spouse) return null;
                const coupleIds = [parent.id, spouse.id];
                const isSelected = parentIds.length === 2 && coupleIds.every(id => parentIds.includes(id));
                return (
                  <label key={parent.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer">
                    <input
                      type="radio"
                      name="parentSelect"
                      value={parent.id}
                      checked={isSelected}
                      onChange={() => setParentIds(coupleIds)}
                      className="accent-blue-500 w-5 h-5"
                      required
                    />
                    <span className="font-medium">{parent.firstName} & {spouse.firstName}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Célibataires */}
          {memberType === 'spouse' && possibleSingles.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-gray-700">Sélectionner un célibataire :</p>
              {possibleSingles.map(single => (
                <label key={single.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer">
                  <input
                    type="radio"
                    name="singleSelect"
                    value={single.id}
                    checked={selectedSingleId === single.id}
                    onChange={() => setSelectedSingleId(single.id)}
                    className="accent-blue-500 w-5 h-5"
                  />
                  <span className="font-medium">{single.firstName} {single.lastName}</span>
                </label>
              ))}
            </div>
          )}

          {/* Nom */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                placeholder="Prénom"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <Input
                placeholder="Nom"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
            </div>
          </div>

          {/* Date */}
          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />

          {/* Genre */}
          <Select value={gender} onValueChange={(v) => setGender(v as 'male' | 'female')}>
            <SelectTrigger className="w-full py-3 px-4 border rounded-xl bg-gray-100 text-gray-900 font-medium">
              <span>{gender === 'male' ? 'Homme' : 'Femme'}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Homme</SelectItem>
              <SelectItem value="female">Femme</SelectItem>
            </SelectContent>
          </Select>

          {/* Bouton */}
          <Button
            className="mt-5 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
            onClick={handleSubmit}
            disabled={
              (memberType === 'child' && Number(generation) > 1 && parentIds.length === 0) ||
              (memberType === 'spouse' && !selectedSingleId)
            }
          >
            Ajouter
          </Button>
        </div>
      </Card>
    </Modal>
  );
};
