export type Country = {
	name: { common: string; official: string };
	cca2: string;
	cca3: string;
	capital?: string[];
	region: string;
	subregion?: string;
	population: number;
	flags: { svg: string };
	borders?: string[];
	currencies?: Record<string, { name: string; symbol?: string }>;
	languages?: Record<string, string>;
	tld?: string[];
};

/** Raw country record shape from the REST Countries v5 API. */
export type V5Country = {
	names?: { common?: string; official?: string };
	codes?: { alpha_2?: string; alpha_3?: string };
	capitals?: Array<{ name?: string }>;
	region?: string;
	subregion?: string;
	population?: number;
	flag?: { url_svg?: string };
	borders?: string[];
	currencies?: Array<{ code?: string; name?: string; symbol?: string }>;
	languages?: Array<{ name?: string }>;
	tlds?: string[];
};

export type V5Response = {
	data?: {
		objects?: V5Country[];
		meta?: {
			total?: number;
			count?: number;
			limit?: number;
			offset?: number;
			more?: boolean;
		};
	};
	errors?: Array<{ message?: string; code?: string }>;
};
