import catalogReducer, {
  addProduct,
  clearActionError,
  clearSubmitError,
  initialState,
  loadDashboard,
  removeProduct,
} from './catalogSlice';

describe('catalogSlice', () => {
  it('handles initial loading and fulfilled dashboard state', () => {
    const loadingState = catalogReducer(
      initialState,
      loadDashboard.pending('req-1', undefined)
    );
    expect(loadingState.status).toBe('loading');
    expect(loadingState.error).toBeNull();

    const payload = {
      brands: [
        {
          id: 1,
          name: 'Aether Audio',
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      categories: [
        {
          id: 1,
          name: 'Audio',
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      products: [
        {
          id: 1,
          name: 'Aether Pulse',
          price: 199.99,
          stock: 10,
          brandId: 1,
          categoryId: 1,
          brand: { id: 1, name: 'Aether Audio' },
          category: { id: 1, name: 'Audio' },
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      stats: {
        productsByBrand: [{ name: 'Aether Audio', count: 1 }],
        stockValueByCategory: [{ name: 'Audio', value: 1999.9 }],
        totals: { products: 1, units: 10, stockValue: 1999.9 },
      },
    };

    const loadedState = catalogReducer(
      loadingState,
      loadDashboard.fulfilled(payload, 'req-1', undefined)
    );
    expect(loadedState.status).toBe('succeeded');
    expect(loadedState.products).toHaveLength(1);
    expect(loadedState.stats?.totals.products).toBe(1);
  });

  it('tracks submit and delete errors and allows clearing them', () => {
    const submitFailed = catalogReducer(
      initialState,
      addProduct.rejected(
        new Error('Validation failed'),
        'req-2',
        { name: 'Test', price: 10, stock: 1, brandId: 1, categoryId: 1 }
      )
    );
    expect(submitFailed.submitting).toBe(false);
    expect(submitFailed.submitError).toBe('Validation failed');

    const clearedSubmit = catalogReducer(submitFailed, clearSubmitError());
    expect(clearedSubmit.submitError).toBeNull();

    const deleteFailed = catalogReducer(
      { ...initialState, deletingIds: [5] },
      removeProduct.rejected(new Error('Forbidden'), 'req-3', 5)
    );
    expect(deleteFailed.deletingIds).toEqual([]);
    expect(deleteFailed.actionError).toBe('Forbidden');

    const clearedAction = catalogReducer(deleteFailed, clearActionError());
    expect(clearedAction.actionError).toBeNull();
  });
});
