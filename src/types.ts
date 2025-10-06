export type CardColor =
  | "unknown"
  | "red"
  | "blue"
  | "green"
  | "yellow"
  | "black"
  | "white"
  | "purple"
  | "orange"
  | "pink"
  | "locomotive";

export type CardCounts = {
  [key in CardColor]: number;
};

export interface Player {
  loggedIn: boolean;
  id: string;
  name: string;
  color: string;
  cards: CardCounts;
}
