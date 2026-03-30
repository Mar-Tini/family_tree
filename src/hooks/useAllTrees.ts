import { useEffect, useState } from "react";
import { Tree } from "@/types/family";

export const useAllTrees = () => {
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrees = async () => {
      try {
        const res = await fetch("/api/trees/all");
        if (!res.ok) throw new Error("Erreur lors du fetch des arbres");
        const data: Tree[] = await res.json();
        setTrees(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTrees();
  }, []);

  return { trees, loading, error };
};
