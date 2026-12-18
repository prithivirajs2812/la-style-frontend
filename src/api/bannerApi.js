// src/api/bannerApi.js
import axiosInstance from './axiosInstance';
import { BANNER_ENDPOINTS } from './endpoints';

// Public: banners currently live on the home page.
export const getActiveBanners = (config = {}) => axiosInstance.get(BANNER_ENDPOINTS.PUBLIC, config);

// Admin
export const getAllBanners = () => axiosInstance.get(BANNER_ENDPOINTS.ADMIN);
export const createBanner = (data) => axiosInstance.post(BANNER_ENDPOINTS.ADMIN, data);
export const updateBanner = (id, data) => axiosInstance.put(BANNER_ENDPOINTS.ADMIN_BY_ID(id), data);
export const setBannerActive = (id, value) =>
  axiosInstance.patch(BANNER_ENDPOINTS.ADMIN_ACTIVE(id), null, { params: { value } });
export const deleteBanner = (id) => axiosInstance.delete(BANNER_ENDPOINTS.ADMIN_BY_ID(id));
