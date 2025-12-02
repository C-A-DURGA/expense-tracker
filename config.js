const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

const API_BASE_URL = isLocalhost
  ? 'http://localhost:5000/api'
  : 'https://your-real-backend-url.com/api'; // change this when you deploy

console.log('API Base URL:', API_BASE_URL);
