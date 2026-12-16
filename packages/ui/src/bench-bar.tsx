import type { BenchSlotModel } from "./match-models.js";

export function BenchBar(props: {
  readonly slots: readonly BenchSlotModel[];
  readonly onSelect: (slot: number) => void;
  readonly disabled: boolean;
}) {
  return (
    <section className="bench-bar" data-testid="bench-bar">
      <p className="eyebrow">Bench</p>
      <div className="bench-slots">
        {props.slots.map((slot) => (
          <button
            key={slot.slot}
            type="button"
            className={slot.selected ? "bench-slot selected" : "bench-slot"}
            data-testid={`bench-slot-${slot.slot}`}
            disabled={props.disabled}
            onClick={() => props.onSelect(slot.slot)}
          >
            {slot.championName === null ? `Empty ${slot.slot + 1}` : `${slot.championName} ${slot.starLevel ?? 1}★`}
          </button>
        ))}
      </div>
    </section>
  );
}
