import React, { FormEvent, useEffect, useState } from 'react';
import { Brand, Category, CreateProductInput } from '../features/catalog/types';

interface AddProductFormProps {
  brands: Brand[];
  categories: Category[];
  submitting: boolean;
  submitError: string | null;
  onSubmit: (payload: CreateProductInput) => Promise<boolean>;
  onClearError: () => void;
}

const PRICE_REGEX = /^\d+(\.\d{1,2})?$/;
const MAX_PRICE = 99999999.99;
const MAX_STOCK = 1000000;

export function AddProductForm({
  brands,
  categories,
  submitting,
  submitError,
  onSubmit,
  onClearError,
}: AddProductFormProps) {
  const [name, setName] = useState('');
  const [brandId, setBrandId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!brandId && brands.length > 0) {
      setBrandId(String(brands[0].id));
    }
  }, [brands, brandId]);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(String(categories[0].id));
    }
  }, [categories, categoryId]);

  const validate = (): CreateProductInput | null => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('Product name is required.');
      return null;
    }
    if (trimmedName.length > 80) {
      setValidationError('Product name must be 80 characters or fewer.');
      return null;
    }

    const parsedBrandId = Number(brandId);
    if (!Number.isInteger(parsedBrandId) || parsedBrandId < 1) {
      setValidationError('Please select a valid brand.');
      return null;
    }

    const parsedCategoryId = Number(categoryId);
    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
      setValidationError('Please select a valid category.');
      return null;
    }

    const trimmedPrice = price.trim();
    if (!trimmedPrice || !PRICE_REGEX.test(trimmedPrice)) {
      setValidationError(
        'Price must be a non-negative number with at most 2 decimal places.'
      );
      return null;
    }
    const parsedPrice = Number(trimmedPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > MAX_PRICE) {
      setValidationError(`Price must be between 0 and ${MAX_PRICE}.`);
      return null;
    }

    const trimmedStock = stock.trim();
    if (!trimmedStock || !/^\d+$/.test(trimmedStock)) {
      setValidationError('Stock must be a whole number (0 to 1,000,000).');
      return null;
    }
    const parsedStock = Number(trimmedStock);
    if (
      !Number.isInteger(parsedStock) ||
      parsedStock < 0 ||
      parsedStock > MAX_STOCK
    ) {
      setValidationError('Stock must be between 0 and 1,000,000.');
      return null;
    }

    setValidationError(null);
    return {
      name: trimmedName,
      brandId: parsedBrandId,
      categoryId: parsedCategoryId,
      price: parsedPrice,
      stock: parsedStock,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage(null);
    onClearError();

    const payload = validate();
    if (!payload) {
      return;
    }

    const ok = await onSubmit(payload);
    if (ok) {
      setName('');
      setPrice('');
      setStock('');
      setSuccessMessage('Product added to catalog.');
    }
  };

  const activeError = validationError || submitError;

  return (
    <section className="card form-card" aria-label="Add product">
      <div className="card-header">
        <h2 className="card-title">Add product</h2>
        <span className="card-subtitle">
          New entries update KPIs and charts immediately
        </span>
      </div>

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field form-field-wide">
          <label htmlFor="product-name">Product name</label>
          <input
            id="product-name"
            name="name"
            type="text"
            maxLength={80}
            placeholder="e.g. Boreal Mini Hub"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (validationError) setValidationError(null);
              if (successMessage) setSuccessMessage(null);
            }}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="product-brand">Brand</label>
          <select
            id="product-brand"
            name="brandId"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            disabled={submitting || brands.length === 0}
            required
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            name="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={submitting || categories.length === 0}
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="product-price">Price (USD)</label>
          <input
            id="product-price"
            name="price"
            type="text"
            inputMode="decimal"
            placeholder="99.99"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              if (validationError) setValidationError(null);
            }}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="product-stock">Stock</label>
          <input
            id="product-stock"
            name="stock"
            type="text"
            inputMode="numeric"
            placeholder="25"
            value={stock}
            onChange={(e) => {
              setStock(e.target.value);
              if (validationError) setValidationError(null);
            }}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || brands.length === 0 || categories.length === 0}
          >
            {submitting ? 'Adding...' : 'Add product'}
          </button>
        </div>
      </form>

      {activeError && (
        <p className="alert alert-error" role="alert">
          {activeError}
        </p>
      )}
      {successMessage && !activeError && (
        <p className="alert alert-success" role="status">
          {successMessage}
        </p>
      )}
    </section>
  );
}
