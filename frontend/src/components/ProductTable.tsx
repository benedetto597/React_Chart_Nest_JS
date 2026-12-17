import React from 'react';
import { Product } from '../features/catalog/types';

interface ProductTableProps {
  products: Product[];
  deletingIds: number[];
  onDelete: (id: number) => void;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('en-US');

export function ProductTable({
  products,
  deletingIds,
  onDelete,
}: ProductTableProps) {
  return (
    <section className="dk-panel" aria-label="Product catalog">
      <div className="panel-header">
        <h2>Products ({products.length})</h2>
        <p className="panel-caption">
          Seed rows are read-only; visitor entries can be deleted.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="empty-state">
          No products in the catalog yet. Add a product above to populate the
          table and charts.
        </p>
      ) : (
        <div className="dk-table-scroll">
          <table className="dk-table product-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Brand</th>
                <th>Category</th>
                <th className="num-col">Price</th>
                <th className="num-col">Stock</th>
                <th className="action-col">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isReadOnly = Boolean(product.readOnly || product.isSeed);
                const isDeleting = deletingIds.includes(product.id);
                return (
                  <tr key={product.id}>
                    <td className="product-name-cell">{product.name}</td>
                    <td>{product.brand?.name ?? '—'}</td>
                    <td>{product.category?.name ?? '—'}</td>
                    <td className="num-col dk-num">
                      {currencyFormatter.format(product.price)}
                    </td>
                    <td className="num-col dk-num">
                      {integerFormatter.format(product.stock)}
                    </td>
                    <td className="action-col">
                      {isReadOnly ? (
                        <span className="dk-chip">Seed</span>
                      ) : (
                        <button
                          type="button"
                          className="dk-btn dk-btn--ghost btn-delete"
                          onClick={() => onDelete(product.id)}
                          disabled={isDeleting}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
