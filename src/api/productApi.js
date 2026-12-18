// src/api/productApi.js — add these three
import axiosInstance from './axiosInstance';
import { PRODUCT_ENDPOINTS } from './endpoints';

export const getAllProducts = (page = 0, size = 12) =>
  axiosInstance.get(`${PRODUCT_ENDPOINTS.ALL}?page=${page}&size=${size}&sort=createdAt,desc`);

export const getProductsByCategory = (categoryId, page = 0, size = 12) =>
  axiosInstance.get(`${PRODUCT_ENDPOINTS.BY_CATEGORY(categoryId)}?page=${page}&size=${size}`);

export const searchProducts = (keyword, page = 0, size = 12) =>
  axiosInstance.get(
    `${PRODUCT_ENDPOINTS.SEARCH}?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`
  );

export const getProductById = (id) => axiosInstance.get(PRODUCT_ENDPOINTS.BY_ID(id));
export const createProduct = (data) => axiosInstance.post(PRODUCT_ENDPOINTS.ALL, data);
export const updateProduct = (id, data) => axiosInstance.put(PRODUCT_ENDPOINTS.BY_ID(id), data);
export const deleteProduct = (id) => axiosInstance.delete(PRODUCT_ENDPOINTS.BY_ID(id));

export const getMyProducts = (page = 0, size = 20) =>
  axiosInstance.get(`${PRODUCT_ENDPOINTS.MINE}?page=${page}&size=${size}`);


export const getDeals = (page = 0, size = 12) =>
  axiosInstance.get(`${PRODUCT_ENDPOINTS.DEALS}?page=${page}&size=${size}`);

export const getTrendingProducts = (limit = 8) =>
  axiosInstance.get(`${PRODUCT_ENDPOINTS.TRENDING}?limit=${limit}`);

// Unified browse/search call. `filters` keys: q, categoryId, minPrice, maxPrice,
// minRating, inStock, onSale, sortBy, page, size. Empty/false values are omitted.
export const filterProducts = (filters = {}, config = {}) => {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return;
    params[key] = value;
  });
  return axiosInstance.get(PRODUCT_ENDPOINTS.FILTER, { params, ...config });
};

export const getSearchSuggestions = (q, config = {}) =>
  axiosInstance.get(PRODUCT_ENDPOINTS.SUGGEST, { params: { q }, ...config });

export const getPriceRange = () => axiosInstance.get(PRODUCT_ENDPOINTS.PRICE_RANGE);
