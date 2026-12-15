import { expect, test, describe } from '@jest/globals';

import {
  constructorReducer,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor,
} from '../constructorSlice';

import type { TIngredient, TConstructorState } from '@utils-types';

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

const mockBun: TIngredient = {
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
};

const mockSecondBun: TIngredient = {
  ...mockBun,
  _id: '2',
  name: 'Вторая булка',
};

const mockIngredient: TIngredient = {
  ...mockBun,
  _id: '3',
  name: 'Тестовая начинка',
  type: 'main',
};

const mockSecondIngredient: TIngredient = {
  ...mockIngredient,
  _id: '4',
  name: 'Вторая начинка',
};

const filledState: TConstructorState = {
  bun: {
    ...mockBun,
    id: 'bun-1',
  },
  ingredients: [
    {
      ...mockIngredient,
      id: 'ingredient-1',
    },
    {
      ...mockSecondIngredient,
      id: 'ingredient-2',
    },
  ],
};

describe('Тест начального состояния', () => {
  test('Возвращение начального состояния', () => {
    const newState = constructorReducer(undefined, {
      type: 'UNKNOWN',
    });

    expect(newState).toEqual(initialState);
  });
});

describe('Тесты синхронных экшенов', () => {
  test('Добавление булки', () => {
    const action = addIngredient(mockBun);

    const newState = constructorReducer(initialState, action);

    expect(newState).toEqual({
      ...initialState,
      bun: action.payload,
    });
  });

  test('Замена булки', () => {
    const action = addIngredient(mockSecondBun);

    const newState = constructorReducer(filledState, action);

    expect(newState).toEqual({
      ...filledState,
      bun: action.payload,
    });
  });

  test('Добавление начинки', () => {
    const action = addIngredient(mockIngredient);

    const newState = constructorReducer(initialState, action);

    expect(newState).toEqual({
      ...initialState,
      ingredients: [action.payload],
    });
  });

  test('Удаление начинки', () => {
    const newState = constructorReducer(filledState, removeIngredient('ingredient-1'));

    expect(newState).toEqual({
      ...filledState,
      ingredients: [filledState.ingredients[1]],
    });
  });

  test('Перемещение начинки вверх', () => {
    const newState = constructorReducer(filledState, moveIngredient({ from: 1, to: 0 }));

    expect(newState).toEqual({
      ...filledState,
      ingredients: [filledState.ingredients[1], filledState.ingredients[0]],
    });
  });

  test('Перемещение начинки вниз', () => {
    const newState = constructorReducer(filledState, moveIngredient({ from: 0, to: 1 }));

    expect(newState).toEqual({
      ...filledState,
      ingredients: [filledState.ingredients[1], filledState.ingredients[0]],
    });
  });

  test('Очистка конструктора', () => {
    const newState = constructorReducer(filledState, clearConstructor());

    expect(newState).toEqual(initialState);
  });
});
