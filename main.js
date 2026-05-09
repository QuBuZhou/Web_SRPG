import { createFeatureEngine } from "./feature_engine.js?v=20260507-01";

const GRID_SIZE = 13;
const TILE_SIZE = 64;
const BOARD_PX = GRID_SIZE * TILE_SIZE;

const canvas = document.getElementById("gameCanvas");
canvas.width = BOARD_PX;
canvas.height = BOARD_PX;
const ctx = canvas.getContext("2d");

const mainMenuEl = document.getElementById("mainMenu");
const appEl = document.querySelector(".app");
const modeTitleEl = document.getElementById("modeTitle");
const openEditorBtn = document.getElementById("openEditorBtn");
const openCampaignBtn = document.getElementById("openCampaignBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");
const battlePanelEl = document.getElementById("battlePanel");
const editorPanelEl = document.getElementById("editorPanel");
const campaignScreenEl = document.getElementById("campaignScreen");
const campaignBackBtn = document.getElementById("campaignBackBtn");
const campaignRosterListEl = document.getElementById("campaignRosterList");
const campaignRosterCountEl = document.getElementById("campaignRosterCount");
const campaignGoldValueEl = document.getElementById("campaignGoldValue");
const campaignRecruitBtn = document.getElementById("campaignRecruitBtn");
const campaignLevelNameEl = document.getElementById("campaignLevelName");
const campaignMapInfoEl = document.getElementById("campaignMapInfo");
const campaignPlacementInfoEl = document.getElementById("campaignPlacementInfo");
const campaignPreviewCanvas = document.getElementById("campaignPreviewCanvas");
const campaignRerollMapBtn = document.getElementById("campaignRerollMapBtn");
const campaignStartLevelBtn = document.getElementById("campaignStartLevelBtn");
const turnInfoEl = document.getElementById("turnInfo");
const roundLimitProgressWrapEl = document.getElementById("roundLimitProgressWrap");
const roundLimitProgressTextEl = document.getElementById("roundLimitProgressText");
const roundLimitProgressBarEl = document.getElementById("roundLimitProgressBar");
const endUnitActionBtn = document.getElementById("endUnitActionBtn");
const restartBtn = document.getElementById("restartBtn");
const logBox = document.getElementById("logBox");
const unitDetailModal = document.getElementById("unitDetailModal");
const detailTitleEl = document.getElementById("detailTitle");
const detailBodyEl = document.getElementById("detailBody");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const editorTypeEl = document.getElementById("editorType");
const editorSideEl = document.getElementById("editorSide");
const editorFactionEl = document.getElementById("editorFaction");
const editorLevelEl = document.getElementById("editorLevel");
const editorUnitNameEl = document.getElementById("editorUnitName");
const editorTerrainNameEl = document.getElementById("editorTerrainName");
const editorIntentEl = document.getElementById("editorIntent");
const editorSideLabelEl = document.querySelector('label[for="editorSide"]');
const editorFactionLabelEl = document.querySelector('label[for="editorFaction"]');
const editorLevelLabelEl = document.querySelector('label[for="editorLevel"]');
const editorUnitNameLabelEl = document.querySelector('label[for="editorUnitName"]');
const editorTerrainNameLabelEl = document.querySelector('label[for="editorTerrainName"]');
const editorIntentLabelEl = document.querySelector('label[for="editorIntent"]');
const editorRoundLimitLabelEl = document.querySelector('label[for="editorRoundLimit"]');
const editorRoundLimitEl = document.getElementById("editorRoundLimit");
const eraseCellBtn = document.getElementById("eraseCellBtn");
const editorTestBattleBtn = document.getElementById("editorTestBattleBtn");
const mapFileNameEl = document.getElementById("mapFileName");
const saveMapBtn = document.getElementById("saveMapBtn");
const loadMapBtn = document.getElementById("loadMapBtn");
const loadMapFileInput = document.getElementById("loadMapFileInput");
const unitTooltipEl = document.createElement("div");
unitTooltipEl.className = "unit-tooltip";
unitTooltipEl.style.display = "none";
document.body.appendChild(unitTooltipEl);

const spriteCache = new Map();
const terrainSpriteCache = new Map();
const featureEngine = createFeatureEngine();
const featureDescriptionMap = new Map();

const state = {
  uiMode: "menu",
  piecesConfig: [],
  gradeConfig: {},
  rangeConfig: [],
  rangeConfigMap: new Map(),
  statusConfig: [],
  statusByDamageType: new Map(),
  terrainConfig: [],
  terrainConfigMap: new Map(),
  obstacleHpMap: new Map(),
  namePools: {
    kingdom: [],
    monster: [],
  },
  units: [],
  battleTerrain: [],
  currentSide: "ally",
  selectedUnitId: null,
  movableCells: [],
  attackRangeCells: [],
  hoveredUnitId: null,
  unitOffsets: {},
  unitVisibility: {},
  unitTeleportFlash: {},
  floatingTexts: [],
  unitUpgradeFx: {},
  isAnimating: false,
  round: 1,
  gameOver: false,
  battleRules: {
    enabled: false,
    roundLimit: null,
    keyEnemyIds: new Set(),
    requireCommander: false,
  },
  campaign: {
    maxUnits: 20,
    allies: [],
    allyExp: [],
    gold: 0,
    initialized: false,
    currentLevel: 1,
    inBattle: false,
    transitionQueued: false,
    allyDisplayNames: [],
    levelMap: null,
    levelMapFile: "",
    spawnAssignments: {},
    selectedRosterSlot: null,
    selectedSpawnKey: "",
  },
  editor: {
    placeType: "unit",
    side: "ally",
    faction: "王国",
    level: "all",
    unitName: "",
    terrainName: "",
    intent: "aggressive",
    eraseMode: false,
    isPainting: false,
    lastPaintCellKey: "",
    terrain: [],
    units: [],
    spawnPoints: [],
    keyEnemyCells: [],
    roundLimit: 20,
  },
};

const DEFAULT_CAMPAIGN_ALLIES = ["军旗", "剑士", "剑士"];
const DEFAULT_CAMPAIGN_LEVEL1_FILES = ["map_1_1.json"];
const CAMPAIGN_RECRUIT_COST = 10;
const DEFAULT_CAMPAIGN_INIT = {
  initialGold: 30,
  maxUnits: 20,
  initialAllies: [...DEFAULT_CAMPAIGN_ALLIES],
};

const DEFAULT_PIECES = [
  {
    name: "剑士",
    faction: "王国",
    movement: 3,
    range: 1,
    attack: "A",
    defense: "B+",
    accuracy: "A",
    evasion: "B+",
    burst: "B",
    resistance: "B",
    damageType: "锐器",
    aptitude: { 锐器: 0 },
    features: ["阵型"],
  },
  {
    name: "爪牙",
    faction: "魔物",
    movement: 3,
    range: 1,
    attack: "B+",
    defense: "B",
    accuracy: "B+",
    evasion: "B",
    burst: "C",
    resistance: "C",
    damageType: "锐器",
    aptitude: { 锐器: 0 },
    features: ["奋战"],
  },
];
const DEFAULT_FEATURES = [
  { name: "阵型", description: "相邻每有一名友军，自身防御+5" },
  { name: "奋战", description: "自身生命值低于一半时，攻击与防御提升" },
  { name: "鼓舞", description: "位于自身2格以内的友军攻击+10" },
];
const DEFAULT_TERRAIN = [
  { name: "平原", attack_bonus: 0, defence_bonus: 0, movement_cost: 1, color: "#6c8f45", icon: "平" },
  { name: "森林", attack_bonus: 0, defence_bonus: 10, movement_cost: 2, color: "#2f6b3e", icon: "森" },
  { name: "山地", attack_bonus: 10, defence_bonus: 10, movement_cost: 3, color: "#6a6257", icon: "山" },
  { name: "堡垒", attack_bonus: 15, defence_bonus: 15, movement_cost: 1, color: "#6f7384", icon: "堡" },
  { name: "海洋", attack_bonus: 0, defence_bonus: 0, movement_cost: -1, color: "#2b5f9a", icon: "海" },
  { name: "高山", attack_bonus: 0, defence_bonus: 0, movement_cost: -1, color: "#3d4354", icon: "高" },
  { name: "障碍", attack_bonus: 0, defence_bonus: 0, movement_cost: -1, color: "#5a606d", icon: "×", hp: 100 },
  { name: "重型障碍", attack_bonus: 0, defence_bonus: 0, movement_cost: -1, color: "#4c535f", icon: "╳", hp: 500 },
];
const DEFAULT_RANGE = [
  { name: "四向", description: "上下左右相邻四格" },
  { name: "八向", description: "上下左右相邻四格以及斜向四格" },
  { name: "二距远程", description: "两格距离减去相邻" },
  { name: "三距远程", description: "三格距离减去相邻" },
  { name: "两距直线", description: "两格直线距离" },
  { name: "三距直线", description: "三格直线距离" },
];
const DEFAULT_STATUS = [];
const XP_THRESHOLD_BY_LEVEL = {
  1: 40,
  2: 100,
  3: 180,
};
const KILL_XP_BY_LEVEL = {
  0: 4,
  1: 8,
  2: 16,
  3: 24,
  4: 32,
};
const DEFAULT_PROMOTION_RULES = {
  军旗: { level: 0, upgrade1: "", upgrade2: "" },
  剑士: { level: 1, upgrade1: "骑手", upgrade2: "弓手" },
  弓手: { level: 1, upgrade1: "骑手", upgrade2: "" },
  骑手: { level: 2, upgrade1: "", upgrade2: "" },
  爪牙: { level: 1, upgrade1: "地精", upgrade2: "幽灵" },
  地精: { level: 2, upgrade1: "幽灵", upgrade2: "" },
  幽灵: { level: 3, upgrade1: "", upgrade2: "" },
};
const GRADE_ORDER = ["C", "B-", "B", "B+", "A-", "A", "A+", "S-", "S", "S+", "SS", "SSS", "X"];
const DEFAULT_GRADE_CONFIG = {
  attack: { C: 60, "B-": 66, B: 72, "B+": 78, "A-": 85, A: 92, "A+": 100, "S-": 110, S: 120, "S+": 131, SS: 143, SSS: 156, X: 170 },
  defense: { C: 5, "B-": 8, B: 11, "B+": 14, "A-": 18, A: 22, "A+": 26, "S-": 31, S: 36, "S+": 41, SS: 47, SSS: 53, X: 60 },
  accuracy: { C: 50, "B-": 54, B: 58, "B+": 62, "A-": 66, A: 70, "A+": 74, "S-": 78, S: 82, "S+": 86, SS: 90, SSS: 94, X: 99 },
  evasion: { C: 30, "B-": 34, B: 38, "B+": 42, "A-": 46, A: 50, "A+": 54, "S-": 58, S: 62, "S+": 66, SS: 70, SSS: 74, X: 80 },
  burst: { C: 4, "B-": 6, B: 8, "B+": 10, "A-": 13, A: 16, "A+": 19, "S-": 23, S: 27, "S+": 31, SS: 36, SSS: 41, X: 48 },
  resistance: { C: 2, "B-": 4, B: 6, "B+": 8, "A-": 10, A: 12, "A+": 14, "S-": 17, S: 20, "S+": 23, SS: 27, SSS: 31, X: 36 },
};

function log(message) {
  const line = document.createElement("p");
  line.className = "log-line";
  line.textContent = message;
  logBox.prepend(line);
}

function formatList(values) {
  return Array.isArray(values) && values.length > 0 ? values.join("、") : "无";
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeDamageType(type) {
  const value = typeof type === "string" ? type.trim() : "";
  return value || "锐器";
}

function normalizeAptitudeLevel(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return clamp(Math.round(num), -2, 2);
}

function normalizeAptitudeMap(rawAptitude, fallbackDamageType = "锐器") {
  const next = {};
  if (Array.isArray(rawAptitude)) {
    for (const item of rawAptitude) {
      if (!item || typeof item !== "object") continue;
      for (const [key, value] of Object.entries(item)) {
        const typeName = normalizeDamageType(key);
        next[typeName] = normalizeAptitudeLevel(value);
      }
    }
  } else if (rawAptitude && typeof rawAptitude === "object") {
    for (const [key, value] of Object.entries(rawAptitude)) {
      const typeName = normalizeDamageType(key);
      next[typeName] = normalizeAptitudeLevel(value);
    }
  }
  const safeType = normalizeDamageType(fallbackDamageType);
  if (Object.keys(next).length === 0) {
    next[safeType] = 0;
  } else if (!(safeType in next)) {
    next[safeType] = 0;
  }
  return next;
}

function getAptitudeLabel(level) {
  const table = {
    "-2": "很弱",
    "-1": "弱",
    0: "一般",
    1: "强",
    2: "很强",
  };
  return table[level] ?? "一般";
}

function getAptitudeMultiplier(level) {
  const table = {
    "-2": 1.5,
    "-1": 1.25,
    0: 1,
    1: 0.75,
    2: 0.5,
  };
  return table[level] ?? 1;
}

function getUnitAptitudeLevel(unit, damageType) {
  const safeType = normalizeDamageType(damageType);
  const apt = unit?.aptitude && typeof unit.aptitude === "object" ? unit.aptitude : {};
  if (safeType in apt) return normalizeAptitudeLevel(apt[safeType]);
  return 0;
}

function getAptitudeLevelClass(level) {
  const safe = normalizeAptitudeLevel(level);
  if (safe <= -2) return "aptitude-level--2";
  if (safe === -1) return "aptitude-level--1";
  if (safe === 0) return "aptitude-level-0";
  if (safe === 1) return "aptitude-level-1";
  return "aptitude-level-2";
}

function renderAptitudeList(unit) {
  const apt = unit?.aptitude && typeof unit.aptitude === "object" ? unit.aptitude : {};
  const typeOrder = ["锐器", "钝器", "高温", "低温", "毒素", "精神"];
  const rows = typeOrder.map((type) => {
    const level = normalizeAptitudeLevel(apt[type] ?? 0);
    return `<li class="aptitude-item"><span class="aptitude-type">${escapeHtml(type)}</span><span class="aptitude-level ${getAptitudeLevelClass(
      level
    )}">${getAptitudeLabel(level)}</span></li>`;
  });
  return `<ul class="aptitude-list">${rows.join("")}</ul>`;
}

function getAliveUnitsForCurrentMode(side) {
  const units = state.uiMode === "editor" ? state.editor.units : state.units;
  return units.filter((u) => u.side === side && (typeof u.hp !== "number" || u.hp > 0));
}

function renderStatBonus(value) {
  if (value > 0) {
    return ` <span class="stat-bonus bonus-positive">+${value}</span>`;
  }
  if (value < 0) {
    return ` <span class="stat-bonus bonus-negative">${value}</span>`;
  }
  return "";
}

function getHealthStatus(unit) {
  const hp = Number(unit?.hp ?? 0);
  const maxHp = Math.max(1, Number(unit?.maxHp ?? 300));
  if (hp >= maxHp) return { text: "无伤", className: "health-status-undamaged" };
  const ratio = hp / maxHp;
  if (ratio > 0.66) return { text: "轻伤", className: "health-status-light" };
  if (ratio > 0.33) return { text: "重伤", className: "health-status-heavy" };
  return { text: "濒死", className: "health-status-critical" };
}

function getMoraleDisplay(value) {
  const moraleValue = clamp(Math.round(Number(value) || 0), -3, 3);
  const table = {
    3: { text: "昂扬", className: "morale-level-exalted" },
    2: { text: "很高", className: "morale-level-very-high" },
    1: { text: "高", className: "morale-level-high" },
    0: { text: "正常", className: "morale-level-normal" },
    "-1": { text: "低", className: "morale-level-low" },
    "-2": { text: "很低", className: "morale-level-very-low" },
    "-3": { text: "崩溃", className: "morale-level-broken" },
  };
  return table[moraleValue] || table[0];
}

function renderFeatureBadges(features) {
  if (!Array.isArray(features) || features.length === 0) {
    return `<span class="detail-empty">无</span>`;
  }
  return features
    .map((name) => {
      const description = featureDescriptionMap.get(name) || "未定义特性描述";
      return `<span class="feature-badge" data-desc="${escapeHtml(description)}">${escapeHtml(name)}</span>`;
    })
    .join("");
}

function renderStatusSummary(unit) {
  const active = getUnitStatusList(unit).filter((s) => Number(s.remaining ?? 0) > 0);
  if (!active.length) return `<span class="detail-empty">无</span>`;
  return active.map((s) => `${escapeHtml(s.name)}(${Math.max(1, Number(s.remaining ?? 0))})`).join("、");
}

function normalizeGradeValue(raw, fallback = "C") {
  const value = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  return GRADE_ORDER.includes(value) ? value : fallback;
}

function pickGrade(...values) {
  for (const value of values) {
    if (typeof value === "string" && GRADE_ORDER.includes(value.trim().toUpperCase())) {
      return value.trim().toUpperCase();
    }
  }
  return "C";
}

function setGradeConfig(rawConfig) {
  const source = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const next = {};
  for (const statKey of Object.keys(DEFAULT_GRADE_CONFIG)) {
    next[statKey] = {};
    for (const grade of GRADE_ORDER) {
      const fromRaw = Number(source?.[statKey]?.[grade]);
      const fromDefault = Number(DEFAULT_GRADE_CONFIG[statKey][grade]);
      next[statKey][grade] = Number.isFinite(fromRaw) ? fromRaw : fromDefault;
    }
  }
  state.gradeConfig = next;
}

function getGradeValue(statKey, grade) {
  const safeGrade = normalizeGradeValue(grade, "C");
  const statTable = state.gradeConfig?.[statKey] || DEFAULT_GRADE_CONFIG[statKey];
  return Number(statTable?.[safeGrade] ?? DEFAULT_GRADE_CONFIG[statKey][safeGrade] ?? 0);
}

function getUnitCombatStats(unit, mode = state.uiMode) {
  const morale = getMoraleSnapshot(unit);
  const statusMod = getStatusModifier(unit);
  const terrain = getTerrainConfigAt(unit.x, unit.y, mode);
  const terrainAccuracyBonus = Number(terrain?.attack_bonus ?? 0);
  const terrainEvasionBonus = Number(terrain?.defence_bonus ?? 0);
  const getUnitsBySide = (side) => {
    const units = mode === "editor" ? state.editor.units : state.units;
    return units.filter((u) => u.side === side && u.hp > 0);
  };
  const getUnitAtByMode = (x, y) => (mode === "editor" ? getEditorUnitAt(x, y) : getUnitAt(x, y));
  const featureCtx = {
    getAliveUnits: getUnitsBySide,
    getAdjacentCells,
    getUnitAt: getUnitAtByMode,
    getTerrainAt: (x, y) => getTerrainAt(x, y, mode),
    getRound: () => Number(state.round ?? 1),
  };
  const featureAttack = featureEngine.getAttackBonus(unit, featureCtx);
  const featureDefense = featureEngine.getDefenseBonus(unit, featureCtx);
  const featureAccuracy = featureEngine.getAccuracyBonus(unit, featureCtx);
  const featureEvasion = featureEngine.getEvasionBonus(unit, featureCtx);
  const baseAttack = getGradeValue("attack", unit.attackGrade);
  const baseDefense = getGradeValue("defense", unit.defenseGrade);
  const baseAccuracy = getGradeValue("accuracy", unit.accuracyGrade);
  const baseEvasion = getGradeValue("evasion", unit.evasionGrade);
  const attackPower = Math.max(1, baseAttack + featureAttack);
  const defenseReduce = clamp(baseDefense + featureDefense, 0, 90);
  const accuracy = Math.max(
    0,
    (baseAccuracy + terrainAccuracyBonus + featureAccuracy) * (1 + morale.accuracyRateBonusPct / 100) * statusMod.accuracyMul
  );
  const evasion = Math.max(
    0,
    (baseEvasion + terrainEvasionBonus + featureEvasion) * (1 + morale.evasionRateBonusPct / 100) * statusMod.evasionMul
  );
  return {
    morale,
    status: statusMod,
    attackPower,
    defenseReduce,
    accuracy,
    evasion,
    critRate: getGradeValue("burst", unit.burstGrade),
    critAvoid: getGradeValue("resistance", unit.resistanceGrade),
    statusResist: getGradeValue("resistance", unit.resistanceGrade),
  };
}

function getGradeColorClass(grade) {
  const g = normalizeGradeValue(grade, "C");
  if (g === "C") return "grade-c";
  if (["B-", "B", "B+"].includes(g)) return "grade-b";
  if (["A-", "A", "A+"].includes(g)) return "grade-a";
  if (["S-", "S", "S+"].includes(g)) return "grade-s";
  if (["SS", "SSS"].includes(g)) return "grade-ss";
  return "grade-x";
}

function renderGradeItem(label, grade) {
  const safeGrade = normalizeGradeValue(grade, "C");
  return `<div class="tooltip-grade-item"><span class="tooltip-grade-key">${label}</span><span class="tooltip-grade-value ${getGradeColorClass(
    safeGrade
  )}">${safeGrade}</span></div>`;
}

function getGradeRatio(grade) {
  const safeGrade = normalizeGradeValue(grade, "C");
  const idx = GRADE_ORDER.indexOf(safeGrade);
  if (idx < 0) return 1 / GRADE_ORDER.length;
  return (idx + 1) / GRADE_ORDER.length;
}

function renderUnitRadarChart(unit) {
  const stats = [
    { key: "攻击", grade: unit.attackGrade },
    { key: "防御", grade: unit.defenseGrade },
    { key: "命中", grade: unit.accuracyGrade },
    { key: "闪避", grade: unit.evasionGrade },
    { key: "爆发", grade: unit.burstGrade },
    { key: "抗性", grade: unit.resistanceGrade },
  ];
  const size = 220;
  const center = size / 2;
  const radius = 72;
  const axisCount = stats.length;

  const pointOnAxis = (index, ratio = 1) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / axisCount;
    const r = radius * ratio;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r,
    };
  };

  const ringLevels = [0.25, 0.5, 0.75, 1];
  const ringPolygons = ringLevels
    .map((level) => {
      const points = stats
        .map((_, idx) => {
          const p = pointOnAxis(idx, level);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(" ");
      return `<polygon points="${points}" class="radar-ring" />`;
    })
    .join("");

  const axisLines = stats
    .map((_, idx) => {
      const p = pointOnAxis(idx, 1);
      return `<line x1="${center}" y1="${center}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="radar-axis" />`;
    })
    .join("");

  const valuePoints = stats
    .map((item, idx) => {
      const p = pointOnAxis(idx, getGradeRatio(item.grade));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const labels = stats
    .map((item, idx) => {
      const p = pointOnAxis(idx, 1.2);
      const gradeClass = getGradeColorClass(item.grade);
      return (
        `<text x="${p.x.toFixed(1)}" y="${(p.y - 6).toFixed(1)}" class="radar-label" text-anchor="middle">${item.key}</text>` +
        `<text x="${p.x.toFixed(1)}" y="${(p.y + 8).toFixed(1)}" class="radar-grade ${gradeClass}" text-anchor="middle">${normalizeGradeValue(
          item.grade,
          "C"
        )}</text>`
      );
    })
    .join("");

  return `
    <div class="detail-radar">
      <div class="detail-radar-title">六维雷达图</div>
      <svg viewBox="0 0 ${size} ${size}" class="radar-svg" role="img" aria-label="单位六维属性雷达图">
        ${ringPolygons}
        ${axisLines}
        <polygon points="${valuePoints}" class="radar-value-area" />
        ${labels}
      </svg>
    </div>
  `;
}

function closeUnitDetail() {
  unitDetailModal.classList.add("hidden");
  unitDetailModal.setAttribute("aria-hidden", "true");
}

function openUnitDetail(unit) {
  const sideText = unit.side === "enemy" ? "敌方" : unit.side === "friend" ? "友军" : "我方";
  const intentTextMap = {
    aggressive: "主动出击型",
    passive: "被动出击型",
    hold: "坚守型",
    decapitation: "斩首行动",
  };
  const intentLine = isComputerControlled(unit)
    ? `<div class="detail-line"><span class="detail-key">行动意图</span><span>${intentTextMap[unit.aiIntent] || "主动出击型"}</span></div>`
    : "";
  const morale = getMoraleSnapshot(unit);
  const terrainCfg = getTerrainConfigAt(unit.x, unit.y);
  const terrainName = terrainCfg ? terrainCfg.name : "无";
  const terrainAtk = terrainCfg ? Number(terrainCfg.attack_bonus ?? 0) : 0;
  const terrainDef = terrainCfg ? Number(terrainCfg.defence_bonus ?? 0) : 0;
  const terrainMoveCost = terrainCfg ? Number(terrainCfg.movement_cost ?? 1) : 1;
  const damageTypeText = normalizeDamageType(unit.damageType);
  const aptitudeList = renderAptitudeList(unit);
  const healthStatus = getHealthStatus(unit);
  const moraleDisplay = getMoraleDisplay(morale.value);
  const statusSummary = renderStatusSummary(unit);
  const level = getUnitLevel(unit);
  const exp = Math.max(0, Math.floor(Number(unit.exp ?? 0) || 0));
  const threshold = getNextLevelXpThreshold(level);
  const expText = threshold > 0 ? `${exp}/${threshold}` : `${exp}`;
  const moraleLine =
    `<div class="detail-line"><span class="detail-key">士气</span>` +
    `<span class="morale-level ${moraleDisplay.className}">${moraleDisplay.text}</span><span>（${morale.description}）</span></div>`;
  detailTitleEl.textContent = `${sideText}${unit.name}详情`;
  detailBodyEl.innerHTML = `
    <div class="detail-line"><span class="detail-key">健康状况</span><span class="health-status ${healthStatus.className}">${healthStatus.text}</span></div>
    <div class="detail-line"><span class="detail-key">兵种</span><span>${escapeHtml(unit.pieceName || unit.name)}</span></div>
    <div class="detail-line"><span class="detail-key">等级</span><span>${level}</span></div>
    <div class="detail-line"><span class="detail-key">经验</span><span>${expText}</span></div>
    <div class="detail-line"><span class="detail-key">伤害类型</span><span>${escapeHtml(damageTypeText)}</span></div>
    <div class="detail-line"><span class="detail-key">适性</span><span>${aptitudeList}</span></div>
    <div class="detail-line"><span class="detail-key">状态</span><span>${statusSummary}</span></div>
    <div class="detail-line"><span class="detail-key">当前地形</span><span>${terrainName}（命中${terrainAtk >= 0 ? "+" : ""}${terrainAtk} / 闪避${terrainDef >= 0 ? "+" : ""}${terrainDef} / 移动消耗${terrainMoveCost}）</span></div>
    ${moraleLine}
    ${intentLine}
    <div class="detail-line"><span class="detail-key">特性</span><span class="feature-list">${renderFeatureBadges(unit.features)}</span></div>
    ${renderUnitRadarChart(unit)}
  `;
  unitDetailModal.classList.remove("hidden");
  unitDetailModal.setAttribute("aria-hidden", "false");
}

function setUIMode(mode) {
  state.uiMode = mode;
  const isMenu = mode === "menu";
  const isBattle = mode === "battle";
  const isEditor = mode === "editor";
  const isCampaign = mode === "campaign";
  const lockCampaignBattleControls = isBattle && state.campaign.inBattle;

  mainMenuEl.classList.toggle("hidden", !isMenu);
  appEl.classList.toggle("hidden", isMenu || isCampaign);
  battlePanelEl.classList.toggle("hidden", !isBattle);
  editorPanelEl.classList.toggle("hidden", !isEditor);
  campaignScreenEl.classList.toggle("hidden", !isCampaign);
  backToMenuBtn.classList.toggle("hidden", lockCampaignBattleControls);
  backToMenuBtn.disabled = lockCampaignBattleControls;
  restartBtn?.classList.toggle("hidden", lockCampaignBattleControls);
  if (restartBtn) restartBtn.disabled = lockCampaignBattleControls;
  modeTitleEl.textContent = isEditor ? `地图编辑器（${GRID_SIZE}x${GRID_SIZE}）` : `战棋测试地图（${GRID_SIZE}x${GRID_SIZE}）`;
  closeUnitDetail();
  hideUnitTooltip();
  if (isCampaign) {
    renderCampaignRoster();
    renderCampaignMapPreview();
  }
  render();
}

function ensureCampaignDefaults() {
  if (!Array.isArray(state.campaign.allies) || state.campaign.allies.length === 0) {
    state.campaign.allies = [...DEFAULT_CAMPAIGN_ALLIES];
  }
  const maxUnits = Number(state.campaign.maxUnits ?? 20);
  state.campaign.maxUnits = Number.isFinite(maxUnits) ? Math.max(1, Math.round(maxUnits)) : 20;
  if (state.campaign.allies.length > state.campaign.maxUnits) {
    state.campaign.allies = state.campaign.allies.slice(0, state.campaign.maxUnits);
  }
  if (!Array.isArray(state.campaign.allyDisplayNames)) {
    state.campaign.allyDisplayNames = [];
  }
  if (!Array.isArray(state.campaign.allyExp)) {
    state.campaign.allyExp = [];
  }
  if (state.campaign.allyExp.length > state.campaign.maxUnits) {
    state.campaign.allyExp = state.campaign.allyExp.slice(0, state.campaign.maxUnits);
  }
  for (let i = 0; i < state.campaign.maxUnits; i += 1) {
    const hasUnit = Boolean(String(state.campaign.allies[i] || "").trim());
    const expValue = Math.max(0, Math.floor(Number(state.campaign.allyExp[i] ?? 0) || 0));
    state.campaign.allyExp[i] = hasUnit ? expValue : 0;
  }
  if (!state.campaign.spawnAssignments || typeof state.campaign.spawnAssignments !== "object") {
    state.campaign.spawnAssignments = {};
  }
  state.campaign.currentLevel = Math.max(1, Math.floor(Number(state.campaign.currentLevel ?? 1) || 1));
  state.campaign.inBattle = Boolean(state.campaign.inBattle);
  state.campaign.transitionQueued = Boolean(state.campaign.transitionQueued);
  state.campaign.gold = Math.max(0, Math.floor(Number(state.campaign.gold ?? 0) || 0));
  refreshCampaignDisplayNames();
}

function applyCampaignInitConfig(config, { force = false } = {}) {
  const source = config && typeof config === "object" ? config : DEFAULT_CAMPAIGN_INIT;
  if (state.campaign.initialized && !force) return;
  const validPieceNames = new Set(state.piecesConfig.map((piece) => piece.name));
  const alliesRaw = Array.isArray(source.initialAllies) ? source.initialAllies : [];
  const allies = alliesRaw.map((name) => String(name || "").trim()).filter((name) => validPieceNames.has(name));
  const fallbackAllies = DEFAULT_CAMPAIGN_ALLIES.filter((name) => validPieceNames.has(name));
  const nextAllies = allies.length ? allies : fallbackAllies;
  const maxUnits = Math.max(1, Math.floor(Number(source.maxUnits ?? 20) || 20), nextAllies.length);
  state.campaign.maxUnits = maxUnits;
  state.campaign.allies = [...nextAllies].slice(0, maxUnits);
  state.campaign.gold = Math.max(0, Math.floor(Number(source.initialGold ?? 0) || 0));
  state.campaign.spawnAssignments = {};
  state.campaign.selectedRosterSlot = null;
  state.campaign.selectedSpawnKey = "";
  state.campaign.currentLevel = 1;
  state.campaign.inBattle = false;
  state.campaign.transitionQueued = false;
  state.campaign.allyDisplayNames = [];
  state.campaign.allyExp = [];
  refreshCampaignDisplayNames(true);
  state.campaign.initialized = true;
}

function countCampaignRosterUnits() {
  return state.campaign.allies.reduce((sum, item) => (String(item || "").trim() ? sum + 1 : sum), 0);
}

function getFirstCampaignEmptySlotIndex() {
  for (let i = 0; i < state.campaign.maxUnits; i += 1) {
    const name = String(state.campaign.allies[i] || "").trim();
    if (!name) return i;
  }
  return -1;
}

function getRandomKingdomLevelOnePiece() {
  const candidates = state.piecesConfig.filter(
    (piece) => piece.faction === "王国" && Number(piece.level ?? 0) === 1 && String(piece.name || "") !== "军旗"
  );
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)] || null;
}

function recruitRandomKingdomUnit() {
  ensureCampaignDefaults();
  if (state.campaign.gold < CAMPAIGN_RECRUIT_COST) {
    log(`金币不足：招募需要${CAMPAIGN_RECRUIT_COST}金币。`);
    return;
  }
  const emptySlot = getFirstCampaignEmptySlotIndex();
  if (emptySlot < 0) {
    log("招募失败：编队已满。");
    return;
  }
  const piece = getRandomKingdomLevelOnePiece();
  if (!piece) {
    log("招募失败：没有可招募的王国1级单位。");
    return;
  }
  state.campaign.gold -= CAMPAIGN_RECRUIT_COST;
  state.campaign.allies[emptySlot] = piece.name;
  state.campaign.allyDisplayNames[emptySlot] = pickRandomNameByFaction(piece.faction, piece.name);
  state.campaign.allyExp[emptySlot] = 0;
  log(`消耗${CAMPAIGN_RECRUIT_COST}金币，招募到${state.campaign.allyDisplayNames[emptySlot]}（${piece.name}）。`);
  renderCampaignRoster();
  renderCampaignMapPreview();
}

function tryAddUnitToCampaignRoster(pieceName, preferredDisplayName = "") {
  ensureCampaignDefaults();
  const normalizedPiece = String(pieceName || "").trim();
  if (!normalizedPiece) {
    return { ok: false, reason: "invalid_piece" };
  }
  const template = getPieceTemplateByName(normalizedPiece);
  if (!template) {
    return { ok: false, reason: "missing_piece" };
  }
  const emptySlot = getFirstCampaignEmptySlotIndex();
  if (emptySlot < 0) {
    return { ok: false, reason: "full" };
  }
  state.campaign.allies[emptySlot] = normalizedPiece;
  const displayName = String(preferredDisplayName || "").trim() || pickRandomNameByFaction(template.faction, normalizedPiece);
  state.campaign.allyDisplayNames[emptySlot] = displayName;
  state.campaign.allyExp[emptySlot] = 0;
  if (state.uiMode === "campaign") {
    renderCampaignRoster();
    renderCampaignMapPreview();
  }
  return { ok: true, slotIndex: emptySlot, displayName };
}

function refreshCampaignDisplayNames(force = false) {
  const names = [];
  for (let index = 0; index < state.campaign.maxUnits; index += 1) {
    const pieceName = String(state.campaign.allies[index] || "").trim();
    if (!pieceName) {
      names.push("");
      continue;
    }
    const oldName = String(state.campaign.allyDisplayNames[index] || "").trim();
    if (!force && oldName) {
      names.push(oldName);
      continue;
    }
    const template = getPieceTemplateByName(pieceName);
    const fallbackFaction = template?.faction || "王国";
    names.push(pickRandomNameByFaction(fallbackFaction, pieceName));
  }
  state.campaign.allyDisplayNames = names;
}

function getCampaignLevelSpawnPoints() {
  const points = normalizeEditorPoints(state.campaign.levelMap?.spawnPoints || []);
  return points;
}

function getCampaignSpawnPointByKey(spawnKey) {
  const key = String(spawnKey || "");
  return getCampaignLevelSpawnPoints().find((point) => keyOf(point.x, point.y) === key) || null;
}

function getAssignedSpawnIndexForRosterSlot(slotIndex) {
  const entries = Object.entries(state.campaign.spawnAssignments || {});
  for (const [spawnKey, value] of entries) {
    if (Number(value) !== Number(slotIndex)) continue;
    const point = getCampaignSpawnPointByKey(spawnKey);
    if (!point) continue;
    const allPoints = getCampaignLevelSpawnPoints();
    const index = allPoints.findIndex((item) => item.x === point.x && item.y === point.y);
    return index >= 0 ? index : null;
  }
  return null;
}

function sanitizeCampaignAssignments() {
  const next = {};
  const spawnPointSet = new Set(getCampaignLevelSpawnPoints().map((p) => keyOf(p.x, p.y)));
  const usedSlots = new Set();
  for (const [spawnKey, slotValue] of Object.entries(state.campaign.spawnAssignments || {})) {
    const slotIndex = Number(slotValue);
    if (!spawnPointSet.has(spawnKey)) continue;
    if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= state.campaign.maxUnits) continue;
    if (!state.campaign.allies[slotIndex]) continue;
    if (usedSlots.has(slotIndex)) continue;
    usedSlots.add(slotIndex);
    next[spawnKey] = slotIndex;
  }
  state.campaign.spawnAssignments = next;
}

