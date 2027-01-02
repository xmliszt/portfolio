import type { LaundromatCopy } from "./i18n/laundromat-copy";
import { formatTemperature } from "./weather/format-temperature";
import { getAqiBand } from "./weather/get-aqi-band";
import { getWeatherConditionName } from "./weather/get-weather-condition-name";
import type { WeatherReading } from "./weather/weather-reading";
import type { SceneObject } from "./scene-config";

/** Return the hit target's `label` and `tooltip` for `object`, counting `peopleHere` on the tube display and reading `weather` and its air quality on the weather panel, or `undefined` when the object is not interactive. */
export function describeSceneObject(options: {
  object: SceneObject;
  copy: LaundromatCopy;
  peopleHere?: number;
  weather?: WeatherReading;
}) {
  const { object, copy } = options;
  switch (object.kind) {
    case "washer":
    case "dryer": {
      const name = copy.machine.name(object);
      return {
        label: copy.machine.freeLabel({ name }),
        tooltip: copy.machine.freeTooltip({
          name: name.toLocaleLowerCase(copy.locale),
        }),
      };
    }
    case "tv":
      return { label: copy.tv.offLabel, tooltip: copy.tv.offTooltip };
    case "coffee-machine":
      return {
        label: copy.coffee.machineLabel,
        tooltip: copy.coffee.idleSwitchTooltip,
      };
    case "shelf":
      return {
        label: copy.shelf.loadingLabel,
        tooltip: copy.shelf.loadingTooltip,
      };
    case "bookshelf":
      return {
        label: copy.bookshelf.loadingLabel,
        tooltip: copy.bookshelf.loadingTooltip,
      };
    case "notebook":
      return {
        label: copy.notebook.objectLabel,
        tooltip: copy.notebook.objectTooltip,
      };
    case "mat":
      return {
        label: copy.entranceMat.awayLabel,
        tooltip: copy.entranceMat.awayTooltip,
      };
    case "mug":
      return {
        label: copy.coffee.emptyCupLabel,
        tooltip: copy.coffee.emptyCupTooltip,
      };
    case "plant":
      return { label: copy.plant.label, tooltip: copy.plant.tooltip };
    case "board":
      return { label: copy.board.label, tooltip: copy.board.tooltip };
    case "basket":
      return {
        label: copy.laundryBasket.labels.empty,
        tooltip: copy.laundryBasket.tooltips.empty,
      };
    case "tube-display":
      return options.peopleHere === undefined
        ? {
            label: copy.tubeDisplay.offLabel,
            tooltip: copy.tubeDisplay.offTooltip,
          }
        : {
            label: copy.tubeDisplay.label({ count: options.peopleHere }),
            tooltip: copy.tubeDisplay.tooltip({ count: options.peopleHere }),
          };
    case "weather-panel": {
      const { weather } = options;
      if (weather === undefined) {
        return {
          label: copy.weatherPanel.offLabel,
          tooltip: copy.weatherPanel.offTooltip,
        };
      }
      const reading = {
        temperature: formatTemperature({
          celsius: weather.temperatureC,
          unit: weather.unit,
        }),
        condition: getWeatherConditionName({ reading: weather, copy }),
        place: weather.city ?? copy.weatherPanel.outside,
      };
      if (weather.aqi === undefined) {
        return {
          label: copy.weatherPanel.label(reading),
          tooltip: copy.weatherPanel.tooltip(reading),
        };
      }
      const air = {
        aqi: weather.aqi,
        band: copy.weatherPanel.aqiBands[getAqiBand(weather.aqi)],
      };
      return {
        label: `${copy.weatherPanel.label(reading)}, ${copy.weatherPanel.airLabel(air)}`,
        tooltip: `${copy.weatherPanel.tooltip(reading)} · ${copy.weatherPanel.airTooltip(air)}`,
      };
    }
    case "air-purifier": {
      const aqi = options.weather?.aqi;
      return aqi === undefined
        ? {
            label: copy.airPurifier.offLabel,
            tooltip: copy.airPurifier.offTooltip,
          }
        : {
            label: copy.airPurifier.label({ aqi }),
            tooltip: copy.airPurifier.tooltip,
          };
    }
    case "toy-box":
      return {
        label: copy.toyBox.closedLabel,
        tooltip: copy.toyBox.closedTooltip,
      };
    case "toy-set":
      return { label: copy.toyBox.setLabel, tooltip: copy.toyBox.setTooltip };
    case "instant-camera":
      return {
        label: copy.instantCamera.objectLabel,
        tooltip: copy.instantCamera.objectTooltip,
      };
    case "coin-machine":
      return { label: copy.tip.machineLabel, tooltip: copy.tip.machineTooltip };
    case "tip-jar":
      return {
        label: copy.tip.jarLoadingLabel,
        tooltip: copy.tip.jarLoadingTooltip,
      };
    case "ghost":
    case "skeleton":
    case "pumpkin":
    case "christmas-tree":
    case "present":
    case "stockings":
    case "snowflakes":
    case "lantern-pair":
    case "goat-cut":
    case "kumquat":
    case "poinsettia":
    case "snowman":
      return { label: copy.decorations[object.kind].label, tooltip: undefined };
    case "cobweb":
    case "garland":
    case "holly":
    case "window":
    case "clock":
    case "table":
    case "stool":
      return undefined;
    default: {
      const unhandled: never = object;
      return unhandled;
    }
  }
}
