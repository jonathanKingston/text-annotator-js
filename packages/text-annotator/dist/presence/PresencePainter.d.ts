import type { PresenceProvider } from '@annotorious/core';
import type { HighlightPainter } from '../highlight';
import type { PresencePainterOptions } from '../presence';
import './PresencePainter.css';
export declare const createPresencePainter: (provider: PresenceProvider, opts?: PresencePainterOptions) => HighlightPainter;
