declare module 'astro:content' {
	interface RenderResult {
		Content: import('astro/runtime/server/index.js').AstroComponentFactory;
		headings: import('astro').MarkdownHeading[];
		remarkPluginFrontmatter: Record<string, any>;
	}
	interface Render {
		'.md': Promise<RenderResult>;
	}

	export interface RenderedContent {
		html: string;
		metadata?: {
			imagePaths: Array<string>;
			[key: string]: unknown;
		};
	}
}

declare module 'astro:content' {
	type Flatten<T> = T extends { [K: string]: infer U } ? U : never;

	export type CollectionKey = keyof AnyEntryMap;
	export type CollectionEntry<C extends CollectionKey> = Flatten<AnyEntryMap[C]>;

	export type ContentCollectionKey = keyof ContentEntryMap;
	export type DataCollectionKey = keyof DataEntryMap;

	type AllValuesOf<T> = T extends any ? T[keyof T] : never;
	type ValidContentEntrySlug<C extends keyof ContentEntryMap> = AllValuesOf<
		ContentEntryMap[C]
	>['slug'];

	/** @deprecated Use `getEntry` instead. */
	export function getEntryBySlug<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(
		collection: C,
		// Note that this has to accept a regular string too, for SSR
		entrySlug: E,
	): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;

	/** @deprecated Use `getEntry` instead. */
	export function getDataEntryById<C extends keyof DataEntryMap, E extends keyof DataEntryMap[C]>(
		collection: C,
		entryId: E,
	): Promise<CollectionEntry<C>>;

	export function getCollection<C extends keyof AnyEntryMap, E extends CollectionEntry<C>>(
		collection: C,
		filter?: (entry: CollectionEntry<C>) => entry is E,
	): Promise<E[]>;
	export function getCollection<C extends keyof AnyEntryMap>(
		collection: C,
		filter?: (entry: CollectionEntry<C>) => unknown,
	): Promise<CollectionEntry<C>[]>;

	export function getEntry<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(entry: {
		collection: C;
		slug: E;
	}): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof DataEntryMap,
		E extends keyof DataEntryMap[C] | (string & {}),
	>(entry: {
		collection: C;
		id: E;
	}): E extends keyof DataEntryMap[C]
		? Promise<DataEntryMap[C][E]>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof ContentEntryMap,
		E extends ValidContentEntrySlug<C> | (string & {}),
	>(
		collection: C,
		slug: E,
	): E extends ValidContentEntrySlug<C>
		? Promise<CollectionEntry<C>>
		: Promise<CollectionEntry<C> | undefined>;
	export function getEntry<
		C extends keyof DataEntryMap,
		E extends keyof DataEntryMap[C] | (string & {}),
	>(
		collection: C,
		id: E,
	): E extends keyof DataEntryMap[C]
		? Promise<DataEntryMap[C][E]>
		: Promise<CollectionEntry<C> | undefined>;

	/** Resolve an array of entry references from the same collection */
	export function getEntries<C extends keyof ContentEntryMap>(
		entries: {
			collection: C;
			slug: ValidContentEntrySlug<C>;
		}[],
	): Promise<CollectionEntry<C>[]>;
	export function getEntries<C extends keyof DataEntryMap>(
		entries: {
			collection: C;
			id: keyof DataEntryMap[C];
		}[],
	): Promise<CollectionEntry<C>[]>;

	export function render<C extends keyof AnyEntryMap>(
		entry: AnyEntryMap[C][string],
	): Promise<RenderResult>;

	export function reference<C extends keyof AnyEntryMap>(
		collection: C,
	): import('astro/zod').ZodEffects<
		import('astro/zod').ZodString,
		C extends keyof ContentEntryMap
			? {
					collection: C;
					slug: ValidContentEntrySlug<C>;
				}
			: {
					collection: C;
					id: keyof DataEntryMap[C];
				}
	>;
	// Allow generic `string` to avoid excessive type errors in the config
	// if `dev` is not running to update as you edit.
	// Invalid collection names will be caught at build time.
	export function reference<C extends string>(
		collection: C,
	): import('astro/zod').ZodEffects<import('astro/zod').ZodString, never>;

	type ReturnTypeOrOriginal<T> = T extends (...args: any[]) => infer R ? R : T;
	type InferEntrySchema<C extends keyof AnyEntryMap> = import('astro/zod').infer<
		ReturnTypeOrOriginal<Required<ContentConfig['collections'][C]>['schema']>
	>;

