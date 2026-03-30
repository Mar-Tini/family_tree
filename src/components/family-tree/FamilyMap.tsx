import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FamilyMapProps {
  locations?: Array<{
    name: string;
    coordinates: [number, number];
    year?: string;
    description: string;
    type: 'origin' | 'migration' | 'settlement';
  }>;
}

const FamilyMap: React.FC<FamilyMapProps> = ({ locations }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const { toast } = useToast();

  // Lieux par défaut de l'histoire familiale
  const defaultLocations = [
    {
      name: "Provence - Origines familiales",
      coordinates: [5.4, 43.3] as [number, number],
      year: "1850",
      description: "Région d'origine de la famille Martin, où nos ancêtres cultivaient la terre",
      type: "origin" as const
    },
    {
      name: "Marseille - Première boulangerie",
      coordinates: [5.375, 43.296] as [number, number],
      year: "1920",
      description: "Ouverture de la première boulangerie familiale",
      type: "settlement" as const
    },
    {
      name: "Région PACA - Expansion",
      coordinates: [6.0, 43.7] as [number, number],
      year: "1980",
      description: "Expansion de l'entreprise familiale dans toute la région",
      type: "migration" as const
    }
  ];

  const familyLocations = locations || defaultLocations;

  const initializeMap = (token: string) => {
    if (!mapContainer.current || !token) return;

    try {
      mapboxgl.accessToken = token;
      
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/outdoors-v12',
        center: [5.4, 43.3], // Centré sur la Provence
        zoom: 8,
        pitch: 45,
      });

      // Ajouter les contrôles de navigation
      map.current.addControl(
        new mapboxgl.NavigationControl({
          visualizePitch: true,
        }),
        'top-right'
      );

      // Quand la carte est chargée
      map.current.on('load', () => {
        setIsMapLoaded(true);
        
        // Ajouter les marqueurs pour chaque lieu
        familyLocations.forEach((location, index) => {
          const markerColor = location.type === 'origin' ? '#3b82f6' : 
                             location.type === 'settlement' ? '#10b981' : '#f59e0b';
          
          // Créer un élément HTML personnalisé pour le marqueur
          const markerElement = document.createElement('div');
          markerElement.className = 'family-marker';
          markerElement.style.cssText = `
            width: 40px;
            height: 40px;
            background: ${markerColor};
            border: 3px solid white;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            position: relative;
          `;
          
          // Ajouter une icône
          const icon = document.createElement('div');
          icon.innerHTML = '📍';
          icon.style.fontSize = '16px';
          markerElement.appendChild(icon);

          // Créer le marqueur
          const marker = new mapboxgl.Marker({ element: markerElement })
            .setLngLat(location.coordinates)
            .addTo(map.current!);

          // Créer une popup
          const popup = new mapboxgl.Popup({
            offset: 25,
            className: 'family-popup'
          }).setHTML(`
            <div class="p-3">
              <h3 class="font-semibold text-foreground mb-2">${location.name}</h3>
              <p class="text-sm text-muted-foreground mb-2">${location.description}</p>
              ${location.year ? `<div class="text-xs bg-primary/10 text-primary px-2 py-1 rounded">${location.year}</div>` : ''}
            </div>
          `);

          // Attacher la popup au marqueur
          markerElement.addEventListener('click', () => {
            popup.setLngLat(location.coordinates).addTo(map.current!);
          });
        });

        // Ajuster la vue pour inclure tous les points
        if (familyLocations.length > 1) {
          const bounds = new mapboxgl.LngLatBounds();
          familyLocations.forEach(location => {
            bounds.extend(location.coordinates);
          });
          map.current!.fitBounds(bounds, { padding: 50 });
        }

        toast({
          title: "Carte chargée",
          description: "Les lieux familiaux ont été ajoutés à la carte.",
        });
      });

    } catch (error) {
      console.error('Erreur lors de l\'initialisation de la carte:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la carte. Vérifiez votre token Mapbox.",
        variant: "destructive",
      });
    }
  };

  const handleTokenSubmit = () => {
    if (mapboxToken.trim()) {
      localStorage.setItem('mapbox-token', mapboxToken);
      initializeMap(mapboxToken);
    } else {
      toast({
        title: "Token requis",
        description: "Veuillez entrer votre token Mapbox public.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    // Vérifier s'il y a un token stocké
    const storedToken = localStorage.getItem('mapbox-token');
    if (storedToken) {
      setMapboxToken(storedToken);
      initializeMap(storedToken);
    }

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  if (!isMapLoaded && !mapboxToken) {
    return (
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            Configuration Mapbox
          </CardTitle>
          <CardDescription>
            Pour afficher la carte des origines familiales, vous devez fournir votre token Mapbox public.
            <br />
            <a 
              href="https://mapbox.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline mt-2 inline-block"
            >
              Obtenez votre token gratuit sur mapbox.com →
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mapbox-token">Token Mapbox Public</Label>
            <Input
              id="mapbox-token"
              type="text"
              placeholder="pk.eyJ1IjoieW91ci11c2VybmFtZSI..."
              value={mapboxToken}
              onChange={(e) => setMapboxToken(e.target.value)}
            />
          </div>
          <Button onClick={handleTokenSubmit} className="w-full gap-2">
            <Globe className="h-4 w-4" />
            Charger la carte
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Légende */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Lieux de l'Histoire Familiale
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow"></div>
              <span>Origines</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow"></div>
              <span>Établissements</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-amber-500 rounded-full border-2 border-white shadow"></div>
              <span>Migrations</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Carte */}
      <Card className="shadow-card overflow-hidden">
        <div 
          ref={mapContainer} 
          className="w-full h-[500px] bg-muted rounded-lg"
          style={{ minHeight: '500px' }}
        />
      </Card>

      {/* Bouton pour changer le token */}
      <div className="text-center">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => {
            localStorage.removeItem('mapbox-token');
            setMapboxToken('');
            setIsMapLoaded(false);
            if (map.current) {
              map.current.remove();
              map.current = null;
            }
          }}
        >
          Changer le token Mapbox
        </Button>
      </div>
    </div>
  );
};

export default FamilyMap;