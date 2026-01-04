import type { Highlight } from './Highlight';
import type { HighlightStyle, HighlightStyleExpression } from './HighlightStyle';
import type { ViewportBounds } from './viewport';
export interface HighlightPainter {
    clear(): void;
    destroy(): void;
    paint(highlight: Highlight, viewportBounds: ViewportBounds): HighlightStyle;
    reset(): void;
}
/** Helper **/
export declare const paint: (highlight: Highlight, viewportBounds: ViewportBounds, style?: HighlightStyleExpression, painter?: HighlightPainter, zIndex?: number) => HighlightStyle;
