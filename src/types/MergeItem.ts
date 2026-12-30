export interface MergeItem {
  /** Identifies the item type. Several pieces on the board can share it. */
  id: string;
  name: string;
  level: number;
  image: string;
  /** The item a matching pair becomes, or null at the end of a chain. */
  mergesInto: string | null;
  /** The item this piece makes when tapped. Only generators have one. */
  produces?: string;
  /** Drawings for when a generator is medium and large, if it has its own. */
  grown?: [medium: string, large: string];
  /** What a generator makes now and then, while a task still needs it. */
  surprise?: string;
  /** The energy this piece gives when tapped. Only energy pieces have it. */
  energy?: number;
}
