import { FamilyTree, FamilyMember, Marriage, ParentChild } from './types/family';

const BASE_URL = 'https://family-tree-api-3pbs.onrender.com'; 

export const getTrees = async (): Promise<FamilyTree[]> => {
  const res = await fetch(`${BASE_URL}/trees/`);
  return res.json();
};

export const getTree = async (treeId: string): Promise<FamilyTree> => {
  const res = await fetch(`${BASE_URL}/trees/${treeId}`);
  return res.json();
};

export const addMember = async (treeId: string, member: FamilyMember, userId: string) => {
  const res = await fetch(`${BASE_URL}/trees/${treeId}/members/?user_id=${userId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(member)
  });
  return res.json();
};


export const deleteMemberApi = async (id: string): Promise<void> => {
  const response = await fetch(`${BASE_URL}/members/${id}`, {
    method: 'DELETE',
    headers: {
      accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Erreur suppression member ${id}`);
  }
};