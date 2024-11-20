// src/components/hooks/categories/useCategories.ts
import { useEffect, useState } from 'react';

import type { ICategory } from '@/apis/categories';
import Categories from '@/apis/categories';
import axiosInstance from '@/libs/axiosInstance';

export function useCategories() {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const category = new Categories(axiosInstance);

  const getCategories = async () => {
    setLoading(true);
    try {
      const response = await category.getCategoryList(); // Adjust the endpoint as needed
      setCategories(response.data);
    }
    catch (error) {
      console.error('Failed to fetch categories:', error);
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  return { categories, loading, getCategories };
}
