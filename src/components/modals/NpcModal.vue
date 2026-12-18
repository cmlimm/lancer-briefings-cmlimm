<template>
	<div class="npc-modal">
		<div class="npc-modal-header">
			<div class="npc-title">
				<h1>{{ name }}</h1>
				<h2>{{ subtitle }}</h2>
			</div>
			<button class="npc-close" type="button" aria-label="Close" @click="$emit('close')">✕</button>
		</div>

		<div class="npc-modal-body">
			<div class="npc-left">
				<div v-if="notTemplate">
					<div class="npc-portrait">
						<img :src="portraits[0]" :alt="name" @error="onPortraitError" />
					</div>

					<!-- <div class="npc-chips" v-if="templates.length">
						<span class="npc-chip" v-for="t in templates" :key="t">{{ t }}</span>
					</div> -->

					<div class="npc-stats">
						<div class="npc-stat" v-for="s in stats.main" :key="s.label">
							<span class="label">{{ s.label }}</span>
							<span class="value">{{ s.value }}</span>
						</div>
					</div>
					<div class="npc-skills">
						<span v-for="s in stats.skills" :key="s.label">
							{{ s.label }} <b>{{ s.value }}</b>
						</span>
					</div>
				</div>

				<div class="npc-text" v-if="n.description">
					<h3>Dossier</h3>
					<div v-html="n.description"></div>
				</div>
				<div class="npc-text" v-if="flavor">
					<h3>{{ className }}</h3>
					<div v-html="flavor"></div>
				</div>
			</div>

			<div class="npc-right">
				<h3>Systems and Armaments</h3>
				<div v-if="!features.length" class="npc-empty">No features on record.</div>
				<div class="npc-feature" v-for="f in features" :key="f.key">
					<div class="feature-head">
						<span class="feature-type">{{ f.type }}</span>
						<span class="feature-name">{{ f.name }}</span>
					</div>
					<div class="feature-details" v-if="f.details.length">{{ f.details.join(" // ") }}</div>
					<div class="feature-actions" v-if="f.hasActions" v-for="a in f.actions" :key="a.key">
						<!-- <span>[{{ a.name }}] </span> -->
						<span><b>[{{ a.activation }}] </b></span>
						<span v-if="a.frequency"><b>[{{ a.frequency }}]</b></span><br>
						<span v-if="a.trigger"><i>{{ a.trigger }}</i><br></span>
						<div class="feature-action-details" v-for="d in a.detail" :key="d.key"><div v-html="d"></div></div>
					</div>
					<div class="feature-actions" v-if="f.hasDeployables" v-for="d in f.deployables" :key="d.key">
						<!-- <span>[{{ d.name }}] </span> -->
						<span><b>[{{ d.activation }}] </b></span>
						<div class="feature-action-details" v-for="det in d.detail" :key="det.key">
							<div v-html="det"></div>
						</div>
						<div class="feature-action-details-deployables-stats" v-if="d.hasStats">
							Size {{d.size}} // HP {{d.hp}} // Evasion {{d.evasion}} // E-Def {{d.edef}}
						</div>
					</div>
					<div class="feature-tags" v-if="f.tags.length">
						<span class="npc-chip" v-for="t in f.tags" :key="t">{{ t }}</span>
					</div>
					<div class="feature-trigger" v-if="f.trigger"><b>Trigger:</b> <span v-html="f.trigger"></span></div>
					<div class="feature-effect" v-if="f.effect" v-html="f.effect"></div>
					<div class="feature-onhit" v-if="f.onHit"><b>On hit:</b> <span v-html="f.onHit"></span></div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import {
	npcName,
	className,
	npcRole,
	npcTierLabel,
	templateNames,
	npcStats,
	npcFeatures,
	classFlavor,
	portraitCandidates,
	nextPortrait,
	normalizeNpc,
} from "@/components/npcFormat.js";

export default {
	name: "NpcModal",
	props: {
		npc: { type: Object, required: true },
	},
	emits: ["close"],
	computed: {
		n() {
			// COMP/CON and Foundry exports both end up in the same shape
			return normalizeNpc(this.npc);
		},
		name() {
			return npcName(this.n);
		},
		className() {
			return className(this.n);
		},
		subtitle() {
			const parts = [];
			if (npcName(this.n) !== className(this.n)) parts.push(className(this.n));
			if (this.n.tag) parts.push(this.n.tag);
			const tier = npcTierLabel(this.n);
			if (tier) parts.push(tier);
			const role = npcRole(this.n);
			if (role) parts.push(role);
			return parts.join(" // ");
		},
		templates() {
			return templateNames(this.n);
		},
		stats() {
			return npcStats(this.n);
		},
		features() {
			return npcFeatures(this.n);
		},
		flavor() {
			return classFlavor(this.n);
		},
		portraits() {
			return portraitCandidates(this.n);
		},
		notTemplate: function () {
			return npcRole(this.n) != "Template"
		}
	},
	methods: {
		onPortraitError(event) {
			nextPortrait(event, this.n);
		},
	},
};
</script>

