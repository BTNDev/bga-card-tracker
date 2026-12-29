import { readRevealedFamilies } from "./deck";
import { renderPanel } from "./panel";

// Runs inside the game's iframe. The log is filled in after page load and grows
// every turn, so redraw whenever the page changes.
const update = () => renderPanel(readRevealedFamilies(document));

new MutationObserver(update).observe(document.body, {
  childList: true,
  subtree: true,
});
update();
