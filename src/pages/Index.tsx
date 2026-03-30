import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FamilyTreeSearch } from '@/components/family-tree/FamilyTreeSearch';
import { Users, Heart, BookOpen, LogOut, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import trees_removebg_preview from '@/assets/trees_removebg_preview.png';
import { FamilyTrees } from '@/components/family-tree/back/FamilyTrees';

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = async () => {
   
    if (!user) return;

    try {
      const res = await fetch(`${apiUrl}/auth/logout/${user.userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.userId }),
      });
      if (!res.ok) throw new Error("Erreur déconnexion");

      localStorage.removeItem("user");
      setUser(null);
      setShowLogoutModal(false);
    } catch (err: any) {
      console.error("Erreur logout:", err.message);
    }
  };

  const renderAuthButton = () => {
    if (user && user.email) {
      const firstLetter = user.email.charAt(0).toUpperCase();
      return (
        <div className="flex items-center space-x-4">
          {/* Bouton avec première lettre */}
          <Card className="cursor-pointer bg-white/20 backdrop-blur border-white/20 text-white p-4 flex items-center justify-center w-16 h-16 rounded-full text-2xl font-bold">
            {firstLetter}
          </Card>

          {/* Bouton déconnexion */}
          <Card
            className="cursor-pointer bg-red-500/80 hover:bg-red-600 text-white p-4 flex items-center justify-center w-16 h-16 rounded-full"
            onClick={() => setShowLogoutModal(true)}
          >
            <LogOut className="w-6 h-6" />
          </Card>
        </div>
      );
    }

    return (
      <Card
        className="cursor-pointer bg-white/20 backdrop-blur border-white/20 text-white p-4"
        onClick={() => navigate("/registre")}
      >
        <div className="flex items-center space-x-3">
          <Users className="w-8 h-8 text-accent" />
          <div>
            <h3 className="font-semibold">S'authentifier</h3>
            <p className="text-sm opacity-90">Pour creer l'arbre familiale</p>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen relative">
      {/* Modal */}
     {showLogoutModal && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
    <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center relative z-50">
      <button
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 z-50"
        onClick={() => setShowLogoutModal(false)}
      >
        <X className="w-5 h-5" />
      </button>
      <h2 className="text-lg font-bold mb-4">Déconnexion</h2>
      <p className="mb-6">Voulez-vous vraiment vous déconnecter ?</p>
      <div className="flex justify-center gap-4">
        <button
          className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300 z-50"
          onClick={() => setShowLogoutModal(false)}
        >
          Annuler
        </button>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 z-50"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </div>
    </div>
  </div>
)}


      {/* Header */}
      <header
        className="relative text-white shadow-glow w-full overflow-hidden bg-no-repeat bg-center bg-contain"
        style={{ backgroundImage: `url(${trees_removebg_preview})`, backgroundSize: "55%" }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative container mx-auto px-4 py-16 flex flex-col items-center justify-center h-full z-10">
          <div className="flex items-center justify-between container w-full space-x-4">
            <div className="text-center z-10">
              <h1 className="text-4xl font-bold mb-2">Arbre Généalogique</h1>
              <p className="text-lg opacity-90">Découvrez et explorez l'histoire de votre famille</p>
            </div>
            <div>{renderAuthButton()}</div>
          </div>
          
           <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto z-10 relative">
             <Card
              className=" bg-white/20 backdrop-blur border-white/20 text-white p-4"
              // onClick={() => navigate("/storytelling")}
            >
              <div className="flex items-center space-x-3">
                <Users className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Générations</h3>
                  <p className="text-sm opacity-90">générations représentées</p>
                </div>
              </div>
            </Card>

            <Card className="bg-white/20 backdrop-blur border-white/20 text-white p-4">
              <div className="flex items-center space-x-3">
                <Heart className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Relations</h3>
                  <p className="text-sm opacity-90">Mariages et filiations</p>
                </div>
              </div>
            </Card>

            <Card
              className="bg-white/20 backdrop-blur border-white/20 text-white p-4"
              // onClick={() => navigate("/history")}
            >
              <div className="flex items-center space-x-3">
                <BookOpen className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Histoire de la famille</h3>
                  <p className="text-sm opacity-90">Découvrez vos racines</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {!user ? <FamilyTreeSearch /> : <FamilyTrees user={user} />}
      </main>
    </div>
  );
};

export default Index;