function assignCampaignRosterToSpawn(slotIndex, spawnKey) {
  const index = Number(slotIndex);
  if (!Number.isInteger(index) || index < 0 || index >= state.campaign.maxUnits) return;
  if (!state.campaign.allies[index]) return;
  const point = getCampaignSpawnPointByKey(spawnKey);
  if (!point) return;
  const targetKey = keyOf(point.x, point.y);
  const assignments = { ...(state.campaign.spawnAssignments || {}) };
  let oldKey = "";
  for (const [key, value] of Object.entries(assignments)) {
    if (Number(value) === index) {
      oldKey = key;
      break;
    }
  }
  if (assignments[targetKey] === index) {
    delete assignments[targetKey];
  } else {
    if (oldKey && oldKey !== targetKey) {
      delete assignments[oldKey];
    }
    assignments[targetKey] = index;
  }
  state.campaign.spawnAssignments = assignments;
  state.campaign.selectedRosterSlot = null;
  state.campaign.selectedSpawnKey = "";
  renderCampaignRoster();
  renderCampaignMapPreview();
}

function getCampaignMapTitle() {
  const map = state.campaign.levelMap;
  const level = Math.max(1, Math.floor(Number(state.campaign.currentLevel ?? 1) || 1));
  if (!map) return `第${level}关（未加载）`;
  const displayName = String(map.name || "").trim();
  if (displayName) {
    return `第${level}关：${displayName}`;
  }
  const fileName = String(state.campaign.levelMapFile || "").trim();
  return fileName ? `第${level}关：${fileName}` : `第${level}关`;
}

async function loadCampaignLevelFiles(levelNumber) {
  const level = Math.max(1, Math.floor(Number(levelNumber ?? 1) || 1));
  const levelDir = `level${level}`;
  try {
    const response = await fetch(`./json_data/level/${levelDir}/`, { cache: "no-cache" });
    if (!response.ok) {
      return level === 1 ? DEFAULT_CAMPAIGN_LEVEL1_FILES : [];
    }
    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const hrefs = Array.from(doc.querySelectorAll("a[href]"))
      .map((el) => String(el.getAttribute("href") || "").trim())
      .filter(Boolean);
    const files = hrefs
      .map((href) => href.split("?")[0].split("#")[0])
      .map((href) => href.replace(/^\.?\//, ""))
      .filter((href) => href.toLowerCase().endsWith(".json"))
      .map((href) => href.split("/").pop())
      .filter(Boolean);
    const unique = [...new Set(files)];
    if (unique.length) return unique;
    return level === 1 ? DEFAULT_CAMPAIGN_LEVEL1_FILES : [];
  } catch (_) {
    return level === 1 ? DEFAULT_CAMPAIGN_LEVEL1_FILES : [];
  }
}

function normalizeCampaignMapData(rawMap, fileName = "") {
  const terrain = [];
  const terrainCellSet = new Set();
  for (const item of Array.isArray(rawMap?.terrain) ? rawMap.terrain : []) {
    const x = Number(item?.x);
    const y = Number(item?.y);
    const name = String(item?.name || "").trim();
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isInside(x, y)) continue;
    if (!name || !getTerrainConfigByName(name)) continue;
    const key = keyOf(x, y);
    if (terrainCellSet.has(key)) continue;
    terrainCellSet.add(key);
    terrain.push({ x, y, name });
  }
  const units = [];
  const unitCellSet = new Set();
  for (const item of Array.isArray(rawMap?.units) ? rawMap.units : []) {
    const x = Number(item?.x);
    const y = Number(item?.y);
    const side = String(item?.side || "").trim();
    const pieceName = String(item?.piece_name || item?.pieceName || item?.name || "").trim();
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isInside(x, y)) continue;
    if (!["ally", "friend", "enemy"].includes(side)) continue;
    if (!pieceName) continue;
    const key = keyOf(x, y);
    if (unitCellSet.has(key)) continue;
    unitCellSet.add(key);
    units.push({
      x,
      y,
      side,
      pieceName,
      displayName: String(item?.display_name || item?.displayName || "").trim(),
      morale: Number(item?.morale ?? 0),
      aiIntent: String(item?.ai_intent || item?.aiIntent || "aggressive"),
    });
  }
  const spawnPoints = normalizeEditorPoints(rawMap?.spawn_points || rawMap?.spawnPoints);
  const keyEnemyCells = normalizeEditorPoints(rawMap?.key_enemy_cells || rawMap?.keyEnemyCells);
  const roundLimit = clamp(Math.floor(Number(rawMap?.round_limit ?? rawMap?.roundLimit ?? 20) || 20), 1, 999);
  return {
    name: String(rawMap?.name || "").trim(),
    fileName: String(fileName || "").trim(),
    terrain,
    units,
    spawnPoints,
    keyEnemyCells,
    roundLimit,
  };
}

async function prepareCampaignLevelMap(levelNumber, { reroll = false } = {}) {
  ensureCampaignDefaults();
  const level = Math.max(1, Math.floor(Number(levelNumber ?? 1) || 1));
  state.campaign.currentLevel = level;
  if (state.campaign.levelMap && !reroll) {
    sanitizeCampaignAssignments();
    renderCampaignRoster();
    renderCampaignMapPreview();
    return;
  }
  const files = await loadCampaignLevelFiles(level);
  if (!files.length) {
    state.campaign.levelMap = null;
    state.campaign.levelMapFile = "";
    state.campaign.spawnAssignments = {};
    state.campaign.selectedSpawnKey = "";
    renderCampaignRoster();
    renderCampaignMapPreview();
    return;
  }
  const fileName = files[Math.floor(Math.random() * files.length)];
  const mapRaw = await loadJson(`./json_data/level/level${level}/${fileName}`);
  state.campaign.levelMap = normalizeCampaignMapData(mapRaw, fileName);
  state.campaign.levelMapFile = fileName;
  state.campaign.spawnAssignments = {};
  state.campaign.selectedRosterSlot = null;
  state.campaign.selectedSpawnKey = "";
  sanitizeCampaignAssignments();
  renderCampaignRoster();
  renderCampaignMapPreview();
}

function queueCampaignNextLevelAfterWin() {
  if (!state.campaign.inBattle || state.campaign.transitionQueued) return;
  state.campaign.transitionQueued = true;
  const fromLevel = Math.max(1, Math.floor(Number(state.campaign.currentLevel ?? 1) || 1));
  const nextLevel = fromLevel + 1;
  setTimeout(() => {
    Promise.resolve()
      .then(async () => {
        syncCampaignRosterProgressFromBattle();
        const nextFiles = await loadCampaignLevelFiles(nextLevel);
        state.campaign.inBattle = false;
        if (!nextFiles.length) {
          log("战役全部通关，感谢游玩！");
          setUIMode("campaign");
          renderCampaignRoster();
          renderCampaignMapPreview();
          return;
        }
        state.campaign.currentLevel = nextLevel;
        await prepareCampaignLevelMap(nextLevel, { reroll: true });
        setUIMode("campaign");
        log(`第${fromLevel}关完成，进入第${nextLevel}关准备。`);
      })
      .catch((error) => {
        state.campaign.inBattle = false;
        log(`战役关卡推进失败：${error.message}`);
      })
      .finally(() => {
        state.campaign.transitionQueued = false;
      });
  }, 300);
}

function syncCampaignRosterProgressFromBattle() {
  ensureCampaignDefaults();
  const deployedSlots = new Set();
  const aliveSlots = new Set();
  for (const unit of state.units) {
    if (!unit || unit.side !== "ally") continue;
    const slotIndex = Number(unit.campaignSlotIndex);
    if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= state.campaign.maxUnits) continue;
    if (!String(state.campaign.allies[slotIndex] || "").trim()) continue;
    deployedSlots.add(slotIndex);
    if (unit.hp > 0) {
      aliveSlots.add(slotIndex);
      state.campaign.allyExp[slotIndex] = Math.max(0, Math.floor(Number(unit.exp ?? 0) || 0));
    }
  }
  for (const slotIndex of deployedSlots) {
    if (aliveSlots.has(slotIndex)) continue;
    const fallenName =
      String(state.campaign.allyDisplayNames[slotIndex] || "").trim() || String(state.campaign.allies[slotIndex] || "").trim();
    state.campaign.allies[slotIndex] = "";
    state.campaign.allyDisplayNames[slotIndex] = "";
    state.campaign.allyExp[slotIndex] = 0;
    if (fallenName) {
      log(`${fallenName}在本关阵亡，已从战役单位列表移除。`);
    }
  }
}

function buildCampaignPreviewUnit(slotIndex) {
  const index = Number(slotIndex);
  const unitName = String(state.campaign.allies[index] || "").trim();
  if (!unitName) return null;
  const template = getPieceTemplateByName(unitName);
  const displayName = String(state.campaign.allyDisplayNames[index] || "").trim() || unitName;
  if (template) {
    const maxHp = getTemplateMaxHp(template);
    return {
      id: `campaign-${index}`,
      side: "ally",
      name: displayName,
      pieceName: template.name,
      faction: template.faction,
      hp: maxHp,
      maxHp,
      attackGrade: template.attackGrade,
      defenseGrade: template.defenseGrade,
      accuracyGrade: template.accuracyGrade,
      evasionGrade: template.evasionGrade,
      burstGrade: template.burstGrade,
      resistanceGrade: template.resistanceGrade,
      movement: template.movement,
      range: template.range,
      damageType: template.damageType,
      aptitude: { ...(template.aptitude || {}) },
      features: Array.isArray(template.features) ? template.features : [],
      level: Number(template.level ?? 0),
      exp: Math.max(0, Math.floor(Number(state.campaign.allyExp[index] ?? 0) || 0)),
      x: 0,
      y: 0,
      aiIntent: "aggressive",
      morale: Number(template.morale ?? 0),
      extraMorale: 0,
      killMoraleBonus: 0,
      killMoraleTurns: 0,
      statusEffects: [],
      movedThisTurn: false,
      acted: false,
    };
  }
  return {
    id: `campaign-${index}`,
    side: "ally",
    name: displayName,
    pieceName: unitName,
    faction: "王国",
    hp: 300,
    maxHp: 300,
    attackGrade: "C",
    defenseGrade: "C",
    accuracyGrade: "C",
    evasionGrade: "C",
    burstGrade: "C",
    resistanceGrade: "C",
    movement: 3,
    range: 1,
    damageType: "锐器",
    aptitude: { 锐器: 0, 钝器: 0, 高温: 0, 低温: 0, 毒素: 0, 精神: 0 },
    features: [],
    level: 0,
    exp: Math.max(0, Math.floor(Number(state.campaign.allyExp[index] ?? 0) || 0)),
    x: 0,
    y: 0,
    aiIntent: "aggressive",
    morale: 0,
    extraMorale: 0,
    killMoraleBonus: 0,
    killMoraleTurns: 0,
    statusEffects: [],
    featureFlags: {
      fakeDeathUsed: false,
      phaseGuardToken: "",
      opportunityToken: "",
      ambushToken: "",
      teleportReady: false,
      outflankReady: false,
    },
    hiddenUntilActed: false,
    lastMoveSteps: 0,
    actedLastTurn: false,
    moveOnlyAction: false,
    movedThisTurn: false,
    acted: false,
  };
}

function getCampaignUnitBySlotIndex(slotIndex) {
  ensureCampaignDefaults();
  const index = Number(slotIndex);
  if (!Number.isInteger(index) || index < 0 || index >= state.campaign.maxUnits) return null;
  return buildCampaignPreviewUnit(index);
}

function renderCampaignRoster() {
  ensureCampaignDefaults();
  if (!campaignRosterListEl || !campaignRosterCountEl) return;
  sanitizeCampaignAssignments();
  campaignRosterCountEl.textContent = `${countCampaignRosterUnits()} / ${state.campaign.maxUnits}`;
  if (campaignGoldValueEl) {
    campaignGoldValueEl.textContent = String(state.campaign.gold);
  }
  if (campaignRecruitBtn) {
    const noEmpty = getFirstCampaignEmptySlotIndex() < 0;
    const noCandidate = !getRandomKingdomLevelOnePiece();
    campaignRecruitBtn.disabled = state.campaign.gold < CAMPAIGN_RECRUIT_COST || noEmpty || noCandidate;
  }
  campaignRosterListEl.innerHTML = "";
  for (let index = 0; index < state.campaign.maxUnits; index += 1) {
    const unit = buildCampaignPreviewUnit(index);
    const hasUnit = Boolean(unit);
    const slot = document.createElement("div");
    const isSelected = hasUnit && Number(state.campaign.selectedRosterSlot) === index;
    const assignedSpawnIndex = hasUnit ? getAssignedSpawnIndexForRosterSlot(index) : null;
    const isAssigned = Number.isInteger(assignedSpawnIndex);
    const classNames = ["campaign-slot", hasUnit ? "campaign-slot--filled" : "campaign-slot--empty"];
    if (isSelected) classNames.push("campaign-slot--selected");
    if (isAssigned) classNames.push("campaign-slot--assigned");
    slot.className = classNames.join(" ");
    slot.dataset.slotIndex = String(index);
    if (hasUnit) {
      const pieceName = escapeHtml(String(unit.pieceName || ""));
      const displayName = escapeHtml(String(unit.name || ""));
      const iconSrc = encodeURI(getSpritePath({ side: "ally", pieceName: unit.pieceName, name: unit.pieceName }));
      const tagClass = `campaign-slot-tag${isAssigned ? " campaign-slot-tag--assigned" : ""}`;
      const tagText = isAssigned ? `出生点 #${assignedSpawnIndex + 1}` : "待部署";
      slot.innerHTML =
        `<div class="campaign-slot-index">${index + 1}</div>` +
        `<div class="campaign-slot-main"><div class="campaign-slot-name">${displayName}</div><img class="campaign-slot-avatar" src="${iconSrc}" alt="${pieceName}" loading="lazy" /></div>` +
        `<div class="campaign-slot-tag">${pieceName}</div>` +
        `<div class="${tagClass}">${tagText}</div>`;
    } else {
      slot.innerHTML = `<div class="campaign-slot-index">${index + 1}</div><div class="campaign-slot-empty">空位</div>`;
    }
    campaignRosterListEl.appendChild(slot);
  }
}

