import type {
  CreateFoodPayload,
  UpdateFoodPayload,
} from '@/lib/fitness/food/types';

export const foodsService = {
  lookUp(text: string) {
    return {
      url: '/foods/look-up',
      method: 'POST' as const,
      body: { text },
    };
  },
  photos(name: string) {
    return `/foods/photos?${new URLSearchParams({ name })}`;
  },
  createCustom(payload: CreateFoodPayload) {
    return {
      url: '/foods/custom',
      method: 'POST' as const,
      body: payload,
    };
  },
  createCatalog(payload: CreateFoodPayload) {
    return {
      url: '/foods',
      method: 'POST' as const,
      body: payload,
    };
  },
  update(foodId: string, payload: UpdateFoodPayload) {
    return {
      url: `/foods/${foodId}`,
      method: 'PATCH' as const,
      body: payload,
    };
  },
  delete(foodId: string) {
    return {
      url: `/foods/${foodId}`,
      method: 'DELETE' as const,
    };
  },
};
