export type EconomySuccess<T> = {
  readonly ok: true;
  readonly value: T;
};

export type EconomyFailure = {
  readonly ok: false;
  readonly reason: string;
};

export type EconomyResult<T> = EconomySuccess<T> | EconomyFailure;

export function economyOk<T>(value: T): EconomySuccess<T> {
  return { ok: true, value };
}

export function economyFail(reason: string): EconomyFailure {
  return { ok: false, reason };
}
