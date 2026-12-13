import axios from 'axios';

const REQUEST_TIMEOUT = 20000;
const MAX_RETRIES = 3;

function Http(baseURL) {
  const http = axios.create({ baseURL, timeout: REQUEST_TIMEOUT });

  http.interceptors.response.use(response => response, error => {
    const { config, response } = error;
    const status = response && response.status;
    const retries = (config && config.retryCount) || 0;
    const temporary = !response || 408 === status || status >= 500;
    if (config && temporary && !axios.isCancel(error) && retries < MAX_RETRIES) {
      return http.request({ ...config, retryCount: retries + 1 });
    }

    if (!axios.isCancel(error) && 'undefined' !== typeof Raven) {
      const message = Number.isInteger(status) && status >= 400 && status <= 599
        ? `HTTP ${status}`
        : 'Network failure';
      Raven.captureException(new Error(message));
    }
    throw error;
  });

  return http;
}

export default Http;
