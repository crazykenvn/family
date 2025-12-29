// Placeholder service worker registration
export const register = () => {
  // Add service worker registration when ready
};

export const unregister = () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => registration.unregister());
  }
};
