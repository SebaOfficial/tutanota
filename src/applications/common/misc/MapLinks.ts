/**
 * Building of links which open a location in a map.
 * Kept free of UI and device state so that it can be used anywhere and tested easily.
 */
export const enum MapProvider {
	/** whatever the operating system uses for maps */
	System = "system",
	OpenStreetMap = "openstreetmap",
	GoogleMaps = "googlemaps",
	AppleMaps = "applemaps",
	/** URL template entered by the user */
	Custom = "custom",
}

/** replaced with the URI-encoded search text in URL templates */
export const MAP_QUERY_PLACEHOLDER = "{query}"

export const OPENSTREETMAP_TEMPLATE = `https://www.openstreetmap.org/search?query=${MAP_QUERY_PLACEHOLDER}`
const GOOGLE_MAPS_TEMPLATE = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY_PLACEHOLDER}`
// the newer /search path needs iOS 18.4, ?q= also works on the older versions which we support
const APPLE_MAPS_TEMPLATE = `https://maps.apple.com/?q=${MAP_QUERY_PLACEHOLDER}`
// 0,0 is the placeholder for "no coordinates, search for q"
const GEO_TEMPLATE = `geo:0,0?q=${MAP_QUERY_PLACEHOLDER}`

/** schemes which run code or read local content instead of opening a map or website */
const FORBIDDEN_PROTOCOLS: ReadonlySet<string> = new Set(["javascript:", "vbscript:", "data:", "blob:", "file:", "about:"])

export function getDefaultMapProvider(isApp: boolean): MapProvider {
	return isApp ? MapProvider.System : MapProvider.OpenStreetMap
}

/**
 * A template needs a literal scheme (the search text must never be able to choose it), an allowed protocol
 * and the {@link MAP_QUERY_PLACEHOLDER}.
 */
export function isValidMapUrlTemplate(template: string): boolean {
	const trimmed = template.trim()
	if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || !trimmed.includes(MAP_QUERY_PLACEHOLDER)) {
		return false
	}
	const url = parseUrl(trimmed.replaceAll(MAP_QUERY_PLACEHOLDER, "test"))
	return url != null && !FORBIDDEN_PROTOCOLS.has(url.protocol)
}

/**
 * @param isIOSApp iOS does not open geo: URIs with Apple Maps, so "system" means an Apple Maps link there
 */
export function resolveMapUrlTemplate(provider: MapProvider, customTemplate: string, isIOSApp: boolean): string {
	switch (provider) {
		case MapProvider.System:
			return isIOSApp ? APPLE_MAPS_TEMPLATE : GEO_TEMPLATE
		case MapProvider.GoogleMaps:
			return GOOGLE_MAPS_TEMPLATE
		case MapProvider.AppleMaps:
			return APPLE_MAPS_TEMPLATE
		case MapProvider.Custom:
			return isValidMapUrlTemplate(customTemplate) ? customTemplate.trim() : OPENSTREETMAP_TEMPLATE
		default:
			return OPENSTREETMAP_TEMPLATE
	}
}

/** a link which searches the map for {@param query} */
export function getMapSearchUrl(query: string, template: string): URL {
	// encodeURIComponent throws on unpaired surrogates, and the text can come from other people's invites
	const encodedQuery = encodeURIComponent(query.replace(/\p{Surrogate}/gu, "�"))
	return parseUrl(template.replaceAll(MAP_QUERY_PLACEHOLDER, encodedQuery)) ?? new URL(OPENSTREETMAP_TEMPLATE.replace(MAP_QUERY_PLACEHOLDER, encodedQuery))
}

/**
 * if text is a valid absolute url, then returns a URL with text as the href
 * otherwise returns a map search for text
 * @param text
 * @param template map to search with. The default is meant for links which may be opened on another device, e.g. in emails.
 */
export function getLocationUrl(text: string, template: string = OPENSTREETMAP_TEMPLATE): URL {
	const url = parseUrl(text)
	return url != null && !FORBIDDEN_PROTOCOLS.has(url.protocol) ? url : getMapSearchUrl(text, template)
}

function parseUrl(text: string): URL | null {
	try {
		// if not a valid _absolute_ url then we get an exception
		return new URL(text)
	} catch {
		return null
	}
}
