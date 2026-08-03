/** Where a command originated. Voice is wired up today; keyboard/gesture can produce Commands later. */
export type CommandSource = "voice" | "keyboard" | "gesture";

/** A normalized command ready for the Command Router, regardless of input source. */
export interface Command {
  source: CommandSource;
  /** Raw text of the command, with any wake phrase already stripped. */
  raw: string;
  timestamp: number;
}
