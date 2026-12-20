/* Native Android launcher integration: browser install prompt with manual fallback. */
let lifeInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  lifeInstallPrompt = event;
});
window.addEventListener('appinstalled', () => {
  lifeInstallPrompt = null;
  toast('Lebensmanager wurde installiert.');
});
async function installLifeApp() {
  if (window.matchMedia?.('(display-mode: standalone)').matches) {
    toast('Du nutzt Lebensmanager bereits als App.');
    return;
  }
  if (lifeInstallPrompt) {
    const p = lifeInstallPrompt;
    lifeInstallPrompt = null;
    try {
      await p.prompt();
      await p.userChoice;
      return;
    } catch (e) {}
  }
  modal(
    'Lebensmanager installieren',
    '<p>Öffne diese Spielseite in <b>Google Chrome</b> auf deinem Android-Gerät.</p><ol><li>Tippe oben rechts auf ⋮.</li><li>Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</li><li>Bestätige die Installation.</li></ol><p>Lebensmanager hat dann ein eigenes Symbol auf deinem Startbildschirm.</p><div class="button-row">' +
      btn('Verstanden', 'closeModal()', 'primary') +
      '</div>',
  );
}
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
window.addEventListener('offline', () =>
  toast('Offline – du kannst normal weiterspielen. Dein Spielstand wird auf diesem Gerät gespeichert.'),
);
window.addEventListener('online', () => toast('Wieder online.'));
