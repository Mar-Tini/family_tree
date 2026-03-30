// import { useState } from "react";
// import { useAllTrees } from "@/hooks/useAllTrees";
// import { Tree } from "@/types/family";
// import FamilyTreeView from "@/components/family-tree/FamilyTreeView";

// export default function AllTreesPage() {
//   const { trees, loading, error } = useAllTrees();
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedTree, setSelectedTree] = useState<Tree | null>(null);

//   if (loading) return <p>Chargement...</p>;
//   if (error) return <p>Erreur: {error}</p>;

//   const filteredTrees = trees.filter(tree =>
//     tree.name.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   const first5Trees = filteredTrees.slice(0, 5);

//   if (selectedTree) {
//     return <FamilyTreeView tree={selectedTree} onBack={() => setSelectedTree(null)} />;
//   }

//   return (
//     <div className="p-4">
//       <input
//         type="text"
//         placeholder="Rechercher une famille..."
//         value={searchQuery}
//         onChange={(e) => setSearchQuery(e.target.value)}
//         className="border p-2 rounded mb-4 w-full"
//       />
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//         {first5Trees.map(tree => (
//           <div
//             key={tree.treeId}
//             className="border p-4 rounded shadow cursor-pointer hover:shadow-lg"
//             onClick={() => setSelectedTree(tree)}
//           >
//             <h2 className="text-lg font-bold">{tree.name}</h2>
//             <p>Propriétaire: {tree.ownerId}</p>
//             <p>Membres: {tree.members.length}</p>
//           </div>
//         ))}
//         {filteredTrees.length === 0 && <p>Aucun arbre trouvé.</p>}
//       </div>
//     </div>
//   );
// }
