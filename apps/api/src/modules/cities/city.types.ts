/** A name in many languages: { ar: "حلب", en?: "Aleppo" }. Arabic is always there. */
export type LocalizedText = { ar: string } & Record<string, string>;

export interface City {
  id: number;
  slug: string;
  name: LocalizedText;
}

/** What the API sends. The internal id stays private. */
export type CityDto = Omit<City, 'id'>;

export const toCityDto = ({ slug, name }: City): CityDto => ({ slug, name });
