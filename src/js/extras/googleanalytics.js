import { safeRoute } from './telemetry';

window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
}
const gtagKey = 'UA-116931857-4';

if ('production' === process.env.NODE_ENV) {
  gtag('js', new Date());
}

const sendGAPageView = () => {
  if ('production' === process.env.NODE_ENV) {
    const route = safeRoute(window.location.hash);
    gtag('config', gtagKey, {
      page_path: route,
      page_location: new URL(route, window.location.origin).href,
      page_referrer: '',
    });
  }
};

export default sendGAPageView;
