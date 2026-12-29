import {
  cardsLeft,
  calculateOdds,
  tokenPosition,
  type FamilyOdds,
} from "./deck";

const PANEL_ID = "sty-deck-odds";

// Set on every cell, so headers and values line up whatever the site styles
const NAME_CELL = "text-align: left; padding: 2px 4px";
const NUMBER_CELL = "text-align: right; padding: 2px 4px";

const COLUMNS = [
  { key: "name", label: "Family" },
  { key: "seen", label: "Seen" },
  { key: "next", label: "Next" },
  { key: "again", label: "Again" },
] as const;

type SortKey = (typeof COLUMNS)[number]["key"];

// The chosen column, kept while the table is redrawn. None means family id order
let sort: { key: SortKey; ascending: boolean } | undefined;

function sortOdds(odds: FamilyOdds[]): FamilyOdds[] {
  if (!sort) return odds;
  const { key, ascending } = sort;
  return [...odds].sort((a, b) => {
    const order =
      key === "name" ? a.name.localeCompare(b.name) : a[key] - b[key];
    return ascending ? order : -order;
  });
}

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
  const signature = `${revealed.join(",")}|${image}|${sort?.key}|${sort?.ascending}`;
  if (panel?.dataset.shown === signature) return;

  if (!panel) {
    panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.style.cssText =
      "background: #fff; color: #000; border-radius: 8px; padding: 8px; margin: 5px 0; font-size: 12px;";
    anchor.after(panel);
  }
  panel.dataset.shown = signature;

  const headers = COLUMNS.map(({ key, label }) => {
    const cell = key === "name" ? NAME_CELL : NUMBER_CELL;
    const arrow = sort?.key !== key ? "" : sort.ascending ? " ▲" : " ▼";
    return `<th data-sort="${key}" style="${cell}; cursor: pointer; user-select: none; white-space: nowrap">${label}${arrow}</th>`;
  }).join("");

  const rows = sortOdds(calculateOdds(revealed))
    .map(
      (odds) => `
        <tr style="opacity: ${odds.again > 0 ? 1 : 0.4}">
          <td style="${NAME_CELL}">
            <span class="sty-odds-token" style="display: inline-block; vertical-align: middle; width: 22px; height: 22px; border-radius: 50%; background-size: 800% 500%; background-position: ${tokenPosition(odds.family)}"></span>
            ${odds.name}
          </td>
          <td style="${NUMBER_CELL}">${odds.seen}</td>
          <td style="${NUMBER_CELL}">${percent(odds.next)}</td>
          <td style="${NUMBER_CELL}">${percent(odds.again)}</td>
        </tr>`,
    )
    .join("");

  panel.innerHTML = `
    <b>Deck odds</b> (${cardsLeft(revealed)} cards to come)
    <table style="width: 100%; border-collapse: collapse">
      <tr>
        ${headers}
      </tr>
      ${rows}
    </table>`;

  panel.querySelectorAll<HTMLElement>("th[data-sort]").forEach((header) => {
    header.addEventListener("click", () => {
      const key = header.dataset.sort as SortKey;
      // Names start from A and numbers from the highest; a second click flips
      const ascending = sort?.key === key ? !sort.ascending : key === "name";
      sort = { key, ascending };
      renderPanel(revealed);
    });
  });

  // Set here because the quotes in url("...") would break the style attribute
  panel
    .querySelectorAll<HTMLElement>(".sty-odds-token")
    .forEach((icon) => (icon.style.backgroundImage = image));
}
