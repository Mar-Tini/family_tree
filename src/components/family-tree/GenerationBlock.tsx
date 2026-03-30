import { FamilyMember } from '@/types/family';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface GenerationBlockProps {
  generation: number;
  members: FamilyMember[];
  title: string;
  description: string;
}

export const GenerationBlock = ({ generation, members, title, description }: GenerationBlockProps) => {
  const getGenerationBg = (gen: number) => {
    switch (gen) {
      case 1: return 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200';
      case 2: return 'bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200';
      case 3: return 'bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200';
      default: return 'bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900/20 dark:to-gray-800/20 border-gray-200';
    }
  };

  return (
    <div className="mb-8 animate-fade-in">
      {/* En-tête du bloc */}
      <Card className={cn(
        "mb-4 p-4 border-2 shadow-md",
        getGenerationBg(generation)
      )}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <Badge variant="outline" className="text-lg px-3 py-1">
            Génération {generation}
          </Badge>
        </div>
      </Card>
      
      {/* Ligne de séparation décorative */}
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t-2 border-dashed border-muted-foreground/30"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-4 py-2 text-muted-foreground font-medium rounded-full border">
            {members.length} membre{members.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  );
};