	type ContentEntryMap = {
		"blackbook": {
"burj-khalifa-best-view.md": {
	id: "burj-khalifa-best-view.md";
  slug: "burj-khalifa-best-view";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"bwindi-settore-nord.md": {
	id: "bwindi-settore-nord.md";
  slug: "bwindi-settore-nord";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"capo-caccia.md": {
	id: "capo-caccia.md";
  slug: "capo-caccia";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"carpazi-versante-est.md": {
	id: "carpazi-versante-est.md";
  slug: "carpazi-versante-est";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"castello-di-eilean-donan.md": {
	id: "castello-di-eilean-donan.md";
  slug: "castello-di-eilean-donan";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"castleton-tower.md": {
	id: "castleton-tower.md";
  slug: "castleton-tower";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"chang-mai-elephants.md": {
	id: "chang-mai-elephants.md";
  slug: "chang-mai-elephants";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"deadvlei.md": {
	id: "deadvlei.md";
  slug: "deadvlei";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"deserto-di-gorafe-los-coloraos.md": {
	id: "deserto-di-gorafe-los-coloraos.md";
  slug: "deserto-di-gorafe-los-coloraos";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"drangarnir.md": {
	id: "drangarnir.md";
  slug: "drangarnir";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"fossa-waterfall.md": {
	id: "fossa-waterfall.md";
  slug: "fossa-waterfall";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"gluggafoss.md": {
	id: "gluggafoss.md";
  slug: "gluggafoss";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"icelandic-reindeer-view.md": {
	id: "icelandic-reindeer-view.md";
  slug: "icelandic-reindeer-view";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"jamnik.md": {
	id: "jamnik.md";
  slug: "jamnik";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"kvernufoss.md": {
	id: "kvernufoss.md";
  slug: "kvernufoss";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"lago-di-soraga.md": {
	id: "lago-di-soraga.md";
  slug: "lago-di-soraga";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"molneva-waterfall.md": {
	id: "molneva-waterfall.md";
  slug: "molneva-waterfall";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"myllykoski-lapponia-finlandese.md": {
	id: "myllykoski-lapponia-finlandese.md";
  slug: "myllykoski-lapponia-finlandese";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"pazin-roof-waterfall.md": {
	id: "pazin-roof-waterfall.md";
  slug: "pazin-roof-waterfall";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"ravennaviadukt-bridge.md": {
	id: "ravennaviadukt-bridge.md";
  slug: "ravennaviadukt-bridge";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"romanian-bears.md": {
	id: "romanian-bears.md";
  slug: "romanian-bears";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"sequoia-gigante-di-longarone.md": {
	id: "sequoia-gigante-di-longarone.md";
  slug: "sequoia-gigante-di-longarone";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"seven-sisters-cliffs.md": {
	id: "seven-sisters-cliffs.md";
  slug: "seven-sisters-cliffs";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"skogafoss.md": {
	id: "skogafoss.md";
  slug: "skogafoss";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"spitzkoppe.md": {
	id: "spitzkoppe.md";
  slug: "spitzkoppe";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"ursa-beach.md": {
	id: "ursa-beach.md";
  slug: "ursa-beach";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
"wat-rong-khun-tempio-bianco.md": {
	id: "wat-rong-khun-tempio-bianco.md";
  slug: "wat-rong-khun-tempio-bianco";
  body: string;
  collection: "blackbook";
  data: InferEntrySchema<"blackbook">
} & { render(): Render[".md"] };
};
"film": {
"northern-line.md": {
	id: "northern-line.md";
  slug: "northern-line";
  body: string;
  collection: "film";
  data: InferEntrySchema<"film">
} & { render(): Render[".md"] };
"the-dragon-blood-way.md": {
	id: "the-dragon-blood-way.md";
  slug: "the-dragon-blood-way";
  body: string;
  collection: "film";
  data: InferEntrySchema<"film">
} & { render(): Render[".md"] };
"the-eyes-of-africa.md": {
	id: "the-eyes-of-africa.md";
  slug: "the-eyes-of-africa";
  body: string;
  collection: "film";
  data: InferEntrySchema<"film">
} & { render(): Render[".md"] };
"the-hidden-path.md": {
	id: "the-hidden-path.md";
  slug: "the-hidden-path";
  body: string;
  collection: "film";
  data: InferEntrySchema<"film">
} & { render(): Render[".md"] };
};
"itinerari": {
"isalnda-1.md": {
	id: "isalnda-1.md";
  slug: "isalnda-1";
  body: string;
  collection: "itinerari";
  data: InferEntrySchema<"itinerari">
} & { render(): Render[".md"] };
"isalnda-2.md": {
	id: "isalnda-2.md";
  slug: "isalnda-2";
  body: string;
  collection: "itinerari";
  data: InferEntrySchema<"itinerari">
} & { render(): Render[".md"] };
"isalnda.md": {
	id: "isalnda.md";
  slug: "isalnda";
  body: string;
  collection: "itinerari";
  data: InferEntrySchema<"itinerari">
} & { render(): Render[".md"] };
"madeira-7-giorni.md": {
	id: "madeira-7-giorni.md";
  slug: "madeira-7-giorni";
  body: string;
  collection: "itinerari";
  data: InferEntrySchema<"itinerari">
} & { render(): Render[".md"] };
"marocco-7-giorni.md": {
	id: "marocco-7-giorni.md";
  slug: "marocco-7-giorni";
  body: string;
  collection: "itinerari";
  data: InferEntrySchema<"itinerari">
} & { render(): Render[".md"] };
};
"libreria": {
"hot-spring-gratuite-islanda.md": {
	id: "hot-spring-gratuite-islanda.md";
  slug: "hot-spring-gratuite-islanda";
  body: string;
  collection: "libreria";
  data: InferEntrySchema<"libreria">
} & { render(): Render[".md"] };
"islanda-fiordi-occidentali.md": {
	id: "islanda-fiordi-occidentali.md";
  slug: "islanda-fiordi-occidentali";
  body: string;
  collection: "libreria";
  data: InferEntrySchema<"libreria">
} & { render(): Render[".md"] };
"madeira-al-tramonto.md": {
	id: "madeira-al-tramonto.md";
  slug: "madeira-al-tramonto";
  body: string;
  collection: "libreria";
  data: InferEntrySchema<"libreria">
} & { render(): Render[".md"] };
"namibia-profondo-sud.md": {
	id: "namibia-profondo-sud.md";
  slug: "namibia-profondo-sud";
  body: string;
  collection: "libreria";
  data: InferEntrySchema<"libreria">
} & { render(): Render[".md"] };
};
"podcast": {
"episodio-1-unmarked-storie-di-viaggio.md": {
	id: "episodio-1-unmarked-storie-di-viaggio.md";
  slug: "episodio-1-unmarked-storie-di-viaggio";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-10-siamo-tornati-in-islanda-ma-lontano-dai-turisti.md": {
	id: "episodio-10-siamo-tornati-in-islanda-ma-lontano-dai-turisti.md";
  slug: "episodio-10-siamo-tornati-in-islanda-ma-lontano-dai-turisti";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-2-socotra-perche-dovresti-andarci.md": {
	id: "episodio-2-socotra-perche-dovresti-andarci.md";
  slug: "episodio-2-socotra-perche-dovresti-andarci";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-3-i-posti-piu-belli-sono-i-piu-scomodi.md": {
	id: "episodio-3-i-posti-piu-belli-sono-i-piu-scomodi.md";
  slug: "episodio-3-i-posti-piu-belli-sono-i-piu-scomodi";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-4-grecia-nascosta.md": {
	id: "episodio-4-grecia-nascosta.md";
  slug: "episodio-4-grecia-nascosta";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-5-viaggio-organizzato-o-improvvisato.md": {
	id: "episodio-5-viaggio-organizzato-o-improvvisato.md";
  slug: "episodio-5-viaggio-organizzato-o-improvvisato";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-6-cascate-vittoria-the-african-shower.md": {
	id: "episodio-6-cascate-vittoria-the-african-shower.md";
  slug: "episodio-6-cascate-vittoria-the-african-shower";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-7-perche-pubblicare-un-libro-fotografico-nel-2026.md": {
	id: "episodio-7-perche-pubblicare-un-libro-fotografico-nel-2026.md";
  slug: "episodio-7-perche-pubblicare-un-libro-fotografico-nel-2026";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-8-andiamo-un-mese-in-namibia.md": {
	id: "episodio-8-andiamo-un-mese-in-namibia.md";
  slug: "episodio-8-andiamo-un-mese-in-namibia";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"episodio-9-viviamo-per-raccontarlo-o-raccontiamo-quello-che-viviamo.md": {
	id: "episodio-9-viviamo-per-raccontarlo-o-raccontiamo-quello-che-viviamo.md";
  slug: "episodio-9-viviamo-per-raccontarlo-o-raccontiamo-quello-che-viviamo";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
"unmarked-podcast.md": {
	id: "unmarked-podcast.md";
  slug: "unmarked-podcast";
  body: string;
  collection: "podcast";
  data: InferEntrySchema<"podcast">
} & { render(): Render[".md"] };
};

	};

	type DataEntryMap = {
		
	};

	type AnyEntryMap = ContentEntryMap & DataEntryMap;

	export type ContentConfig = typeof import("../../src/content/config.js");
}