function renderCampaignMapPreview() {
  if (!campaignLevelNameEl || !campaignMapInfoEl || !campaignPlacementInfoEl || !campaignPreviewCanvas) return;
  const map = state.campaign.levelMap;
  campaignLevelNameEl.textContent = getCampaignMapTitle();
  if (!map) {
    const level = Math.max(1, Math.floor(Number(state.campaign.currentLevel ?? 1) || 1));
    campaignMapInfoEl.textContent = `没有可用地图，请检查 json_data/level/level${level}。`;
    campaignPlacementInfoEl.textContent = "先点击单位，再点击出生点进行部署。";
    const previewCtx = campaignPreviewCanvas.getContext("2d");
    previewCtx.clearRect(0, 0, campaignPreviewCanvas.width, campaignPreviewCanvas.height);
    return;
  }
  sanitizeCampaignAssignments();
  const previewCtx = campaignPreviewCanvas.getContext("2d");
  const canvasW = campaignPreviewCanvas.width;
  const canvasH = campaignPreviewCanvas.height;
  const tileW = canvasW / GRID_SIZE;
  const tileH = canvasH / GRID_SIZE;
  previewCtx.clearRect(0, 0, canvasW, canvasH);
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const terrain = map.terrain.find((item) => item.x === x && item.y === y);
      const cfg = terrain ? getTerrainConfigByName(terrain.name) : getTerrainConfigByName("平原");
      previewCtx.fillStyle = cfg?.color || "#3b4a6a";
      previewCtx.fillRect(x * tileW, y * tileH, tileW, tileH);
      previewCtx.strokeStyle = "rgba(15, 24, 39, 0.38)";
      previewCtx.lineWidth = 1;
      previewCtx.strokeRect(x * tileW + 0.5, y * tileH + 0.5, tileW - 1, tileH - 1);
    }
  }
  for (const unit of map.units) {
    const cx = unit.x * tileW + tileW / 2;
    const cy = unit.y * tileH + tileH / 2;
    previewCtx.beginPath();
    previewCtx.arc(cx, cy, Math.max(5, Math.min(tileW, tileH) * 0.28), 0, Math.PI * 2);
    previewCtx.fillStyle = unit.side === "enemy" ? "rgba(216, 69, 69, 0.92)" : "rgba(84, 147, 255, 0.9)";
    previewCtx.fill();
    previewCtx.fillStyle = "#ffffff";
    previewCtx.font = "bold 12px sans-serif";
    previewCtx.textAlign = "center";
    previewCtx.textBaseline = "middle";
    previewCtx.fillText(String(unit.pieceName || "?").slice(0, 1), cx, cy + 0.5);
  }
  const spawnPoints = getCampaignLevelSpawnPoints();
  for (let i = 0; i < spawnPoints.length; i += 1) {
    const point = spawnPoints[i];
    const spawnKey = keyOf(point.x, point.y);
    const cx = point.x * tileW + tileW / 2;
    const cy = point.y * tileH + tileH / 2;
    const assignedSlot = Number(state.campaign.spawnAssignments[spawnKey]);
    const assignedUnit = Number.isInteger(assignedSlot) ? buildCampaignPreviewUnit(assignedSlot) : null;
    const isSelectedSpawn = state.campaign.selectedSpawnKey === spawnKey;
    previewCtx.beginPath();
    previewCtx.arc(cx, cy, Math.max(6, Math.min(tileW, tileH) * 0.34), 0, Math.PI * 2);
    previewCtx.fillStyle = assignedUnit ? "rgba(53, 129, 248, 0.85)" : "rgba(115, 190, 255, 0.28)";
    previewCtx.fill();
    previewCtx.lineWidth = isSelectedSpawn ? 3 : 2;
    previewCtx.strokeStyle = isSelectedSpawn ? "#ffd36b" : "#9fd7ff";
    previewCtx.stroke();
    previewCtx.fillStyle = "#ffffff";
    previewCtx.font = "bold 12px sans-serif";
    previewCtx.textAlign = "center";
    previewCtx.textBaseline = "middle";
    previewCtx.fillText(String(i + 1), cx, cy);
    if (assignedUnit) {
      previewCtx.fillStyle = "#e6f0ff";
      previewCtx.font = "bold 11px sans-serif";
      previewCtx.fillText(String(assignedUnit.name || "").slice(0, 1), cx, cy + 13);
    }
  }
  const assignedCount = Object.keys(state.campaign.spawnAssignments || {}).length;
  campaignMapInfoEl.textContent = `地图：${state.campaign.levelMapFile || "未知"}，出生点${spawnPoints.length}，已部署${assignedCount}。`;
  const selectedSlot = Number(state.campaign.selectedRosterSlot);
  const selectedUnit = Number.isInteger(selectedSlot) ? buildCampaignPreviewUnit(selectedSlot) : null;
  if (selectedUnit) {
    campaignPlacementInfoEl.textContent = `当前选择：${selectedUnit.name}（${selectedUnit.pieceName}），请点击出生点完成部署。`;
  } else {
    campaignPlacementInfoEl.textContent = "先点击单位，再点击出生点进行部署。";
  }
}

function findCampaignSpawnPointAt(x, y) {
  return getCampaignLevelSpawnPoints().find((point) => point.x === x && point.y === y) || null;
}

function onCampaignPreviewClick(event) {
  if (!state.campaign.levelMap) return;
  const rect = campaignPreviewCanvas.getBoundingClientRect();
  const scaleX = campaignPreviewCanvas.width / rect.width;
  const scaleY = campaignPreviewCanvas.height / rect.height;
  const px = (event.clientX - rect.left) * scaleX;
  const py = (event.clientY - rect.top) * scaleY;
  const x = Math.floor(px / (campaignPreviewCanvas.width / GRID_SIZE));
  const y = Math.floor(py / (campaignPreviewCanvas.height / GRID_SIZE));
  if (!isInside(x, y)) return;
  const spawnPoint = findCampaignSpawnPointAt(x, y);
  if (!spawnPoint) return;
  const spawnKey = keyOf(spawnPoint.x, spawnPoint.y);
  state.campaign.selectedSpawnKey = spawnKey;
  const selectedSlot = Number(state.campaign.selectedRosterSlot);
  if (Number.isInteger(selectedSlot) && state.campaign.allies[selectedSlot]) {
    assignCampaignRosterToSpawn(selectedSlot, spawnKey);
    return;
  }
  renderCampaignRoster();
  renderCampaignMapPreview();
}

function onCampaignRosterMouseMove(event) {
  const slotEl = event.target.closest(".campaign-slot");
  if (!slotEl || !campaignRosterListEl.contains(slotEl)) {
    hideUnitTooltip();
    campaignRosterListEl.style.cursor = "default";
    return;
  }
  const unit = getCampaignUnitBySlotIndex(slotEl.dataset.slotIndex);
  if (!unit) {
    hideUnitTooltip();
    campaignRosterListEl.style.cursor = "default";
    return;
  }
  campaignRosterListEl.style.cursor = "pointer";
  showUnitTooltip(unit, event);
}

function onCampaignRosterMouseLeave() {
  if (campaignRosterListEl) {
    campaignRosterListEl.style.cursor = "default";
  }
  hideUnitTooltip();
}

function onCampaignRosterContextMenu(event) {
  event.preventDefault();
  const slotEl = event.target.closest(".campaign-slot");
  if (!slotEl || !campaignRosterListEl.contains(slotEl)) {
    closeUnitDetail();
    return;
  }
  const unit = getCampaignUnitBySlotIndex(slotEl.dataset.slotIndex);
  if (!unit) {
    closeUnitDetail();
    return;
  }
  openUnitDetail(unit);
}

function onCampaignRosterClick(event) {
  const slotEl = event.target.closest(".campaign-slot");
  if (!slotEl || !campaignRosterListEl.contains(slotEl)) {
    state.campaign.selectedRosterSlot = null;
    renderCampaignRoster();
    renderCampaignMapPreview();
    return;
  }
  const slotIndex = Number(slotEl.dataset.slotIndex);
  const unit = getCampaignUnitBySlotIndex(slotIndex);
  if (!unit) {
    return;
  }
  state.campaign.selectedRosterSlot = state.campaign.selectedRosterSlot === slotIndex ? null : slotIndex;
  renderCampaignRoster();
  renderCampaignMapPreview();
}

function startCampaignLevelBattle() {
  if (!state.campaign.levelMap) {
    log("战役地图未加载，无法开始。");
    return;
  }
  sanitizeCampaignAssignments();
  const map = state.campaign.levelMap;
  const nextEditorUnits = [];
  const occupied = new Set();
  for (const unitSpec of map.units) {
    const next = createEditorUnit(unitSpec.side, unitSpec.pieceName, unitSpec.x, unitSpec.y, unitSpec.aiIntent || "aggressive");
    if (!next) continue;
    if (unitSpec.displayName) {
      next.name = unitSpec.displayName;
    }
    next.morale = Number.isFinite(Number(unitSpec.morale)) ? clamp(Math.round(Number(unitSpec.morale)), -3, 3) : next.morale;
    nextEditorUnits.push(next);
    occupied.add(keyOf(next.x, next.y));
  }
  for (const [spawnKey, slotValue] of Object.entries(state.campaign.spawnAssignments || {})) {
    const slotIndex = Number(slotValue);
    const pieceName = String(state.campaign.allies[slotIndex] || "").trim();
    const displayName = String(state.campaign.allyDisplayNames[slotIndex] || "").trim();
    const spawnPoint = getCampaignSpawnPointByKey(spawnKey);
    if (!pieceName || !spawnPoint) continue;
    const cellKey = keyOf(spawnPoint.x, spawnPoint.y);
    if (occupied.has(cellKey)) continue;
    const ally = createEditorUnit("ally", pieceName, spawnPoint.x, spawnPoint.y, "aggressive");
    if (!ally) continue;
    if (displayName) {
      ally.name = displayName;
    }
    ally.exp = Math.max(0, Math.floor(Number(state.campaign.allyExp[slotIndex] ?? 0) || 0));
    ally.campaignSlotIndex = slotIndex;
    nextEditorUnits.push(ally);
    occupied.add(cellKey);
  }
  state.editor.terrain = map.terrain.map((item) => ({ ...item }));
  state.editor.units = nextEditorUnits;
  state.editor.spawnPoints = [];
  state.editor.keyEnemyCells = map.keyEnemyCells.map((item) => ({ ...item }));
  state.editor.roundLimit = map.roundLimit;
  editorRoundLimitEl.value = String(state.editor.roundLimit);
  startBattleFromEditorMap({ fromCampaign: true });
}

function populateEditorUnitOptions() {
  const faction = String(state.editor.faction || "");
  const levelFilter = String(state.editor.level || "all");
  const byFaction = state.piecesConfig.filter((piece) => String(piece.faction || "") === faction);
  const options = byFaction.filter((piece) => {
    if (levelFilter === "all") return true;
    const levelValue = Math.max(0, Math.floor(Number(piece.level ?? 0) || 0));
    return String(levelValue) === levelFilter;
  });
  editorUnitNameEl.innerHTML = "";
  if (!options.length) {
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "无可用棋子";
    editorUnitNameEl.appendChild(emptyOption);
    state.editor.unitName = "";
    editorUnitNameEl.value = "";
    return;
  }
  for (const piece of options) {
    const option = document.createElement("option");
    option.value = piece.name;
    option.textContent = piece.name;
    editorUnitNameEl.appendChild(option);
  }
  const firstName = options[0]?.name || "";
  state.editor.unitName = firstName;
  editorUnitNameEl.value = firstName;
}

function populateEditorFactionOptions() {
  if (!editorFactionEl) return;
  const factions = [...new Set(state.piecesConfig.map((piece) => String(piece.faction || "").trim()).filter(Boolean))];
  const ordered = factions.length ? factions : ["王国", "魔物"];
  editorFactionEl.innerHTML = "";
  for (const faction of ordered) {
    const option = document.createElement("option");
    option.value = faction;
    option.textContent = faction;
    editorFactionEl.appendChild(option);
  }
  const nextFaction = ordered.includes(state.editor.faction) ? state.editor.faction : ordered[0];
  state.editor.faction = nextFaction;
  editorFactionEl.value = nextFaction;
}

function populateEditorLevelOptions() {
  if (!editorLevelEl) return;
  const levels = [...new Set(state.piecesConfig.map((piece) => Math.max(0, Math.floor(Number(piece.level ?? 0) || 0))))].sort(
    (a, b) => a - b
  );
  editorLevelEl.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "全部等级";
  editorLevelEl.appendChild(allOption);
  for (const level of levels) {
    const option = document.createElement("option");
    option.value = String(level);
    option.textContent = `${level}级`;
    editorLevelEl.appendChild(option);
  }
  const nextLevel = editorLevelEl.querySelector(`option[value="${state.editor.level}"]`) ? state.editor.level : "all";
  state.editor.level = nextLevel;
  editorLevelEl.value = nextLevel;
}

function normalizeTerrainConfig(terrain) {
  return {
    name: String(terrain.name || "地形"),
    attack_bonus: Number(terrain.attack_bonus ?? 0),
    defence_bonus: Number(terrain.defence_bonus ?? terrain.defense_bonus ?? 0),
    movement_cost: Number(terrain.movement_cost ?? 1),
    color: String(terrain.color || "#556080"),
    icon: String(terrain.icon || String(terrain.name || "地").slice(0, 1)),
    hp: Math.max(1, Math.floor(Number(terrain.hp ?? terrain.health ?? 100) || 100)),
  };
}

function setTerrainConfig(list) {
  state.terrainConfig = (Array.isArray(list) ? list : []).map(normalizeTerrainConfig);
  state.terrainConfigMap = new Map(state.terrainConfig.map((item) => [item.name, item]));
}

function isObstacleTerrainName(name) {
  const value = String(name || "").trim();
  return value === "障碍" || value === "重型障碍";
}

function getObstacleBaseTerrainName(terrain) {
  const raw = String(terrain?.baseTerrainName || "").trim();
  return raw || "平原";
}

function obstacleKey(x, y) {
  return `${x},${y}`;
}

function initializeBattleObstacleHp() {
  state.obstacleHpMap = new Map();
  for (const terrain of state.battleTerrain) {
    if (!terrain || !isObstacleTerrainName(terrain.name)) continue;
    const cfg = getTerrainConfigByName(terrain.name);
    const hp = Math.max(1, Math.floor(Number(cfg?.hp ?? 100) || 100));
    state.obstacleHpMap.set(obstacleKey(terrain.x, terrain.y), hp);
  }
}

function getObstacleAt(x, y, mode = state.uiMode) {
  const terrain = getTerrainAt(x, y, mode);
  if (!terrain || !isObstacleTerrainName(terrain.name)) return null;
  const cfg = getTerrainConfigByName(terrain.name);
  const defaultHp = Math.max(1, Math.floor(Number(cfg?.hp ?? 100) || 100));
  if (mode !== "battle") {
    return { x, y, hp: defaultHp, maxHp: defaultHp };
  }
  const hp = Number(state.obstacleHpMap.get(obstacleKey(x, y)) ?? defaultHp);
  if (hp <= 0) return null;
  return { x, y, hp, maxHp: defaultHp };
}

function getAttackableObstacles(unit) {
  return getAttackRangeCells(unit)
    .map((cell) => getObstacleAt(cell.x, cell.y, "battle"))
    .filter(Boolean);
}

function normalizeRangeConfig(item) {
  const minDistance = Number(item?.min_distance ?? item?.minDistance);
  const maxDistance = Number(item?.max_distance ?? item?.maxDistance);
  const distanceType = String(item?.distance_type ?? item?.distanceType ?? "manhattan").trim().toLowerCase();
  const directions = String(item?.directions ?? "all").trim().toLowerCase();
  return {
    name: String(item?.name || "").trim(),
    description: String(item?.description || "").trim(),
    minDistance: Number.isFinite(minDistance) ? Math.max(1, Math.floor(minDistance)) : null,
    maxDistance: Number.isFinite(maxDistance) ? Math.max(1, Math.floor(maxDistance)) : null,
    distanceType: distanceType === "chebyshev" ? "chebyshev" : "manhattan",
    directions: directions === "cardinal" ? "cardinal" : "all",
    offsets: Array.isArray(item?.offsets)
      ? item.offsets
          .map((pair) => [Number(pair?.[0]), Number(pair?.[1])])
          .filter(([dx, dy]) => Number.isFinite(dx) && Number.isFinite(dy) && !(dx === 0 && dy === 0))
      : [],
  };
}

function setRangeConfig(list) {
  const normalized = (Array.isArray(list) ? list : []).map(normalizeRangeConfig).filter((item) => item.name);
  state.rangeConfig = normalized;
  state.rangeConfigMap = new Map(normalized.map((item) => [item.name, item]));
}

function normalizeStatusConfig(item) {
  const name = String(item?.name || "").trim();
  const damageType = normalizeDamageType(item?.damage_type ?? item?.damageType);
  const description = String(item?.description || "").trim();
  const time = Math.max(1, Math.floor(Number(item?.time ?? 1) || 1));
  const dot = parseDotFromDescription(description);
  const dotHpPercent = dot.percent;
  const dotHpFlat = dot.flat;
  return { name, damageType, description, time, dotHpPercent, dotHpFlat };
}

function parseDotFromDescription(description) {
  const text = String(description || "").trim();
  const percentMatch = text.match(/(\d+(?:\.\d+)?)\s*[%％]\s*生命伤害/);
  const flatMatch = text.match(/(\d+)\s*点生命伤害/);
  return {
    percent: percentMatch ? Number(percentMatch[1]) : 0,
    flat: flatMatch ? Number(flatMatch[1]) : 0,
  };
}

function setStatusConfig(list) {
  const normalized = (Array.isArray(list) ? list : []).map(normalizeStatusConfig).filter((item) => item.name);
  state.statusConfig = normalized;
  state.statusByDamageType = new Map(normalized.map((item) => [item.damageType, item]));
}

function getStatusByDamageType(damageType) {
  return state.statusByDamageType.get(normalizeDamageType(damageType)) || null;
}

function getUnitStatusList(unit) {
  if (!Array.isArray(unit.statusEffects)) {
    unit.statusEffects = [];
  }
  return unit.statusEffects;
}

function hasStatus(unit, statusName) {
  return getUnitStatusList(unit).some((s) => s.name === statusName && Number(s.remaining ?? 0) > 0);
}

function addStatusToUnit(target, statusConfig) {
  if (!target || !statusConfig || !statusConfig.name || target.hp <= 0) return;
  const list = getUnitStatusList(target);
  const existing = list.find((s) => s.name === statusConfig.name);
  if (existing) {
    existing.remaining = Math.max(Number(existing.remaining ?? 0), Number(statusConfig.time ?? 1));
    existing.damageType = statusConfig.damageType;
    existing.description = statusConfig.description;
    existing.dotHpPercent = Number(statusConfig.dotHpPercent ?? 0);
    existing.dotHpFlat = Number(statusConfig.dotHpFlat ?? 0);
  } else {
    list.push({
      name: statusConfig.name,
      damageType: statusConfig.damageType,
      description: statusConfig.description,
      dotHpPercent: Number(statusConfig.dotHpPercent ?? 0),
      dotHpFlat: Number(statusConfig.dotHpFlat ?? 0),
      remaining: Number(statusConfig.time ?? 1),
    });
  }
}

function getStatusModifier(unit) {
  const mod = {
    accuracyMul: 1,
    evasionMul: 1,
    damageTakenMul: 1,
    cannotAct: false,
    cannotMove: false,
  };
  if (hasStatus(unit, "中毒")) {
    mod.accuracyMul *= 0.75;
    mod.evasionMul *= 0.75;
  }
  if (hasStatus(unit, "燃烧")) {
    mod.damageTakenMul *= 1.2;
  }
  if (hasStatus(unit, "眩晕")) {
    mod.cannotAct = true;
  }
  if (hasStatus(unit, "冻结")) {
    mod.cannotMove = true;
  }
  return mod;
}

function getUnitActionBlockReason(unit) {
  if (getMoraleSnapshot(unit).cannotAct) return "morale";
  if (getStatusModifier(unit).cannotAct) return "status";
  return "";
}

function uniqueOffsets(offsets) {
  const seen = new Set();
  const result = [];
  for (const item of offsets) {
    const dx = Number(item?.dx ?? item?.[0]);
    const dy = Number(item?.dy ?? item?.[1]);
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) continue;
    if (dx === 0 && dy === 0) continue;
    const key = `${dx},${dy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ dx, dy });
  }
  return result;
}

function buildOffsetsByRangeName(name) {
  if (name === "四向") {
    return uniqueOffsets([
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ]);
  }
  if (name === "八向") {
    const offsets = [];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        offsets.push({ dx, dy });
      }
    }
    return uniqueOffsets(offsets);
  }
  if (name === "二距直线") {
    return uniqueOffsets([
      { dx: 2, dy: 0 },
      { dx: -2, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: 0, dy: -2 },
    ]);
  }
  if (name === "三距直线") {
    return uniqueOffsets([
      { dx: 3, dy: 0 },
      { dx: -3, dy: 0 },
      { dx: 0, dy: 3 },
      { dx: 0, dy: -3 },
    ]);
  }
  if (name === "二距远程") {
    const offsets = [];
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist === 2) offsets.push({ dx, dy });
      }
    }
    return uniqueOffsets(offsets);
  }
  if (name === "三距远程") {
    const offsets = [];
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist >= 2 && dist <= 3) offsets.push({ dx, dy });
      }
    }
    return uniqueOffsets(offsets);
  }
  return [];
}

function buildOffsetsByRule(config) {
  const maxDistance = Number(config?.maxDistance);
  if (!Number.isFinite(maxDistance) || maxDistance < 1) return [];
  const minDistance = Math.max(1, Number(config?.minDistance ?? 1));
  const distanceType = config?.distanceType === "chebyshev" ? "chebyshev" : "manhattan";
  const directions = config?.directions === "cardinal" ? "cardinal" : "all";
  const offsets = [];
  for (let dy = -maxDistance; dy <= maxDistance; dy += 1) {
    for (let dx = -maxDistance; dx <= maxDistance; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      if (directions === "cardinal" && dx !== 0 && dy !== 0) continue;
      const dist = distanceType === "chebyshev" ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.abs(dx) + Math.abs(dy);
      if (dist < minDistance || dist > maxDistance) continue;
      offsets.push({ dx, dy });
    }
  }
  return uniqueOffsets(offsets);
}

function getAttackOffsets(rangeValue) {
  if (typeof rangeValue === "string") {
    const key = rangeValue.trim();
    const config = state.rangeConfigMap.get(key);
    if (config?.offsets?.length) return uniqueOffsets(config.offsets);
    const byRule = buildOffsetsByRule(config);
    if (byRule.length) return byRule;
    const named = buildOffsetsByRangeName(key);
    if (named.length) return named;
    const maybeNumeric = Number(key);
    if (Number.isFinite(maybeNumeric)) return getAttackOffsets(maybeNumeric);
  }

  const numericRange = Math.max(1, Math.floor(Number(rangeValue ?? 1)));
  const offsets = [];
  for (let dy = -numericRange; dy <= numericRange; dy += 1) {
    for (let dx = -numericRange; dx <= numericRange; dx += 1) {
      const dist = Math.abs(dx) + Math.abs(dy);
      if (dist === 0 || dist > numericRange) continue;
      offsets.push({ dx, dy });
    }
  }
  return uniqueOffsets(offsets);
}

function getRangeReach(rangeValue) {
  const offsets = getAttackOffsets(rangeValue);
  let reach = 1;
  for (const { dx, dy } of offsets) {
    reach = Math.max(reach, Math.abs(dx) + Math.abs(dy));
  }
  return reach;
}

function populateEditorTerrainOptions() {
  editorTerrainNameEl.innerHTML = "";
  for (const terrain of state.terrainConfig) {
    const option = document.createElement("option");
    option.value = terrain.name;
    option.textContent = terrain.name;
    editorTerrainNameEl.appendChild(option);
  }
  const defaultTerrainName = state.terrainConfigMap.has("平原") ? "平原" : state.terrainConfig[0]?.name || "";
  state.editor.terrainName = defaultTerrainName;
  editorTerrainNameEl.value = defaultTerrainName;
}

function setEditorOptionVisibility() {
  const isUnitMode = state.editor.placeType === "unit";
  const isTerrainMode = state.editor.placeType === "terrain";
  editorSideLabelEl?.classList.toggle("hidden", !isUnitMode);
  editorSideEl?.classList.toggle("hidden", !isUnitMode);
  editorFactionLabelEl?.classList.toggle("hidden", !isUnitMode);
  editorFactionEl?.classList.toggle("hidden", !isUnitMode);
  editorLevelLabelEl?.classList.toggle("hidden", !isUnitMode);
  editorLevelEl?.classList.toggle("hidden", !isUnitMode);
  editorUnitNameLabelEl?.classList.toggle("hidden", !isUnitMode);
  editorUnitNameEl?.classList.toggle("hidden", !isUnitMode);
  editorIntentLabelEl?.classList.toggle("hidden", !isUnitMode);
  editorIntentEl?.classList.toggle("hidden", !isUnitMode);
  editorTerrainNameLabelEl?.classList.toggle("hidden", !isTerrainMode);
  editorTerrainNameEl?.classList.toggle("hidden", !isTerrainMode);
  editorRoundLimitLabelEl?.classList.toggle("hidden", false);
  editorRoundLimitEl?.classList.toggle("hidden", false);
}

function resetEditorMap() {
  state.editor.terrain = [];
  state.editor.units = [];
  state.editor.spawnPoints = [];
  state.editor.keyEnemyCells = [];
  state.editor.roundLimit = 20;
  state.editor.isPainting = false;
  state.editor.lastPaintCellKey = "";
  if (editorRoundLimitEl) editorRoundLimitEl.value = String(state.editor.roundLimit);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function keyOf(x, y) {
  return `${x},${y}`;
}

function normalizeEditorPoints(points) {
  const map = new Map();
  for (const item of Array.isArray(points) ? points : []) {
    const x = Number(item?.x);
    const y = Number(item?.y);
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isInside(x, y)) continue;
    map.set(keyOf(x, y), { x, y });
  }
  return [...map.values()];
}

function hasEditorPoint(points, x, y) {
  return (Array.isArray(points) ? points : []).some((p) => p.x === x && p.y === y);
}

function toggleEditorPoint(points, x, y) {
  const list = normalizeEditorPoints(points);
  if (hasEditorPoint(list, x, y)) {
    return list.filter((p) => !(p.x === x && p.y === y));
  }
  list.push({ x, y });
  return normalizeEditorPoints(list);
}

function removeEditorPoint(points, x, y) {
  return normalizeEditorPoints(points).filter((p) => !(p.x === x && p.y === y));
}

function isEditorKeyEnemyCell(x, y) {
  return hasEditorPoint(state.editor.keyEnemyCells, x, y);
}

function isEditorSpawnPoint(x, y) {
  return hasEditorPoint(state.editor.spawnPoints, x, y);
}

function getUnitById(id) {
  return state.units.find((u) => u.id === id) || null;
}

function getAliveUnits(side) {
  return state.units.filter((u) => u.side === side && u.hp > 0);
}

function getUnitAt(x, y) {
  return state.units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

function getEditorUnitAt(x, y) {
  return state.editor.units.find((u) => u.x === x && u.y === y) || null;
}

function getUnitAtCurrentMode(x, y) {
  return state.uiMode === "editor" ? getEditorUnitAt(x, y) : getUnitAt(x, y);
}

function getTerrainListForMode(mode = state.uiMode) {
  return mode === "editor" ? state.editor.terrain : state.battleTerrain;
}

function getTerrainAt(x, y, mode = state.uiMode) {
  return getTerrainListForMode(mode).find((t) => t.x === x && t.y === y) || null;
}

function getTerrainConfigByName(name) {
  return state.terrainConfigMap.get(name) || null;
}

function getTerrainConfigAt(x, y, mode = state.uiMode) {
  const terrain = getTerrainAt(x, y, mode);
  if (!terrain) {
    return getTerrainConfigByName("平原");
  }
  return getTerrainConfigByName(terrain.name);
}

function getTerrainMoveCost(x, y, mode = state.uiMode) {
  const cfg = getTerrainConfigAt(x, y, mode);
  if (!cfg) return 1;
  return Number(cfg.movement_cost ?? 1);
}

function getTerrainMoveCostForUnit(unit, x, y, mode = state.uiMode) {
  const terrain = getTerrainAt(x, y, mode);
  const terrainName = String(terrain?.name || "平原");
  if (hasFeature(unit, "飞行")) return 1;
  if (hasFeature(unit, "潜水") && terrainName === "海洋") return 2;
  return getTerrainMoveCost(x, y, mode);
}

function isTerrainEntryOverrideCell(x, y, mode = state.uiMode) {
  const terrain = getTerrainAt(x, y, mode);
  if (!terrain) return false;
  if (terrain.name === "平原") return false;
  if (isObstacleTerrainName(terrain.name)) return false;
  return true;
}

function isSymbolTerrain(name) {
  return name && name !== "平原" && name !== "海洋" && name !== "高山";
}

function getUnitOffset(unitId) {
  return state.unitOffsets[unitId] || { x: 0, y: 0 };
}

function setUnitOffset(unitId, x, y) {
  state.unitOffsets[unitId] = { x, y };
}

function clearUnitOffset(unitId) {
  delete state.unitOffsets[unitId];
}

function getUnitVisibility(unitId) {
  const raw = Number(state.unitVisibility[unitId]);
  return Number.isFinite(raw) ? clamp(raw, 0, 1) : 1;
}

function setUnitVisibility(unitId, alpha) {
  state.unitVisibility[unitId] = clamp(Number(alpha ?? 1), 0, 1);
}

function clearUnitVisibility(unitId) {
  delete state.unitVisibility[unitId];
}

function setUnitTeleportFlash(unitId, intensity) {
  state.unitTeleportFlash[unitId] = clamp(Number(intensity ?? 0), 0, 1);
}

function clearUnitTeleportFlash(unitId) {
  delete state.unitTeleportFlash[unitId];
}

async function animateDamageFloat(unit, text, style = "normal", durationMs = 1000) {
  const floatText = {
    id: `float-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    x: unit.x,
    y: unit.y,
    text: String(text),
    style,
    progress: 0,
  };
  state.floatingTexts.push(floatText);
  await animate(durationMs, (t) => {
    floatText.progress = t;
  });
  state.floatingTexts = state.floatingTexts.filter((item) => item.id !== floatText.id);
  render();
}

