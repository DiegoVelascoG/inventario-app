import axios from 'axios';

// Mantén el puerto :8080 y la terminación /api
const API_URL = 'http://192.168.100.12:8080/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;