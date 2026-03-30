export interface FamilyMember {
  id: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  deathDate?: string;
  gender: 'male' | 'female';
  photo?: string;
  spouseId?: string;
  parentIds?: string[];
  childrenIds?: string[];
  generation: number;
  userId: string
}

export interface FamilyTree {
  members: FamilyMember[];
  relationships: {
    marriages: Marriage[]
    parentChild: ParentChild[]
  };
  userId: string
}


// ******************************
export interface Marriage {
  id: any;
  spouseIds: [string, string]; 
  marriageDate?: string;      
  childrenIds?: string[];
  userId: string
}

export interface ParentChild {
  id: any;
  parentId: string;
  childId: string;
  userId: string
}


// ///////////
export interface Relationships {
  marriages: Marriage[];
  parentChild: ParentChild[];
  userId: string
}

export interface Tree {
  treeId: string;
  name: string;
  ownerId: string;
  members: FamilyMember[];
  relationships: Relationships;

}
