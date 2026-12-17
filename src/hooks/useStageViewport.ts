import { useCallback, useEffect, useMemo, useState } from 'react';
import { LAYOUTS, type LayoutId } from '../lib/orbits';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 1.25;

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

interface ZoomState {
  zoom: number;
  x: number;
  y: number;
}

/** ViewBox-based zoom & pan: the SVG stays vector crisp at any scale. */
export function useStageViewport(layoutId: LayoutId) {
  const layout = LAYOUTS[layoutId];
  const [st, setSt] = useState<ZoomState>({ zoom: 1, x: 0, y: 0 });

  // Switching between the desktop and phone diagrams resets the framing.
  useEffect(() => {
    setSt({ zoom: 1, x: 0, y: 0 });
  }, [layoutId]);

  const zoomBy = useCallback(
    (factor: number) => {
      setSt((s) => {
        const zoom = clamp(s.zoom * factor, MIN_ZOOM, MAX_ZOOM);
        if (Math.abs(zoom - s.zoom) < 1e-4) return s;
        const lx = (layout.viewBox.w / 2) * (1 - 1 / zoom);
        const ly = (layout.viewBox.h / 2) * (1 - 1 / zoom);
        return { zoom, x: clamp(s.x, -lx, lx), y: clamp(s.y, -ly, ly) };
      });
    },
    [layout],
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      setSt((s) => {
        if (s.zoom <= 1.0001) return s;
        const lx = (layout.viewBox.w / 2) * (1 - 1 / s.zoom);
        const ly = (layout.viewBox.h / 2) * (1 - 1 / s.zoom);
        const x = clamp(s.x + dx, -lx, lx);
        const y = clamp(s.y + dy, -ly, ly);
        if (Math.abs(x - s.x) < 0.001 && Math.abs(y - s.y) < 0.001) return s;
        return { ...s, x, y };
      });
    },
    [layout],
  );

  const zoomIn = useCallback(() => zoomBy(ZOOM_STEP), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / ZOOM_STEP), [zoomBy]);
  const reset = useCallback(() => setSt({ zoom: 1, x: 0, y: 0 }), []);

  const viewBox = useMemo(() => {
    const { w, h, minX = 0, minY = 0 } = layout.viewBox;
    const vw = w / st.zoom;
    const vh = h / st.zoom;
    const vx = minX + w / 2 + st.x - vw / 2;
    const vy = minY + h / 2 + st.y - vh / 2;
    return `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`;
  }, [layout, st]);

  return {
    zoom: st.zoom,
    viewBox,
    zoomBy,
    zoomIn,
    zoomOut,
    reset,
    panBy,
    isZoomed: st.zoom > 1.0001,
  };
}
