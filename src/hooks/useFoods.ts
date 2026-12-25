'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useGetFoodCategoriesQuery,
  useGetFoodsQuery,
} from '@/lib/services/foodApi';

const DEFAULT_PAGE_SIZE = 20;

export function useFoods({
  pageSize = DEFAULT_PAGE_SIZE,
  initialSearch = '',
} = {}) {
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState<string>('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: pageSize,
      search: debouncedSearch || undefined,
      category: categoryId !== 'all' ? categoryId : undefined,
    }),
    [categoryId, debouncedSearch, page, pageSize],
  );

  const {
    data: foodsResult,
    isLoading: isFoodsLoading,
    isFetching: isFoodsFetching,
    isError: isFoodsError,
    refetch: refetchFoods,
  } = useGetFoodsQuery(queryParams);

  const {
    data: categoriesResult,
    error: categoriesError,
    isFetching: isCategoriesFetching,
    refetch: refetchCategoriesQuery,
  } = useGetFoodCategoriesQuery();

  const isCategoriesError = Boolean(categoriesError) && !categoriesResult;
  const refetchCategories = () => {
    void refetchCategoriesQuery();
  };

  const foods = foodsResult?.items ?? [];
  const meta = foodsResult?.meta;
  const categories = categoriesResult?.tabs ?? categoriesResult?.allowedCategories ?? [];

  function handleSearchChange(value: string) {
    setSearch(value);
  }

  function handleCategoryChange(value: string) {
    setCategoryId(value);
    setPage(1);
  }

  return {
    foods,
    allFoods: foods,
    categories,
    categoriesResult,
    meta,
    search,
    setSearch: handleSearchChange,
    categoryId,
    setCategoryId: handleCategoryChange,
    page,
    setPage,
    canGoPrevious: (meta?.page ?? 1) > 1,
    canGoNext: (meta?.page ?? 1) < (meta?.totalPages ?? 0),
    isLoading: isFoodsLoading && !foodsResult,
    isFetching: isFoodsFetching,
    isError: isFoodsError,
    isCategoriesError,
    isCategoriesFetching,
    refetchCategories,
    refetch: () => {
      void refetchFoods();
      void refetchCategoriesQuery();
    },
  };
}
