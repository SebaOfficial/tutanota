import m, { Children, Component } from "mithril"
import { DropDownSelector, DropDownSelectorAttrs } from "../../../ui/base/DropDownSelector"
import { LegacyTextField, LegacyTextFieldType } from "../../../ui/base/LegacyTextField"
import { lang } from "../../../ui/utils/LanguageViewModel"
import { deviceConfig } from "../misc/DeviceConfig"
import { getSelectedMapProvider } from "../misc/DeviceMapLinks"
import { isValidMapUrlTemplate, MAP_QUERY_PLACEHOLDER, MapProvider } from "../misc/MapLinks"

/** device setting for how locations are opened in a map */
export class MapLinkSettings implements Component {
	view(): Children {
		const selectedProvider = getSelectedMapProvider()
		const providerAttrs: DropDownSelectorAttrs<MapProvider> = {
			label: "mapProvider_label",
			items: [
				{ name: lang.get("systemDefault_label"), value: MapProvider.System },
				{ name: "OpenStreetMap", value: MapProvider.OpenStreetMap },
				{ name: "Google Maps", value: MapProvider.GoogleMaps },
				{ name: "Apple Maps", value: MapProvider.AppleMaps },
				{ name: lang.get("custom_label"), value: MapProvider.Custom },
			],
			selectedValue: selectedProvider,
			selectionChangedHandler: (provider) => deviceConfig.setMapProvider(provider),
		}

		return [m(DropDownSelector, providerAttrs), selectedProvider === MapProvider.Custom ? this.renderCustomTemplate() : null]
	}

	private renderCustomTemplate(): Children {
		const template = deviceConfig.getCustomMapUrlTemplate()
		return m(LegacyTextField, {
			label: "customMapUrl_label",
			type: LegacyTextFieldType.Url,
			value: template,
			// invalid input is stored as well so that typing is not interrupted, it is never used for links
			oninput: (value) => deviceConfig.setCustomMapUrlTemplate(value),
			helpLabel: () =>
				template.trim() === "" || isValidMapUrlTemplate(template)
					? lang.get("customMapUrl_msg", {
							"{query}": MAP_QUERY_PLACEHOLDER,
							"{example}": `https://example.com/search?q=${MAP_QUERY_PLACEHOLDER}`,
						})
					: lang.get("invalidMapUrl_msg", { "{query}": MAP_QUERY_PLACEHOLDER }),
		})
	}
}
