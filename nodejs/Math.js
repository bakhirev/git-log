const { ONE_DAY } = require('./formatter');

class WeightedAverage {
  valueAndCount = new Map();

  constructor(value) {
    if (value || value === 0) this.update(value);
  }

  update(value, count) {
    const statistic = this.valueAndCount.get(value);
    if (statistic) {
      statistic.count += 1;
    } else {
      this.valueAndCount.set(value, { value, count: count || 1 });
    }
  }

  clear() {
    this.valueAndCount = new Map();
  }

  get(removeExtremeValuesFunc) {
    let count = 0;
    let value = 0;

    let list = Array.from(this.valueAndCount.values());
    if (!list.length) return 0;

    if (removeExtremeValuesFunc && list.length >= 20) {
      list = removeExtremeValuesFunc(list);
    }

    list.forEach((item) => {
      value += item.value * item.count;
      count += item.count;
    });

    return value && count
      ? (value / count)
      : 0;
  }

  #removeExtremeValues(list) {
    list.sort((a, b) => b.count - a.count);
    const lastIndex = list.length - 1;
    const to = (lastIndex * 0.9) >> 0;
    return list.slice(0, to);
  }
}

function getRemoveExtremeValuesFunc(percent, direction) {
  return (list) => {
    const directionValue = direction === 'desc' ? 1 : -1;
    list.sort((a, b) => {
      const order = b.count - a.count;
      if (order) return order;
      return (b.value - a.value) * directionValue;
    });

    const lastIndex = list.length - 1;
    const k = (100 - percent) / 100;
    const to = (lastIndex * k) >> 0;
    return list.slice(0, to);
  };
}

class Distribution {
  from = 0;

  step = ONE_DAY;

  weightedAverage = [];

  constructor(from, to, partsNumber) {
    this.from = from;
    this.weightedAverage = (new Array(partsNumber)).fill(1).map(() => new WeightedAverage());
    this.step = (to - from) / partsNumber;
  }

  getWeightedAverage(todayInMilliseconds) {
    const index = ((todayInMilliseconds - this.from) / this.step) >> 0;
    return this.weightedAverage[index];
  }

  getWeightedAverages() {
    return this.weightedAverage.map((weightedAverage) => weightedAverage.get());
  }
}

function increment(object, path, value) {
  if (path) object[path] = (object[path] || 0) + (value ?? 1);
}

function createIncrement(key, firstValue) {
  return key ? { [key]: firstValue || 1 } : {};
}

function getDaysFromTo(dateCreate, dateMerge, k) {
  const delta = dateMerge - dateCreate;
  if (delta < ONE_DAY) return 0.5;
  const value = delta / ONE_DAY;
  const ceil = value >> 0;
  const frac = (value - ceil) > 0.5 ? 1 : 0.5;
  const roundValue = ceil + frac;
  return k && roundValue > k
    ? (roundValue - k)
    : roundValue;
}

module.exports = {
  WeightedAverage,
  getRemoveExtremeValuesFunc,
  Distribution,
  increment,
  createIncrement,
  getDaysFromTo,
};
