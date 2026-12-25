export const mealExecutionService = {
  complete(
    mealId: string,
    body?: { consumedQuantity?: number; notes?: string },
  ) {
    return {
      url: `/meals/${mealId}/complete`,
      method: 'POST' as const,
      body: {
        ...(body?.consumedQuantity != null
          ? { consumedQuantity: body.consumedQuantity }
          : { consumedQuantity: 1 }),
        ...(body?.notes?.trim() ? { notes: body.notes.trim() } : {}),
      },
    };
  },
  partial(mealId: string, consumedQuantity: number) {
    return {
      url: `/meals/${mealId}/partial`,
      method: 'POST' as const,
      body: { consumedQuantity },
    };
  },
  skip(mealId: string) {
    return {
      url: `/meals/${mealId}/skip`,
      method: 'POST' as const,
    };
  },
  undo(mealId: string) {
    return {
      url: `/meals/${mealId}/undo`,
      method: 'POST' as const,
    };
  },
  replace(
    mealId: string,
    body: { foodId: string; quantity: number; skipRest: boolean },
  ) {
    return {
      url: `/meals/${mealId}/replace`,
      method: 'POST' as const,
      body,
    };
  },
  logEaten(body: {
    foodId: string;
    mealType: string;
    quantity: number;
    notes?: string;
  }) {
    return {
      url: '/meals/log-eaten',
      method: 'POST' as const,
      body: {
        foodId: body.foodId,
        mealType: body.mealType,
        quantity: body.quantity,
        ...(body.notes?.trim() ? { notes: body.notes.trim() } : {}),
      },
    };
  },
};
