import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, Edit, Calendar, MapPin, Users, BookOpen, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import FamilyMap from "@/components/family-tree/FamilyMap";
import trees_removebg_preview from '@/assets/trees_removebg_preview.png'; 
const FamilyHistory = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [familyStory, setFamilyStory] = useState({
    origin: "Notre famille trouve ses racines dans la région de Provence, où nos ancêtres cultivaient la terre depuis plusieurs générations. Les premiers traces remontent au XVIIIe siècle avec Jean-Baptiste Martin, forgeron de profession.",
    traditions: "Chaque année, la famille se réunit pour célébrer la Saint-Jean, une tradition transmise depuis nos arrière-grands-parents. La recette secrète de la bouillabaisse de grand-mère Marie reste un trésor familial jalousement gardé.",
    timeline: [
      { year: "1850", event: "Installation de la famille dans le village", location: "Provence" },
      { year: "1920", event: "Ouverture de la première boulangerie familiale", location: "Marseille" },
      { year: "1945", event: "Reconstruction après la guerre", location: "Marseille" },
      { year: "1980", event: "Expansion de l'entreprise familiale", location: "Région PACA" },
      { year: "2000", event: "Nouvelle génération reprend l'héritage", location: "France entière" }
    ]
  });

  const [tempStory, setTempStory] = useState(familyStory);

  const handleSave = () => {
    setFamilyStory(tempStory);
    setIsEditing(false);
    toast({
      title: "Histoire sauvegardée",
      description: "L'histoire de votre famille a été mise à jour avec succès.",
    });
  };

  const handleCancel = () => {
    setTempStory(familyStory);
    setIsEditing(false);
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
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate("/")}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour à l'arbre
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-foreground">Histoire de la famille</h1>
              <p className="text-muted-foreground mt-2">Découvrez les origines et traditions de notre lignée</p>
            </div>
          </div>
          
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gap-2">
              <Edit className="h-4 w-4" />
              Modifier l'histoire
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleSave} className="gap-2">
                <Save className="h-4 w-4" />
                Sauvegarder
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Annuler
              </Button>
            </div>
          )}
        </div>

        <Tabs defaultValue="origins" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="origins" className="gap-2">
              <BookOpen className="h-4 w-4" />
              Origines
            </TabsTrigger>
            <TabsTrigger value="traditions" className="gap-2">
              <Users className="h-4 w-4" />
              Traditions
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-2">
              <Calendar className="h-4 w-4" />
              Chronologie
            </TabsTrigger>
            <TabsTrigger value="map" className="gap-2">
              <Globe className="h-4 w-4" />
              Carte
            </TabsTrigger>
          </TabsList>

          {/* Origins Tab */}
          <TabsContent value="origins">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Les Origines de Notre Famille
                </CardTitle>
                <CardDescription>
                  Découvrez d'où vient notre famille et comment tout a commencé
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <Label htmlFor="origin">Histoire des origines</Label>
                    <Textarea
                      id="origin"
                      value={tempStory.origin}
                      onChange={(e) => setTempStory(prev => ({...prev, origin: e.target.value}))}
                      rows={8}
                      placeholder="Racontez l'histoire des origines de votre famille..."
                    />
                  </div>
                ) : (
                  <div className="prose prose-lg max-w-none">
                    <p className="text-muted-foreground leading-relaxed">
                      {familyStory.origin}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Traditions Tab */}
          <TabsContent value="traditions">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Traditions Familiales
                </CardTitle>
                <CardDescription>
                  Les coutumes et traditions transmises de génération en génération
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <Label htmlFor="traditions">Traditions familiales</Label>
                    <Textarea
                      id="traditions"
                      value={tempStory.traditions}
                      onChange={(e) => setTempStory(prev => ({...prev, traditions: e.target.value}))}
                      rows={8}
                      placeholder="Décrivez les traditions de votre famille..."
                    />
                  </div>
                ) : (
                  <div className="prose prose-lg max-w-none">
                    <p className="text-muted-foreground leading-relaxed">
                      {familyStory.traditions}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Chronologie Familiale
                </CardTitle>
                <CardDescription>
                  Les événements marquants de l'histoire familiale
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {familyStory.timeline.map((event, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <Badge variant="secondary" className="mb-2">
                          {event.year}
                        </Badge>
                        {index < familyStory.timeline.length - 1 && (
                          <div className="w-px h-16 bg-border"></div>
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <h3 className="font-semibold">{event.event}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Map Tab */}
          <TabsContent value="map">
            <FamilyMap />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center">
          <Separator className="mb-6" />
          <p className="text-sm text-muted-foreground">
            Cette histoire familiale est un héritage précieux à transmettre aux générations futures.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FamilyHistory;