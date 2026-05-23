import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';
import { db } from '../firebase/config';

export function usePrompts(categoryFilter = '', searchQuery = '', limitCount = 20) {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, 'prompts'), orderBy('createdAt', 'desc'), limit(limitCount));

    if (categoryFilter) {
      q = query(
        collection(db, 'prompts'),
        where('category', '==', categoryFilter),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
    }

    const unsub = onSnapshot(q, (snapshot) => {
      let results = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

      if (searchQuery) {
        const lower = searchQuery.toLowerCase();
        results = results.filter(
          (p) =>
            p.title?.toLowerCase().includes(lower) ||
            p.prompt?.toLowerCase().includes(lower) ||
            p.tags?.some((t) => t.toLowerCase().includes(lower))
        );
      }

      setPrompts(results);
      setLoading(false);
    });

    return () => {
      setLoading(true);
      unsub();
    };
  }, [categoryFilter, searchQuery, limitCount]);

  return { prompts, loading };
}
