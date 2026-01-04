import { type Filter, type ViewportState } from '@annotorious/core';
import type { TextAnnotation } from '../model';
import type { TextAnnotatorState } from '../state';
import { type ViewportBounds } from './viewport';
import type { HighlightPainter } from './HighlightPainter';
import type { Highlight } from './Highlight';
import type { HighlightStyleExpression } from './HighlightStyle';
export type RendererFactory = (container: HTMLElement, state: TextAnnotatorState<TextAnnotation, unknown>, viewport: ViewportState) => Renderer;
export interface RendererImplementation {
    destroy(): void;
    redraw(highlights: Highlight[], bounds: ViewportBounds, style?: HighlightStyleExpression, painter?: HighlightPainter, lazy?: boolean): void;
    setVisible(visible: boolean): void;
}
export interface Renderer {
    destroy(): void;
    redraw(force?: boolean): void;
    setStyle(style?: HighlightStyleExpression): void;
    setFilter(filter?: Filter): void;
    setPainter(painter?: HighlightPainter): void;
    setVisible(visible: boolean): void;
}
export declare const createBaseRenderer: <T extends TextAnnotatorState = TextAnnotatorState>(container: HTMLElement, state: T, viewport: ViewportState, renderer: RendererImplementation) => Renderer;
