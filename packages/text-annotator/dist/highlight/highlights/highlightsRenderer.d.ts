import type { ViewportState } from '@annotorious/core';
import type { TextAnnotatorState } from 'src/state';
import { type RendererImplementation } from '../Renderer';
import type { TextAnnotation } from 'src/model';
export declare const createRenderer: () => RendererImplementation;
export declare const createHighlightsRenderer: (container: HTMLElement, state: TextAnnotatorState<TextAnnotation, unknown>, viewport: ViewportState) => import("..").Renderer;
