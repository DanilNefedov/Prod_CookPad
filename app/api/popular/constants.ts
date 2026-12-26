
export const TRUST_THRESHOLD = 50;


export const NEW_COMMENT_MULTIPLIER = 1.2;
export const LIKED_COMMENT_MULTIPLIER = 1.1;




let warnedFromBig = false;


export const SCALE = 1_000_000n;
export const LAMBDA = toBig(0.6);
export const VIEWS_SMOOTH = 50n;


export function toBig(x: number): bigint {
    return BigInt(Math.round(x * Number(SCALE)));
}


export function fromBig(x: bigint): number {
    const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
    const MAX_X = MAX_SAFE * SCALE;

    const oldX = x;

    if (x > MAX_X) x = MAX_X;
    if (x < -MAX_X) x = -MAX_X;

    if (!warnedFromBig && oldX !== x) {
        console.warn(`fromBig: the number was truncated due to size: ${oldX}`);
        warnedFromBig = true;
    }

    return Number(x) / Number(SCALE);
}