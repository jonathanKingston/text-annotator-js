import type { Annotator } from '@annotorious/core';
import type { HighlightStyleExpression } from './highlight';
import type { TextAnnotation } from './model';
import { type TextAnnotatorState } from './state';
import { type TextAnnotatorOptions } from './TextAnnotatorOptions';
import './TextAnnotator.css';
export interface TextAnnotator<I extends TextAnnotation = TextAnnotation, E extends unknown = TextAnnotation> extends Annotator<I, E> {
    element: HTMLElement;
    setStyle(style: HighlightStyleExpression | undefined): void;
    redraw(lazy?: boolean): void;
    scrollIntoView(annotationOrId: I | string, scrollParentOrId?: string | Element): boolean;
    setAnnotatingEnabled(enabled?: boolean): void;
    setAnnotatingMode(mode?: AnnotatingMode): void;
    state: TextAnnotatorState<I, E>;
}
export type AnnotatingMode = 'CREATE_NEW' | 'ADD_TO_CURRENT' | 'REPLACE_CURRENT';
export declare const createTextAnnotator: <I extends TextAnnotation = TextAnnotation, E extends unknown = TextAnnotation>(container: HTMLElement, options?: TextAnnotatorOptions<I, E>) => TextAnnotator<I, E>;
