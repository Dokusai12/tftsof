export interface HexCellModel {
  readonly q: number;
  readonly r: number;
  readonly occupantName: string | null;
  readonly selected: boolean;
}

export function HexBoard(props: {
  readonly cells: readonly HexCellModel[];
  readonly disabled: boolean;
  readonly onHex: (hex: { q: number; r: number }) => void;
}) {
  const rows = [...new Set(props.cells.map((cell) => cell.r))].sort((left, right) => right - left);
  return (
    <div className="hex-board" data-testid="hex-board">
      {rows.map((row) => (
        <div key={row} className="hex-row" style={{ marginLeft: row % 2 === 0 ? 0 : "1.4rem" }}>
          {props.cells
            .filter((cell) => cell.r === row)
            .sort((left, right) => left.q - right.q)
            .map((cell) => (
              <button
                key={`${cell.q},${cell.r}`}
                type="button"
                className={cell.selected ? "hex-cell selected" : "hex-cell"}
                data-testid={`hex-${cell.q}-${cell.r}`}
                disabled={props.disabled}
                onClick={() => props.onHex({ q: cell.q, r: cell.r })}
              >
                <span className="hex-coord">
                  {cell.q},{cell.r}
                </span>
                <span>{cell.occupantName ?? "·"}</span>
              </button>
            ))}
        </div>
      ))}
    </div>
  );
}
