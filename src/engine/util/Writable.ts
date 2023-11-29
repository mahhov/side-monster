export let writableArray = (arrayType: () => any) =>
  (clazz: any, property: string): void => {
    clazz._writable ||= {};
    clazz._writable[property] = arrayType;
  };

export let writable = (clazz: any, property: string): void => {
  clazz._writable ||= {};
  clazz._writable[property] = null;
};

export let writableExpand = <T>(minified: any, out: T) => {
  writableExpandKey({_: minified}, {_: out}, '_');
  return out;
};

let writableExpandKey = (minified: any, out: any, key: string | number) => {
  if (typeof out[key] === 'number' || typeof out[key] === 'boolean' || typeof out[key] === 'string' || typeof out[key] === 'undefined' || out[key] === null)
    out[key] = minified[key];

  else if (out[key]._writable)
    Object.entries(out[key]._writable).forEach(([key2, value]: [string, any]) => {
      if (value)
        out[key][key2] = minified[key][key2].map((minifiedValue: any) => minifiedValue === null ? null : value());
      writableExpandKey(minified[key], out[key], key2);
    });

  else if (Array.isArray(out[key]))
    minified[key].forEach((v: any, i: number) => writableExpandKey(minified[key], out[key] as any[], i));

  else if (typeof out[key] === 'object')
    Object.keys(minified[key]).forEach(key2 =>
      writableExpandKey(minified[key], out[key], key2));

  else
    throw new Error(['Unhandled type in expandKey:', JSON.stringify(minified, null, 2), JSON.stringify(out, null, 2), key].join('\n'));
};
