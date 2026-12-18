// Helpers for showing COMP/CON NPC exports.
// NPC features store their numbers per tier, e.g. damage [5, 7, 9] or text like "{+2/+3/+4}".
import lancerData from "@massif/lancer-data";

const TAGS = Object.fromEntries((lancerData.tags || []).map((t) => [t.id, t]));
// Frequency tags some exports use that aren't in the core tag list
const EXTRA_TAGS = {
	tg_scene: { name: "{VAL}/Scene" },
	tg_round: { name: "{VAL}/Round" },
	tg_encounter: { name: "{VAL}/Encounter" },
	tg_mission: { name: "{VAL}/Mission" },
};

// Never shown to players.
export const GM_ONLY_FIELDS = ["gmDescription", "tactics"];

export function tierIndex(npc) {
	const t = Number(npc && npc.tier);
	if (!Number.isFinite(t)) return 0;
	return Math.min(Math.max(Math.round(t), 1), 3) - 1;
}

export function tierValue(value, i) {
	if (Array.isArray(value)) return value.length ? (value[i] !== undefined ? value[i] : value[value.length - 1]) : undefined;
	return value;
}

// "{+2/+3/+4}" -> "+3" at tier 2. Braces without a slash are left alone.
export function tierText(text, i) {
	if (!text) return "";
	return String(text).replace(/\{([^{}]*\/[^{}]*)\}/g, (match, inner) => {
		const parts = inner.split("/");
		return (parts[i] !== undefined ? parts[i] : parts[parts.length - 1]).trim();
	});
}

export function tagName(tag, i) {
	if (!tag) return "";
	const id = tag.id || tag.lid;
	const def = TAGS[id] || EXTRA_TAGS[id];
	let name = def
		? def.name
		: String(tag.name || id || "")
				.replace(/^tg_/, "")
				.replace(/_/g, " ")
				.replace(/\b\w/g, (c) => c.toUpperCase());
	const val = tierValue(tag.val, i);
	if (name.includes("{VAL}")) name = name.replace("{VAL}", val !== undefined && val !== null ? val : "");
	else if (val !== undefined && val !== null && val !== "") name += ` ${val}`;
	return name;
}

export function className(npc) {
	return (npc && npc.class && npc.class.data && npc.class.data.name) || "Unknown Class";
}

export function npcName(npc) {
	const n = npc && typeof npc.name === "string" ? npc.name.trim() : "";
	var dirtyName = n || className(npc);
	dirtyName = dirtyName.replace(/T\d |Horror |Industrial |Specop |Commander |Elite |Exotic |Grunt |Mercenary |Pirate |RPV |Ship |Spacer |Ultra |Vehicle |Veteran |Puppeteer /g, "");
	return dirtyName;
}

export function npcRole(npc) {
	const role = npc && npc.class && npc.class.data && npc.class.data.role;
	return role ? String(role).replace(/\b\w/g, (c) => c.toUpperCase()) : "";
}

export function npcTierLabel(npc) {
	const t = Number(npc && npc.tier);
	return Number.isFinite(t) ? `Tier ${t}` : npc && npc.tier ? String(npc.tier) : "";
}

export function templateNames(npc) {
	return ((npc && npc.templates) || [])
		.map((t) => (typeof t === "string" ? t : (t.data && t.data.name) || t.name || t.id))
		.filter(Boolean)
		.map((n) => String(n).replace(/^npc-?\w*_npct_/, "").replace(/_/g, " "));
}

function formatSize(size) {
	if (Array.isArray(size)) size = size[0];
	if (size === 0.5) return "½";
	return size !== undefined && size !== null ? String(size) : "—";
}

