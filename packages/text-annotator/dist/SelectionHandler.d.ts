import type { Filter, Lifecycle, User } from '@annotorious/core';
import type { TextAnnotatorState } from './state';
import type { TextAnnotation } from './model';
import type { AnnotatingMode } from './TextAnnotator';
import type { TextAnnotatorOptions } from './TextAnnotatorOptions';
export declare const createSelectionHandler: (container: HTMLElement, state: TextAnnotatorState<TextAnnotation, unknown>, lifecycle: Lifecycle<TextAnnotation, unknown>, options: TextAnnotatorOptions<TextAnnotation, unknown>) => {
    destroy: () => void;
    setFilter: (filter?: Filter) => Filter;
    setUser: (user?: User) => User;
    setAnnotatingEnabled: (enabled: boolean) => void;
    setAnnotatingMode: (mode?: AnnotatingMode) => AnnotatingMode;
};
