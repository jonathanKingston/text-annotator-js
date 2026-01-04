import type { Store } from '@annotorious/core';
import { type Unsubscribe } from 'nanoevents';
import type { TextAnnotation, TextAnnotationTarget } from '../model';
import type { AnnotationRects } from './TextAnnotationStore';
interface IndexedHighlightRect {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    annotation: {
        id: string;
        rects: DOMRect[];
    };
}
export interface SpatialTreeEvents {
    recalculate(): void;
}
export declare const createSpatialTree: <T extends TextAnnotation>(store: Store<T>, container: HTMLElement, hMergeTolerance?: number, vMergeTolerance?: number) => {
    all: () => IndexedHighlightRect[][];
    clear: () => void;
    getAt: (x: number, y: number, all?: boolean) => string[];
    getAnnotationBounds: (id: string) => DOMRect;
    getAnnotationRects: (id: string) => DOMRect[];
    getIntersecting: (minX: number, minY: number, maxX: number, maxY: number) => AnnotationRects<T>[];
    insert: (target: TextAnnotationTarget) => void;
    recalculate: () => void;
    remove: (target: TextAnnotationTarget) => void;
    set: (targets: TextAnnotationTarget[], replace?: boolean) => void;
    size: () => number;
    update: (target: TextAnnotationTarget) => void;
    on: <E extends keyof SpatialTreeEvents>(event: E, callback: SpatialTreeEvents[E]) => Unsubscribe;
};
export {};
