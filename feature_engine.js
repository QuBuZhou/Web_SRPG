function hasFeature(unit, featureName) {
  return Array.isArray(unit.features) && unit.features.includes(featureName);
}

function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

const REGISTERED_FEATURES = [
  "招募",
  "阵型",
  "连战",
  "奋战",
  "制高",
  "先发",
  "飞行",
  "游击",
  "冲锋",
  "威慑",
  "欺凌",
  "不屈",
  "背刺",
  "瘟疫",
  "食腐",
  "传送",
  "吸血",
  "迂回",
  "鼓舞",
  "嘲讽",
  "自愈",
  "攻城",
  "治疗",
  "假死",
  "恢复",
  "突破",
  "独狼",
  "借机",
  "伏击",
  "精准",
  "守护",
  "隐身",
  "追击",
  "潜水",
  "稳定",
  "无形",
  "水利",
  "林居",
  "山民",
  "处决",
  "先制",
  "巨型",
];

function getHealthRatio(unit) {
  return Number(unit?.hp ?? 0) / Math.max(1, Number(unit?.maxHp ?? 1));
}

function countAdjacentAllies(unit, ctx, predicate = null) {
  const adjacent = (ctx.getAdjacentCells?.(unit) || [])
    .map((cell) => ctx.getUnitAt?.(cell.x, cell.y))
    .filter((u) => u && u.id !== unit.id && u.side === unit.side && u.hp > 0);
  if (typeof predicate !== "function") return adjacent.length;
  return adjacent.filter(predicate).length;
}

function isTerrainName(unit, ctx, names) {
  const terrain = ctx.getTerrainAt?.(unit.x, unit.y);
  const terrainName = String(terrain?.name || "");
  return names.includes(terrainName);
}

function buildFeatureHandlers() {
  const handlers = Object.fromEntries(REGISTERED_FEATURES.map((name) => [name, {}]));
  Object.assign(handlers, {
    阵型: {
      getEvasionBonus(unit, ctx) {
        const adjacentAllies = countAdjacentAllies(unit, ctx);
        return adjacentAllies * 10;
      },
    },
    制高: {
      getAccuracyBonus(unit, ctx) {
        return isTerrainName(unit, ctx, ["山地"]) ? 20 : 0;
      },
    },
    不屈: {
      getDefenseBonus(unit) {
        const ratio = getHealthRatio(unit);
        if (ratio <= 0.25) return 30;
        if (ratio <= 0.5) return 15;
        return 0;
      },
    },
    独狼: {
      getDefenseBonus(unit, ctx) {
        return countAdjacentAllies(unit, ctx) === 0 ? 20 : 0;
      },
    },
    水利: {
      getEvasionBonus(unit, ctx) {
        if (isTerrainName(unit, ctx, ["海洋"])) return 15;
        const adjacent = ctx.getAdjacentCells?.(unit) || [];
        const nearSea = adjacent.some((cell) => {
          const terrain = ctx.getTerrainAt?.(cell.x, cell.y);
          return String(terrain?.name || "") === "海洋";
        });
        return nearSea ? 15 : 0;
      },
    },
    林居: {
      getEvasionBonus(unit, ctx) {
        return isTerrainName(unit, ctx, ["森林"]) ? 20 : 0;
      },
    },
    山民: {
      getEvasionBonus(unit, ctx) {
        return isTerrainName(unit, ctx, ["山地"]) ? 20 : 0;
      },
    },
  });
  return handlers;
}

export function createFeatureEngine() {
  const handlers = buildFeatureHandlers();
  let knownFeatureSet = new Set();

  function setFeatureConfig(featureList) {
    knownFeatureSet = new Set((featureList || []).map((f) => f.name));
  }

  function isFeatureEnabled(featureName) {
    return knownFeatureSet.has(featureName);
  }

  function getAttackBonus(unit, ctx) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getAttackBonus === "function") {
        total += Number(handler.getAttackBonus(unit, ctx) || 0);
      }
    }
    return total;
  }

  function getDefenseBonus(unit, ctx) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getDefenseBonus === "function") {
        total += Number(handler.getDefenseBonus(unit, ctx) || 0);
      }
    }
    return total;
  }

  function getDamageBonus(unit) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getDamageBonus === "function") {
        total += Number(handler.getDamageBonus(unit) || 0);
      }
    }
    return total;
  }

  function getArmorBonus(unit) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getArmorBonus === "function") {
        total += Number(handler.getArmorBonus(unit) || 0);
      }
    }
    return total;
  }

  function getAccuracyBonus(unit, ctx) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getAccuracyBonus === "function") {
        total += Number(handler.getAccuracyBonus(unit, ctx) || 0);
      }
    }
    return total;
  }

  function getEvasionBonus(unit, ctx) {
    let total = 0;
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      if (handler && typeof handler.getEvasionBonus === "function") {
        total += Number(handler.getEvasionBonus(unit, ctx) || 0);
      }
    }
    return total;
  }

  function warnUnknownFeatures(unit, log) {
    if (!Array.isArray(unit.features) || unit.features.length === 0) return;
    for (const featureName of unit.features) {
      if (!knownFeatureSet.has(featureName)) {
        log(`警告：${unit.name}的特性"${featureName}"未在features.csv中定义，已忽略。`);
        continue;
      }
      if (!handlers[featureName]) {
        log(`提示：特性"${featureName}"已配置，但尚未实现具体效果。`);
      }
    }
  }

  function runEventHandlers(unit, eventName, ...args) {
    const results = [];
    for (const featureName of unit.features || []) {
      if (!isFeatureEnabled(featureName)) continue;
      const handler = handlers[featureName];
      const fn = handler?.[eventName];
      if (typeof fn !== "function") continue;
      const output = fn(unit, ...args);
      if (output !== undefined) results.push({ feature: featureName, output });
    }
    return results;
  }

  function triggerOnTurnStart(unit, ctx) {
    return runEventHandlers(unit, "onTurnStart", ctx);
  }

  function triggerOnKill(attacker, defeatedUnit, ctx) {
    return runEventHandlers(attacker, "onKill", defeatedUnit, ctx);
  }

  function triggerOnBeforeAttacked(defender, attacker, ctx) {
    return runEventHandlers(defender, "onBeforeAttacked", attacker, ctx);
  }

  return {
    setFeatureConfig,
    getAttackBonus,
    getDefenseBonus,
    getDamageBonus,
    getArmorBonus,
    getAccuracyBonus,
    getEvasionBonus,
    triggerOnTurnStart,
    triggerOnKill,
    triggerOnBeforeAttacked,
    warnUnknownFeatures,
  };
}
