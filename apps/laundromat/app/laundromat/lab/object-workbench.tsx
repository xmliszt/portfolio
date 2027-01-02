import { useMemo, useRef, useState } from "react";

import { useDecorationReactions } from "@/app/laundromat/decorations/use-decoration-reactions";
import { HitTargetButton } from "@/app/laundromat/hit-target-button";
import { useLaundromatCopy } from "@/app/laundromat/i18n/use-laundromat-copy";
import { useLocalWeather } from "@/app/laundromat/local-weather/use-local-weather";
import type {
  BookshelfView,
  SceneViews,
} from "@/app/laundromat/objects/scene-views";
import { wigglePlant } from "@/app/laundromat/plant/wiggle-plant";
import { RoomDrawing } from "@/app/laundromat/room-drawing";
import { SceneControlButton } from "@/app/laundromat/scene-control-button";
import { SceneTooltip } from "@/app/laundromat/scene-tooltip";
import { useRoomAppliances } from "@/app/laundromat/use-room-appliances";
import type { LaidOutControl } from "@/lib/laundromat/build-scene-layout";
import { buildSceneLayout } from "@/lib/laundromat/build-scene-layout";
import { describeCoffeeCup } from "@/lib/laundromat/coffee/describe-coffee-cup";
import { describeCoffeeFlask } from "@/lib/laundromat/coffee/describe-coffee-flask";
import { describeCoffeeMachine } from "@/lib/laundromat/coffee/describe-coffee-machine";
import { describeCoffeeSwitch } from "@/lib/laundromat/coffee/describe-coffee-switch";
import { describeSceneObject } from "@/lib/laundromat/describe-scene-object";
import { describeLaundryBasket } from "@/lib/laundromat/laundry/describe-laundry-basket";
import { describeMachine } from "@/lib/laundromat/laundry/describe-machine";
import { describeMachineControl } from "@/lib/laundromat/laundry/describe-machine-control";
import { formatRemainingTime } from "@/lib/laundromat/laundry/format-remaining-time";
import type { BasketContents } from "@/lib/laundromat/laundry/get-basket-contents";
import { getCycleMinutes } from "@/lib/laundromat/laundry/get-cycle-minutes";
import { getDialAngleDeg } from "@/lib/laundromat/laundry/get-dial-angle-deg";
import type { MachineStatus } from "@/lib/laundromat/laundry/get-machine-status";
import type { SceneConfig, SceneObject } from "@/lib/laundromat/scene-config";
import { describeTv } from "@/lib/laundromat/tv/describe-tv";
import { describeTvControl } from "@/lib/laundromat/tv/describe-tv-control";

const WORKBENCH_UNIT_PX = 40;
const MS_PER_MINUTE = 60_000;
const KNOB_CONTROLS: LaidOutControl["control"][] = ["dial", "tuner", "volume"];
const WORKBENCH_SHELF_BOOKS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const WORKBENCH_BOOKSHELF_TITLES = [
  "Small Things Like These",
  "아몬드",
  "活着",
  "Piranesi",
  "Le Petit Prince",
  "キッチン",
  "Stoner",
  "موسم الهجرة إلى الشمال",
  "Pachinko",
  "Foster",
  "Klara and the Sun",
  "The Memory Police",
];
const WORKBENCH_BOOKSHELF: BookshelfView = {
  rows: {
    loved: {
      label: "MOST LOVED · 1/3",
      page: 0,
      pageCount: 3,
      direction: 1,
      litTab: undefined,
      spines: WORKBENCH_BOOKSHELF_TITLES.map((title, index) => ({
        id: index + 1,
        title,
        manual: false,
      })),
    },
    fresh: {
      label: "NEW ARRIVALS · 1/3",
      page: 0,
      pageCount: 3,
      direction: 1,
      litTab: undefined,
      spines: WORKBENCH_BOOKSHELF_TITLES.toReversed().map((title, index) => ({
        id: index + 101,
        title,
        manual: index === 2,
      })),
    },
  },
  pulled: undefined,
};

export type WorkbenchMachineState = "loadable" | "loaded" | "running" | "done";

type ObjectWorkbenchProps = {
  config: SceneConfig;
  object: SceneObject;
  scale: number;
  highlighted: boolean;
  tooltipPinned: boolean;
  hour: number;
  machineState: WorkbenchMachineState;
  doorOpen: boolean;
  basket: BasketContents;
};

