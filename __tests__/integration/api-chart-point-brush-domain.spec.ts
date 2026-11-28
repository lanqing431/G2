import { CustomEvent } from '@antv/g';
import { Chart, PLOT_CLASS_NAME } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

describe('point-scale brush domain', () => {
  it('emits only the category around which a line chart is brushed', async () => {
    const canvas = createNodeGCanvas(500, 200);
    const chart = new Chart({ canvas, width: 500, height: 200 });
    try {
      chart.options({
        type: 'line',
        data: ['1994', '1995', '1996', '1997', '1998'].map((year) => ({
          year,
          value: 1,
        })),
        encode: { x: 'year', y: 'value' },
        scale: { x: { type: 'point', padding: 0.5 } },
        interaction: { brushXHighlight: { series: true } },
        animate: false,
        axis: false,
        padding: 0,
      });
      await chart.render();
      const ended = vi.fn();
      chart.on('brush:end', ended);
      const plot = canvas.document.getElementsByClassName(PLOT_CLASS_NAME)[0];
      for (const [type, point] of [
        ['dragstart', [225, 20]],
        ['drag', [275, 180]],
        ['dragend', [275, 180]],
      ] as const) {
        plot.dispatchEvent(
          new CustomEvent(type, {
            offsetX: point[0],
            offsetY: point[1],
          } as any),
        );
      }
      expect(ended).toHaveBeenCalledTimes(1);
      expect(ended.mock.calls[0][0].data.selection[0]).toEqual(['1996']);
    } finally {
      chart.destroy();
      canvas.destroy();
    }
  });
});