<style scoped>
.npc-modal {
	position: relative;
	z-index: 50; /* sit above the dark overlay */
	width: 1400px;
	max-width: 95vw;
	max-height: 90vh;
	display: flex;
	flex-direction: column;
	background: var(--secondary-color);
	border: 1px solid var(--primary-color);
	color: var(--text-pilot-value);
	font-family: "Titillium Web", sans-serif;
}
.npc-modal-header {
	display: flex;
	align-items: center;
	background: var(--primary-color);
	color: var(--text-pilot-header);
	padding: 0.5em 1em;
}
.npc-title {
	flex: 1;
	min-width: 0;
}
.npc-title h1 {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 40px;
	font-weight: 800;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	margin: 0;
	line-height: 1.1;
}
.npc-title h2 {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 20px;
	font-weight: 600;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	margin: 0;
}
.npc-close {
	background: none;
	border: 2px solid currentColor;
	color: inherit;
	font-size: 22px;
	width: 40px;
	height: 40px;
	cursor: pointer;
}

.npc-modal-body {
	display: flex;
	gap: 1.5em;
	padding: 1.25em;
	overflow-y: auto;
	min-height: 0;
}
.npc-left {
	flex: 0 0 420px;
	display: flex;
	flex-direction: column;
	gap: 0.8em;
}
.npc-right {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 0.8em;
}
h3 {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 20px;
	font-weight: 800;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--primary-color);
	margin: 0 0 0.3em;
}

.npc-portrait img {
	height: 100%;
	object-fit: cover;
	object-position: top;
	display: block;
	margin-bottom: 1em;
}
.npc-portrait img.placeholder {
	object-fit: contain;
	padding: 25%;
	box-sizing: border-box;
	opacity: 0.5;
}

.npc-stats {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 4px;
}
.npc-stat {
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 1px solid var(--primary-color);
	padding: 3px 0;
}
.npc-stat .label {
	font-size: 11px;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-pilot-code);
}
.npc-stat .value {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 26px;
	font-weight: 800;
	color: var(--primary-color);
	line-height: 1.1;
}
.npc-skills {
	display: flex;
	justify-content: space-between;
	font-size: 14px;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-pilot-code);
}
.npc-skills b {
	color: var(--primary-color);
	font-size: 18px;
}

.npc-text {
	font-size: 15px;
	line-height: 1.5;
	color: var(--text-pilot-value);
}
.npc-text :deep(p) {
	margin: 0 0 0.5em;
}

.npc-chips,
.feature-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}
.npc-chip {
	font-size: 13px;
	border: 1px solid var(--primary-color);
	padding: 1px 8px;
	white-space: nowrap;
	text-transform: uppercase;
	letter-spacing: 0.06em;
}

.npc-feature {
	border-left: 3px solid var(--primary-color);
	background: var(--highlight-hover);
	padding: 0.6em 0.9em;
	display: flex;
	flex-direction: column;
	gap: 0.35em;
}
.feature-head {
	display: flex;
	align-items: baseline;
	gap: 0.6em;
}
.feature-type {
	font-size: 12px;
	letter-spacing: 0.15em;
	text-transform: uppercase;
	color: var(--primary-color);
}
.feature-name {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 22px;
	font-weight: 800;
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: var(--primary-color);
}
.feature-details {
	font-family: "Inconsolata", monospace;
	font-size: 15px;
	color: var(--text-pilot-value);
}
.feature-trigger,
.feature-effect,
.feature-onhit,
.feature-actions {
	font-size: 15px;
	line-height: 1.45;
	color: var(--text-pilot-value);
}

.feature-action-details {
	margin-top: 0.4em;
	margin-bottom: 0.4em;
}


.feature-action-details-deployables-stats {
	font-family: "Inconsolata", monospace;
	font-size: 15px;
	color: var(--text-pilot-value);
}

.npc-empty {
	color: rgba(255, 255, 255, 0.5);
}
</style>