export function ObjectWorkbench(props: ObjectWorkbenchProps) {
  const { copy } = useLaundromatCopy();
  const { config, object } = props;
  const [hoveredId, setHoveredId] = useState<string>();
  const [cycleMinutes, setCycleMinutes] = useState<{
    [machineId: string]: number;
  }>({});
  const [openedAt] = useState(() => Date.now());
  const appliances = useRoomAppliances({ config, visitorId: undefined });
  const [tubeRollCount, setTubeRollCount] = useState(0);
  const [toyRunStartedAtMs, setToyRunStartedAtMs] = useState(-Infinity);
  const [isToyBoxOpening, setIsToyBoxOpening] = useState(false);
  const roomRef = useRef<HTMLDivElement>(null);
  const { reading: weather } = useLocalWeather();
  const layout = useMemo(() => {
    const { size } = object;
    return buildSceneLayout({
      config: {
        ...config,
        room: {
          width: Math.ceil(size.w) + 2,
          depth: Math.ceil(size.d) + 2,
          wallHeight: Math.ceil(size.h) + 1,
        },
        objects: [{ ...object, position: { x: 1, y: 1, z: 0 } }],
      },
      unit: WORKBENCH_UNIT_PX,
    });
  }, [config, object]);

  const machine = (() => {
    if (object.kind !== "washer" && object.kind !== "dryer") return undefined;
    const ref = { id: object.id, kind: object.kind, number: object.number };
    const cycle = getCycleMinutes({
      state: { load: { kind: "folded" }, cycleMinutes },
      machine: ref,
      machines: config.machines,
    });
    const remainingMs = cycle.minutes * MS_PER_MINUTE;
    const status: MachineStatus =
      props.machineState === "running"
        ? {
            kind: "running",
            endsAt: openedAt + remainingMs,
            remainingMs,
            remind: false,
          }
        : { kind: props.machineState };
    const readout = (() => {
      switch (status.kind) {
        case "running":
          return formatRemainingTime(status.remainingMs);
        case "done":
          return "done";
        default:
          return `${String(cycle.minutes).padStart(2, "0")}:00`;
      }
    })();
    return { ref, cycle, status, readout };
  })();

  const decorations = useDecorationReactions(config.details);
  const views: SceneViews = {
    decorationReactions: decorations.reactions,
    machines:
      machine === undefined
        ? {}
        : {
            [object.id]: {
              status: machine.status,
              readout: machine.readout,
              dialAngleDeg: getDialAngleDeg({
                detent: machine.cycle.detent,
                detentCount: config.machines.cycleMinutes.length,
              }),
              doorOpen: props.doorOpen,
              goldenCharge: "none",
            },
          },
    tv: { state: appliances.tv, noSignal: false },
    coffee: appliances.coffee,
    cup: {
      full: appliances.cup.kind === "full",
      steaming: appliances.isCupSteaming,
    },
    basket: props.basket,
    shelfBookNumbers: WORKBENCH_SHELF_BOOKS,
    bookshelf: WORKBENCH_BOOKSHELF,
    notebookNumber: config.details.notebook.coverNumber,
    peopleHere: 3,
    tubeRollCount,
    weather,
    toyBox:
      object.kind === "toy-box" && isToyBoxOpening
        ? { kind: "opening" }
        : { kind: "open", runStartedAtMs: toyRunStartedAtMs },
    coinMachine: { kind: "idle" },
    coinMachineScreen: "TIPS",
    tipJar: { coinCount: 24 },
    hidden: false,
  };

  function describeObject() {
    if (machine !== undefined) {
      return describeMachine({
        machine: machine.ref,
        status: machine.status,
        copy,
      });
    }
    switch (object.kind) {
      case "tv":
        return describeTv({
          state: appliances.tv,
          settings: config.details.tv,
          copy,
        });
      case "coffee-machine":
        return describeCoffeeMachine({ phase: appliances.coffee, copy });
      case "mug":
        return describeCoffeeCup({ cup: appliances.cup, copy });
      case "basket":
        return describeLaundryBasket({ basket: props.basket, copy });
      default:
        return describeSceneObject({
          object,
          copy,
          peopleHere: views.peopleHere,
          weather: views.weather,
        });
    }
  }

  function describeControl(control: LaidOutControl) {
    switch (control.target) {
      case "machine":
        return machine === undefined
          ? undefined
          : describeMachineControl({
              control: control.control,
              machine: machine.ref,
              status: machine.status,
              minutes: machine.cycle.minutes,
              nextMinutes: machine.cycle.next,
              notifications: "unsupported",
              copy,
            });
      case "tv":
        return describeTvControl({
          control: control.control,
          state: appliances.tv,
          settings: config.details.tv,
          copy,
        });
      case "coffee":
        return control.control === "flask"
          ? describeCoffeeFlask({
              phase: appliances.coffee,
              cup: appliances.cup,
              copy,
            })
          : describeCoffeeSwitch({ phase: appliances.coffee, copy });
      default: {
        const unhandled: never = control;
        return unhandled;
      }
    }
  }

  function pressControl(options: { control: LaidOutControl; step: 1 | -1 }) {
    const { control, step } = options;
    switch (control.target) {
      case "machine":
        if (machine !== undefined && control.control === "dial") {
          const minutes =
            step === 1 ? machine.cycle.next : machine.cycle.previous;
          setCycleMinutes((current) => ({ ...current, [object.id]: minutes }));
        }
        return;
      case "tv":
        switch (control.control) {
          case "tuner":
            appliances.dispatchTv({ type: "tune", step });
            return;
          case "volume":
            appliances.dispatchTv({ type: "volume", step });
            return;
          default:
            appliances.dispatchTv({ type: "power" });
            return;
        }
      case "coffee":
        appliances.dispatchCoffee({
          type: control.control === "flask" ? "pour" : "brew",
        });
        return;
      default: {
        const unhandled: never = control;
        return unhandled;
      }
    }
  }

  function handleObjectActivate() {
    if (object.kind === "kumquat") decorations.activate(object);
    setHoveredId(object.id);
    if (object.kind === "plant" && roomRef.current !== null) {
      wigglePlant({
        root: roomRef.current,
        swayDeg: config.details.plant.swayDeg,
        durationMs: config.details.plant.wiggleMs,
      });
    }
    if (object.kind === "mug") appliances.dispatchCoffee({ type: "drink" });
    if (object.kind === "tube-display") setTubeRollCount((count) => count + 1);
    if (object.kind === "toy-box") setIsToyBoxOpening((opening) => !opening);
    if (object.kind === "toy-set") setToyRunStartedAtMs(performance.now());
  }

  const laidOut = layout.objects.at(0);
  const description = describeObject();
  const shownId = hoveredId ?? (props.tooltipPinned ? object.id : undefined);
  const tooltip = (() => {
    if (laidOut === undefined || shownId === undefined) return undefined;
    if (shownId === object.id) {
      return { text: description?.tooltip, bounds: laidOut.bounds };
    }
    const control = laidOut.controls.find(({ id }) => id === shownId);
    if (control === undefined) return undefined;
    return { text: describeControl(control)?.tooltip, bounds: control.bounds };
  })();

  return (
    <div className="flex size-full items-center justify-center overflow-hidden">
      <div
        className="relative shrink-0"
        style={{
          width: layout.size.width * props.scale,
          height: layout.size.height * props.scale,
        }}
      >
        <div
          ref={roomRef}
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: layout.size.width,
            height: layout.size.height,
            transform: `scale(${props.scale})`,
          }}
        >
          <RoomDrawing
            layout={layout}
            highlightedId={
              hoveredId ?? (props.highlighted ? object.id : undefined)
            }
            focusedObjectId={undefined}
            hiddenObjectId={undefined}
            dimAmount={0}
            views={views}
            hour={props.hour}
            lampSwitch={undefined}
            config={config}
          />
          {laidOut !== undefined && description !== undefined && (
            <HitTargetButton
              laidOut={laidOut}
              label={description.label}
              pressed={undefined}
              onActivate={handleObjectActivate}
              onPointerShowTooltip={() => setHoveredId(object.id)}
              onKeyboardShowTooltip={() => setHoveredId(object.id)}
              onHideTooltip={() => setHoveredId(undefined)}
            />
          )}
          {laidOut?.controls.map((control) => {
            const controlDescription = describeControl(control);
            if (controlDescription === undefined) return null;
            return (
              <SceneControlButton
                key={control.id}
                control={control}
                knob={KNOB_CONTROLS.includes(control.control)}
                label={controlDescription.label}
                enabled={controlDescription.enabled}
                onPress={() => pressControl({ control, step: 1 })}
                onStepBack={() => pressControl({ control, step: -1 })}
                onPointerShowTooltip={() => setHoveredId(control.id)}
                onKeyboardShowTooltip={() => setHoveredId(control.id)}
                onHideTooltip={() => setHoveredId(undefined)}
                onTouchLeave={() => setHoveredId(undefined)}
              />
            );
          })}
        </div>
        <SceneTooltip
          text={tooltip?.text}
          position={
            tooltip === undefined
              ? undefined
              : {
                  x:
                    (tooltip.bounds.x + tooltip.bounds.width / 2) * props.scale,
                  y: tooltip.bounds.y * props.scale,
                }
          }
        />
      </div>
    </div>
  );
}
