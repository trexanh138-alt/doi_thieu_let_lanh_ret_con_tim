import axios from 'axios';

export const API_BASE_URL = 'http://192.168.1.64:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});