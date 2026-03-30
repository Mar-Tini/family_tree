import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, BookOpen, Users, Heart, Baby, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { sampleFamilyTree } from "@/data/familyData";
import { FamilyMember } from "@/types/family";
import trees_removebg_preview from '@/assets/trees_removebg_preview.png';

const Storytelling = () => {
  const navigate = useNavigate();
  const [generatedStory, setGeneratedStory] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const generateFamilyStory = () => {
    setIsGenerating(true);

    const generations = new Map<number, FamilyMember[]>();
    sampleFamilyTree.members.forEach(member => {
      if (!generations.has(member.generation)) generations.set(member.generation, []);
      generations.get(member.generation)!.push(member);
    });

    const marriages = sampleFamilyTree.relationships.marriages;

    let story = "";

    // === Génération 1 : Les Fondateurs ===
    const gen1 = generations.get(1) || [];
    story += "## Chapitre 1 : Les Fondateurs\n\n";

    const lastNamesGen1 = Array.from(new Set(gen1.map(m => m.lastName)));
    lastNamesGen1.forEach(name => {
      const couple = gen1.filter(m => m.lastName === name);
      if (couple.length === 2) {
        const husband = couple.find(m => m.gender === "male");
        const wife = couple.find(m => m.gender === "female");
        const marriage = marriages.find(m =>
          m.spouseIds.includes(husband?.id || "") && m.spouseIds.includes(wife?.id || "")
        );
        story += `Notre histoire familiale commence avec **${husband?.firstName} ${husband?.lastName}**, né en ${husband?.birthDate?.split('-')[0]}, et **${wife?.firstName} ${wife?.lastName}**, née en ${wife?.birthDate?.split('-')[0]}. Ce couple fondateur s'unit par les liens du mariage${marriage?.marriageDate ? ` le ${new Date(marriage.marriageDate).toLocaleDateString('fr-FR')}` : ''}, posant ainsi les premières pierres de notre lignée.\n\n`;
      }
    });

 // === Génération 2 : L'Expansion ===
const gen2 = generations.get(2) || [];
story += "## Chapitre 2 : L'Expansion Familiale\n\n";
story += `Les années passant, les fondateurs voient grandir leur descendance. `;

// Gérer les mariages dynamiquement (une phrase par mariage)
const processedMarriages = new Set<string>();
marriages.forEach(marriage => {
  // Vérifier si les deux conjoints sont dans la génération 2
  const spouses = marriage.spouseIds
    .map(id => gen2.find(m => m.id === id))
    .filter(Boolean) as FamilyMember[];

  if (spouses.length === 2) {
    // Eviter de répéter le mariage
    const key = spouses.map(s => s.id).sort().join("-");
    if (!processedMarriages.has(key)) {
      processedMarriages.add(key);
      story += `\n\nLe destin unit **${spouses[0].firstName} ${spouses[0].lastName}**, né en ${spouses[0].birthDate?.split('-')[0]}, à **${spouses[1].firstName} ${spouses[1].lastName}**, né(e) en ${spouses[1].birthDate?.split('-')[0]}. Leur union${marriage.marriageDate ? ` célébrée le ${new Date(marriage.marriageDate).toLocaleDateString('fr-FR')}` : ''} marque le rapprochement de deux lignées familiales, créant une nouvelle branche prometteuse de notre arbre généalogique.\n\n`;
    }
  }
});

// Gérer les célibataires (membres sans mariage)
gen2.forEach(member => {
  const hasMarriage = marriages.some(m => m.spouseIds.includes(member.id));
  if (!hasMarriage) {
    story += `**${member.firstName} ${member.lastName}**, né en ${member.birthDate?.split('-')[0]}, grandit dans cette famille aimante et choisit sa propre voie dans la vie. `;
  }
});

    // === Génération 3 : La Nouvelle Génération ===
    const gen3 = generations.get(3) || [];
    story += "## Chapitre 3 : La Nouvelle Génération\n\n";
    story += `Avec l'arrivée de la troisième génération, notre famille s'épanouit pleinement. `;

    gen3.forEach(member => {
      const parents = sampleFamilyTree.relationships.marriages.find(m =>
        m.childrenIds?.includes(member.id)
      );
      if (!parents) {
        story += `**${member.firstName} ${member.lastName}**, né en ${member.birthDate?.split('-')[0]}, suit son propre chemin et contribue à l'histoire familiale. `;
      } else {
        story += `\n\nDe l'union de ${parents.spouseIds.map(id => {
          const p = sampleFamilyTree.members.find(m => m.id === id);
          return p ? `**${p.firstName} ${p.lastName}**` : "";
        }).join(" et ")} naît **${member.firstName} ${member.lastName}**, né en ${member.birthDate?.split('-')[0]}. `;
      }
    });

    // === Épilogue ===
    story += "\n\n## Épilogue : Un Héritage Vivant\n\n";
    story += `Aujourd'hui, notre famille compte **${sampleFamilyTree.members.length} membres** répartis sur **${Math.max(...sampleFamilyTree.members.map(m => m.generation))} générations**. Chaque membre, avec ses rêves, ses accomplissements et sa personnalité unique, contribue à enrichir le tissu de notre histoire familiale.\n\n`;
    story += `Cette histoire, loin d'être terminée, continue de s'écrire jour après jour, portée par l'amour, les traditions et les valeurs transmises de génération en génération. Notre arbre généalogique n'est pas seulement un assemblage de noms et de dates, mais le témoignage vivant d'un héritage précieux qui nous unit tous.`;

    setTimeout(() => {
      setGeneratedStory(story);
      setIsGenerating(false);
    }, 1000);
  };

  useEffect(() => {
    generateFamilyStory();
  }, []);

  const formatStoryForDisplay = (story: string) => {
    return story.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h2 key={index} className="text-2xl font-bold text-primary mt-8 mb-4 flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            {line.replace('## ', '')}
          </h2>
        );
      } else if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={index} className="text-muted-foreground leading-relaxed mb-4">
            {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-foreground font-semibold">{part}</strong> : part)}
          </p>
        );
      } else if (line.trim() === '') {
        return <div key={index} className="mb-2" />;
      } else {
        return <p key={index} className="text-muted-foreground leading-relaxed mb-4">{line}</p>;
      }
    });
  };

  return (
    <div
      className="min-h-screen p-4 relative bg-black/60 bg-no-repeat bg-center bg-contain"
      style={{ backgroundImage: `url(${trees_removebg_preview})` }}
    >
      <div className="container mx-auto max-w-8xl z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-8">
            <Button variant="outline" size="sm" onClick={() => navigate("/")} className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Retour à l'arbre
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
                <Sparkles className="h-8 w-8 text-primary" /> Storytelling Familial
              </h1>
              <p className="text-muted-foreground mt-2">L'histoire automatique de notre famille</p>
            </div>
          </div>
          <Button onClick={generateFamilyStory} disabled={isGenerating} className="gap-2">
            <BookOpen className="h-4 w-4" /> {isGenerating ? "Génération..." : "Régénérer l'histoire"}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{sampleFamilyTree.members.length}</div>
              <div className="text-sm text-muted-foreground">Membres de la famille</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{sampleFamilyTree.relationships.marriages.length}</div>
              <div className="text-sm text-muted-foreground">Unions</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <Baby className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{Math.max(...sampleFamilyTree.members.map(m => m.generation))}</div>
              <div className="text-sm text-muted-foreground">Générations</div>
            </CardContent>
          </Card>
        </div>

        {/* Story Content */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" /> Notre Histoire Familiale
            </CardTitle>
            <CardDescription>Récit automatiquement généré à partir de notre arbre généalogique</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-lg max-w-none">
            {isGenerating ? (
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 text-primary mx-auto mb-4 animate-spin" />
                <p className="text-muted-foreground">Génération de votre histoire familiale en cours...</p>
              </div>
            ) : (
              <div className="space-y-2">{formatStoryForDisplay(generatedStory)}</div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center">
          <Separator className="mb-6" />
          <p className="text-sm text-muted-foreground">
            Cette histoire a été générée automatiquement à partir des données de votre arbre généalogique.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Storytelling;
