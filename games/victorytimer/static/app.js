import { setupResetButton, setupFullResetButton } from './button.js';
import { loadStatus, updateTimer } from './timer.js';
import { drawChart } from './chart.js';

window.addEventListener("DOMContentLoaded", () => {
  // Show page once loaded to prevent flash of unstyled content
  document.body.classList.add('loaded');
  
  // Register service worker for PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => console.log('SW registered'))
      .catch(error => console.log('SW registration failed'));
  }
  
  loadStatus();
  updateTimer();
  setInterval(updateTimer, 1000);

  setupResetButton();
  setupFullResetButton();
  drawChart();
});

// Fallback: show content after 1 second even if something goes wrong
setTimeout(() => {
  document.body.classList.add('loaded');
}, 1000);

