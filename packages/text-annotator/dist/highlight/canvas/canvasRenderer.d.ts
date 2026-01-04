import type { ViewportState } from '@annotorious/core';
import type { TextAnnotatorState } from '../../state';
import type { TextAnnotation } from 'src/model';
import './canvasRenderer.css';
export declare const createCanvasRenderer: (container: HTMLElement, state: TextAnnotatorState<TextAnnotation, unknown>, viewport: ViewportState) => import("..").Renderer;
