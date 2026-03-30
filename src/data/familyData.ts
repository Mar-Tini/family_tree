import { FamilyTree } from '@/types/family';
import grandfatherAvatar from '@/assets/grandfather-avatar.png';
import grandmotherAvatar from '@/assets/grandmother-avatar.png';
import fatherAvatar from '@/assets/father-avatar.png';
import motherAvatar from '@/assets/mother-avatar.png';
import imamge_enfant_1 from '@/assets/enfant_1.png'; 
import imamge_enfant_2 from '@/assets/enfant_2.png'; 
import imamge_enfant_3 from '@/assets/enfant_3.png'; 
import imamge_adulte_1 from '@/assets/adulte_1.png'; 
import belle_fille_1 from '@/assets/belle_fille_1.png'; 

export const sampleFamilyTree: FamilyTree = {
  members: [
    // BLOC 1 : GRANDS-PARENTS SEULEMENT (Génération 1)
    // Couple Durand - Côté gauche
    {
      id: 'grand-pere-1',
      firstName: 'Pierre',
      lastName: 'Durand',
      birthDate: '1945-03-15',
      gender: 'male',
      photo: grandfatherAvatar,
      spouseId: 'grand-mere-1',
      childrenIds: ['pere-1', 'oncle-1'],
      generation: 1,
    },
    {
      id: 'grand-mere-1',
      firstName: 'Marie',
      lastName: 'Durand',
      birthDate: '1948-07-22',
      gender: 'female',
      photo: grandmotherAvatar,
      spouseId: 'grand-pere-1',
      childrenIds: ['pere-1', 'oncle-1'],
      generation: 1,

    },

    // BLOC 2 : ENFANTS DES GRANDS-PARENTS + LEURS ÉPOUX (Génération 2)
    // Paul (célibataire) - Fils des Durand
    {
      id: 'oncle-1',
      firstName: 'Paul',
      lastName: 'Durand',
      birthDate: '1968-04-25',
      gender:'male',
      photo:imamge_adulte_1, 
      spouseId:'belle-fille-1',
      parentIds: ['grand-pere-1', 'grand-mere-1'],
      childrenIds: ['enfant-4'],
      generation: 2,
    
    },
    {
      id: 'belle-fille-1',
      firstName: 'Emily',
      lastName: 'Durand',
      birthDate: '2003-01-24',
      gender: 'female',
      spouseId:'oncle-1',
      photo: belle_fille_1,
      childrenIds: ['enfant-4'],
      generation: 2,
   
   
    }, 
    {
      id: 'enfant-4',
      firstName: 'Emma',
      lastName: 'Durand',
      birthDate: '2003-01-24',
      gender: 'female',
      photo:imamge_enfant_3,
      parentIds: ['oncle-1', 'belle-fille-1'],
      generation: 3,
   
    },

    // Couple Michel + Sophie - Fils Durand + Fille Martin
    {
      id: 'pere-1',
      firstName: 'Michel',
      lastName: 'Durand',
      birthDate: '1970-09-12',
      gender: 'male',
      photo: fatherAvatar,
      parentIds: ['grand-pere-1', 'grand-mere-1'],
      spouseId: 'mere-1',
      childrenIds: ['enfant-1', 'enfant-2'],
      generation: 2,

    },
    {
      id: 'mere-1',
      firstName: 'Sophie',
      lastName: 'Durand',
      birthDate: '1972-12-03',
      gender: 'female',
      photo: motherAvatar,
      parentIds: ['grand-pere-2', 'grand-mere-2'],
      spouseId: 'pere-1',
      childrenIds: ['enfant-1', 'enfant-2'],
      generation: 2,
    
    },
    
    // BLOC 3 : PETITS-ENFANTS (Génération 3)
    // Enfants de Michel et Sophie
    {
      id: 'enfant-1',
      firstName: 'Lucas',
      lastName: 'Durand',
      birthDate: '2000-06-18',
      gender: 'male',
      photo:imamge_enfant_1, 
      parentIds: ['pere-1', 'mere-1'],
      generation: 3,
      
    },
    {
      id: 'enfant-2',
      firstName: 'Stive',
      lastName: 'Durand',
      birthDate: '2003-01-24',
      gender: 'male',
      photo:imamge_enfant_2,
      parentIds: ['pere-1', 'mere-1'],
      generation: 3,
    }, 


  ],
  relationships: {
    marriages: [
      {
        spouseIds: ['grand-pere-1', 'grand-mere-1'],
        marriageDate: '1968-06-15',
        childrenIds: ['pere-1', 'oncle-1']  
      },
      {
        spouseIds: ['pere-1', 'mere-1'],
        marriageDate: '1998-05-12',
        childrenIds: undefined
      }, 
      {
        spouseIds: ['oncle-1', 'belle-fille-1'],
        marriageDate: '1998-05-12',
        childrenIds: undefined
      }
    ],
    parentChild: [
      { parentId: 'grand-pere-1', childId: 'pere-1' },
      { parentId: 'grand-mere-1', childId: 'pere-1' },
      { parentId: 'grand-pere-1', childId: 'oncle-1' },
      { parentId: 'grand-mere-1', childId: 'oncle-1' },

      { parentId: 'pere-1', childId: 'enfant-1' },
      { parentId: 'mere-1', childId: 'enfant-1' },
      { parentId: 'pere-1', childId: 'enfant-2' },
      { parentId: 'mere-1', childId: 'enfant-2' },
      { parentId: 'pere-1', childId: 'enfant-3' },
      { parentId: 'mere-1', childId: 'enfant-3' },
      { parentId: 'oncle-1', childId: 'enfant-4' },
      { parentId: 'belle-fille-1', childId: 'enfant-4' },
    ]
  }
};