// The shop's Spectacles and Patronages, as data with small effects.

export type SpectacleIdentifier = "hermit" | "oracle" | "wheel" | "star" | "lovers" | "magician" | "twins";

export interface Spectacle {
  readonly id: SpectacleIdentifier;
  readonly name: string;
  // The base price in bouquets, before the shop's price scale.
  readonly price: number;
  readonly description: string;
}

// A ware applied on purchase. Four are placeholders, and so is The Twins' name.
export const SPECTACLES: Readonly<Record<SpectacleIdentifier, Spectacle>> = {
  hermit: { id: "hermit", name: "The Hermit", price: 4, description: "Double your bouquets, at most +24." },
  oracle: { id: "oracle", name: "The Oracle", price: 5, description: "Level 2 random acts." },
  wheel: { id: "wheel", name: "The Wheel", price: 4, description: "+3 rerolls in the next encounter." },
  star: { id: "star", name: "The Star", price: 5, description: "+4 scorings toward the Mastery of the act you have scored most." },
  lovers: { id: "lovers", name: "The Lovers", price: 5, description: "Two Parasols." },
  magician: { id: "magician", name: "The Magician", price: 4, description: "Every Trick’s Strain drops to 0." },
  twins: { id: "twins", name: "The Twins", price: 12, description: "Gain an exact copy of a die you choose." },
};

export const SPECTACLE_IDS = Object.keys(SPECTACLES) as readonly SpectacleIdentifier[];

export type PatronageIdentifier = "rerolls" | "sleeve" | "charmSlot" | "refresh" | "skipCap" | "levelChoice";

export interface Patronage {
  readonly id: PatronageIdentifier;
  readonly name: string;
  readonly description: string;
}

// A permanent upgrade of the run, one on offer per cycle. All six are placeholders.
export const PATRONAGES: Readonly<Record<PatronageIdentifier, Patronage>> = {
  rerolls: { id: "rerolls", name: "A season ticket", description: "+1 reroll per encounter." },
  sleeve: { id: "sleeve", name: "A tailor", description: "A third Sleeve." },
  charmSlot: { id: "charmSlot", name: "A velvet box", description: "A seventh Charm slot." },
  refresh: { id: "refresh", name: "The stage manager", description: "Shop refreshes cost 1 bouquet less." },
  skipCap: { id: "skipCap", name: "A savings book", description: "Skipping the shop pays up to 20 bouquets instead of 12." },
  levelChoice: { id: "levelChoice", name: "A critic’s circle", description: "Every act level offers one more act to choose from." },
};

export const PATRONAGE_IDS = Object.keys(PATRONAGES) as readonly PatronageIdentifier[];
