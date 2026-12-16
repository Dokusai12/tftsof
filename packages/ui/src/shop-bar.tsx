import type { MatchHudModel, ShopSlotModel } from "./match-models.js";

export function ShopBar(props: {
  readonly hud: MatchHudModel;
  readonly slots: readonly ShopSlotModel[];
  readonly onBuy: (slotIndex: number) => void;
  readonly onRefresh: () => void;
  readonly onLock: () => void;
  readonly onBuyXp: () => void;
  readonly onSell: () => void;
  readonly sellEnabled: boolean;
}) {
  return (
    <section className="shop-bar" data-testid="shop-bar">
      <div className="shop-controls">
        <button type="button" data-testid="refresh-shop" disabled={!props.hud.canAct} onClick={props.onRefresh}>
          Refresh {props.hud.freeRerolls > 0 ? `(${props.hud.freeRerolls} free)` : "(2g)"}
        </button>
        <button type="button" data-testid="lock-shop" disabled={!props.hud.canAct} onClick={props.onLock}>
          {props.hud.shopLocked ? "Unlock shop" : "Lock shop"}
        </button>
        <button type="button" data-testid="buy-xp" disabled={!props.hud.canAct} onClick={props.onBuyXp}>
          Buy XP (4g)
        </button>
        <button type="button" data-testid="sell-unit" disabled={!props.sellEnabled} onClick={props.onSell}>
          Sell selected
        </button>
      </div>
      <div className="shop-slots">
        {props.slots.map((slot) => (
          <button
            key={slot.slotIndex}
            type="button"
            className={slot.sold ? "shop-slot sold" : "shop-slot"}
            data-testid={`shop-slot-${slot.slotIndex}`}
            disabled={!props.hud.canAct || slot.sold || slot.championName === null || !slot.affordable}
            onClick={() => props.onBuy(slot.slotIndex)}
          >
            <span className="shop-name">{slot.sold ? "Sold" : (slot.championName ?? "Empty")}</span>
            <span className="shop-cost">{slot.cost === null ? "—" : `${slot.cost}g`}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
