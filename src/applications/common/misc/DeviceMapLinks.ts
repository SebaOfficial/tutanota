import { Singletons } from "../../../platform-kit/singletons/singleton"
import { deviceConfig } from "./DeviceConfig"
import { getDefaultMapProvider, MapProvider, resolveMapUrlTemplate } from "./MapLinks"

/** the provider chosen on this device, or the default for this platform */
export function getSelectedMapProvider(): MapProvider {
	return deviceConfig.getMapProvider() ?? getDefaultMapProvider(Singletons.envProvider.isApp())
}

/** URL template for map links opened on this device */
export function getDeviceMapUrlTemplate(): string {
	return resolveMapUrlTemplate(getSelectedMapProvider(), deviceConfig.getCustomMapUrlTemplate(), Singletons.envProvider.isIOSApp())
}
