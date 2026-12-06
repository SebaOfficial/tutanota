import o from "@tutao/otest"
import {
	getDefaultMapProvider,
	getLocationUrl,
	getMapSearchUrl,
	isValidMapUrlTemplate,
	MapProvider,
	OPENSTREETMAP_TEMPLATE,
	resolveMapUrlTemplate,
} from "../../../src/applications/common/misc/MapLinks.js"

o.spec("MapLinks", function () {
	const search = (provider: MapProvider, customTemplate = "", isIOSApp = false) =>
		getMapSearchUrl("A&B #2", resolveMapUrlTemplate(provider, customTemplate, isIOSApp)).toString()

	o.test("apps default to the system handler, everything else to OpenStreetMap", function () {
		o.check(getDefaultMapProvider(true)).equals(MapProvider.System)
		o.check(getDefaultMapProvider(false)).equals(MapProvider.OpenStreetMap)
	})

	o.test("builds an encoded search for every provider", function () {
		o.check(search(MapProvider.System)).equals("geo:0,0?q=A%26B%20%232")
		o.check(search(MapProvider.System, "", true)).equals("https://maps.apple.com/?q=A%26B%20%232")
		o.check(search(MapProvider.OpenStreetMap)).equals("https://www.openstreetmap.org/search?query=A%26B%20%232")
		o.check(search(MapProvider.GoogleMaps)).equals("https://www.google.com/maps/search/?api=1&query=A%26B%20%232")
		o.check(search(MapProvider.AppleMaps)).equals("https://maps.apple.com/?q=A%26B%20%232")
		o.check(search(MapProvider.Custom, " om://search?query={query} ")).equals("om://search?query=A%26B%20%232")
	})

	o.test("falls back to OpenStreetMap for unusable settings", function () {
		const openStreetMap = "https://www.openstreetmap.org/search?query=A%26B%20%232"
		o.check(search(MapProvider.Custom, "")).equals(openStreetMap)
		o.check(search(MapProvider.Custom, "javascript:alert('{query}')")).equals(openStreetMap)
		o.check(search("unknown" as MapProvider)).equals(openStreetMap)
	})

	o.test("validates custom templates", function () {
		for (const valid of ["https://example.com/?q={query}", "geo:0,0?q={query}", "comgooglemaps://?q={query}"]) {
			o.check(isValidMapUrlTemplate(valid)).equals(true)
		}
		for (const invalid of [
			"https://example.com",
			"example.com/?q={query}",
			"{query}",
			"{query}:foo",
			"JavaScript:{query}",
			"java\tscript:{query}",
			"data:text/html,{query}",
			"file:///{query}",
		]) {
			o.check(isValidMapUrlTemplate(invalid)).equals(false)
		}
	})

	o.test("does not throw on unpaired surrogates", function () {
		o.check(getMapSearchUrl("a\uD800", OPENSTREETMAP_TEMPLATE).toString()).equals("https://www.openstreetmap.org/search?query=a%EF%BF%BD")
	})

	o.test("keeps absolute URLs, but searches for ones which could run code", function () {
		o.check(getLocationUrl("https://example.com/meet").toString()).equals("https://example.com/meet")
		o.check(getLocationUrl("javascript:alert(1)").toString()).equals("https://www.openstreetmap.org/search?query=javascript%3Aalert(1)")
	})
})
