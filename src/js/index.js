import 'core-js/stable';
import 'fullscreen-polyfill';
import RavenClient from 'raven-js';
import { safeEvent } from './extras/telemetry';
import '../styles/index.styl';
import { documentReady } from './extras/utils';
import renderApp from './renderApp';
import './extras/googleanalytics';

window.Raven = RavenClient;

(function _() {
  if ('development' === process.env.NODE_ENV) {
    _startApplication();
    return;
  }

  Raven.config(process.env.RAVEN, {
    autoBreadcrumbs: false,
    dataCallback: safeEvent,
    ignoreErrors: [
      /fullscreen error/,
      'ResizeObserver loop limit exceeded',
      'Fullscreen request denied',
    ],
  }).install();
  Raven.context(() => {
    _startApplication();
  });
}());

function _startApplication() {
  documentReady(() => {
    renderApp();
  });

  window.onresize = () => {
    renderApp();
  };

  document.onfullscreenchange = () => renderApp();
}
