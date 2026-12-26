// ============================================
// Christmas flyer: pops up when the homepage opens
// ============================================
// Shows once per visit (per browser tab), from 1 December to 6 January.
// The flyer itself is the <dialog id="christmasFlyer"> in index.html.

document.addEventListener('DOMContentLoaded', function () {
  var flyer = document.getElementById('christmasFlyer');
  if (!flyer || typeof flyer.showModal !== 'function') return;

  var today = new Date();
  var month = today.getMonth(); // 0 = January, 11 = December
  var inSeason = month === 11 || (month === 0 && today.getDate() <= 6);
  if (!inSeason) return;

  var SEEN_KEY = 'lwi-christmas-flyer-seen';
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return;
  } catch (e) { /* storage blocked: show the flyer anyway */ }

  // A click on the dialog element itself is a click on the backdrop.
  flyer.addEventListener('click', function (e) {
    if (e.target === flyer) flyer.close();
  });

  window.setTimeout(function () {
    flyer.showModal();
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }
  }, 700);
});
