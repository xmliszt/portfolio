import { SceneDecorationDrawing } from "@/app/laundromat/decorations/scene-decoration-drawing";
import type { LaidOutObject } from "@/lib/laundromat/build-scene-layout";
import type { TimeOfDay } from "@/lib/laundromat/get-time-of-day";
import { getShelfBookPlacements } from "@/lib/laundromat/notebook/get-shelf-book-placements";
import type { IsoProjection } from "@/lib/laundromat/project-iso-point";
import type { SceneConfig } from "@/lib/laundromat/scene-config";
import { isAirPurifierRunning } from "@/lib/laundromat/weather/is-air-purifier-running";

import { BookshelfDrawing } from "./bookshelf/bookshelf-drawing";
import { AirPurifierDrawing } from "./air-purifier-drawing";
import { BasketDrawing } from "./basket-drawing";
import { BoardDrawing } from "./board-drawing";
import { ClockDrawing } from "./clock-drawing";
import { CoffeeMachineDrawing } from "./coffee-machine-drawing";
import { CoinMachineDrawing } from "./coin-machine-drawing";
import { InstantCameraDrawing } from "./instant-camera-drawing";
import { MachineDrawing } from "./machine-drawing";
import { MatDrawing } from "./mat-drawing";
import { MugDrawing } from "./mug-drawing";
import { NotebookDrawing } from "./notebook-drawing";
import { PlantDrawing } from "./plant-drawing";
import type { SceneViews } from "./scene-views";
import { ShelfDrawing } from "./shelf-drawing";
import { StoolDrawing } from "./stool-drawing";
import { TableDrawing } from "./table-drawing";
import { TipJarDrawing } from "./tip-jar-drawing";
import { ToyBoxDrawing } from "./toy-box-drawing";
import { ToyDeliveryDrawing } from "./toy-delivery-drawing";
import { ToySetDrawing } from "./toy-set-drawing";
import { TubeDisplayDrawing } from "./tube-display-drawing";
import { TvDrawing } from "./tv-drawing";
import { WeatherPanelDrawing } from "./weather-panel-drawing";
import { WindowDrawing } from "./window-drawing";

type SceneObjectDrawingProps = {
  laidOut: LaidOutObject;
  projection: IsoProjection;
  highlightedId: string | undefined;
  views: SceneViews;
  hour: number | undefined;
  timeOfDay: TimeOfDay | undefined;
  config: SceneConfig;
};

export function SceneObjectDrawing(props: SceneObjectDrawingProps) {
  const { laidOut, projection, views, config } = props;
  const { object } = laidOut;
  const { details } = config;
  const highlighted = props.highlightedId === object.id;
  const shared = { laidOut, projection, highlighted };
  switch (object.kind) {
    case "ghost":
    case "skeleton":
    case "pumpkin":
    case "cobweb":
    case "christmas-tree":
    case "present":
    case "lantern-pair":
    case "goat-cut":
    case "garland":
    case "stockings":
    case "snowflakes":
    case "kumquat":
    case "poinsettia":
    case "snowman":
    case "holly":
      return (
        <SceneDecorationDrawing
          nightOpacity={props.timeOfDay?.nightOpacity}
          object={object}
          projection={projection}
          details={details}
          reaction={views.decorationReactions?.[object.id]}
        />
      );
    case "washer":
    case "dryer": {
      const view = views.machines[object.id];
      if (view === undefined) return null;
      return (
        <MachineDrawing
          laidOut={laidOut}
          highlightedId={props.highlightedId}
          view={view}
          machineCycles={config.machines.cycleMinutes}
          details={details.machine}
        />
      );
    }
    case "tv":
      return (
        <TvDrawing
          laidOut={laidOut}
          projection={projection}
          highlightedId={props.highlightedId}
          view={views.tv}
          details={details.tv}
        />
      );
    case "coffee-machine":
      return (
        <CoffeeMachineDrawing
          laidOut={laidOut}
          projection={projection}
          highlightedId={props.highlightedId}
          phase={views.coffee}
          details={details.coffee}
        />
      );
    case "mug":
      return (
        <MugDrawing
          {...shared}
          full={views.cup.full}
          steaming={views.cup.steaming}
          details={details.coffee}
        />
      );
    case "window":
      return (
        <WindowDrawing
          {...shared}
          timeOfDay={props.timeOfDay}
          config={config}
          view="street"
          weather={views.weather?.condition}
        />
      );
    case "clock":
      return props.hour === undefined ? null : (
        <ClockDrawing
          laidOut={laidOut}
          projection={projection}
          hour={props.hour}
          details={details.clock}
        />
      );
    case "plant":
      return <PlantDrawing {...shared} details={details.plant} />;
    case "table":
      return <TableDrawing {...shared} />;
    case "stool":
      return <StoolDrawing {...shared} />;
    case "notebook":
      return <NotebookDrawing {...shared} coverNumber={views.notebookNumber} />;
    case "shelf":
      return (
        <ShelfDrawing
          {...shared}
          highlightedId={props.highlightedId}
          books={getShelfBookPlacements({
            shelf: object,
            bookNumbers: views.shelfBookNumbers,
            lean: details.shelf.bookLean,
          })}
          details={details.shelf}
        />
      );
    case "basket":
      return <BasketDrawing {...shared} contents={views.basket} />;
    case "mat":
      return <MatDrawing {...shared} />;
    case "bookshelf":
      return <BookshelfDrawing {...shared} view={views.bookshelf} />;
    case "board":
      return (
        <BoardDrawing
          {...shared}
          backlit={props.timeOfDay?.isLampOn ?? false}
          details={details.board}
        />
      );
    case "tube-display":
      return (
        <TubeDisplayDrawing
          {...shared}
          count={views.peopleHere}
          rollCount={views.tubeRollCount}
          details={details.tubeDisplay}
        />
      );
    case "weather-panel":
      return (
        <WeatherPanelDrawing
          {...shared}
          weather={views.weather}
          details={details.weatherPanel}
        />
      );
    case "air-purifier": {
      const aqi = views.weather?.aqi;
      const isRunning = isAirPurifierRunning({
        aqi,
        minAqi: details.airPurifier.minAqi,
      });
      return aqi === undefined || !isRunning ? null : (
        <AirPurifierDrawing
          {...shared}
          aqi={aqi}
          details={details.airPurifier}
        />
      );
    }
    case "toy-box":
      if (views.toyBox.kind === "hidden") return null;
      if (
        views.toyBox.kind === "arriving" ||
        views.toyBox.kind === "departing"
      ) {
        return (
          <ToyDeliveryDrawing
            {...shared}
            view={views.toyBox}
            details={details.toyBox}
            paused={views.toyBoxPaused}
            silent={views.hidden}
          />
        );
      }
      return (
        <ToyBoxDrawing
          {...shared}
          opening={views.toyBox.kind === "opening"}
          details={details.toyBox}
        />
      );
    case "toy-set":
      return (
        <ToySetDrawing
          {...shared}
          runStartedAtMs={
            views.toyBox.kind === "open"
              ? views.toyBox.runStartedAtMs
              : -Infinity
          }
          silent={views.hidden}
          details={details.toyBox}
        />
      );
    case "instant-camera":
      return <InstantCameraDrawing {...shared} />;
    case "coin-machine":
      return (
        <CoinMachineDrawing
          {...shared}
          phase={views.coinMachine}
          screenText={views.coinMachineScreen}
        />
      );
    case "tip-jar":
      return <TipJarDrawing {...shared} coinCount={views.tipJar.coinCount} />;
    default: {
      const unhandled: never = object;
      return unhandled;
    }
  }
}
