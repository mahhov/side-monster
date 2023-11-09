import {Vector} from '../util/Vector.js';

export class PaneLayout {
  readonly position: Vector;
  readonly size: Vector;

  constructor(position: Vector, size: Vector) {
    this.position = position;
    this.size = size;
  }

  inset(margin: Vector): PaneLayout {
    return new PaneLayout(this.position.add(margin), this.size.subtract(margin.scale(2)));
  }

  splitVertically(margin: Vector, ...heights: number[]): PaneLayout[] {
    margin = margin.setX(0);
    let position = this.position;
    let size = this.size;
    let panes = heights.map(height => {
      let pane = new PaneLayout(position, size.setY(height));
      let delta = margin.add(new Vector(0, height));
      position = position.add(delta);
      size = size.subtract(delta);
      return pane;
    });
    panes.push(new PaneLayout(position, size));
    return panes;
  }

  splitHorizontally(margin: Vector, ...widths: number[]): PaneLayout[] {
    margin = margin.setY(0);
    let position = this.position;
    let size = this.size;
    let panes = widths.map(width => {
      let pane = new PaneLayout(position, size.setX(width));
      let delta = margin.add(new Vector(width, 0));
      position = position.add(delta);
      size = size.subtract(delta);
      return pane;
    });
    panes.push(new PaneLayout(position, size));
    return panes;
  }

  divideGrid(margin: Vector, gridSize: Vector, square: boolean): PaneLayout[][] {
    let rectSize = this.size.add(margin).divide(gridSize).subtract(margin);
    if (square)
      rectSize = rectSize.ratio(new Vector(1));
    return [...new Array(gridSize.x)].map((_, x) =>
      [...new Array(gridSize.y)].map((_, y) =>
        new PaneLayout(this.position.add(rectSize.add(margin).multiply(new Vector(x, y))), rectSize)));
  }
}
