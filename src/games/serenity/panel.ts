import { cardsLeft, calculateOdds, tokenPosition } from "./deck";

const PANEL_ID = "sty-deck-odds";

// Set on every cell, so headers and values line up whatever the site styles
const NAME_CELL = "text-align: left; padding: 2px 4px";
const NUMBER_CELL = "text-align: right; padding: 2px 4px";

const percent = (value: number) => `${Math.round(value * 100)}%`;

/**
 * Draws the deck odds table below the player panels.
 * Does nothing if the panel already shows these cards.
 */
export function renderPanel(revealed: number[]): void {
  const anchor = document.getElementById("player_boards");
  if (!anchor) return;

  // Take the image from a token on the board, as its URL changes with each release
  const token = document.querySelector(".sty-token-front");
  const image = token ? getComputedStyle(token).backgroundImage : "";

  let panel = document.getElementById(PANEL_ID);
  const signature = `${revealed.join(",")}|${image}`;
  if (panel?.dataset.shown === signature) return;

  if (!panel) {
    panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.style.cssText =
      "background: #fff; color: #000; border-radius: 8px; padding: 8px; margin: 5px 0; font-size: 12px;";
    anchor.after(panel);
  }
  panel.dataset.shown = signature;

  // Rarest last. Ties keep family id order
  const rows = calculateOdds(revealed)
    .sort((a, b) => b.remaining - a.remaining)
    .map(
      (odds) => `
        <tr style="opacity: ${odds.again > 0 ? 1 : 0.4}">
          <td style="${NAME_CELL}">
            <span class="sty-odds-token" style="display: inline-block; vertical-align: middle; width: 22px; height: 22px; border-radius: 50%; background-size: 800% 500%; background-position: ${tokenPosition(odds.family)}"></span>
            ${odds.name}
          </td>
          <td style="${NUMBER_CELL}">${odds.remaining}</td>
          <td style="${NUMBER_CELL}">${percent(odds.next)}</td>
          <td style="${NUMBER_CELL}">${percent(odds.again)}</td>
        </tr>`,
    )
    .join("");

  panel.innerHTML = `
    <b>Deck odds</b> (${cardsLeft(revealed)} cards to come)
    <table style="width: 100%; border-collapse: collapse">
      <tr>
        <th style="${NAME_CELL}">Family</th>
        <th style="${NUMBER_CELL}">Remaining</th>
        <th style="${NUMBER_CELL}">Next</th>
        <th style="${NUMBER_CELL}">Again</th>
      </tr>
      ${rows}
    </table>`;

  // Set here because the quotes in url("...") would break the style attribute
  panel
    .querySelectorAll<HTMLElement>(".sty-odds-token")
    .forEach((icon) => (icon.style.backgroundImage = image));
}
