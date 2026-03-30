import { FamilyMember } from '@/types/family';
import { User, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FamilyMemberCardProps {
  member: FamilyMember;
  onDoubleClick?: () => void;
  isSelected?: boolean;
  onDeleted?: (id: string) => void; // callback parent optionnel
}

export const FamilyMemberCard = ({
  member,
  onDoubleClick,
  isSelected,
  onDeleted
}: FamilyMemberCardProps) => {
  const isDeceased = !!member.deathDate;
  const apiUrl = import.meta.env.VITE_API_URL;

  // ✔ fonction DELETE intégrée
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`${apiUrl}/members/${id}`, {
        method: 'DELETE',
        headers: {
          accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur suppression member');
      }

      // callback pour mise à jour UI parent
      if (onDeleted) {
        onDeleted(id);
      }

    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  return (
    <>
   <div className="flex flex-col items-center">
      <div
        className={cn(
          'w-32 cursor-pointer relative',
          isSelected && 'ring-2 ring-primary shadow-lg'
        )}
        onDoubleClick={onDoubleClick}
      >
        {/* bouton delete */}
        <button
          onDoubleClick={(e) => {
            e.stopPropagation();
            handleDelete(member.id);
          }}
          className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow z-10"
        >
          <Trash2 className="w-3 h-3" />
        </button>

        <div className="p-4 space-y-3">
          {/* Avatar */}
          <div className="flex justify-center relative">
            {member.photo ? (
              <img
                src={`${apiUrl}${member.photo}`}
                alt={`${member.firstName} ${member.lastName}`}
                className={cn(
                  'w-full h-full rounded-full object-cover border-2 border-white shadow-md',
                  isDeceased && 'grayscale'
                )}
              />
            ) : (
              <div
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center border-2 border-white shadow-md',
                  member.gender === 'male' ? 'tree-male' : 'tree-female',
                  isDeceased && 'grayscale'
                )}
              >
                <User className="w-8 h-8 text-white" />
              </div>
            )}

            {isDeceased && (
              <div className="absolute bottom-0 right-0 bg-black text-white text-[10px] px-1.5 py-0.5 rounded-full shadow">
                ✝
              </div>
            )}
          </div>

          {/* Nom */}
          <div className="text-center">
            <h3 className={cn(
              "font-semibold text-sm",
              isDeceased ? "text-gray-500" : "text-foreground"
            )}>
              {member.firstName}
            </h3>
            <p className={cn(
              "text-xs font-medium",
              isDeceased ? "text-gray-400" : "text-muted-foreground"
            )}>
              {member.lastName}
            </p>
          </div>
        </div>
      </div>
    </div> 
    </>
  );
};