// Stat block: current COMP/CON exports keep it in combat_data.stats.max;
// fall back to the class's per-tier numbers if that's missing.
export function npcStats(npc) {
	const i = tierIndex(npc);
	const max = (npc && npc.combat_data && npc.combat_data.stats && npc.combat_data.stats.max) || (npc && npc.stats) || {};
	const cls = (npc && npc.class && npc.class.data && npc.class.data.stats) || {};
	const pick = (...keys) => {
		for (const k of keys) if (max[k] !== undefined && max[k] !== null) return max[k];
		for (const k of keys) if (cls[k] !== undefined) return tierValue(cls[k], i);
		return undefined;
	};
	const show = (v) => (v === undefined || v === null ? "—" : v);
	const signed = (v) => (v === undefined || v === null ? "—" : v > 0 ? `+${v}` : String(v));
	const size = max.size !== undefined ? max.size : tierValue(cls.sizes, i) || tierValue(cls.size, i);
	return {
		main: [
			{ label: "HP", value: show(pick("hp")) },
			{ label: "Armor", value: show(pick("armor")) },
			{ label: "Evasion", value: show(pick("evasion")) },
			{ label: "E-Def", value: show(pick("edef")) },
			{ label: "Speed", value: show(pick("speed")) },
			{ label: "Sensors", value: show(pick("sensorRange", "sensor_range", "sensor")) },
			{ label: "Save", value: show(pick("saveTarget", "save")) },
			{ label: "Heat Cap", value: show(pick("heatcap", "heatCapacity")) },
			{ label: "Structure", value: show(pick("structure")) },
			{ label: "Stress", value: show(pick("stress")) },
			{ label: "Size", value: formatSize(size) },
			{ label: "Activations", value: show(pick("activations")) },
		],
		skills: [
			{ label: "Hull", value: signed(pick("hull")) },
			{ label: "Agi", value: signed(pick("agi", "agility")) },
			{ label: "Sys", value: signed(pick("sys", "systems")) },
			{ label: "Eng", value: signed(pick("eng", "engineering")) },
		],
	};
}

// Turns one feature into display-ready pieces for the NPC's tier.
export function featureView(feature, npc) {
	const i = tierIndex(npc);
	const d = (feature && feature.data) || feature || {};
	const type = d.type || "Feature";
	const details = [];
	const hasActions = Boolean(d.actions);
	const hasDeployables = Boolean(d.deployables);
	const actions = [];
	const deployables = [];

	if (type === "Weapon") {
		if (d.weapon_type) details.push(d.weapon_type);
		const atk = tierValue(d.attack_bonus, i);
		if (atk !== undefined && atk !== null) details.push(`${atk >= 0 ? "+" : ""}${atk} to hit`);
		const acc = tierValue(d.accuracy, i);
		if (acc) details.push(acc > 0 ? `+${acc} Accuracy` : `+${-acc} Difficulty`);
		(d.range || []).forEach((r) => details.push(`${r.type} ${tierValue(r.val, i)}`));
		const damage = d.damage || [];
		const tierDamage = Array.isArray(damage[0]) ? tierValue(damage, i) || [] : damage;
		tierDamage.forEach((dmg) => {
			if (!dmg) return;
			const val = tierValue(dmg.damage !== undefined ? dmg.damage : dmg.val, i);
			if (val !== undefined && val !== "") details.push(`${val} ${dmg.type || ""}`.trim());
		});
	} else if (type === "Tech") {
		if (d.tech_type) details.push(`${d.tech_type} Tech`);
		const atk = tierValue(d.attack_bonus, i);
		if (atk !== undefined && atk !== null) details.push(`${atk >= 0 ? "+" : ""}${atk} Tech Attack`);
		const acc = tierValue(d.accuracy, i);
		if (acc) details.push(acc > 0 ? `+${acc} Accuracy` : `+${-acc} Difficulty`);
	}

	if (hasActions) {
		for (let action of d.actions) {
			actions.push({
				name: action.name,
				activation: action.activation.toUpperCase(),
				frequency: action.frequency ? action.frequency.toUpperCase() : "",
				trigger: action.trigger ? action.trigger : "",
				detail: tierText((action.detail || action.effect) ? (action.detail || action.effect) : "").split("<br>"),
			});
		}
	}

	if (hasDeployables) {
		for (let deployable of d.deployables) {
			deployables.push({
				name: deployable.name,
				activation: deployable.activation.toUpperCase(),
				detail: tierText((deployable.detail || deployable.effect) ? (deployable.detail || deployable.effect) : "").split("<br>"),
				size: deployable.size,
				hp: tierValue(deployable.hp, i),
				evasion: tierValue(deployable.evasion, i),
				edef: tierValue(deployable.edef, i),
				hasStats: (deployable.size && deployable.hp && deployable.evasion && deployable.edef),
			});
		}
	}

	return {
		key: feature.instanceId || d.id || d.name,
		name: d.name || "Unnamed Feature",
		type,
		fromTemplate: !!(d.origin && (/npct_/.test(d.origin) || d.origin.type === "Template")),
		tags: (d.tags || []).map((t) => tagName(t, i)).filter(Boolean),
		details,
		actions,
		hasActions,
		deployables,
		hasDeployables,
		trigger: tierText(d.trigger, i),
		effect: tierText(d.effect, i),
		onHit: tierText(d.on_hit ? d.on_hit.detail : "", i),
	};
}

export function npcFeatures(npc) {
	const list = (npc && (npc.features || npc.items)) || [];
	return list.map((f) => featureView(f, npc));
}

