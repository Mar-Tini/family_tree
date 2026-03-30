import { useState, useEffect } from 'react';
import Fuse from 'fuse.js';
import { Tree } from '@/types/family';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, User } from 'lucide-react';
import { FamilyTreeView } from './FamilyTreeView';
import { cn } from '@/lib/utils';

export const FamilyTreeSearch = () => {
  const [trees, setTrees] = useState<Tree[]>([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTrees, setFilteredTrees] = useState<Tree[]>([]);
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchTrees = async () => {
      try {
        const res = await fetch(`${apiUrl}/trees/all`);
        if (!res.ok) throw new Error('Erreur fetch arbres');
        const data: Tree[] = await res.json();
        setTrees(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTrees();
  }, []);


  useEffect(() => {
    if (!searchQuery) {
      setFilteredTrees([]); 
      return;
    }

    const fuse = new Fuse(trees, {
      keys: ['name'],      
      threshold: 0.3,      
    });

    const results = fuse.search(searchQuery);
    setFilteredTrees(results.slice(0, 5).map(r => r.item));
  }, [searchQuery, trees]);


  if (selectedTree) {
    return (
      <div className="p-4 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-4">
          <Button
            onClick={() => setSelectedTree(null)}
            className="bg-gray-200 hover:bg-gray-300"
          >
            ← Retour
          </Button>
          <h1 className="text-2xl font-bold text-gray-800">Famille : {selectedTree.name}</h1>
        </div>
        <div className="relative  rounded-lg shadow overflow-auto">
          <FamilyTreeView familyTree={selectedTree} user={undefined} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Rechercher une famille..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-full"
          />
        </div>
      </div>

      {!searchQuery ? (
        <p className="text-gray-500">
          Entrez un nom de famille pour rechercher des arbres généalogiques.
        </p>
      ) : filteredTrees.length === 0 ? (
        <p className="text-gray-500">Aucune famille trouvée</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrees.map(tree => (
            <div
              key={tree.treeId}
              className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer"
              onClick={() => setSelectedTree(tree)}
            >
              <h2 className="text-lg font-bold text-gray-800 mb-2">Famille : {tree.name}</h2>

              <div className="flex flex-wrap gap-4">
                {tree.members.length > 0 ? (
                  tree.members
                    .filter((member) => member.generation === 1)
                    .map((member) => (
                      <div key={member.id} className="flex items-center space-x-3">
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
                          <h2 className="text-md font-bold">
                            {member.firstName} {member.lastName}
                          </h2>
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="text-gray-500">Aucun membre</p>
                )}
              </div>
              <p className="text-gray-600 mt-8">Membres: {tree.members.length}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