function getGridPosFromMouse(event) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) / TILE_SIZE);
  const y = Math.floor((event.clientY - rect.top) / TILE_SIZE);
  return { x, y };
}

function isInside(x, y) {
  return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
}

function areAdjacent(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

function getAdjacentCells(unit) {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const result = [];
  for (const [dx, dy] of dirs) {
    const nx = unit.x + dx;
    const ny = unit.y + dy;
    if (isInside(nx, ny)) {
      result.push({ x: nx, y: ny });
    }
  }
  return result;
}

function areAlliedSides(sideA, sideB) {
  if (sideA === sideB) return true;
  return sideA !== "enemy" && sideB !== "enemy";
}

function isHostileSides(sideA, sideB) {
  return !areAlliedSides(sideA, sideB);
}

function hasFeature(unit, featureName) {
  return Boolean(unit && Array.isArray(unit.features) && unit.features.includes(featureName));
}

function getHealthRatio(unit) {
  return Number(unit?.hp ?? 0) / Math.max(1, Number(unit?.maxHp ?? 1));
}

function getTemplateMaxHp(template) {
  if (!template) return 1;
  const baseHp = Math.max(1, Math.floor(Number(template.health) || 1));
  const hasGiant = hasFeature({ features: template.features }, "巨型");
  return hasGiant ? baseHp * 2 : baseHp;
}

function getEffectiveMovement(unit) {
  let movement = Math.max(0, Number(unit?.movement ?? 0));
  if (hasFeature(unit, "先发") && Number(state.round ?? 1) <= 3) {
    movement += 2;
  }
  return movement;
}

function canIgnoreEnemyZoc(unit) {
  return hasFeature(unit, "游击");
}

function getCurrentTurnToken() {
  return `${state.round}:${state.currentSide}`;
}

function snapshotActedStateForSide(side) {
  for (const unit of state.units) {
    if (unit.hp <= 0 || unit.side !== side) continue;
    unit.actedLastTurn = Boolean(unit.actionTakenThisTurn);
  }
}

function getForcedTauntTargets(attacker, candidates) {
  const list = Array.isArray(candidates) ? candidates : [];
  const tauntTargets = list.filter((target) => hasFeature(target, "嘲讽"));
  return tauntTargets.length ? tauntTargets : list;
}

function getTeleportCellsForUnit(unit) {
  if (!hasFeature(unit, "传送")) return [];
  if (!unit.featureFlags?.teleportReady) return [];
  const cells = [];
  const seen = new Set();
  const allies = state.units.filter((u) => u.hp > 0 && areAlliedSides(u.side, unit.side) && u.id !== unit.id);
  for (const ally of allies) {
    for (const cell of getAdjacentCells(ally)) {
      if (!isInside(cell.x, cell.y)) continue;
      const key = keyOf(cell.x, cell.y);
      if (seen.has(key)) continue;
      const blocker = getUnitAt(cell.x, cell.y);
      if (blocker && blocker.id !== unit.id) continue;
      const moveCost = getTerrainMoveCostForUnit(unit, cell.x, cell.y, "battle");
      if (moveCost < 0) continue;
      if (cell.x === unit.x && cell.y === unit.y) continue;
      seen.add(key);
      cells.push(cell);
    }
  }
  return cells;
}

function canUnitAttackTarget(attacker, target) {
  if (!attacker || !target) return false;
  if (attacker.id === target.id) return false;
  if (target.hp <= 0) return false;
  if (hasFeature(target, "隐身") && target.hiddenUntilActed && isHostileSides(attacker.side, target.side)) {
    return false;
  }
  if (hasStatus(attacker, "混乱")) return true;
  return isHostileSides(attacker.side, target.side);
}

function isComputerControlled(unit) {
  return unit.side === "enemy" || unit.side === "friend";
}

function randomEmptyCell(occupied) {
  while (true) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    const key = keyOf(x, y);
    if (!occupied.has(key)) {
      occupied.add(key);
      return { x, y };
    }
  }
}

async function loadJson(path) {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${path}${separator}t=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`加载失败: ${path}`);
  }
  return response.json();
}

async function loadText(path) {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${path}${separator}t=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`加载失败: ${path}`);
  }
  return response.text();
}

function splitDelimitedLine(line, delimiter) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      const next = line[i + 1];
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function parseDelimitedTable(text) {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (!lines.length) return [];
  const headerLine = lines[0];
  const delimiter = headerLine.includes("\t") ? "\t" : ",";
  const headers = splitDelimitedLine(headerLine, delimiter);
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitDelimitedLine(lines[i], delimiter);
    const row = {};
    for (let j = 0; j < headers.length; j += 1) {
      const key = String(headers[j] || "").trim();
      if (!key) continue;
      row[key] = cells[j] ?? "";
    }
    rows.push(row);
  }
  return rows;
}

async function loadPiecesConfigCsv() {
  const text = await loadText("./csv_data/pieces.csv");
  const rows = parseDelimitedTable(text);
  return rows
    .map((row) => {
      const aptitude = {
        锐器: Number(row["锐器适性"] ?? 0),
        钝器: Number(row["钝器适性"] ?? 0),
        高温: Number(row["高温适性"] ?? 0),
        低温: Number(row["低温适性"] ?? 0),
        毒素: Number(row["毒素适性"] ?? 0),
        精神: Number(row["精神适性"] ?? 0),
      };
      const features = ["特性1", "特性2", "特性3", "特性4"]
        .map((key) => String(row[key] || "").trim())
        .filter(Boolean);
      return {
        名字: row["名字"],
        阵营: row["阵营"],
        等级: row["等级"],
        升级1: row["升级1"],
        升级2: row["升级2"],
        射程: row["射程"],
        移动力: row["移动力"],
        攻击: row["攻击"],
        防御: row["防御"],
        命中: row["命中"],
        闪避: row["闪避"],
        爆发: row["爆发"],
        抗性: row["抗性"],
        伤害类型: row["伤害类型"],
        适性: aptitude,
        特性: features,
      };
    })
    .filter((item) => String(item["名字"] || "").trim());
}

async function loadPlantNamePool() {
  const json = await loadJson("./json_data/plant.json");
  const list = Array.isArray(json?.plants) ? json.plants : [];
  return list.map((item) => String(item || "").trim()).filter(Boolean);
}

async function loadAnimalNamePool() {
  const json = await loadJson("./json_data/animal.json");
  const list = Array.isArray(json?.animals) ? json.animals : [];
  return list.map((item) => String(item || "").trim()).filter(Boolean);
}

async function loadCampaignInitConfig() {
  try {
    const raw = await loadJson("./json_data/campaign_init.json");
    const initialAllies = Array.isArray(raw?.initial_allies ?? raw?.initialAllies)
      ? raw.initial_allies ?? raw.initialAllies
      : [];
    return {
      initialGold: Math.max(0, Math.floor(Number(raw?.initial_gold ?? raw?.initialGold ?? DEFAULT_CAMPAIGN_INIT.initialGold) || 0)),
      maxUnits: Math.max(1, Math.floor(Number(raw?.max_units ?? raw?.maxUnits ?? DEFAULT_CAMPAIGN_INIT.maxUnits) || 1)),
      initialAllies: initialAllies.map((item) => String(item || "").trim()).filter(Boolean),
    };
  } catch (_) {
    return { ...DEFAULT_CAMPAIGN_INIT };
  }
}

async function loadFeaturesConfigCsv() {
  const text = await loadText("./csv_data/features.csv");
  const rows = parseDelimitedTable(text);
  return rows
    .map((row) => ({
      name: String(row["特性名"] ?? row["name"] ?? "").trim(),
      description: String(row["描述"] ?? row["description"] ?? "").trim(),
    }))
    .filter((item) => item.name);
}

async function loadTerrainConfigJson() {
  try {
    return await loadJson("./json_data/terrain.json");
  } catch (_) {
    return loadJson("./json_data/terrian.json");
  }
}

async function loadRangeConfigJson() {
  return loadJson("./json_data/range.json");
}

async function loadStatusConfigJson() {
  return loadJson("./json_data/status.json");
}

function normalizePieceConfig(piece) {
  const name = piece.name ?? piece["名字"] ?? "未知单位";
  const faction = String(piece.faction ?? piece["阵营"] ?? "王国").trim() || "王国";
  const fallbackRule = DEFAULT_PROMOTION_RULES[name] || { level: 0, upgrade1: "", upgrade2: "" };
  const level = Math.max(0, Math.floor(Number(piece.level ?? piece["等级"] ?? fallbackRule.level) || 0));
  const upgrade1 = String(piece.upgrade1 ?? piece["升级1"] ?? fallbackRule.upgrade1 ?? "").trim();
  const upgrade2 = String(piece.upgrade2 ?? piece["升级2"] ?? fallbackRule.upgrade2 ?? "").trim();
  const movement = Number(piece.movement ?? piece["移动力"] ?? 3);
  const rawRange = piece.range ?? piece["射程"] ?? 1;
  const numericRange = Number(rawRange);
  const range = typeof rawRange === "string" && rawRange.trim() ? rawRange.trim() : Number.isFinite(numericRange) ? numericRange : 1;
  const damageType = normalizeDamageType(piece.damageType ?? piece.damage_type ?? piece["伤害类型"]);
  const aptitude = normalizeAptitudeMap(piece.aptitude ?? piece["适性"], damageType);
  return {
    name,
    faction,
    level,
    upgrade1,
    upgrade2,
    health: 300,
    movement: Number.isFinite(movement) ? movement : 3,
    range,
    attackGrade: pickGrade(piece["攻击"], piece.attackGrade, piece.attack_grade, typeof piece.attack === "string" ? piece.attack : null),
    defenseGrade: pickGrade(piece["防御"], piece.defenseGrade, piece.defense_grade, typeof piece.defense === "string" ? piece.defense : null),
    accuracyGrade: pickGrade(piece["命中"], piece.accuracyGrade, piece.accuracy_grade),
    evasionGrade: pickGrade(piece["闪避"], piece.evasionGrade, piece.evasion_grade),
    burstGrade: pickGrade(piece["爆发"], piece.burstGrade, piece.burst_grade),
    resistanceGrade: pickGrade(piece["抗性"], piece.resistanceGrade, piece.resistance_grade),
    damageType,
    aptitude,
    features: Array.isArray(piece.features) ? piece.features : Array.isArray(piece["特性"]) ? piece["特性"] : [],
  };
}

function pickRandomNameByFaction(faction, fallback = "") {
  const normalized = String(faction || "").trim();
  const source = normalized === "魔物" ? state.namePools.monster : state.namePools.kingdom;
  if (!Array.isArray(source) || source.length === 0) {
    return String(fallback || "").trim() || "无名";
  }
  const idx = Math.floor(Math.random() * source.length);
  return source[idx];
}

function getPieceTemplateByName(pieceName) {
  const key = String(pieceName || "").trim();
  if (!key) return null;
  return state.piecesConfig.find((p) => p.name === key) || null;
}

function getUnitLevel(unit) {
  return Math.max(0, Math.floor(Number(unit?.level ?? 0) || 0));
}

function getKillXpByLevel(level) {
  const value = Math.max(0, Math.floor(Number(level) || 0));
  return Number(KILL_XP_BY_LEVEL[value] ?? KILL_XP_BY_LEVEL[4]);
}

function getNextLevelXpThreshold(level) {
  const key = Math.max(0, Math.floor(Number(level) || 0));
  return Number(XP_THRESHOLD_BY_LEVEL[key] ?? 0);
}

function getUpgradeCandidates(unit) {
  const names = [unit?.upgrade1, unit?.upgrade2].map((item) => String(item || "").trim()).filter(Boolean);
  const templates = names.map((name) => getPieceTemplateByName(name)).filter(Boolean);
  return templates;
}

function applyPieceTemplateToUnit(unit, template, options = {}) {
  if (!unit || !template) return;
  const keepDisplayName = options.keepDisplayName !== false;
  const displayName = keepDisplayName ? unit.name : pickRandomNameByFaction(template.faction, template.name);
  const currentName = displayName || unit.name || template.name;
  unit.name = currentName;
  unit.pieceName = template.name;
  unit.faction = template.faction;
  unit.attackGrade = template.attackGrade;
  unit.defenseGrade = template.defenseGrade;
  unit.accuracyGrade = template.accuracyGrade;
  unit.evasionGrade = template.evasionGrade;
  unit.burstGrade = template.burstGrade;
  unit.resistanceGrade = template.resistanceGrade;
  unit.movement = template.movement;
  unit.range = template.range;
  unit.damageType = template.damageType;
  unit.aptitude = { ...(template.aptitude || {}) };
  unit.features = Array.isArray(template.features) ? [...template.features] : [];
  unit.level = Math.max(0, Number(template.level ?? 0) || 0);
  unit.upgrade1 = String(template.upgrade1 || "").trim();
  unit.upgrade2 = String(template.upgrade2 || "").trim();
}

async function animateUnitUpgrade(unit, onWhiteOut = null) {
  if (!unit) return;
  await animate(150, (t) => {
    state.unitUpgradeFx[unit.id] = clamp(t, 0, 1);
  });
  if (typeof onWhiteOut === "function") {
    onWhiteOut();
  }
  await animate(180, (t) => {
    state.unitUpgradeFx[unit.id] = clamp(1 - t, 0, 1);
  });
  delete state.unitUpgradeFx[unit.id];
}

async function tryUpgradeUnit(unit) {
  if (!unit || unit.hp <= 0) return false;
  if (getUnitLevel(unit) <= 0) return false;
  const candidates = getUpgradeCandidates(unit);
  if (!candidates.length) return false;
  const targetTemplate = candidates[Math.floor(Math.random() * candidates.length)];
  const fromPiece = unit.pieceName || unit.name;
  await animateUnitUpgrade(unit, () => {
    applyPieceTemplateToUnit(unit, targetTemplate, { keepDisplayName: true });
  });
  unit.hp = unit.maxHp = getTemplateMaxHp(targetTemplate);
  unit.statusEffects = [];
  unit.exp = 0;
  unit.hiddenUntilActed = hasFeature(unit, "隐身");
  log(`${unit.name}由${fromPiece}升级为${targetTemplate.name}，恢复全部生命并清除异常状态。`);
  return true;
}

async function grantUnitExp(unit, amount, reason = "") {
  if (!unit || unit.hp <= 0) return;
  const gain = Math.max(0, Math.floor(Number(amount) || 0));
  if (gain <= 0) return;
  unit.exp = Math.max(0, Math.floor(Number(unit.exp ?? 0) || 0) + gain);
  if (reason) {
    log(`${unit.name}${reason}，获得${gain}经验（当前${unit.exp}）。`);
  }
  const level = getUnitLevel(unit);
  if (level <= 0) return;
  const threshold = getNextLevelXpThreshold(level);
  if (threshold > 0 && unit.exp >= threshold) {
    await tryUpgradeUnit(unit);
  }
}

function createUnit(id, side, pieceName, x, y) {
  const template = getPieceTemplateByName(pieceName);
  if (!template) {
    throw new Error(`找不到棋子配置: ${pieceName}`);
  }
  const unitName = pickRandomNameByFaction(template.faction, template.name);
  const maxHp = getTemplateMaxHp(template);
  return {
    id,
    side,
    name: unitName,
    pieceName: template.name,
    faction: template.faction,
    hp: maxHp,
    maxHp,
    attackGrade: template.attackGrade,
    defenseGrade: template.defenseGrade,
    accuracyGrade: template.accuracyGrade,
    evasionGrade: template.evasionGrade,
    burstGrade: template.burstGrade,
    resistanceGrade: template.resistanceGrade,
    movement: template.movement,
    range: template.range,
    damageType: template.damageType,
    aptitude: { ...(template.aptitude || {}) },
    features: template.features,
    level: template.level,
    upgrade1: template.upgrade1,
    upgrade2: template.upgrade2,
    exp: 0,
    x,
    y,
    aiIntent: side === "enemy" ? "aggressive" : "aggressive",
    morale: Number(template.morale ?? 0),
    extraMorale: 0,
    killMoraleBonus: 0,
    killMoraleTurns: 0,
    statusEffects: [],
    featureFlags: {
      fakeDeathUsed: false,
      phaseGuardToken: "",
      opportunityToken: "",
      ambushToken: "",
      teleportReady: false,
      outflankReady: false,
    },
    hiddenUntilActed: hasFeature({ features: template.features }, "隐身"),
    lastMoveSteps: 0,
    actedLastTurn: false,
    actionTakenThisTurn: false,
    moveOnlyAction: false,
    movedThisTurn: false,
    acted: false,
  };
}