export function classFlavor(npc) {
	const info = npc && npc.class && npc.class.data && npc.class.data.info;
	return (info && info.flavor) || "";
}

// Image lookup order: a file you add yourself, then the COMP/CON portrait, then a placeholder.
export function portraitCandidates(npc) {
	const list = [];
	if (npc && npc._fileBase) list.push(`/npcs/${npc._fileBase}.webp`);
	const img = (npc && npc.img) || {};
	if (img.cloud_portrait) list.push(img.cloud_portrait);
	if (img.portrait && /^(https?:)?\//.test(img.portrait)) list.push(img.portrait);
	list.push("/icons/npc.svg");
	return list;
}

export function nextPortrait(event, npc) {
	const img = event.target;
	const list = portraitCandidates(npc);
	const step = Number(img.dataset.step || 0) + 1;
	if (step < list.length) {
		img.dataset.step = String(step);
		img.src = list[step];
		if (step === list.length - 1) img.classList.add("placeholder");
	}
}

// ---------------------------------------------------------------------------
// Foundry VTT support: turns a Foundry "npc" actor export into the same shape
// as a COMP/CON NPC export, so the rest of the page can treat them alike.
// GM-only text (class tactics, actor notes) is dropped here.
// ---------------------------------------------------------------------------
const FOUNDRY_STAT_KEYS = {
	sensor_range: "sensorRange",
	save: "saveTarget",
};

export function isFoundryNpc(raw) {
	return !!(raw && raw.system && Array.isArray(raw.items) && (raw.type === "npc" || raw.items.some((it) => it.type === "npc_class")));
}

export function normalizeNpc(raw) {
	if (!isFoundryNpc(raw)) return raw;
	const items = raw.items || [];
	const tier = Number(raw.system.tier) || 1;
	const ti = Math.min(Math.max(tier, 1), 3) - 1;

	const clsItem = items.find((it) => it.type === "npc_class");
	const cls = (clsItem && clsItem.system) || {};
	const baseStats = (cls.base_stats && (cls.base_stats[ti] || cls.base_stats[0])) || {};

	const featureItems = items.filter((it) => it.type === "npc_feature" && !(it.system && it.system.disabled));

	// Class stats for this tier, then template/feature bonuses and overrides
	const max = {};
	Object.keys(baseStats).forEach((k) => {
		max[FOUNDRY_STAT_KEYS[k] || k] = baseStats[k];
	});
	featureItems.forEach((it) => {
		const bonus = (it.system && it.system.bonus) || {};
		Object.keys(bonus).forEach((k) => {
			const v = Number(bonus[k]);
			if (bonus[k] === null || bonus[k] === undefined || !Number.isFinite(v) || !v) return;
			const key = FOUNDRY_STAT_KEYS[k] || k;
			max[key] = (Number(max[key]) || 0) + v;
		});
	});
	featureItems.forEach((it) => {
		const override = (it.system && it.system.override) || {};
		Object.keys(override).forEach((k) => {
			if (override[k] === null || override[k] === undefined) return;
			max[FOUNDRY_STAT_KEYS[k] || k] = override[k];
		});
	});

	const isRealImage = (src) => src && !/^systems\//.test(src) && !/mystery-man|\/icons\/svg\//.test(src);
	const portrait = [raw.img, raw.prototypeToken && raw.prototypeToken.texture && raw.prototypeToken.texture.src].find(isRealImage) || "";

	return {
		_fileBase: raw._fileBase,
		_key: raw._key,
		id: raw._id || raw.name,
		name: raw.name || "",
		tag: "",
		tier,
		description: "",
		img: { cloud_portrait: portrait, portrait: "" },
		class: {
			data: {
				name: (clsItem && clsItem.name) || "Unknown Class",
				role: cls.role || "",
				info: { flavor: cls.flavor || "" },
			},
		},
		templates: items.filter((it) => it.type === "npc_template").map((it) => ({ id: it.system && it.system.lid, data: { name: it.name } })),
		features: featureItems.map((it) => {
			const sys = it.system || {};
			return {
				instanceId: it._id,
				data: {
					id: sys.lid,
					name: it.name,
					type: sys.type,
					origin: sys.origin,
					effect: sys.effect,
					trigger: sys.trigger,
					on_hit: sys.on_hit,
					tags: sys.tags || [],
					weapon_type: sys.weapon_type,
					tech_type: sys.type === "Tech" ? sys.tech_type : undefined,
					attack_bonus: sys.attack_bonus,
					accuracy: sys.accuracy,
					damage: sys.damage,
					range: sys.range,
				},
			};
		}),
		combat_data: { stats: { max } },
	};
}