import type { BoxPosition, GridLayoutParams, GridMeasureParams } from './types';
export declare function measureGridSize(params: GridMeasureParams): {
    readonly width: number;
    readonly height: number;
};
export declare function computeGridChildrenLayout(params: GridLayoutParams): Map<number, BoxPosition>;