function createEditorUnit(side, pieceName, x, y, aiIntent = "aggressive") {
  const template = getPieceTemplateByName(pieceName);
  if (!template) {
    return null;
  }
  const unitName = pickRandomNameByFaction(template.faction, template.name);
  const maxHp = getTemplateMaxHp(template);
  return {
    id: `editor-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    side,
    name: unitName,
    pieceName: template.name,
    faction: template.faction,
    hp: maxHp,
    maxHp,
    attackGrade: template.attackGrade,
    defenseGrade: template.defenseGrade,
    accuracyGrade: template.accuracyGrade,
    evasionGrade: template.evasionGrade,
    burstGrade: template.burstGrade,
    resistanceGrade: template.resistanceGrade,
    movement: template.movement,
    range: template.range,
    damageType: template.damageType,
    aptitude: { ...(template.aptitude || {}) },
    features: template.features,
    level: template.level,
    upgrade1: template.upgrade1,
    upgrade2: template.upgrade2,
    exp: 0,
    x,
    y,
    aiIntent,
    morale: Number(template.morale ?? 0),
    extraMorale: 0,
    killMoraleBonus: 0,
    killMoraleTurns: 0,
    statusEffects: [],
    actedLastTurn: false,
    actionTakenThisTurn: false,
    moveOnlyAction: false,
    movedThisTurn: false,
    acted: false,
  };
}

function tryApplyKillMoraleBonus(unit) {
  if (!unit || unit.hp <= 0) return;
  if (Math.random() >= 0.25) return;
  unit.killMoraleBonus = Number(unit.killMoraleBonus ?? 0) + 1;
  unit.extraMorale = Number(unit.extraMorale ?? 0) + 1;
  unit.killMoraleTurns = 2;
  log(`${unit.name}击破敌军，士气提升+1（持续2回合）。`);
}

function tickKillMoraleBonusForSide(side) {
  for (const unit of state.units) {
    if (unit.hp <= 0 || unit.side !== side) continue;
    const turns = Number(unit.killMoraleTurns ?? 0);
    const bonus = Number(unit.killMoraleBonus ?? 0);
    if (turns <= 0 || bonus <= 0) continue;
    unit.killMoraleTurns = turns - 1;
    if (unit.killMoraleTurns <= 0) {
      unit.extraMorale = Number(unit.extraMorale ?? 0) - bonus;
      unit.killMoraleBonus = 0;
      unit.killMoraleTurns = 0;
      log(`${unit.name}的击破振奋效果结束。`);
    }
  }
}

function tickStatusEffectsForSide(side) {
  for (const unit of state.units) {
    if (unit.hp <= 0 || unit.side !== side) continue;
    const active = getUnitStatusList(unit);
    if (!active.length) continue;
    for (const status of active) {
      const parsedDot = parseDotFromDescription(status.description);
      const percent = Number(status.dotHpPercent ?? parsedDot.percent ?? 0);
      const flat = Number(status.dotHpFlat ?? parsedDot.flat ?? 0);
      let dotDamage = 0;
      if (percent > 0) {
        dotDamage = Math.max(1, Math.round((unit.maxHp * percent) / 100));
      } else if (flat > 0) {
        dotDamage = Math.max(1, Math.round(flat));
      }
      if (dotDamage > 0) {
        unit.hp = Math.max(0, unit.hp - dotDamage);
        log(`${unit.name}受到“${status.name}”影响，损失${dotDamage}生命。`);
      }
      status.remaining = Number(status.remaining ?? 0) - 1;
    }
    unit.statusEffects = active.filter((s) => Number(s.remaining ?? 0) > 0);
    if (unit.hp <= 0) {
      unit.hp = 0;
      log(`${unit.name}因异常状态倒下。`);
      continue;
    }
    for (const status of active) {
      if (Number(status.remaining ?? 0) <= 0) {
        log(`${unit.name}的“${status.name}”状态结束。`);
      }
    }
  }
}

function getMoraleEffectConfig(value) {
  const table = {
    3: {
      accuracyRateBonusPct: 0,
      evasionRateBonusPct: 40,
      damageRateBonusPct: 25,
      guaranteedHit: true,
      mustBeHit: false,
      cannotAct: false,
      description: "攻击必定命中，闪避率+40%，伤害+25%",
    },
    2: {
      accuracyRateBonusPct: 40,
      evasionRateBonusPct: 40,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: false,
      cannotAct: false,
      description: "命中率、闪避率+40%",
    },
    1: {
      accuracyRateBonusPct: 20,
      evasionRateBonusPct: 20,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: false,
      cannotAct: false,
      description: "命中率、闪避率+20%",
    },
    0: {
      accuracyRateBonusPct: 0,
      evasionRateBonusPct: 0,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: false,
      cannotAct: false,
      description: "无Buff",
    },
    "-1": {
      accuracyRateBonusPct: -20,
      evasionRateBonusPct: -20,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: false,
      cannotAct: false,
      description: "命中率、闪避率-20%",
    },
    "-2": {
      accuracyRateBonusPct: -40,
      evasionRateBonusPct: -40,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: false,
      cannotAct: false,
      description: "命中率、闪避率-40%",
    },
    "-3": {
      accuracyRateBonusPct: 0,
      evasionRateBonusPct: 0,
      damageRateBonusPct: 0,
      guaranteedHit: false,
      mustBeHit: true,
      cannotAct: true,
      description: "无法行动，受到攻击必定命中",
    },
  };
  return table[value] || table[0];
}

function getHostileAround(unit) {
  const around = {
    left: false,
    right: false,
    up: false,
    down: false,
  };
  const directions = [
    { key: "left", x: unit.x - 1, y: unit.y },
    { key: "right", x: unit.x + 1, y: unit.y },
    { key: "up", x: unit.x, y: unit.y - 1 },
    { key: "down", x: unit.x, y: unit.y + 1 },
  ];
  for (const d of directions) {
    if (!isInside(d.x, d.y)) continue;
    const neighbor = getUnitAtCurrentMode(d.x, d.y);
    around[d.key] = !!(neighbor && neighbor.hp > 0 && isHostileSides(unit.side, neighbor.side));
  }
  return around;
}

function getMoralePenaltyFromPosition(unit) {
  const around = getHostileAround(unit);
  const isSurrounded = around.left && around.right && around.up && around.down;
  if (hasFeature(unit, "奋战") && (isSurrounded || (around.left && around.right) || (around.up && around.down))) {
    return 0;
  }
  if (isSurrounded) return -2;
  const isFlanked = (around.left && around.right) || (around.up && around.down);
  if (isFlanked) return -1;
  return 0;
}

function getMoraleSnapshot(unit) {
  const baseMorale = Number(unit.morale ?? 0);
  const extraMorale = Number(unit.extraMorale ?? 0);
  const positionPenalty = getMoralePenaltyFromPosition(unit);
  const value = clamp(baseMorale + extraMorale + positionPenalty, -3, 3);
  const effect = getMoraleEffectConfig(value);
  return {
    value,
    accuracyRateBonusPct: effect.accuracyRateBonusPct,
    evasionRateBonusPct: effect.evasionRateBonusPct,
    damageRateBonusPct: effect.damageRateBonusPct,
    guaranteedHit: effect.guaranteedHit,
    cannotAct: effect.cannotAct,
    mustBeHit: effect.mustBeHit,
    description: effect.description,
  };
}

function refreshUnitMoraleForList(units) {
  for (const unit of units) {
    if (!unit || typeof unit.hp !== "number" || unit.hp <= 0) continue;
    const snapshot = getMoraleSnapshot(unit);
    unit.currentMorale = snapshot.value;
    unit.currentMoraleAtkDefBonus = 0;
  }
}

function refreshAllUnitMorale() {
  if (state.uiMode === "editor") {
    refreshUnitMoraleForList(state.editor.units);
    return;
  }
  refreshUnitMoraleForList(state.units);
}

function getSpriteFolderBySide(side) {
  if (side === "enemy") return "enemy";
  if (side === "friend") return "ally";
  return "player";
}

function getSpritePath(unit) {
  const pieceName = unit?.pieceName || unit?.name || "未知单位";
  return `./assets/pieces/${getSpriteFolderBySide(unit.side)}/${pieceName}.png`;
}

function loadSprite(path) {
  if (spriteCache.has(path)) return spriteCache.get(path);
  const img = new Image();
  img.src = path;
  img.onload = () => render();
  spriteCache.set(path, img);
  return img;
}

function getTerrainSprite(name) {
  if (terrainSpriteCache.has(name)) return terrainSpriteCache.get(name);
  const cfg = getTerrainConfigByName(name);
  if (!cfg) return null;
  if (name === "平原") {
    terrainSpriteCache.set(name, null);
    return null;
  }
  const terrainCanvas = document.createElement("canvas");
  terrainCanvas.width = TILE_SIZE;
  terrainCanvas.height = TILE_SIZE;
  const tctx = terrainCanvas.getContext("2d");
  if (name === "海洋") {
    tctx.fillStyle = cfg.color || "#2b5f9a";
    tctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
  } else if (name === "高山") {
    tctx.strokeStyle = "rgba(0, 0, 0, 0.82)";
    tctx.lineWidth = 3;
    for (let i = -TILE_SIZE; i < TILE_SIZE * 2; i += 10) {
      tctx.beginPath();
      tctx.moveTo(i, 0);
      tctx.lineTo(i + TILE_SIZE, TILE_SIZE);
      tctx.stroke();
    }
  } else if (isObstacleTerrainName(name)) {
    tctx.strokeStyle = "rgba(248, 251, 255, 0.95)";
    tctx.lineWidth = name === "重型障碍" ? 7 : 5;
    tctx.beginPath();
    const margin = name === "重型障碍" ? 12 : 14;
    tctx.moveTo(margin, margin);
    tctx.lineTo(TILE_SIZE - margin, TILE_SIZE - margin);
    tctx.moveTo(TILE_SIZE - margin, margin);
    tctx.lineTo(margin, TILE_SIZE - margin);
    tctx.stroke();
  } else {
    tctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    tctx.beginPath();
    tctx.arc(TILE_SIZE / 2, TILE_SIZE / 2, 14, 0, Math.PI * 2);
    tctx.fill();
    tctx.fillStyle = "#ffffff";
    tctx.font = "bold 14px sans-serif";
    tctx.textAlign = "center";
    tctx.textBaseline = "middle";
    tctx.fillText(cfg.icon || String(name).slice(0, 1), TILE_SIZE / 2, TILE_SIZE / 2);
  }
  terrainSpriteCache.set(name, terrainCanvas);
  return terrainCanvas;
}

function getMovableCells(unit) {
  if (getStatusModifier(unit).cannotMove) return [];
  const result = [];
  const maxCost = getEffectiveMovement(unit);
  const startKey = keyOf(unit.x, unit.y);
  const bestCost = new Map([[startKey, 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const node = queue.shift();
    const nodeKey = keyOf(node.x, node.y);
    const knownCost = bestCost.get(nodeKey);
    if (knownCost !== node.cost) continue;
    const standingUnit = getUnitAt(node.x, node.y);
    const canStopHere = !standingUnit || standingUnit.id === unit.id;
    if (node.cost > 0 && canStopHere) result.push({ x: node.x, y: node.y });
    if (node.cost >= maxCost) continue;
    if (node.cost > 0 && isEnemyZocCell(unit, node.x, node.y)) continue;

    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = node.x + dx;
      const ny = node.y + dy;
      if (!isInside(nx, ny)) continue;
      const nk = keyOf(nx, ny);
      const blocker = getUnitAt(nx, ny);
      if (blocker && blocker.id !== unit.id && isHostileSides(unit.side, blocker.side)) continue;
      const stepCost = getTerrainMoveCostForUnit(unit, nx, ny, "battle");
      if (stepCost < 0) continue;
      const isAdjacentFromStart = nodeKey === startKey && Math.abs(nx - unit.x) + Math.abs(ny - unit.y) === 1;
      const nextCost = node.cost + stepCost;
      const allowTerrainEntryOverride =
        isAdjacentFromStart && isTerrainEntryOverrideCell(nx, ny, "battle") && nextCost > maxCost;
      const effectiveCost = allowTerrainEntryOverride && nextCost > maxCost ? maxCost : nextCost;
      if (effectiveCost > maxCost) continue;
      if (!bestCost.has(nk) || effectiveCost < bestCost.get(nk)) {
        bestCost.set(nk, effectiveCost);
        queue.push({ x: nx, y: ny, cost: effectiveCost });
      }
    }
  }
  const merged = [...result];
  for (const cell of getTeleportCellsForUnit(unit)) {
    if (!hasCell(merged, cell.x, cell.y)) {
      merged.push(cell);
    }
  }
  return merged;
}

function getAttackRangeCells(unit) {
  const offsets = getAttackOffsets(unit.range ?? 1);
  const result = [];
  for (const { dx, dy } of offsets) {
    const nx = unit.x + dx;
    const ny = unit.y + dy;
    if (isInside(nx, ny)) {
      result.push({ x: nx, y: ny });
    }
  }
  return result;
}

function getCellsThatCanAttackTarget(attacker, target) {
  const offsets = getAttackOffsets(attacker.range ?? 1);
  const result = [];
  for (const { dx, dy } of offsets) {
    const x = target.x + dx;
    const y = target.y + dy;
    if (isInside(x, y)) {
      result.push({ x, y });
    }
  }
  return result;
}

function getAdjacentEnemies(unit) {
  return getAttackRangeCells(unit)
    .map((cell) => getUnitAt(cell.x, cell.y))
    .filter((u) => u && canUnitAttackTarget(unit, u));
}

function isEnemyZocCell(unit, x, y) {
  if (canIgnoreEnemyZoc(unit)) return false;
  return getAttackRangeCells({ x, y, range: 1 })
    .map((cell) => getUnitAt(cell.x, cell.y))
    .some((u) => u && isHostileSides(unit.side, u.side) && u.hp > 0);
}

function trimPathByEnemyZoc(path, movingUnit) {
  if (!path || path.length <= 1) {
    return path;
  }
  const trimmed = [path[0]];
  for (let i = 1; i < path.length; i += 1) {
    const step = path[i];
    trimmed.push(step);
    if (isEnemyZocCell(movingUnit, step.x, step.y)) {
      break;
    }
  }
  return trimmed;
}

function trimPathByMoveBudget(path, movingUnit) {
  if (!path || path.length <= 1) return path;
  const maxCost = getEffectiveMovement(movingUnit);
  const trimmed = [path[0]];
  let consumed = 0;
  const start = path[0];
  for (let i = 1; i < path.length; i += 1) {
    const step = path[i];
    const stepCost = getTerrainMoveCostForUnit(movingUnit, step.x, step.y, "battle");
    if (stepCost < 0) break;
    const isFirstStep = i === 1;
    const allowTerrainEntryOverride =
      isFirstStep &&
      start?.x === movingUnit.x &&
      start?.y === movingUnit.y &&
      Math.abs(step.x - start.x) + Math.abs(step.y - start.y) === 1 &&
      isTerrainEntryOverrideCell(step.x, step.y, "battle") &&
      consumed + stepCost > maxCost;
    if (consumed + stepCost > maxCost) {
      if (allowTerrainEntryOverride) {
        trimmed.push(step);
      }
      break;
    }
    consumed += stepCost;
    trimmed.push(step);
    if (isEnemyZocCell(movingUnit, step.x, step.y)) break;
  }
  return trimmed;
}

function hasCell(cells, x, y) {
  return cells.some((c) => c.x === x && c.y === y);
}

function findPath(startX, startY, endX, endY, movingUnitId = null) {
  const movingUnit = typeof movingUnitId === "string" ? getUnitById(movingUnitId) : movingUnitId;
  if (!movingUnit) {
    return null;
  }
  const startKey = keyOf(startX, startY);
  const endKey = keyOf(endX, endY);
  const bestCost = new Map([[startKey, 0]]);
  const parent = new Map();
  const queue = [{ x: startX, y: startY, cost: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const curKey = keyOf(cur.x, cur.y);
    const knownCost = bestCost.get(curKey);
    if (knownCost !== cur.cost) continue;
    if (curKey === endKey) break;
    if (curKey !== startKey && isEnemyZocCell(movingUnit, cur.x, cur.y)) continue;

    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!isInside(nx, ny)) continue;
      const nk = keyOf(nx, ny);
      const blocker = getUnitAt(nx, ny);
      const isEnd = nk === endKey;
      if (blocker && blocker.id !== movingUnit.id && isHostileSides(movingUnit.side, blocker.side)) continue;
      if (isEnd && blocker && blocker.id !== movingUnit.id) continue;
      const stepCost = getTerrainMoveCostForUnit(movingUnit, nx, ny, "battle");
      if (stepCost < 0) continue;
      const nextCost = cur.cost + stepCost;
      if (!bestCost.has(nk) || nextCost < bestCost.get(nk)) {
        bestCost.set(nk, nextCost);
        parent.set(nk, curKey);
        queue.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }

  if (!bestCost.has(endKey)) return null;
  const reversePath = [{ x: endX, y: endY }];
  let walk = endKey;
  while (walk !== startKey) {
    const p = parent.get(walk);
    if (!p) return null;
    const [px, py] = p.split(",").map(Number);
    reversePath.push({ x: px, y: py });
    walk = p;
  }
  reversePath.reverse();
  return reversePath;
}

async function animate(duration, onFrame) {
  return new Promise((resolve) => {
    const start = performance.now();
    function frame(now) {
      const t = clamp((now - start) / duration, 0, 1);
      onFrame(t);
      render();
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

async function animateTeleportMove(unit, to) {
  if (!unit || !to) return;
  await animate(80, (t) => {
    setUnitVisibility(unit.id, 1);
    setUnitTeleportFlash(unit.id, t);
    setUnitOffset(unit.id, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
  });
  await animate(120, (t) => {
    setUnitVisibility(unit.id, 1 - t);
    setUnitTeleportFlash(unit.id, 1);
    setUnitOffset(unit.id, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  });
  clearUnitOffset(unit.id);
  setUnitVisibility(unit.id, 0);
  unit.x = to.x;
  unit.y = to.y;
  await animate(160, (t) => {
    setUnitVisibility(unit.id, t);
    setUnitTeleportFlash(unit.id, 1 - t);
  });
  clearUnitVisibility(unit.id);
  clearUnitTeleportFlash(unit.id);
}

async function animateMoveAlongPath(unit, path) {
  if (!path || path.length <= 1) return;
  const teleportCells = getTeleportCellsForUnit(unit);
  const isTeleportPath =
    path.length === 2 &&
    path[0]?.x === unit.x &&
    path[0]?.y === unit.y &&
    hasCell(teleportCells, path[1].x, path[1].y);
  let movedSteps = 0;
  for (let i = 1; i < path.length; i += 1) {
    const from = { x: unit.x, y: unit.y };
    const to = path[i];
    const blocker = getUnitAt(to.x, to.y);
    const isLastStep = i === path.length - 1;
    if (
      blocker &&
      blocker.id !== unit.id &&
      blocker.hp > 0 &&
      (isHostileSides(unit.side, blocker.side) || isLastStep)
    ) {
      break;
    }
    const stepDistance = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
    if (isTeleportPath || stepDistance > 1) {
      await animateTeleportMove(unit, to);
    } else {
      await animate(120, (t) => {
        const ox = (to.x - from.x) * TILE_SIZE * t;
        const oy = (to.y - from.y) * TILE_SIZE * t;
        setUnitOffset(unit.id, ox, oy);
      });
      unit.x = to.x;
      unit.y = to.y;
    }
    movedSteps += 1;
    clearUnitOffset(unit.id);
    if (hasFeature(unit, "隐身")) {
      unit.hiddenUntilActed = false;
    }
    unit.featureFlags = unit.featureFlags || {};
    unit.featureFlags.teleportReady = false;
    await triggerAmbushAttacksAgainst(unit, from);
    if (unit.hp <= 0 || state.gameOver) break;
    await triggerOpportunityAttacksAgainst(unit);
    if (unit.hp <= 0 || state.gameOver) break;
  }
  unit.lastMoveSteps = movedSteps;
  if (movedSteps > 0) {
    unit.actionTakenThisTurn = true;
  }
}

async function animateAttackLunge(attacker, defender) {
  const dx = defender.x - attacker.x;
  const dy = defender.y - attacker.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const distance = 16;

  await animate(100, (t) => {
    setUnitOffset(attacker.id, ux * distance * t, uy * distance * t);
  });
  await animate(100, (t) => {
    setUnitOffset(attacker.id, ux * distance * (1 - t), uy * distance * (1 - t));
  });
  clearUnitOffset(attacker.id);
}

function getHostileReactionUnits(targetUnit) {
  return state.units.filter((u) => u.hp > 0 && isHostileSides(u.side, targetUnit.side));
}

async function triggerOpportunityAttacksAgainst(targetUnit) {
  const token = getCurrentTurnToken();
  const reactors = getHostileReactionUnits(targetUnit).filter((reactor) => {
    if (!hasFeature(reactor, "借机")) return false;
    if (reactor.featureFlags?.opportunityToken === token) return false;
    if (getUnitActionBlockReason(reactor)) return false;
    return (
      Math.abs(reactor.x - targetUnit.x) + Math.abs(reactor.y - targetUnit.y) === 1 &&
      hasCell(getAttackRangeCells(reactor), targetUnit.x, targetUnit.y) &&
      canUnitAttackTarget(reactor, targetUnit)
    );
  });
  for (const reactor of reactors) {
    reactor.featureFlags = reactor.featureFlags || {};
    reactor.featureFlags.opportunityToken = token;
    log(`${reactor.name}触发“借机”，对${targetUnit.name}发动攻击。`);
    await performAttackWithCounter(reactor, targetUnit, false, true);
    if (targetUnit.hp <= 0 || state.gameOver) break;
  }
}

async function triggerAmbushAttacksAgainst(targetUnit, fromCell) {
  const token = getCurrentTurnToken();
  const reactors = getHostileReactionUnits(targetUnit).filter((reactor) => {
    if (!hasFeature(reactor, "伏击")) return false;
    if (reactor.featureFlags?.ambushToken === token) return false;
    if (reactor.actedLastTurn) return false;
    if (getUnitActionBlockReason(reactor)) return false;
    if (!hasCell(getAttackRangeCells(reactor), targetUnit.x, targetUnit.y)) return false;
    if (fromCell && hasCell(getAttackRangeCells(reactor), fromCell.x, fromCell.y)) return false;
    return canUnitAttackTarget(reactor, targetUnit);
  });
  for (const reactor of reactors) {
    reactor.featureFlags = reactor.featureFlags || {};
    reactor.featureFlags.ambushToken = token;
    log(`${reactor.name}触发“伏击”，对进入射程的${targetUnit.name}发动攻击。`);
    await performAttackWithCounter(reactor, targetUnit, false, true);
    if (targetUnit.hp <= 0 || state.gameOver) break;
  }
}

async function triggerPursuitAttacks(attacker) {
  if (!attacker || attacker.hp <= 0 || !hasFeature(attacker, "追击")) return;
  while (true) {
    const inRangeHostiles = getAttackRangeCells(attacker)
      .map((cell) => getUnitAt(cell.x, cell.y))
      .filter((u) => u && u.hp > 0 && canUnitAttackTarget(attacker, u));
    const forcedTargets = getForcedTauntTargets(attacker, inRangeHostiles);
    const nextTarget = getWeakestTarget(forcedTargets);
    if (!nextTarget) break;
    log(`${attacker.name}触发“追击”，自动攻击${nextTarget.name}。`);
    const beforeHp = nextTarget.hp;
    await attackUnit(attacker, nextTarget, { noCounter: true, attackLabel: "追击" });
    if (state.gameOver || attacker.hp <= 0) break;
    if (nextTarget.hp > 0 || beforeHp <= 0) break;
  }
}

function healUnit(unit, amount, reason = "") {
  if (!unit || unit.hp <= 0) return 0;
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (value <= 0) return 0;
  const before = unit.hp;
  unit.hp = Math.min(unit.maxHp, unit.hp + value);
  const healed = unit.hp - before;
  if (healed > 0 && reason) {
    log(`${unit.name}${reason}，恢复${healed}生命。`);
  }
  return healed;
}

function isSeaCell(x, y, mode = "battle") {
  return String(getTerrainAt(x, y, mode)?.name || "") === "海洋";
}

function isPassableCellForUnit(unit, x, y, mode = "battle") {
  if (!isInside(x, y)) return false;
  const blocker = getUnitAt(x, y);
  if (blocker && blocker.id !== unit.id && blocker.hp > 0) return false;
  const cost = getTerrainMoveCostForUnit(unit, x, y, mode);
  return cost >= 0;
}

function isUnitFlankedBySide(target, side) {
  const unitLeft = getUnitAt(target.x - 1, target.y);
  const unitRight = getUnitAt(target.x + 1, target.y);
  const unitUp = getUnitAt(target.x, target.y - 1);
  const unitDown = getUnitAt(target.x, target.y + 1);
  const lr = unitLeft && unitRight && unitLeft.hp > 0 && unitRight.hp > 0 && unitLeft.side === side && unitRight.side === side;
  const ud = unitUp && unitDown && unitUp.hp > 0 && unitDown.hp > 0 && unitUp.side === side && unitDown.side === side;
  return Boolean(lr || ud);
}

function hasAdjacentGuardAlly(target) {
  return getAdjacentCells(target)
    .map((cell) => getUnitAt(cell.x, cell.y))
    .some((unit) => unit && unit.hp > 0 && unit.id !== target.id && areAlliedSides(unit.side, target.side) && hasFeature(unit, "守护"));
}

function getPushBackCell(attacker, defender) {
  const dx = clamp(defender.x - attacker.x, -1, 1);
  const dy = clamp(defender.y - attacker.y, -1, 1);
  return { x: defender.x + dx, y: defender.y + dy };
}

function triggerKillFeatureEffects(attacker, defeatedUnit) {
  if (!attacker || !defeatedUnit) return;
  if (typeof featureEngine.triggerOnKill === "function") {
    featureEngine.triggerOnKill(attacker, defeatedUnit, { state, getUnitAt, getAdjacentCells });
  }
  if (hasFeature(attacker, "连战")) {
    attacker.extraMorale = Number(attacker.extraMorale ?? 0) + 1;
    log(`${attacker.name}触发“连战”，士气+1。`);
  } else {
    tryApplyKillMoraleBonus(attacker);
  }
  if (hasFeature(attacker, "食腐")) {
    healUnit(attacker, Math.round(attacker.maxHp * 0.25), "触发“食腐”");
  }
  if (hasFeature(attacker, "招募") && areAlliedSides(attacker.side, "ally")) {
    const defeatedLevel = Math.max(0, Number(defeatedUnit.level ?? 0) || 0);
    if (defeatedLevel === 1) {
      const recruitResult = tryAddUnitToCampaignRoster(defeatedUnit.pieceName || defeatedUnit.name, defeatedUnit.name);
      if (recruitResult.ok) {
        log(`触发“招募”：${defeatedUnit.name}已加入战役单位列表（槽位${recruitResult.slotIndex + 1}）。`);
      } else if (recruitResult.reason === "full") {
        log("触发“招募”：单位列表已满，无法加入。");
      } else {
        log("触发“招募”：该单位无法加入列表。");
      }
    } else {
      log(`触发“招募”失败：${defeatedUnit.name}为${defeatedLevel}级，仅可招募1级单位。`);
    }
  }
  const spawnName = hasFeature(attacker, "瘟疫") ? "行尸" : "";
  if (!spawnName) return;
  if (getUnitAt(defeatedUnit.x, defeatedUnit.y)) return;
  try {
    const spawned = createUnit(`spawn-${Date.now()}-${Math.random().toString(16).slice(2)}`, attacker.side, spawnName, defeatedUnit.x, defeatedUnit.y);
    spawned.aiIntent = attacker.side === "enemy" ? "aggressive" : spawned.aiIntent;
    state.units.push(spawned);
    log(`${attacker.name}触发“${hasFeature(attacker, "瘟疫") ? "瘟疫" : "招募"}”，在(${defeatedUnit.x}, ${defeatedUnit.y})召唤${spawned.name}。`);
  } catch (error) {
    log(`特性召唤失败：${error.message}`);
  }
}

function applyStartTurnFeatureEffects(side) {
  const units = state.units.filter((u) => u.hp > 0 && u.side === side);
  for (const unit of units) {
    if (typeof featureEngine.triggerOnTurnStart === "function") {
      featureEngine.triggerOnTurnStart(unit, { state, getUnitAt, getAdjacentCells });
    }
    unit.featureFlags = unit.featureFlags || {};
    unit.featureFlags.teleportReady = hasFeature(unit, "传送") && Number(state.round ?? 1) > 1 && !unit.actedLastTurn;
    if (hasFeature(unit, "自愈")) {
      healUnit(unit, Math.round(unit.maxHp * 0.2), "触发“自愈”");
    }
    if (hasFeature(unit, "治疗")) {
      const allies = getAdjacentCells(unit)
        .map((cell) => getUnitAt(cell.x, cell.y))
        .filter((ally) => ally && ally.hp > 0 && areAlliedSides(ally.side, unit.side));
      for (const ally of allies) {
        healUnit(ally, Math.round(ally.maxHp * 0.15), `受到${unit.name}“治疗”`);
      }
    }
    if (hasFeature(unit, "恢复")) {
      const allies = getAdjacentCells(unit)
        .map((cell) => getUnitAt(cell.x, cell.y))
        .filter((ally) => ally && ally.hp > 0 && areAlliedSides(ally.side, unit.side));
      for (const ally of allies) {
        const before = getUnitStatusList(ally).length;
        ally.statusEffects = [];
        if (before > 0) {
          log(`${unit.name}触发“恢复”，移除了${ally.name}的异常状态。`);
        }
      }
    }
    if (hasFeature(unit, "鼓舞")) {
      const allies = getAdjacentCells(unit)
        .map((cell) => getUnitAt(cell.x, cell.y))
        .filter((ally) => ally && ally.hp > 0 && areAlliedSides(ally.side, unit.side) && ally.id !== unit.id);
      for (const ally of allies) {
        if (Math.random() < 0.25) {
          ally.extraMorale = Number(ally.extraMorale ?? 0) + 1;
          log(`${unit.name}触发“鼓舞”，${ally.name}士气+1。`);
        }
      }
    }
    if (hasFeature(unit, "隐身") && !unit.actedLastTurn && !unit.hiddenUntilActed) {
      unit.hiddenUntilActed = true;
      log(`${unit.name}触发“隐身”，本回合不可作为攻击目标。`);
    }
  }
}

async function attackUnit(attacker, defender, options = {}) {
  const hitRateDelta = Number(options.hitRateDelta ?? 0);
  const attackLabel = String(options.attackLabel || "");
  const noCounter = Boolean(options.noCounter);
  const canGainAttackExp = isHostileSides(attacker?.side, defender?.side);
  attacker.actionTakenThisTurn = true;
  if (hasFeature(attacker, "隐身")) {
    attacker.hiddenUntilActed = false;
  }
  attacker.featureFlags = attacker.featureFlags || {};
  attacker.featureFlags.teleportReady = false;
  if (typeof featureEngine.triggerOnBeforeAttacked === "function") {
    featureEngine.triggerOnBeforeAttacked(defender, attacker, { state, getUnitAt, getAdjacentCells });
  }
  await animateAttackLunge(attacker, defender);

  const attackerStats = getUnitCombatStats(attacker, "battle");
  const defenderStats = getUnitCombatStats(defender, "battle");
  const defenderTerrain = getTerrainConfigAt(defender.x, defender.y, "battle");
  const ignoredTerrainEvasion = hasFeature(attacker, "精准") ? Number(defenderTerrain?.defence_bonus ?? 0) : 0;
  const effectiveEvasion = Math.max(0, defenderStats.evasion - ignoredTerrainEvasion);
  const extraNoCounterHit = noCounter && hasFeature(attacker, "稳定") ? 25 : 0;
  const rawHitRate = 70 + attackerStats.accuracy - effectiveEvasion + hitRateDelta + extraNoCounterHit;
  const hitRate = clamp(rawHitRate, 5, 98);
  const guaranteedHit = attackerStats.morale.guaranteedHit || defenderStats.morale.mustBeHit;
  const hitRoll = Math.random() * 100;
  if (!guaranteedHit && hitRoll >= hitRate) {
    await animateDamageFloat(defender, "miss", "miss");
    log(
      `${attacker.side === "ally" ? "我方" : "敌方"}${attacker.name}攻击未命中（命中率${hitRate}% = 70+${Math.round(
        attackerStats.accuracy
      )}-${Math.round(defenderStats.evasion)}${hitRateDelta ? `${hitRateDelta >= 0 ? "+" : ""}${hitRateDelta}` : ""}${
        attackLabel ? `，${attackLabel}` : ""
      }）。`
    );
    if (canGainAttackExp) {
      await grantUnitExp(attacker, 1, "攻击命中/未命中判定后");
    }
    return { rawHitRate, hit: false };
  }

  if (hasFeature(defender, "无形") && isHostileSides(attacker.side, defender.side) && state.currentSide === attacker.side) {
    defender.featureFlags = defender.featureFlags || {};
    const token = getCurrentTurnToken();
    if (defender.featureFlags.phaseGuardToken !== token) {
      defender.featureFlags.phaseGuardToken = token;
      await animateDamageFloat(defender, "block", "block");
      log(`${defender.name}触发“无形”，免疫本回合首次受击。`);
      return { rawHitRate, hit: true };
    }
  }

  const attackerDamageType = normalizeDamageType(attacker.damageType);
  const aptitudeLevel = getUnitAptitudeLevel(defender, attackerDamageType);
  const critRateScaleByAptitude = aptitudeLevel >= 2 ? 0 : aptitudeLevel >= 1 ? 0.5 : 1;
  const critRate = clamp((attackerStats.critRate - defenderStats.critAvoid) * critRateScaleByAptitude, 0, 60);
  const isCritical = Math.random() * 100 < critRate;
  const baseDamage = Math.max(0, attackerStats.attackPower * (1 - defenderStats.defenseReduce / 100));
  const damageFactor = 0.8 + Math.random() * 0.4;
  const moraleDamageFactor = 1 + attackerStats.morale.damageRateBonusPct / 100;
  const earlyRoundFactor = hasFeature(attacker, "先发") && Number(state.round ?? 1) <= 3 ? 1.25 : 1;
  const chargeFactor = hasFeature(attacker, "冲锋") ? 1 + Math.max(0, Number(attacker.lastMoveSteps ?? 0)) * 0.05 : 1;
  const noCounterDamageFactor = noCounter && hasFeature(attacker, "欺凌") ? 1.15 : 1;
  const executeFactor = hasFeature(attacker, "处决") && getHealthRatio(defender) <= 0.5 ? 1.5 : 1;
  const backstabFactor = hasFeature(attacker, "背刺") && isUnitFlankedBySide(defender, attacker.side) ? 1.2 : 1;
  let breakThroughFactor = 1;
  if (hasFeature(attacker, "突破")) {
    const pushCell = getPushBackCell(attacker, defender);
    if (!isPassableCellForUnit(defender, pushCell.x, pushCell.y, "battle")) {
      breakThroughFactor = 1.25;
    }
  }
  const aptitudeDamageFactor = getAptitudeMultiplier(aptitudeLevel);
  const guardDamageFactor = hasAdjacentGuardAlly(defender) ? 0.8 : 1;
  const statusDamageTakenFactor = Number(defenderStats.status?.damageTakenMul ?? 1);
  const rolledDamage = Math.max(
    0,
    Math.round(
      baseDamage *
        damageFactor *
        moraleDamageFactor *
        earlyRoundFactor *
        chargeFactor *
        noCounterDamageFactor *
        executeFactor *
        backstabFactor *
        breakThroughFactor *
        aptitudeDamageFactor *
        guardDamageFactor *
        statusDamageTakenFactor
    )
  );
  const finalDamage = isCritical ? rolledDamage * 2 : rolledDamage;
  const visualDamageFactor =
    damageFactor *
    moraleDamageFactor *
    earlyRoundFactor *
    chargeFactor *
    noCounterDamageFactor *
    executeFactor *
    backstabFactor *
    breakThroughFactor *
    aptitudeDamageFactor *
    guardDamageFactor *
    statusDamageTakenFactor;
  const damageTone = visualDamageFactor < 0.9 ? "low" : visualDamageFactor > 1.1 ? "high" : "mid";
  if (finalDamage <= 0) {
    await animateDamageFloat(defender, "block", "block");
    log(
      `${attacker.name}命中${defender.name}，但未造成伤害（攻击${Math.round(attackerStats.attackPower)}，减伤${Math.round(
        defenderStats.defenseReduce
      )}%）。`
    );
    if (canGainAttackExp) {
      await grantUnitExp(attacker, 1, "攻击命中/格挡后");
    }
    return { rawHitRate, hit: true };
  }

  defender.hp -= finalDamage;
  if (hasFeature(attacker, "吸血") && finalDamage > 0) {
    healUnit(attacker, Math.round(finalDamage * 0.5), "触发“吸血”");
  }
  if (hasFeature(attacker, "突破") && defender.hp > 0) {
    const pushCell = getPushBackCell(attacker, defender);
    if (isPassableCellForUnit(defender, pushCell.x, pushCell.y, "battle")) {
      defender.x = pushCell.x;
      defender.y = pushCell.y;
      log(`${attacker.name}触发“突破”，将${defender.name}击退到(${pushCell.x}, ${pushCell.y})。`);
    }
  }
  if (isCritical) {
    log(
      `${attacker.name}触发暴击，命中${defender.name}造成${finalDamage}伤害（基础${Math.round(baseDamage)}x${damageFactor.toFixed(
        2
      )}${attackerStats.morale.damageRateBonusPct > 0 ? `x${moraleDamageFactor.toFixed(2)}` : ""}x${aptitudeDamageFactor.toFixed(
        2
      )}(${attackerDamageType}/${getAptitudeLabel(aptitudeLevel)})x2，暴击率${Math.round(critRate)}%）。`
    );
  } else {
    log(
      `${attacker.name}命中${defender.name}，造成${finalDamage}伤害（基础${Math.round(baseDamage)}x${damageFactor.toFixed(2)}${
        attackerStats.morale.damageRateBonusPct > 0 ? `x${moraleDamageFactor.toFixed(2)}` : ""
      }x${aptitudeDamageFactor.toFixed(2)}(${attackerDamageType}/${getAptitudeLabel(aptitudeLevel)})）。`
    );
  }
  if (isCritical) {
    await animateDamageFloat(defender, "crit", `crit-${damageTone}`, 420);
    await animateDamageFloat(defender, `${finalDamage}`, `crit-${damageTone}`);
  } else {
    await animateDamageFloat(defender, `${finalDamage}`, `hit-${damageTone}`);
  }
  if (isCritical && defender.hp > 0) {
    const statusToApply = getStatusByDamageType(attackerDamageType);
    if (statusToApply) {
      addStatusToUnit(defender, statusToApply);
      log(`${defender.name}陷入“${statusToApply.name}”状态（持续${statusToApply.time}回合）。`);
    }
  }

  const isLethal = defender.hp <= 0;
  if (isLethal && hasFeature(defender, "假死")) {
    const flags = defender.featureFlags || (defender.featureFlags = {});
    if (!flags.fakeDeathUsed) {
      flags.fakeDeathUsed = true;
      defender.hp = 1;
      log(`${defender.name}触发“假死”，保留1点生命（本场仅一次）。`);
    }
  }

  if (defender.hp <= 0) {
    const defeatedLevel = getUnitLevel(defender);
    const defeatedSnapshot = {
      x: defender.x,
      y: defender.y,
      name: defender.name,
      pieceName: defender.pieceName || defender.name,
      level: defeatedLevel,
    };
    defender.hp = 0;
    log(`${defender.name}被击败并移除。`);
    if (defender.side === "enemy" && areAlliedSides(attacker.side, "ally")) {
      state.campaign.gold = Math.max(0, Math.floor(Number(state.campaign.gold ?? 0) || 0) + 1);
      log(`获得1金币（当前金币：${state.campaign.gold}）。`);
    }
    if (canGainAttackExp) {
      await grantUnitExp(attacker, getKillXpByLevel(defeatedLevel), `击杀${defender.name}`);
    }
    triggerKillFeatureEffects(attacker, defeatedSnapshot);
    await triggerPursuitAttacks(attacker);
  }
  if (canGainAttackExp) {
    await grantUnitExp(attacker, 1, "攻击后");
  }
  attacker.lastMoveSteps = 0;
  return { rawHitRate, hit: true };
}

async function attackObstacle(attacker, obstacle) {
  if (!attacker || !obstacle || attacker.hp <= 0) return;
  if (!hasCell(getAttackRangeCells(attacker), obstacle.x, obstacle.y)) {
    log("障碍不在攻击范围内。");
    return;
  }
  await animateAttackLunge(attacker, obstacle);
  attacker.actionTakenThisTurn = true;
  const attackerStats = getUnitCombatStats(attacker, "battle");
  const damageFactor = 0.8 + Math.random() * 0.4;
  const moraleDamageFactor = 1 + attackerStats.morale.damageRateBonusPct / 100;
  const siegeFactor = hasFeature(attacker, "攻城") ? 1.5 : 1;
  const damage = Math.max(1, Math.round(attackerStats.attackPower * damageFactor * moraleDamageFactor * siegeFactor));
  const key = obstacleKey(obstacle.x, obstacle.y);
  const currentHp = Number(state.obstacleHpMap.get(key) ?? obstacle.hp);
  const nextHp = Math.max(0, currentHp - damage);
  state.obstacleHpMap.set(key, nextHp);
  const damageTone = damageFactor < 0.9 ? "low" : damageFactor > 1.1 ? "high" : "mid";
  await animateDamageFloat({ id: `obstacle-${key}`, x: obstacle.x, y: obstacle.y }, `${damage}`, `hit-${damageTone}`);
  log(`${attacker.name}攻击障碍，造成${damage}伤害（剩余${nextHp}）。`);
  if (nextHp <= 0) {
    const obstacleTerrain = state.battleTerrain.find(
      (t) => t && isObstacleTerrainName(t.name) && t.x === obstacle.x && t.y === obstacle.y
    );
    const baseTerrainName = getObstacleBaseTerrainName(obstacleTerrain);
    state.obstacleHpMap.delete(key);
    state.battleTerrain = state.battleTerrain.filter((t) => !(isObstacleTerrainName(t.name) && t.x === obstacle.x && t.y === obstacle.y));
    if (baseTerrainName !== "平原") {
      state.battleTerrain = state.battleTerrain.filter((t) => !(t.x === obstacle.x && t.y === obstacle.y));
      state.battleTerrain.push({ x: obstacle.x, y: obstacle.y, name: baseTerrainName });
    }
    log("障碍被打破并清除。");
  }
  attacker.lastMoveSteps = 0;
}

function canDefenderCounter(attacker, defender, allowCounter) {
  if (!allowCounter) return false;
  if (!attacker || !defender) return false;
  if (attacker.hp <= 0 || defender.hp <= 0) return false;
  if (hasFeature(attacker, "威慑")) return false;
  if (getUnitActionBlockReason(defender)) return false;
  if (!canUnitAttackTarget(defender, attacker)) return false;
  if (!hasCell(getAttackRangeCells(defender), attacker.x, attacker.y)) return false;
  return true;
}

async function performAttackWithCounter(attacker, defender, allowCounter = true, isReactive = false) {
  const willCounter = canDefenderCounter(attacker, defender, allowCounter);
  let counterConsumed = false;
  if (willCounter && hasFeature(defender, "先制")) {
    log(`${defender.name}触发“先制”，率先反击！`);
    await sleep(120);
    await attackUnit(defender, attacker, { hitRateDelta: 0, noCounter: true, attackLabel: "先制反击" });
    counterConsumed = true;
  }
  if (attacker.hp <= 0 || defender.hp <= 0) return;
  const firstAttackResult = await attackUnit(attacker, defender, {
    hitRateDelta: 0,
    noCounter: counterConsumed || !willCounter,
  });
  if (!isReactive && hasFeature(attacker, "迂回") && attacker.hp > 0) {
    attacker.featureFlags = attacker.featureFlags || {};
    attacker.featureFlags.outflankReady = true;
  }
  if (!isReactive && attacker.hp > 0 && defender.hp > 0 && Number(firstAttackResult?.rawHitRate ?? 0) >= 100) {
    log(`${attacker.name}触发连击，再次发动攻击。`);
    await sleep(120);
    await attackUnit(attacker, defender, { hitRateDelta: 0, attackLabel: "连击", noCounter: !willCounter });
  }
  if (counterConsumed || !canDefenderCounter(attacker, defender, allowCounter)) return;

  log(`${defender.name}发动反击！`);
  await sleep(120);
  await performAttackWithCounter(defender, attacker, false, true);
}

function clearSelection() {
  state.selectedUnitId = null;
  state.movableCells = [];
  state.attackRangeCells = [];
}

function updateSelectedRanges(unit) {
  state.movableCells = unit.movedThisTurn ? [] : getMovableCells(unit);
  state.attackRangeCells = unit.moveOnlyAction ? [] : getAttackRangeCells(unit);
}

function clearRangeHighlights() {
  state.movableCells = [];
  state.attackRangeCells = [];
}

function resetBattleRules() {
  state.battleRules.enabled = false;
  state.battleRules.roundLimit = null;
  state.battleRules.keyEnemyIds = new Set();
  state.battleRules.requireCommander = false;
}

function isCommanderUnit(unit) {
  const pieceName = String(unit?.pieceName || unit?.name || "");
  return unit?.side === "ally" && pieceName === "军旗";
}

function isUnitKeyMarked(unit) {
  if (!unit || unit.hp <= 0) return false;
  if (state.uiMode === "editor") {
    if (unit.side === "enemy" && isEditorKeyEnemyCell(unit.x, unit.y)) return true;
    return isCommanderUnit(unit);
  }
  return Boolean(unit.isKeyTarget) || (state.battleRules.requireCommander && isCommanderUnit(unit));
}

function checkGameOver() {
  if (state.battleRules.enabled) {
    if (state.battleRules.requireCommander && !state.units.some((u) => u.hp > 0 && isCommanderUnit(u))) {
      state.gameOver = true;
      state.campaign.inBattle = false;
      log("游戏结束：我方军旗被击败，判定失败。");
      return true;
    }
    const roundLimit = Number(state.battleRules.roundLimit);
    if (Number.isFinite(roundLimit) && roundLimit > 0 && state.round > roundLimit) {
      state.gameOver = true;
      state.campaign.inBattle = false;
      log(`游戏结束：回合数超过限制（${roundLimit}回合），判定失败。`);
      return true;
    }
  }
  const allies = state.units.filter((u) => u.hp > 0 && !isHostileSides("ally", u.side));
  const enemies = getAliveUnits("enemy");
  if (state.battleRules.enabled) {
    const keyEnemyIds = state.battleRules.keyEnemyIds || new Set();
    if (keyEnemyIds.size > 0) {
      const aliveKeyEnemies = enemies.filter((u) => keyEnemyIds.has(u.id));
      if (!aliveKeyEnemies.length) {
        state.gameOver = true;
        log("游戏结束：关键敌方单位已全部击败，我方胜利。");
        queueCampaignNextLevelAfterWin();
        return true;
      }
    } else if (!enemies.length) {
      state.gameOver = true;
      log("游戏结束：敌军全灭，我方胜利。");
      queueCampaignNextLevelAfterWin();
      return true;
    }
  }
  if (!allies.length) {
    state.gameOver = true;
    state.campaign.inBattle = false;
    log("游戏结束：敌方胜利。");
    return true;
  }
  if (!enemies.length) {
    state.gameOver = true;
    log("游戏结束：我方胜利。");
    queueCampaignNextLevelAfterWin();
    return true;
  }
  return false;
}

function maybeSwitchToEnemyTurn() {
  const aliveAllies = getAliveUnits("ally");
  const allActed = aliveAllies.length > 0 && aliveAllies.every((u) => u.acted);
  if (allActed) {
    tickStatusEffectsForSide("ally");
    if (checkGameOver()) {
      render();
      return;
    }
    state.currentSide = "enemy";
    clearSelection();
    render();
    queueEnemyTurn(400);
  }
}

function queueEnemyTurn(delayMs = 300) {
  setTimeout(() => {
    Promise.resolve(runEnemyTurn()).catch((error) => {
      state.isAnimating = false;
      state.currentSide = "ally";
      log(`敌方回合执行异常，已回退到我方回合：${error.message}`);
      render();
    });
  }, delayMs);
}

async function endCurrentUnitAction() {
  if (state.isAnimating || state.gameOver || state.currentSide !== "ally") return;
  for (const ally of getAliveUnits("ally")) {
    ally.acted = true;
    ally.movedThisTurn = true;
  }
  tickStatusEffectsForSide("ally");
  if (checkGameOver()) {
    clearSelection();
    render();
    return;
  }
  clearSelection();
  state.currentSide = "enemy";
  render();
  queueEnemyTurn(200);
}

async function tryPlayerAttack(target) {
  const attacker = getUnitById(state.selectedUnitId);
  if (!attacker || attacker.side !== "ally" || attacker.acted || attacker.hp <= 0) return;
  if (attacker.moveOnlyAction) {
    log(`${attacker.name}已触发“迂回”，本回合仅可再次移动。`);
    return;
  }
  if (!canUnitAttackTarget(attacker, target)) return;
  const attackerBlockReason = getUnitActionBlockReason(attacker);
  if (attackerBlockReason) {
    log(attackerBlockReason === "status" ? `${attacker.name}当前状态限制，无法行动。` : `${attacker.name}士气为-3，无法行动。`);
    attacker.acted = true;
    clearSelection();
    maybeSwitchToEnemyTurn();
    render();
    return;
  }
  if (!hasCell(getAttackRangeCells(attacker), target.x, target.y)) {
    log("目标不在攻击范围内。");
    return;
  }
  const inRangeHostiles = getAttackRangeCells(attacker)
    .map((cell) => getUnitAt(cell.x, cell.y))
    .filter((u) => u && canUnitAttackTarget(attacker, u));
  const forcedTargets = getForcedTauntTargets(attacker, inRangeHostiles);
  if (forcedTargets.length && !forcedTargets.some((u) => u.id === target.id)) {
    log("敌方存在“嘲讽”目标，必须优先攻击该单位。");
    return;
  }

  clearRangeHighlights();
  render();
  state.isAnimating = true;
  await performAttackWithCounter(attacker, target, true);
  state.isAnimating = false;

  const canOutflankMove = Boolean(attacker.featureFlags?.outflankReady && attacker.hp > 0 && !state.gameOver);
  if (canOutflankMove) {
    attacker.featureFlags.outflankReady = false;
    attacker.moveOnlyAction = true;
    attacker.acted = false;
    attacker.movedThisTurn = false;
    state.selectedUnitId = attacker.id;
    state.movableCells = getMovableCells(attacker);
    state.attackRangeCells = [];
    log(`${attacker.name}触发“迂回”，可额外进行一次移动。`);
    render();
    return;
  }

  attacker.acted = true;
  attacker.moveOnlyAction = false;
  clearSelection();
  checkGameOver();
  render();
  if (!state.gameOver) maybeSwitchToEnemyTurn();
}

async function tryPlayerAttackObstacle(obstacle) {
  const attacker = getUnitById(state.selectedUnitId);
  if (!attacker || attacker.side !== "ally" || attacker.acted || attacker.hp <= 0) return;
  if (attacker.moveOnlyAction) {
    log(`${attacker.name}已触发“迂回”，本回合仅可再次移动。`);
    return;
  }
  const attackerBlockReason = getUnitActionBlockReason(attacker);
  if (attackerBlockReason) {
    log(attackerBlockReason === "status" ? `${attacker.name}当前状态限制，无法行动。` : `${attacker.name}士气为-3，无法行动。`);
    attacker.acted = true;
    clearSelection();
    maybeSwitchToEnemyTurn();
    render();
    return;
  }
  const inRangeHostiles = getAttackRangeCells(attacker)
    .map((cell) => getUnitAt(cell.x, cell.y))
    .filter((u) => u && canUnitAttackTarget(attacker, u));
  const forcedTargets = getForcedTauntTargets(attacker, inRangeHostiles);
  if (forcedTargets.length) {
    log("敌方存在“嘲讽”目标，必须优先攻击该单位。");
    return;
  }
  clearRangeHighlights();
  render();
  state.isAnimating = true;
  await attackObstacle(attacker, obstacle);
  state.isAnimating = false;
  attacker.acted = true;
  attacker.moveOnlyAction = false;
  clearSelection();
  checkGameOver();
  render();
  if (!state.gameOver) maybeSwitchToEnemyTurn();
}

function findNearestTarget(from, candidates) {
  let best = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = Math.abs(from.x - c.x) + Math.abs(from.y - c.y);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

function getHostileTargetsFor(unit) {
  return state.units.filter((u) => canUnitAttackTarget(unit, u));
}

function getCommanderTargetFor(unit, candidates) {
  if (unit.side !== "enemy") return null;
  const keyTargets = candidates
    .filter((u) => u.side === "ally" && isUnitKeyMarked(u))
    .sort((a, b) => a.hp - b.hp || Math.abs(unit.x - a.x) + Math.abs(unit.y - a.y) - (Math.abs(unit.x - b.x) + Math.abs(unit.y - b.y)));
  if (keyTargets.length) return keyTargets[0];
  return candidates.find((u) => u.side === "ally" && isCommanderUnit(u) && u.hp > 0) || null;
}

function getWeakestTarget(candidates) {
  if (!candidates.length) return null;
  const sorted = [...candidates].sort(
    (a, b) => a.hp - b.hp || getGradeValue("defense", a.defenseGrade) - getGradeValue("defense", b.defenseGrade)
  );
  return sorted[0];
}

function getReachablePathToTarget(attacker, target) {
  if (hasCell(getAttackRangeCells(attacker), target.x, target.y)) {
    return [{ x: attacker.x, y: attacker.y }];
  }

  const around = getCellsThatCanAttackTarget(attacker, target).filter((cell) => {
    const unit = getUnitAt(cell.x, cell.y);
    return !unit || unit.id === attacker.id;
  });
  const teleportCell = around.find((cell) => hasCell(getTeleportCellsForUnit(attacker), cell.x, cell.y));
  if (teleportCell) {
    return [
      { x: attacker.x, y: attacker.y },
      { x: teleportCell.x, y: teleportCell.y },
    ];
  }

  let bestPath = null;
  for (const cell of around) {
    const path = findPath(attacker.x, attacker.y, cell.x, cell.y, attacker);
    if (!path) continue;
    const budgetPath = trimPathByMoveBudget(path, attacker);
    if (budgetPath.length <= 1) continue;
    if (!bestPath || budgetPath.length < bestPath.length) bestPath = budgetPath;
  }
  if (!bestPath) return null;
  return bestPath;
}

function getObstacleCandidatesForAi() {
  return state.battleTerrain
    .filter((t) => t && isObstacleTerrainName(t.name))
    .map((t) => getObstacleAt(t.x, t.y, "battle"))
    .filter(Boolean);
}

function getCellsThatCanAttackObstacle(attacker, obstacle) {
  const offsets = getAttackOffsets(attacker.range ?? 1);
  const result = [];
  for (const { dx, dy } of offsets) {
    const x = obstacle.x + dx;
    const y = obstacle.y + dy;
    if (!isInside(x, y)) continue;
    const unit = getUnitAt(x, y);
    if (unit && unit.id !== attacker.id && isHostileSides(attacker.side, unit.side)) continue;
    result.push({ x, y });
  }
  return result;
}

function getReachablePathToObstacle(attacker, obstacle) {
  if (hasCell(getAttackRangeCells(attacker), obstacle.x, obstacle.y)) {
    return [{ x: attacker.x, y: attacker.y }];
  }
  const around = getCellsThatCanAttackObstacle(attacker, obstacle);
  const teleportCell = around.find((cell) => hasCell(getTeleportCellsForUnit(attacker), cell.x, cell.y));
  if (teleportCell) {
    return [
      { x: attacker.x, y: attacker.y },
      { x: teleportCell.x, y: teleportCell.y },
    ];
  }
  let bestPath = null;
  for (const cell of around) {
    const path = findPath(attacker.x, attacker.y, cell.x, cell.y, attacker);
    if (!path) continue;
    const budgetPath = trimPathByMoveBudget(path, attacker);
    if (budgetPath.length <= 1) continue;
    if (!bestPath || budgetPath.length < bestPath.length) bestPath = budgetPath;
  }
  return bestPath;
}

function findObstaclePathForAi(aiUnit, hostiles) {
  const obstacles = getObstacleCandidatesForAi();
  if (!obstacles.length) return null;

  // Prefer obstacles that are between AI and its nearest target (rough heuristic),
  // otherwise just pick the closest reachable obstacle.
  const nearestTarget = findNearestTarget(aiUnit, hostiles);
  const scored = obstacles
    .map((o) => {
      const toObstacle = Math.abs(aiUnit.x - o.x) + Math.abs(aiUnit.y - o.y);
      const obstacleToTarget = nearestTarget ? Math.abs(nearestTarget.x - o.x) + Math.abs(nearestTarget.y - o.y) : 0;
      return { obstacle: o, score: toObstacle * 2 + obstacleToTarget };
    })
    .sort((a, b) => a.score - b.score);

  for (const item of scored) {
    const path = getReachablePathToObstacle(aiUnit, item.obstacle);
    if (path) return { path, obstacle: item.obstacle };
  }
  return null;
}

function pickBestAiMoveCell(aiUnit, candidates, hostiles) {
  if (!candidates.length || !hostiles.length) return null;
  let best = null;
  let bestScore = Infinity;
  for (const cell of candidates) {
    const score = hostiles.reduce((min, target) => {
      const dist = Math.abs(cell.x - target.x) + Math.abs(cell.y - target.y);
      return Math.min(min, dist);
    }, Infinity);
    if (score < bestScore) {
      bestScore = score;
      best = cell;
    }
  }
  return best;
}

async function tryOutflankMoveForAi(aiUnit, hostiles) {
  const movable = getMovableCells(aiUnit).filter((cell) => !(cell.x === aiUnit.x && cell.y === aiUnit.y));
  const destination = pickBestAiMoveCell(aiUnit, movable, hostiles);
  if (!destination) return false;
  let path = findPath(aiUnit.x, aiUnit.y, destination.x, destination.y, aiUnit);
  if (!path && hasCell(getTeleportCellsForUnit(aiUnit), destination.x, destination.y)) {
    path = [
      { x: aiUnit.x, y: aiUnit.y },
      { x: destination.x, y: destination.y },
    ];
  }
  if (!path || path.length <= 1) return false;
  const zocLimitedPath = trimPathByEnemyZoc(path, aiUnit);
  await animateMoveAlongPath(aiUnit, zocLimitedPath);
  if (aiUnit.hp <= 0) return true;
  log(`${aiUnit.name}触发“迂回”，追加移动至(${aiUnit.x}, ${aiUnit.y})。`);
  render();
  await sleep(120);
  return true;
}

async function runEnemyTurn() {
  if (state.gameOver) return;
  state.currentSide = "enemy";
  snapshotActedStateForSide("ally");
  tickKillMoraleBonusForSide("enemy");
  applyStartTurnFeatureEffects("enemy");
  if (checkGameOver()) return;
  state.isAnimating = true;

  const aiUnits = state.units.filter((u) => u.hp > 0 && isComputerControlled(u));
  for (const aiUnit of aiUnits) {
    aiUnit.acted = false;
    aiUnit.movedThisTurn = false;
    aiUnit.actionTakenThisTurn = false;
  }
  for (const aiUnit of aiUnits) {
    let actedThisTurn = false;
    if (getUnitActionBlockReason(aiUnit)) {
      aiUnit.acted = false;
      continue;
    }
    let hostiles = getHostileTargetsFor(aiUnit);
    if (!hostiles.length) {
      aiUnit.acted = false;
      continue;
    }

    const rawIntent = aiUnit.aiIntent || "aggressive";
    const intent = rawIntent === "decapitation" && aiUnit.side !== "enemy" ? "aggressive" : rawIntent;
    if (intent === "hold") {
      aiUnit.acted = false;
      continue;
    }

    if (intent === "passive") {
      const attackRange = getRangeReach(aiUnit.range ?? 1);
      hostiles = hostiles.filter(
        (target) => Math.abs(aiUnit.x - target.x) + Math.abs(aiUnit.y - target.y) <= aiUnit.movement + attackRange
      );
      if (!hostiles.length) {
        aiUnit.acted = false;
        continue;
      }
    }

    const commanderTarget = intent === "decapitation" ? getCommanderTargetFor(aiUnit, hostiles) : null;
    const targetByWeakness = [...hostiles].sort(
      (a, b) => a.hp - b.hp || getGradeValue("defense", a.defenseGrade) - getGradeValue("defense", b.defenseGrade)
    );
    const orderedTargets = commanderTarget
      ? [commanderTarget, ...targetByWeakness.filter((u) => u.id !== commanderTarget.id)]
      : targetByWeakness;
    let path = null;
    for (const candidate of orderedTargets) {
      path = getReachablePathToTarget(aiUnit, candidate);
      if (path) break;
    }

    // If no reachable attack path to any target, try to break obstacles that block movement/attack lines.
    let obstaclePlan = null;
    if (!path) {
      obstaclePlan = findObstaclePathForAi(aiUnit, hostiles);
      if (obstaclePlan?.path) {
        path = obstaclePlan.path;
      }
    }

    if (path && path.length > 1) {
      const destination = path[path.length - 1];
      const destinationBlocker = getUnitAt(destination.x, destination.y);
      if (destinationBlocker && destinationBlocker.id !== aiUnit.id && destinationBlocker.hp > 0) {
        path = null;
      }
    }

    if (path && path.length > 1) {
      await animateMoveAlongPath(aiUnit, path);
      if (aiUnit.hp <= 0 || state.gameOver) {
        aiUnit.acted = true;
        break;
      }
      actedThisTurn = true;
      render();
      await sleep(120);
    }

    const adjacentHostiles = getAttackRangeCells(aiUnit)
      .map((cell) => getUnitAt(cell.x, cell.y))
      .filter((u) => u && canUnitAttackTarget(aiUnit, u));
    const attackTarget = getWeakestTarget(getForcedTauntTargets(aiUnit, adjacentHostiles));
    if (attackTarget) {
      await performAttackWithCounter(aiUnit, attackTarget, true);
      actedThisTurn = true;
      if (hasFeature(aiUnit, "迂回") && aiUnit.featureFlags?.outflankReady && aiUnit.hp > 0 && !state.gameOver) {
        aiUnit.featureFlags.outflankReady = false;
        await tryOutflankMoveForAi(aiUnit, getHostileTargetsFor(aiUnit));
      }
      checkGameOver();
      render();
      if (state.gameOver) {
        state.isAnimating = false;
        return;
      }
      await sleep(180);
      aiUnit.acted = actedThisTurn;
      continue;
    }

    // If no unit target in range, try to attack an obstacle in range (especially after moving).
    const adjacentObstacles = getAttackableObstacles(aiUnit);
    if (adjacentObstacles.length) {
      const bestObstacle = [...adjacentObstacles].sort((a, b) => a.hp - b.hp)[0];
      log(`${aiUnit.name}尝试打破障碍。`);
      await attackObstacle(aiUnit, bestObstacle);
      actedThisTurn = true;
      render();
      await sleep(180);
    }
    aiUnit.acted = actedThisTurn;
  }

  snapshotActedStateForSide("enemy");
  tickStatusEffectsForSide("enemy");
  if (checkGameOver()) {
    state.isAnimating = false;
    render();
    return;
  }
  for (const enemy of getAliveUnits("enemy")) {
    enemy.acted = false;
    enemy.movedThisTurn = false;
  }
  for (const ally of getAliveUnits("ally")) ally.acted = false;
  for (const ally of getAliveUnits("ally")) ally.movedThisTurn = false;
  for (const ally of getAliveUnits("ally")) ally.moveOnlyAction = false;
  for (const ally of getAliveUnits("ally")) ally.actionTakenThisTurn = false;
  state.currentSide = "ally";
  state.round += 1;
  tickKillMoraleBonusForSide("ally");
  applyStartTurnFeatureEffects("ally");
  if (checkGameOver()) {
    state.isAnimating = false;
    render();
    return;
  }
  state.isAnimating = false;
  log(`第${state.round}回合开始，我方行动。`);
  render();
}

function drawBoard() {
  ctx.clearRect(0, 0, BOARD_PX, BOARD_PX);
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#2a334a" : "#243149";
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      const terrain = getTerrainAt(x, y);
      if (terrain && terrain.name !== "平原") {
        if (isObstacleTerrainName(terrain.name)) {
          const baseTerrainName = getObstacleBaseTerrainName(terrain);
          if (baseTerrainName && baseTerrainName !== "平原") {
            const baseTerrainSprite = getTerrainSprite(baseTerrainName);
            if (baseTerrainSprite) {
              ctx.drawImage(baseTerrainSprite, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            }
          }
        }
        const terrainSprite = getTerrainSprite(terrain.name);
        if (terrainSprite) {
          ctx.drawImage(terrainSprite, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
        const obstacle = getObstacleAt(x, y, state.uiMode === "battle" ? "battle" : "editor");
        if (obstacle) {
          const barX = x * TILE_SIZE + 10;
          const barY = y * TILE_SIZE + TILE_SIZE - 14;
          const barW = TILE_SIZE - 20;
          const barH = 6;
          const ratio = clamp(obstacle.hp / Math.max(1, obstacle.maxHp), 0, 1);
          ctx.fillStyle = "rgba(11, 16, 32, 0.92)";
          ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
          ctx.fillStyle = "#2a2f3a";
          ctx.fillRect(barX, barY, barW, barH);
          ctx.fillStyle = "#9aa3b2";
          ctx.fillRect(barX, barY, Math.max(0, Math.round(barW * ratio)), barH);
        }
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#7f8aa8";
      ctx.strokeRect(x * TILE_SIZE + 0.75, y * TILE_SIZE + 0.75, TILE_SIZE - 1.5, TILE_SIZE - 1.5);
    }
  }
  if (state.uiMode === "editor") {
    drawEditorSpawnPoints();
  }
}

function drawEditorSpawnPoints() {
  for (const cell of normalizeEditorPoints(state.editor.spawnPoints)) {
    const cx = cell.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = cell.y * TILE_SIZE + TILE_SIZE / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 157, 255, 0.22)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#81c6ff";
    ctx.stroke();
    ctx.fillStyle = "#e8f5ff";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("出", cx, cy + 1);
  }
}

function drawMoveRange() {
  for (const cell of state.movableCells) {
    ctx.fillStyle = "rgba(78, 170, 255, 0.32)";
    ctx.fillRect(cell.x * TILE_SIZE, cell.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }
}

function drawAttackRange() {
  for (const cell of state.attackRangeCells) {
    ctx.fillStyle = "rgba(255, 136, 77, 0.28)";
    ctx.fillRect(cell.x * TILE_SIZE, cell.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }
}

function drawUnits() {
  const unitsToDraw = state.uiMode === "editor" ? state.editor.units : state.units.filter((u) => u.hp > 0);
  for (const unit of unitsToDraw) {
    if (unit.hp <= 0 && state.uiMode !== "editor") continue;

    const offset = getUnitOffset(unit.id);
    const px = unit.x * TILE_SIZE + offset.x;
    const py = unit.y * TILE_SIZE + offset.y;
    const visibility = getUnitVisibility(unit.id);
    if (visibility <= 0.01) {
      continue;
    }
    ctx.save();
    ctx.globalAlpha = visibility;

    const spritePath = getSpritePath(unit);
    const sprite = loadSprite(spritePath);
    const hasImage = sprite.complete && sprite.naturalWidth > 0;

    if (hasImage) {
      ctx.drawImage(sprite, px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    } else {
      const cx = px + TILE_SIZE / 2;
      const cy = py + TILE_SIZE / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = unit.side === "enemy" ? "#de3d3d" : unit.side === "friend" ? "#2fb765" : "#377dff";
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(unit.name, cx, cy + 4);
    }
    const upgradeFx = clamp(Number(state.unitUpgradeFx[unit.id] ?? 0), 0, 1);
    if (upgradeFx > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + upgradeFx * 0.8})`;
      ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle =
      unit.id === state.selectedUnitId ? "#ffe66d" : unit.id === state.hoveredUnitId ? "#89f0ff" : "#101728";
    ctx.strokeRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    const showKeyBadge = isUnitKeyMarked(unit);
    if (showKeyBadge) {
      const keyX = px + TILE_SIZE - 12;
      const keyY = py + 12;
      ctx.beginPath();
      ctx.arc(keyX, keyY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(150, 28, 28, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffd8a8";
      ctx.stroke();
      ctx.fillStyle = "#fff5d9";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", keyX, keyY + 1);
    }

    if (typeof unit.hp === "number" && typeof unit.maxHp === "number" && unit.maxHp > 0) {
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(px + 8, py + TILE_SIZE - 14, TILE_SIZE - 16, 8);
      const hpRatio = unit.hp / unit.maxHp;
      let hpColor = "#59d98e";
      if (hpRatio <= 0.33) {
        hpColor = "#e25555";
      } else if (hpRatio <= 0.66) {
        hpColor = "#e3b341";
      }
      ctx.fillStyle = hpColor;
      ctx.fillRect(px + 8, py + TILE_SIZE - 14, (TILE_SIZE - 16) * Math.max(0, hpRatio), 8);
    }

    const unitTerrain = getTerrainAt(unit.x, unit.y);
    if (unitTerrain && isSymbolTerrain(unitTerrain.name)) {
      const terrainCfg = getTerrainConfigByName(unitTerrain.name);
      const terrainMark = terrainCfg?.icon || String(unitTerrain.name).slice(0, 1);
      const markerX = px + 12;
      const markerY = py + 12;
      ctx.beginPath();
      ctx.arc(markerX, markerY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(18, 24, 38, 0.9)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#d4defc";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(terrainMark, markerX, markerY + 1);
    }

    const moraleValue = getMoraleSnapshot(unit).value;
    if (moraleValue !== 0) {
      const badgeX = px + TILE_SIZE - 12 - (showKeyBadge ? 24 : 0);
      const badgeY = py + 12;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 12, 0, Math.PI * 2);
      ctx.fillStyle = moraleValue > 0 ? "#2dbd65" : "#e25555";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#0f1424";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const text = moraleValue > 0 ? `+${moraleValue}` : `${moraleValue}`;
      ctx.fillText(text, badgeX, badgeY + 1);
    }

    if (state.uiMode === "battle" && unit.acted) {
      const actedX = px + TILE_SIZE - 12;
      const actedY = py + TILE_SIZE - 12;
      ctx.beginPath();
      ctx.arc(actedX, actedY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20, 26, 42, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#9aa6c8";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("X", actedX, actedY + 1);
    }
    const teleportFlash = clamp(Number(state.unitTeleportFlash[unit.id] ?? 0), 0, 1);
    if (teleportFlash > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.7 * teleportFlash})`;
      ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    }
    ctx.restore();
  }
}

function drawFloatingTexts() {
  for (const item of state.floatingTexts) {
    const px = item.x * TILE_SIZE + TILE_SIZE / 2;
    const py = item.y * TILE_SIZE + TILE_SIZE / 2 - item.progress * 32;
    const alpha = 1 - item.progress;
    const fillColorMap = {
      "hit-low": `rgba(255, 255, 255, ${alpha})`,
      "hit-mid": `rgba(255, 255, 255, ${alpha})`,
      "hit-high": `rgba(255, 255, 255, ${alpha})`,
      "crit-low": `rgba(255, 92, 92, ${alpha})`,
      "crit-mid": `rgba(255, 92, 92, ${alpha})`,
      "crit-high": `rgba(255, 92, 92, ${alpha})`,
      miss: `rgba(112, 193, 255, ${alpha})`,
      block: `rgba(162, 172, 186, ${alpha})`,
    };
    const strokeColorMap = {
      "hit-low": `rgba(0, 0, 0, ${alpha})`,
      "hit-mid": `rgba(17, 63, 22, ${alpha})`,
      "hit-high": `rgba(88, 18, 18, ${alpha})`,
      "crit-low": `rgba(0, 0, 0, ${alpha})`,
      "crit-mid": `rgba(17, 63, 22, ${alpha})`,
      "crit-high": `rgba(88, 18, 18, ${alpha})`,
      miss: `rgba(17, 63, 99, ${alpha})`,
      block: `rgba(58, 64, 76, ${alpha})`,
    };
    const fillColor = fillColorMap[item.style] || `rgba(255, 255, 255, ${alpha})`;
    const strokeColor = strokeColorMap[item.style] || `rgba(0, 0, 0, ${alpha})`;
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    const isCrit = String(item.style).startsWith("crit");
    ctx.font = isCrit ? "bold 28px sans-serif" : "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(item.text, px, py);
    ctx.fillText(item.text, px, py);
  }
}

function renderTurnInfo() {
  if (state.uiMode !== "battle") {
    roundLimitProgressWrapEl?.classList.add("hidden");
    return;
  }
  const roundLimit = Number(state.battleRules.roundLimit);
  const showRoundLimitProgress = state.battleRules.enabled && Number.isFinite(roundLimit) && roundLimit > 0;
  if (roundLimitProgressWrapEl) {
    roundLimitProgressWrapEl.classList.toggle("hidden", !showRoundLimitProgress);
    roundLimitProgressWrapEl.setAttribute("aria-hidden", showRoundLimitProgress ? "false" : "true");
  }
  if (showRoundLimitProgress) {
    const current = Math.max(1, Math.floor(Number(state.round) || 1));
    const ratio = clamp(current / roundLimit, 0, 1);
    if (roundLimitProgressTextEl) {
      roundLimitProgressTextEl.textContent = `回合 ${current}/${roundLimit}`;
    }
    if (roundLimitProgressBarEl) {
      roundLimitProgressBarEl.style.width = `${Math.round(ratio * 100)}%`;
      roundLimitProgressBarEl.style.backgroundColor = ratio < 0.8 ? "#69b6ff" : ratio < 1 ? "#ffbf59" : "#ef6464";
    }
  }
  if (state.gameOver) {
    turnInfoEl.textContent = "对局已结束";
    endUnitActionBtn.disabled = true;
    return;
  }
  const sideText = state.currentSide === "ally" ? "我方回合" : "电脑回合";
  turnInfoEl.textContent = sideText;
  endUnitActionBtn.disabled = !(state.currentSide === "ally" && !state.isAnimating);
}

function render() {
  refreshAllUnitMorale();
  drawBoard();
  if (state.uiMode === "battle") {
    drawMoveRange();
    drawAttackRange();
  }
  drawUnits();
  drawFloatingTexts();
  renderTurnInfo();
}

function showUnitTooltip(unit, event) {
  const stats = getUnitCombatStats(unit, state.uiMode);
  const morale = stats.morale;
  const healthStatus = getHealthStatus(unit);
  const moraleDisplay = getMoraleDisplay(morale.value);
  const statusSummary = renderStatusSummary(unit);
  unitTooltipEl.style.display = "block";
  unitTooltipEl.style.left = `${event.clientX + 14}px`;
  unitTooltipEl.style.top = `${event.clientY + 14}px`;
  unitTooltipEl.innerHTML =
    `<strong>${unit.name}</strong><br>` +
    `兵种: ${unit.pieceName || unit.name} / 等级: ${getUnitLevel(unit)}<br>` +
    `经验: ${Math.max(0, Math.floor(Number(unit.exp ?? 0) || 0))}<br>` +
    `健康状况: <span class="health-status ${healthStatus.className}">${healthStatus.text}</span><br>` +
    `<div class="tooltip-grade-grid">` +
    renderGradeItem("攻击", unit.attackGrade) +
    renderGradeItem("防御", unit.defenseGrade) +
    renderGradeItem("命中", unit.accuracyGrade) +
    renderGradeItem("闪避", unit.evasionGrade) +
    renderGradeItem("爆发", unit.burstGrade) +
    renderGradeItem("抗性", unit.resistanceGrade) +
    `</div>` +
    `地形: ${(getTerrainConfigAt(unit.x, unit.y)?.name ?? "无")}<br>` +
    `士气: <span class="morale-level ${moraleDisplay.className}">${moraleDisplay.text}</span><br>` +
    `状态: ${statusSummary}`;
}

function hideUnitTooltip() {
  unitTooltipEl.style.display = "none";
}

function onCanvasMouseMove(event) {
  if (state.uiMode === "editor" && state.editor.isPainting) {
    if ((event.buttons & 1) === 1) {
      paintEditorCellByPointerEvent(event);
    } else {
      stopEditorPainting();
    }
  }
  const { x, y } = getGridPosFromMouse(event);
  if (!isInside(x, y)) {
    state.hoveredUnitId = null;
    hideUnitTooltip();
    render();
    return;
  }

  const hovered = getUnitAtCurrentMode(x, y);
  const nextHoveredId = hovered ? hovered.id : null;
  if (nextHoveredId !== state.hoveredUnitId) {
    state.hoveredUnitId = nextHoveredId;
    render();
  }
  if (hovered) {
    canvas.style.cursor = "pointer";
    showUnitTooltip(hovered, event);
  } else {
    canvas.style.cursor = "default";
    hideUnitTooltip();
  }
}

function onCanvasMouseLeave() {
  stopEditorPainting();
  state.hoveredUnitId = null;
  canvas.style.cursor = "default";
  hideUnitTooltip();
  render();
}

function onCanvasContextMenu(event) {
  event.preventDefault();
  const { x, y } = getGridPosFromMouse(event);
  if (!isInside(x, y)) {
    closeUnitDetail();
    return;
  }
  const unit = getUnitAtCurrentMode(x, y);
  if (!unit) {
    closeUnitDetail();
    return;
  }
  openUnitDetail(unit);
}

function applyEditorPlacement(x, y) {
  if (state.editor.eraseMode) {
    state.editor.units = state.editor.units.filter((u) => !(u.x === x && u.y === y));
    state.editor.terrain = state.editor.terrain.filter((t) => !(t.x === x && t.y === y));
    state.editor.spawnPoints = removeEditorPoint(state.editor.spawnPoints, x, y);
    state.editor.keyEnemyCells = removeEditorPoint(state.editor.keyEnemyCells, x, y);
    render();
    return;
  }

  if (state.editor.placeType === "terrain") {
    if (!state.editor.terrainName) {
      log("请先选择地形类型。");
      return;
    }
    const nextTerrainName = String(state.editor.terrainName);
    const existingTerrain = state.editor.terrain.find((t) => t.x === x && t.y === y) || null;
    state.editor.terrain = state.editor.terrain.filter((t) => !(t.x === x && t.y === y));
    if (isObstacleTerrainName(nextTerrainName)) {
      const fallbackBaseName = isObstacleTerrainName(existingTerrain?.name)
        ? getObstacleBaseTerrainName(existingTerrain)
        : String(existingTerrain?.name || "平原");
      state.editor.terrain.push({ x, y, name: nextTerrainName, baseTerrainName: fallbackBaseName });
    } else if (isObstacleTerrainName(existingTerrain?.name)) {
      state.editor.terrain.push({ x, y, name: existingTerrain.name, baseTerrainName: nextTerrainName });
    } else if (nextTerrainName !== "平原") {
      state.editor.terrain.push({ x, y, name: nextTerrainName });
    }
    render();
    return;
  }

  if (state.editor.placeType === "spawn") {
    state.editor.spawnPoints = toggleEditorPoint(state.editor.spawnPoints, x, y);
    render();
    return;
  }

  if (state.editor.placeType === "key_enemy") {
    const target = getEditorUnitAt(x, y);
    if (!target || target.side !== "enemy") {
      if (!state.editor.isPainting) {
        log("请点击敌方单位以设置或取消关键单位。");
      }
      return;
    }
    state.editor.keyEnemyCells = toggleEditorPoint(state.editor.keyEnemyCells, x, y);
    log(
      isEditorKeyEnemyCell(x, y)
        ? `已将(${x}, ${y})的敌方单位设为关键目标。`
        : `已取消(${x}, ${y})敌方单位的关键目标标记。`
    );
    render();
    return;
  }

  state.editor.units = state.editor.units.filter((u) => !(u.x === x && u.y === y));
  let aiIntent = state.editor.side === "ally" ? null : state.editor.intent;
  if (state.editor.side !== "enemy" && aiIntent === "decapitation") {
    aiIntent = "aggressive";
  }
  const newUnit = createEditorUnit(state.editor.side, state.editor.unitName, x, y, aiIntent || "aggressive");
  if (!newUnit) {
    log("放置失败：当前棋子类型无效。");
    return;
  }
  state.editor.units.push(newUnit);
  if (newUnit.side !== "enemy") {
    state.editor.keyEnemyCells = removeEditorPoint(state.editor.keyEnemyCells, x, y);
  }
  render();
}

function stopEditorPainting() {
  state.editor.isPainting = false;
  state.editor.lastPaintCellKey = "";
}

function paintEditorCellByPointerEvent(event) {
  if (state.uiMode !== "editor") return;
  const { x, y } = getGridPosFromMouse(event);
  if (!isInside(x, y)) return;
  const cellKey = keyOf(x, y);
  if (state.editor.lastPaintCellKey === cellKey) return;
  state.editor.lastPaintCellKey = cellKey;
  applyEditorPlacement(x, y);
}

function onCanvasMouseDown(event) {
  if (state.uiMode !== "editor") return;
  if (event.button !== 0) return;
  state.editor.isPainting = true;
  state.editor.lastPaintCellKey = "";
  paintEditorCellByPointerEvent(event);
}

function sanitizeFileName(name) {
  const cleaned = name.trim().replace(/[\\/:*?"<>|]/g, "_");
  return cleaned || "test_map";
}

function getEditorMapData(fileName) {
  const roundLimit = clamp(Math.floor(Number(state.editor.roundLimit ?? 20) || 20), 1, 999);
  return {
    name: fileName,
    width: GRID_SIZE,
    height: GRID_SIZE,
    terrain: state.editor.terrain,
    spawn_points: normalizeEditorPoints(state.editor.spawnPoints),
    key_enemy_cells: normalizeEditorPoints(state.editor.keyEnemyCells),
    round_limit: roundLimit,
    units: state.editor.units.map((u) => ({
      side: u.side,
      name: u.pieceName || u.name,
      piece_name: u.pieceName || u.name,
      display_name: u.name,
      x: u.x,
      y: u.y,
      hp: u.maxHp,
      morale: Number(u.morale ?? 0),
      ai_intent: u.aiIntent || "aggressive",
      features: u.features,
    })),
  };
}

async function getOrCreateDirectoryHandle(parentHandle, dirName) {
  try {
    return await parentHandle.getDirectoryHandle(dirName, { create: true });
  } catch (error) {
    return null;
  }
}

function downloadMapAsFile(fileName, mapData) {
  const blob = new Blob([JSON.stringify(mapData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function saveEditorMap() {
  const fileName = sanitizeFileName(mapFileNameEl.value || "test_map");
  const mapData = getEditorMapData(fileName);

  if (!("showDirectoryPicker" in window)) {
    downloadMapAsFile(fileName, mapData);
    log("当前浏览器不支持直接写入目录，已下载 JSON 文件，请手动放到 json_data/testmap。");
    return;
  }

  try {
    const rootHandle = await window.showDirectoryPicker({ mode: "readwrite" });
    const jsonDataHandle = await getOrCreateDirectoryHandle(rootHandle, "json_data");
    if (!jsonDataHandle) throw new Error("无法创建或访问 json_data 目录。");
    const testMapHandle = await getOrCreateDirectoryHandle(jsonDataHandle, "testmap");
    if (!testMapHandle) throw new Error("无法创建或访问 testmap 目录。");

    const fileHandle = await testMapHandle.getFileHandle(`${fileName}.json`, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(mapData, null, 2));
    await writable.close();
    log(`地图已保存到 json_data/testmap/${fileName}.json`);
  } catch (error) {
    downloadMapAsFile(fileName, mapData);
    log(`保存到目录失败（${error.message}），已改为下载文件。`);
  }
}

function importEditorMapFromData(mapData, sourceName = "导入地图") {
  if (!mapData || typeof mapData !== "object") {
    throw new Error("JSON 内容不是有效对象。");
  }
  const importedTerrain = [];
  const terrainKeyMap = new Map();
  let skippedTerrain = 0;
  for (const item of Array.isArray(mapData.terrain) ? mapData.terrain : []) {
    const x = Number(item?.x);
    const y = Number(item?.y);
    const name = String(item?.name || "").trim();
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isInside(x, y)) {
      skippedTerrain += 1;
      continue;
    }
    if (!name || !getTerrainConfigByName(name)) {
      skippedTerrain += 1;
      continue;
    }
    const entry = { x, y, name };
    if (isObstacleTerrainName(name)) {
      const rawBase = String(item?.baseTerrainName || "平原").trim();
      entry.baseTerrainName = getTerrainConfigByName(rawBase) && !isObstacleTerrainName(rawBase) ? rawBase : "平原";
    }
    terrainKeyMap.set(keyOf(x, y), entry);
  }
  importedTerrain.push(...terrainKeyMap.values());

  const importedUnits = [];
  const occupied = new Set();
  let skippedUnits = 0;
  for (const item of Array.isArray(mapData.units) ? mapData.units : []) {
    const x = Number(item?.x);
    const y = Number(item?.y);
    const side = String(item?.side || "enemy");
    const pieceName = String(item?.piece_name || item?.pieceName || item?.name || "").trim();
    const displayName = String(item?.display_name || item?.displayName || "").trim();
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isInside(x, y) || !pieceName) {
      skippedUnits += 1;
      continue;
    }
    if (!["ally", "friend", "enemy"].includes(side)) {
      skippedUnits += 1;
      continue;
    }
    const posKey = keyOf(x, y);
    if (occupied.has(posKey)) {
      skippedUnits += 1;
      continue;
    }
    const aiIntent = side === "enemy" ? String(item?.ai_intent || item?.aiIntent || "aggressive") : "aggressive";
    const nextUnit = createEditorUnit(side, pieceName, x, y, aiIntent);
    if (!nextUnit) {
      skippedUnits += 1;
      continue;
    }
    if (displayName) {
      nextUnit.name = displayName;
    }
    const morale = Number(item?.morale);
    if (Number.isFinite(morale)) {
      nextUnit.morale = clamp(Math.round(morale), -3, 3);
    }
    importedUnits.push(nextUnit);
    occupied.add(posKey);
  }

  const enemyPosSet = new Set(importedUnits.filter((u) => u.side === "enemy").map((u) => keyOf(u.x, u.y)));
  const spawnPoints = normalizeEditorPoints(mapData.spawn_points || mapData.spawnPoints);
  const keyEnemyCells = normalizeEditorPoints(mapData.key_enemy_cells || mapData.keyEnemyCells).filter((p) =>
    enemyPosSet.has(keyOf(p.x, p.y))
  );
  const roundLimit = clamp(Math.floor(Number(mapData.round_limit ?? mapData.roundLimit ?? 20) || 20), 1, 999);

  state.editor.terrain = importedTerrain;
  state.editor.units = importedUnits;
  state.editor.spawnPoints = spawnPoints;
  state.editor.keyEnemyCells = keyEnemyCells;
  state.editor.roundLimit = roundLimit;
  state.editor.isPainting = false;
  state.editor.lastPaintCellKey = "";
  state.editor.eraseMode = false;
  eraseCellBtn.textContent = "擦除模式：关";
  editorRoundLimitEl.value = String(roundLimit);
  if (typeof mapData.name === "string" && mapData.name.trim()) {
    mapFileNameEl.value = sanitizeFileName(mapData.name.trim());
  }

  const totalTerrain = importedTerrain.length;
  const totalUnits = importedUnits.length;
  log(
    `已读取地图“${sourceName}”：地形${totalTerrain}，单位${totalUnits}，出生点${spawnPoints.length}，关键敌人${keyEnemyCells.length}，回合限制${roundLimit}。`
  );
  if (skippedTerrain > 0 || skippedUnits > 0) {
    log(`导入时已跳过无效数据：地形${skippedTerrain}，单位${skippedUnits}。`);
  }
  render();
}

async function loadEditorMapFromFile(file) {
  if (!file) return;
  const rawText = await file.text();
  let jsonData;
  try {
    jsonData = JSON.parse(rawText);
  } catch (error) {
    throw new Error("JSON 解析失败，请确认文件格式正确。");
  }
  importEditorMapFromData(jsonData, file.name || "导入地图");
}

function startBattleFromEditorMap(options = {}) {
  const fromCampaign = Boolean(options.fromCampaign);
  resetBattleRules();
  ensureCampaignDefaults();
  state.campaign.inBattle = fromCampaign;
  state.campaign.transitionQueued = false;
  state.editor.spawnPoints = normalizeEditorPoints(state.editor.spawnPoints);
  state.editor.keyEnemyCells = normalizeEditorPoints(state.editor.keyEnemyCells);

  const nextUnits = [];
  const occupied = new Set();
  let nextId = 1;
  const pushUnit = (spec, forcedPos = null) => {
    const x = Number(forcedPos?.x ?? spec.x);
    const y = Number(forcedPos?.y ?? spec.y);
    if (!isInside(x, y)) return;
    const posKey = keyOf(x, y);
    if (occupied.has(posKey)) return;
    try {
      const pieceName = String(spec.pieceName || spec.name || "").trim();
      const fresh = createUnit(`sim-${nextId}`, spec.side, pieceName, x, y);
      const displayName = String(spec.displayName || "").trim();
      if (displayName) {
        fresh.name = displayName;
      } else if (spec.pieceName && spec.name && spec.pieceName !== spec.name) {
        fresh.name = String(spec.name).trim() || fresh.name;
      }
      nextId += 1;
      fresh.aiIntent = spec.aiIntent || fresh.aiIntent;
      fresh.morale = Number(spec.morale ?? fresh.morale ?? 0);
      fresh.exp = Math.max(0, Math.floor(Number(spec.exp ?? fresh.exp ?? 0) || 0));
      if (Number.isInteger(Number(spec.campaignSlotIndex))) {
        fresh.campaignSlotIndex = Number(spec.campaignSlotIndex);
      }
      if (fresh.side === "enemy" && isEditorKeyEnemyCell(x, y)) {
        fresh.isKeyTarget = true;
      }
      nextUnits.push(fresh);
      occupied.add(posKey);
    } catch (error) {
      log(`单位“${spec.pieceName || spec.name}”配置不存在，已跳过（${error.message}）。`);
    }
  };

  const nonAllyUnits = state.editor.units.filter((u) => u.side !== "ally");
  for (const unit of nonAllyUnits) {
    pushUnit(unit);
  }

  const spawnPoints = state.editor.spawnPoints;
  if (spawnPoints.length > 0) {
    const roster = [...state.campaign.allies];
    for (let i = 0; i < spawnPoints.length; i += 1) {
      const unitName = roster[i];
      if (!unitName) break;
      pushUnit({ side: "ally", name: unitName, aiIntent: "aggressive", morale: 0 }, spawnPoints[i]);
    }
  } else {
    const allyUnits = state.editor.units.filter((u) => u.side === "ally");
    for (const unit of allyUnits) {
      pushUnit(unit);
    }
  }

  state.units = nextUnits;
  for (const unit of state.units) {
    unit.actedLastTurn = false;
    unit.actionTakenThisTurn = false;
    unit.moveOnlyAction = false;
    unit.hiddenUntilActed = hasFeature(unit, "隐身");
    unit.featureFlags = {
      fakeDeathUsed: Boolean(unit.featureFlags?.fakeDeathUsed),
      phaseGuardToken: "",
      opportunityToken: "",
      ambushToken: "",
      teleportReady: false,
      outflankReady: false,
    };
  }
  state.selectedUnitId = null;
  state.movableCells = [];
  state.attackRangeCells = [];
  state.hoveredUnitId = null;
  state.unitOffsets = {};
  state.unitVisibility = {};
  state.unitTeleportFlash = {};
  state.floatingTexts = [];
  state.isAnimating = false;
  state.round = 1;
  state.gameOver = false;
  state.obstacleHpMap = new Map();
  state.battleTerrain = state.editor.terrain.map((t) => ({ ...t }));
  initializeBattleObstacleHp();
  logBox.innerHTML = "";
  hideUnitTooltip();
  closeUnitDetail();

  for (const unit of state.units) {
    featureEngine.warnUnknownFeatures(unit, log);
  }

  if (state.units.length === 0) {
    log("当前地图没有可用单位，无法开始测试战斗。");
    return;
  }

  const hasCommander = state.units.some((u) => isCommanderUnit(u) && u.hp > 0);
  if (!hasCommander) {
    log("无法开始：我方军旗未上场。请在出生点编队中包含军旗，或在地图上放置军旗。");
    return;
  }

  const roundLimit = clamp(Math.floor(Number(state.editor.roundLimit ?? 20) || 20), 1, 999);
  const keyEnemyIds = new Set(state.units.filter((u) => u.side === "enemy" && u.isKeyTarget).map((u) => u.id));
  state.battleRules.enabled = true;
  state.battleRules.roundLimit = roundLimit;
  state.battleRules.keyEnemyIds = keyEnemyIds;
  state.battleRules.requireCommander = true;

  const hasPlayerUnits = getAliveUnits("ally").length > 0;
  state.currentSide = hasPlayerUnits ? "ally" : "enemy";
  if (keyEnemyIds.size > 0) {
    log(`根据当前地图布局开始测试战斗（胜利条件：击杀全部关键敌人；失败条件：军旗阵亡或超过${roundLimit}回合）。`);
  } else {
    log(`根据当前地图布局开始测试战斗（胜利条件：敌军全灭；失败条件：军旗阵亡或超过${roundLimit}回合）。`);
  }
  setUIMode("battle");
  if (!hasPlayerUnits) {
    queueEnemyTurn(300);
  } else {
    applyStartTurnFeatureEffects("ally");
    render();
  }
}

async function onCanvasClick(event) {
  const { x, y } = getGridPosFromMouse(event);
  if (!isInside(x, y)) return;

  if (state.uiMode === "editor") {
    return;
  }

  if (state.gameOver || state.currentSide !== "ally" || state.isAnimating) return;

  const clickedUnit = getUnitAt(x, y);
  const selected = getUnitById(state.selectedUnitId);
  const clickedObstacle = getObstacleAt(x, y, "battle");

  if (clickedUnit && clickedUnit.side === "ally" && clickedUnit.hp > 0 && !clickedUnit.acted) {
    const blockReason = getUnitActionBlockReason(clickedUnit);
    if (blockReason) {
      log(blockReason === "status" ? `${clickedUnit.name}当前状态限制，无法行动。` : `${clickedUnit.name}士气为-3，无法行动。`);
      clickedUnit.acted = true;
      maybeSwitchToEnemyTurn();
      render();
      return;
    }
    state.selectedUnitId = clickedUnit.id;
    updateSelectedRanges(clickedUnit);
    render();
    return;
  }

  if (clickedUnit && selected && canUnitAttackTarget(selected, clickedUnit)) {
    await tryPlayerAttack(clickedUnit);
    return;
  }

  if (clickedObstacle && selected) {
    await tryPlayerAttackObstacle(clickedObstacle);
    return;
  }

  if (selected && hasCell(state.movableCells, x, y) && !selected.acted && !selected.movedThisTurn) {
    const teleportCells = getTeleportCellsForUnit(selected);
    const useTeleport = hasCell(teleportCells, x, y);
    let path = null;
    if (useTeleport) {
      path = [
        { x: selected.x, y: selected.y },
        { x, y },
      ];
    } else {
      path = findPath(selected.x, selected.y, x, y, selected);
    }
    if (!path) {
      log("无法到达该格子。");
      return;
    }
    const zocLimitedPath = trimPathByEnemyZoc(path, selected);
    const stopAt = zocLimitedPath[zocLimitedPath.length - 1];
    clearRangeHighlights();
    render();
    state.isAnimating = true;
    await animateMoveAlongPath(selected, zocLimitedPath);
    state.isAnimating = false;
    if (selected.hp <= 0 || state.gameOver) {
      clearSelection();
      render();
      return;
    }
    selected.movedThisTurn = true;
    state.movableCells = [];
    state.attackRangeCells = selected.moveOnlyAction ? [] : getAttackRangeCells(selected);
    if (stopAt.x !== x || stopAt.y !== y) {
      log(`我方${selected.name}进入敌方控制区（ZOC），移动提前结束在(${stopAt.x}, ${stopAt.y})。`);
    } else if (useTeleport) {
      log(`我方${selected.name}触发“传送”，瞬移到(${x}, ${y})。`);
    } else {
      log(`我方${selected.name}沿路径移动到(${x}, ${y})。`);
    }

    const selectedBlockReason = getUnitActionBlockReason(selected);
    if (selectedBlockReason) {
      selected.acted = true;
      clearSelection();
      log(selectedBlockReason === "status" ? `${selected.name}当前状态限制，无法继续行动。` : `${selected.name}士气为-3，无法继续行动。`);
      maybeSwitchToEnemyTurn();
      render();
      return;
    }

    if (selected.moveOnlyAction) {
      selected.moveOnlyAction = false;
      selected.acted = true;
      clearSelection();
      log(`${selected.name}完成“迂回”追加移动，本回合行动结束。`);
      maybeSwitchToEnemyTurn();
      render();
      return;
    }

    const adjacentEnemies = getAdjacentEnemies(selected);
    const nearbyObstacles = getAttackableObstacles(selected);
    if (adjacentEnemies.length === 0 && nearbyObstacles.length === 0) {
      selected.acted = true;
      clearSelection();
      log(`${selected.name}攻击范围内没有可攻击目标，自动结束该单位行动。`);
      maybeSwitchToEnemyTurn();
    }
    render();
  }
}

async function reloadGameConfigs() {
  try {
    const [pieces, features, terrain, grades, ranges, statuses, plantNames, animalNames, campaignInit] = await Promise.all([
      loadPiecesConfigCsv(),
      loadFeaturesConfigCsv(),
      loadTerrainConfigJson(),
      loadJson("./json_data/grade.json").catch(() => DEFAULT_GRADE_CONFIG),
      loadRangeConfigJson().catch(() => DEFAULT_RANGE),
      loadStatusConfigJson().catch(() => DEFAULT_STATUS),
      loadPlantNamePool().catch(() => []),
      loadAnimalNamePool().catch(() => []),
      loadCampaignInitConfig(),
    ]);
    state.piecesConfig = pieces.map(normalizePieceConfig);
    setTerrainConfig(terrain);
    setGradeConfig(grades);
    setRangeConfig(ranges);
    setStatusConfig(statuses);
    state.namePools.kingdom = plantNames;
    state.namePools.monster = animalNames;
    featureDescriptionMap.clear();
    for (const item of Array.isArray(features) ? features : []) {
      featureDescriptionMap.set(item.name, item.description ?? "");
    }
    featureEngine.setFeatureConfig(Array.isArray(features) ? features : []);
    populateEditorFactionOptions();
    populateEditorLevelOptions();
    populateEditorUnitOptions();
    populateEditorTerrainOptions();
    setEditorOptionVisibility();
    applyCampaignInitConfig(campaignInit);
    ensureCampaignDefaults();
    sanitizeCampaignAssignments();
    if (state.uiMode === "campaign") {
      renderCampaignRoster();
      renderCampaignMapPreview();
    }
    return true;
  } catch (error) {
    state.piecesConfig = DEFAULT_PIECES.map(normalizePieceConfig);
    setTerrainConfig(DEFAULT_TERRAIN);
    setGradeConfig(DEFAULT_GRADE_CONFIG);
    setRangeConfig(DEFAULT_RANGE);
    setStatusConfig(DEFAULT_STATUS);
    state.namePools.kingdom = [];
    state.namePools.monster = [];
    featureDescriptionMap.clear();
    for (const item of DEFAULT_FEATURES) {
      featureDescriptionMap.set(item.name, item.description ?? "");
    }
    featureEngine.setFeatureConfig(DEFAULT_FEATURES);
    populateEditorFactionOptions();
    populateEditorLevelOptions();
    populateEditorUnitOptions();
    populateEditorTerrainOptions();
    setEditorOptionVisibility();
    applyCampaignInitConfig(DEFAULT_CAMPAIGN_INIT);
    ensureCampaignDefaults();
    sanitizeCampaignAssignments();
    if (state.uiMode === "campaign") {
      renderCampaignRoster();
      renderCampaignMapPreview();
    }
    turnInfoEl.textContent = "已使用内置默认数据（配置读取失败）";
    log(`警告：${error.message}，已自动切换到内置默认数据。`);
    return false;
  }
}

async function init() {
  render();
  await reloadGameConfigs();
  ensureCampaignDefaults();
  renderCampaignRoster();
  try {
    await prepareCampaignLevelMap(state.campaign.currentLevel, { reroll: true });
  } catch (error) {
    log(`加载战役关卡失败：${error.message}`);
  }
  resetEditorMap();
  setUIMode("menu");
}

canvas.addEventListener("click", onCanvasClick);
canvas.addEventListener("mousedown", onCanvasMouseDown);
canvas.addEventListener("mousemove", onCanvasMouseMove);
canvas.addEventListener("mouseleave", onCanvasMouseLeave);
canvas.addEventListener("contextmenu", onCanvasContextMenu);
document.addEventListener("mouseup", stopEditorPainting);
endUnitActionBtn.addEventListener("click", endCurrentUnitAction);
restartBtn?.addEventListener("click", () => {
  if (state.campaign.inBattle) {
    log("战役模式已禁用“重新开始”。");
    return;
  }
  log("“测试战斗”功能已移除。请使用战役模式或地图编辑器开战。");
});
closeDetailBtn.addEventListener("click", closeUnitDetail);
openEditorBtn.addEventListener("click", () => {
  resetEditorMap();
  setUIMode("editor");
});
openCampaignBtn.addEventListener("click", async () => {
  ensureCampaignDefaults();
  try {
    await prepareCampaignLevelMap(state.campaign.currentLevel, { reroll: true });
  } catch (error) {
    log(`加载战役地图失败：${error.message}`);
    return;
  }
  setUIMode("campaign");
});
backToMenuBtn.addEventListener("click", () => {
  if (state.campaign.inBattle) {
    log("战役进行中，已禁用“返回主界面”。");
    return;
  }
  setUIMode("menu");
});
campaignBackBtn?.addEventListener("click", () => {
  log("战役模式已禁用“返回主界面”。");
});
campaignPreviewCanvas?.addEventListener("click", onCampaignPreviewClick);
campaignRerollMapBtn?.addEventListener("click", async () => {
  try {
    await prepareCampaignLevelMap(state.campaign.currentLevel, { reroll: true });
  } catch (error) {
    log(`切换战役地图失败：${error.message}`);
  }
});
campaignRecruitBtn?.addEventListener("click", recruitRandomKingdomUnit);
campaignStartLevelBtn?.addEventListener("click", startCampaignLevelBattle);
campaignRosterListEl.addEventListener("click", onCampaignRosterClick);
campaignRosterListEl.addEventListener("mousemove", onCampaignRosterMouseMove);
campaignRosterListEl.addEventListener("mouseleave", onCampaignRosterMouseLeave);
campaignRosterListEl.addEventListener("contextmenu", onCampaignRosterContextMenu);
editorTypeEl.addEventListener("change", () => {
  state.editor.placeType = editorTypeEl.value;
  setEditorOptionVisibility();
});
editorSideEl.addEventListener("change", () => {
  state.editor.side = editorSideEl.value;
  if (state.editor.side !== "enemy" && state.editor.intent === "decapitation") {
    state.editor.intent = "aggressive";
    editorIntentEl.value = "aggressive";
  }
});
editorFactionEl?.addEventListener("change", () => {
  state.editor.faction = editorFactionEl.value;
  populateEditorUnitOptions();
});
editorLevelEl?.addEventListener("change", () => {
  state.editor.level = editorLevelEl.value;
  populateEditorUnitOptions();
});
editorUnitNameEl.addEventListener("change", () => {
  state.editor.unitName = editorUnitNameEl.value;
});
editorTerrainNameEl.addEventListener("change", () => {
  state.editor.terrainName = editorTerrainNameEl.value;
});
editorIntentEl.addEventListener("change", () => {
  state.editor.intent = editorIntentEl.value;
});
editorRoundLimitEl.addEventListener("change", () => {
  const value = clamp(Math.floor(Number(editorRoundLimitEl.value) || 20), 1, 999);
  state.editor.roundLimit = value;
  editorRoundLimitEl.value = String(value);
});
eraseCellBtn.addEventListener("click", () => {
  state.editor.eraseMode = !state.editor.eraseMode;
  eraseCellBtn.textContent = `擦除模式：${state.editor.eraseMode ? "开" : "关"}`;
});
saveMapBtn.addEventListener("click", saveEditorMap);
loadMapBtn?.addEventListener("click", () => {
  if (!loadMapFileInput) return;
  loadMapFileInput.value = "";
  loadMapFileInput.click();
});
loadMapFileInput?.addEventListener("change", async () => {
  const file = loadMapFileInput.files?.[0];
  if (!file) return;
  try {
    await reloadGameConfigs();
    await loadEditorMapFromFile(file);
  } catch (error) {
    log(`读取地图失败：${error.message}`);
  } finally {
    loadMapFileInput.value = "";
  }
});
editorTestBattleBtn.addEventListener("click", async () => {
  await reloadGameConfigs();
  startBattleFromEditorMap();
});
unitDetailModal.addEventListener("click", (event) => {
  if (event.target === unitDetailModal) {
    closeUnitDetail();
  }
});

init();
