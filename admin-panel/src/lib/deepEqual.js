export const looseDeepEqual = (a, b) => {
  if (a === b) return true;

  if (a == null || b == null) {
    if (!a && !b) return true;
    return a == b;
  }

  if (typeof a !== "object" && typeof b !== "object") {
    if (!a && !b) return true;
    return a == b;
  }

  if (typeof a !== "object" || typeof b !== "object") {
    return false;
  }

  const isArrA = Array.isArray(a);
  const isArrB = Array.isArray(b);

  if (isArrA && isArrB) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!looseDeepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  if (!isArrA && !isArrB) {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    const allKeys = new Set([...keysA, ...keysB]);

    for (const key of allKeys) {
      if (!looseDeepEqual(a[key], b[key])) {
        return false;
      }
    }
    return true;
  }

  return false;
};
