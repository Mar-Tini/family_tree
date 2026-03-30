import { useState } from 'react';
import { FamilyMember, FamilyTree, Tree } from '@/types/family';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Heart, Users, User, Pencil, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface FamilyMemberModalProps {
  member: FamilyMember | null;
  familyTree: Tree;
  onClose: () => void;
}

export const FamilyMemberModal = ({ member, familyTree, onClose }: FamilyMemberModalProps) => {
  if (!member) return null;

  const memberMap = new Map(familyTree.members.map(m => [m.id, m]));
  const spouse = member.spouseId ? memberMap.get(member.spouseId) : null;
  const parents = member.parentIds?.map(id => memberMap.get(id)).filter(Boolean) || [];
  const children = member.childrenIds?.map(id => memberMap.get(id)).filter(Boolean) || [];
  const apiUrl = import.meta.env.VITE_API_URL;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getAge = (birthDate?: string, deathDate?: string) => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();
    return end.getFullYear() - birth.getFullYear();
  };

  // --- Gestion édition ---
  const [isEditing, setIsEditing] = useState(false);

  const [editData, setEditData] = useState({
    firstName: member.firstName,
    lastName: member.lastName,
    birthDate: member.birthDate || '',
    deathDate: member.deathDate || '',
    imageFile: null as File | null,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setEditData({ ...editData, imageFile: e.target.files[0] });
    }
  };

  const handleSave = async () => {
    // --- Mettre à jour infos texte ---
    const updatedMember = {
      firstName: editData.firstName,
      lastName: editData.lastName,
      birthDate: editData.birthDate,
      deathDate: editData.deathDate,
    };

  await fetch(`${apiUrl}/members/${member.id}`, {
    method: 'PUT',   
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMember),
  });

    // --- Upload image si sélectionnée ---
    if (editData.imageFile) {
      const formData = new FormData();
      formData.append('file', editData.imageFile);

      await fetch(`${apiUrl}/members/${member.id}/upload-image`, {
        method: 'POST',
        body: formData,
      });

      member.photo = `/static/uploads/${member.id}.jpg`;
    }

    // Mettre à jour localement
    member.firstName = editData.firstName;
    member.lastName = editData.lastName;
    member.birthDate = editData.birthDate;
    member.deathDate = editData.deathDate;

    setIsEditing(false);
  };

  return (
    <Dialog open={!!member} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {member.photo ? (
                <img
                  src={`${apiUrl}${member.photo}`}
                  alt={`${member.firstName} ${member.lastName}`}
                  className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                />
              ) : (
                <div
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center border-2 border-white',
                    member.gender === 'male' ? 'tree-male' : 'tree-female'
                  )}
                >
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold">{member.firstName} {member.lastName}</h2>
                <Badge variant={member.gender === 'male' ? 'default' : 'secondary'}>
                  {member.gender === 'male' ? 'Homme' : 'Femme'}
                </Badge>
              </div>
            </div>

            {!isEditing ? (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                <Pencil className="w-4 h-4 mr-1" /> Modifier
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" /> Enregistrer
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setIsEditing(false)}>
                  <X className="w-4 h-4 mr-1" /> Annuler
                </Button>
              </div>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {isEditing ? (
            <Card>
              <CardHeader>
                <CardTitle>Modifier les informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="block text-sm">Prénom</label>
                  <Input name="firstName" value={editData.firstName} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm">Nom</label>
                  <Input name="lastName" value={editData.lastName} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm">Date de naissance</label>
                  <Input type="date" name="birthDate" value={editData.birthDate} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm">Date de décès</label>
                  <Input type="date" name="deathDate" value={editData.deathDate} onChange={handleChange} />
                </div>
                <div>
                  <label className="block text-sm">Photo</label>
                  <input type="file" accept="image/*" onChange={handleImageChange} />
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
             
               {/* Informations personnelles */}
               <Card>
                 <CardHeader>
                   <CardTitle className="flex items-center space-x-2">
                     <Calendar className="w-5 h-5" />
                     <span>Informations personnelles</span>
                   </CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-2">
                   {member.birthDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Date de naissance:
                      </span>
                      <span className="font-medium">
                        {formatDate(member.birthDate)}
                      </span>
                    </div>
                  )}

                  {member.deathDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Date de décès:
                      </span>
                      <span className="font-medium">
                        {formatDate(member.deathDate)}
                      </span>
                    </div>
                  )}

                  {member.birthDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Âge:</span>
                      <span className="font-medium">
                        {getAge(member.birthDate, member.deathDate)} ans
                        {member.deathDate && ' (décédé(e))'}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Génération:</span>
                    <Badge variant="outline">
                      Génération {member.generation}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Conjoint */}
              {spouse && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Heart className="w-5 h-5 text-accent" />
                      <span>Conjoint</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-3 p-2 rounded-lg bg-gradient-card">
                      {spouse.photo ? (
                        <img
                         
                          src={`${apiUrl}${spouse.photo}`}
                          alt={`${spouse.firstName} ${spouse.lastName}`}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center',
                            spouse.gender === 'male' ? 'tree-male' : 'tree-female'
                          )}
                        >
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <span className="font-medium">
                        {spouse.firstName} {spouse.lastName}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Parents */}
              {parents.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="w-5 h-5" />
                      <span>Parents</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {parents.map(parent => (
                      <div
                        key={parent!.id}
                        className="flex items-center space-x-3 p-2 rounded-lg bg-gradient-card"
                      >
                        {parent!.photo ? (
                          <img
                             src={`${apiUrl}${parent!.photo}`}
                            alt={`${parent!.firstName} ${parent!.lastName}`}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div
                            className={cn(
                              'w-8 h-8 rounded-full flex items-center justify-center',
                              parent!.gender === 'male'
                                ? 'tree-male'
                                : 'tree-female'
                            )}
                          >
                            <User className="w-4 h-4 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">
                            {parent!.firstName} {parent!.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {parent!.gender === 'male' ? 'Père' : 'Mère'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Enfants */}
              {children.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="w-5 h-5" />
                      <span>Enfants ({children.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {children.map(child => (
                      <div
                        key={child!.id}
                        className="flex items-center space-x-3 p-2 rounded-lg bg-gradient-card"
                      >
                        {child!.photo ? (
                          <img
                            src={`${apiUrl}${child!.photo}`}
                            alt={`${child!.firstName} ${child!.lastName}`}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div
                            className={cn(
                              'w-8 h-8 rounded-full flex items-center justify-center',
                              child!.gender === 'male'
                                ? 'tree-male'
                                : 'tree-female'
                            )}
                          >
                            <User className="w-4 h-4 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">
                            {child!.firstName} {child!.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {child!.gender === 'male' ? 'Fils' : 'Fille'}
                            {child!.birthDate &&
                              ` • ${getAge(child!.birthDate)} ans`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
              
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
