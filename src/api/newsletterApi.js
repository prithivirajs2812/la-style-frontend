// src/api/newsletterApi.js
import axiosInstance from './axiosInstance';
import { NEWSLETTER_ENDPOINTS } from './endpoints';

export const subscribeNewsletter = (email) => axiosInstance.post(NEWSLETTER_ENDPOINTS.SUBSCRIBE, { email });
