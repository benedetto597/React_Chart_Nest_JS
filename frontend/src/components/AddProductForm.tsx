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
    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      parsedPrice > MAX_PRICE
    ) {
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
    <section className="dk-panel" aria-label="Add product">
      <div className="panel-header">
        <h2>Add product</h2>
        <p className="panel-caption">
          New entries update KPIs and charts immediately.
        </p>
      </div>

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        <div className="dk-field form-field-wide">
          <label htmlFor="product-name">Product name</label>
          <input
            id="product-name"
            className="dk-input"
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

        <div className="dk-field">
          <label htmlFor="product-brand">Brand</label>
          <select
            id="product-brand"
            className="dk-input"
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

        <div className="dk-field">
          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            className="dk-input"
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

        <div className="dk-field">
          <label htmlFor="product-price">Price (USD)</label>
          <input
            id="product-price"
            className="dk-input"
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

        <div className="dk-field">
          <label htmlFor="product-stock">Stock</label>
          <input
            id="product-stock"
            className="dk-input"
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
            className="dk-btn dk-btn--primary"
            disabled={
              submitting || brands.length === 0 || categories.length === 0
            }
          >
            {submitting ? 'Adding...' : 'Add product'}
          </button>
        </div>
      </form>

      {activeError && (
        <p className="feedback-banner feedback-banner--error" role="alert">
          {activeError}
        </p>
      )}
      {successMessage && !activeError && (
        <p className="feedback-banner feedback-banner--ok" role="status">
          {successMessage}
        </p>
      )}
    </section>
  );
}
