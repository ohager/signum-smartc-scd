/** Applies one table edit to the scenario text and saves it. */
export type Write = (edit: (text: string) => string) => void;
