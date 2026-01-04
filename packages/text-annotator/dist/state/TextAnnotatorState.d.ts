import type { ViewportState } from '@annotorious/core';
import type { AnnotatorState, SelectionState, HoverState } from '@annotorious/core';
import type { TextAnnotation } from '../model';
import type { TextAnnotationStore } from './TextAnnotationStore';
import type { TextAnnotatorOptions } from '../TextAnnotatorOptions';
export interface TextAnnotatorState<I extends TextAnnotation = TextAnnotation, E extends unknown = TextAnnotation> extends AnnotatorState<I, E> {
    store: TextAnnotationStore<I>;
    selection: SelectionState<I, E>;
    hover: HoverState<I>;
    viewport: ViewportState;
}
export declare const createTextAnnotatorState: <I extends TextAnnotation = TextAnnotation, E extends unknown = TextAnnotation>(container: HTMLElement, opts: TextAnnotatorOptions<I, E>) => TextAnnotatorState<I, E>;
