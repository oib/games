// Make entire game cards clickable across browsers (Chrome, Firefox, etc.)
// - Click anywhere on a .game-card to open the first external link inside
// - Respect clicks on the actual <a> elements (let default behavior run)
// - Keyboard accessible via Enter/Space when card is focused
(function () {
  function getPrimaryLink(el) {
    return el.querySelector('a[href^="http"]');
  }

  function openInNewTab(url) {
    // Use window.open with noopener for safety
    const win = window.open(url, '_blank', 'noopener');
    if (win) {
      // Required for some browsers to prevent reverse tabnabbing
      win.opener = null;
    }
  }

  function onCardClick(e) {
    // If the actual click target is a link, let it work normally
    const isInsideLink = e.target.closest('a');
    if (isInsideLink) return;

    const card = e.currentTarget;
    const link = getPrimaryLink(card);
    if (link && link.href) {
      e.preventDefault();
      openInNewTab(link.href);
    }
  }

  function onCardKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.currentTarget;
      const link = getPrimaryLink(card);
      if (link && link.href) {
        e.preventDefault();
        openInNewTab(link.href);
      }
    }
  }

  function enhanceCards() {
    const cards = document.querySelectorAll('.game-card');
    cards.forEach((card) => {
      // Make focusable for keyboard users
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'link');
      card.addEventListener('click', onCardClick);
      card.addEventListener('keydown', onCardKeyDown);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceCards);
  } else {
    enhanceCards();
  }
})();
