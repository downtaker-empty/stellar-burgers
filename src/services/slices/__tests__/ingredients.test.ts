import { expect, test, describe } from '@jest/globals';

import { ingredientsReducer, fetchIngredients } from '../ingredientsSlice';

import type { TIngredient } from '@utils-types';

const initialState = {
  ingredients: [],
  isLoading: false,
  error: null,
};

const mockIngredients: TIngredient[] = [
  {
    _id: '1',
    name: 'Тестовая булка',
    type: 'bun',
    proteins: 10,
    fat: 5,
    carbohydrates: 20,
    calories: 100,
    price: 200,
    image: 'image.png',
    image_mobile: 'image-mobile.png',
    image_large: 'image-large.png',
  },
];

describe('Тест начального состояния', () => {
  test('Возвращение начального состояния', () => {
    const newState = ingredientsReducer(undefined, {
      type: 'UNKNOWN',
    });

    expect(newState).toEqual(initialState);
  });
});

describe('Тесты асинхронных экшенов', () => {
  test('Начало загрузки ингредиентов', () => {
    const newState = ingredientsReducer(
      {
        ...initialState,
        error: { message: 'Старая ошибка' },
      },
      fetchIngredients.pending('requestId')
    );

    expect(newState).toEqual({
      ...initialState,
      isLoading: true,
      error: null,
    });
  });

  test('Успешная загрузка ингредиентов', () => {
    const loadingState = {
      ...initialState,
      isLoading: true,
    };

    const newState = ingredientsReducer(
      loadingState,
      fetchIngredients.fulfilled(mockIngredients, 'requestId')
    );

    expect(newState).toEqual({
      ...initialState,
      ingredients: mockIngredients,
      isLoading: false,
    });
  });

  test('Ошибка загрузки ингредиентов', () => {
    const loadingState = {
      ...initialState,
      isLoading: true,
    };

    const action = fetchIngredients.rejected(
      new Error('Ошибка загрузки ингредиентов'),
      'requestId'
    );

    const newState = ingredientsReducer(loadingState, action);

    expect(newState).toEqual({
      ...initialState,
      isLoading: false,
      error: action.error,
    });

    expect(newState.error).toEqual(
      expect.objectContaining({
        message: 'Ошибка загрузки ингредиентов',
      })
    );
  });
});
