export class Writable<T> {
  private readonly writableKeys: (keyof T)[];

  protected constructor(writableKeys: (keyof T)[]) {
    this.writableKeys = writableKeys;
  }

  protected static expand<T>(minified, out) {
    out.writableKeys.forEach(key => {
      this.expand2(minified, out, key);
    });
  }

  protected static expand2<T>(minified, out, key) {
    if (out[key] === null)
      out[key] = undefined;
    else if (typeof out[key] === 'number' || typeof out[key] === 'string' || typeof out[key] === 'undefined')
      out[key] = minified[key];
    else if (Array.isArray(out[key]))
      minified[key].forEach((v, i) => Writable.expand2(minified[key], out[key], i));
    else if (out[key] instanceof Writable)
      Writable.expand(minified[key], out[key]);
    else
      out[key] = minified[key];
  }

  protected static minify<T>(object: T): any {
    if (object === null || typeof object === 'number' || typeof object === 'string' || typeof object === 'undefined')
      return object;
    if (Array.isArray(object))
      return object.map(v => Writable.minify(v));
    if (object instanceof Writable)
      return (object as Writable<T>).writableKeys.reduce((result: any, key) => {
        result[key] = Writable.minify(object[key]);
        return result;
      }, {});
    return Object.entries(object as Record<string, number>).reduce((result: Record<string, number>, [key, value]) => {
      result[key] = value;
      return result;
    }, {});
  }
}
