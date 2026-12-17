<template>
	<div class="npc-card" role="button" tabindex="0" @click="openModal" @keydown.enter="openModal">
		<div class="npc-header">
			<div class="npc-title">
				<h1>{{ name }}</h1>
				<h2>{{ subtitle }}</h2>
			</div>
			<div class="npc-tier" v-if="tierLabel">{{ tierLabel }}</div>
		</div>
		<div class="npc-card-border">
			<div class="npc-body" v-if="notTemplate">
				<div class="npc-portrait">
					<img :src="portraits[0]" :alt="name" @error="onPortraitError" />
				</div>

				<div class="npc-info">
					<div class="npc-chips" v-if="templates.length">
						<span class="npc-chip template" v-for="t in templates" :key="t">{{ t }}</span>
					</div>

					<div class="npc-description" v-if="n.description" v-html="n.description"></div>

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
			</div>

			<div class="npc-template-spacing" v-if="!notTemplate"></div>

			<div class="npc-features" v-if="features.length">
				<span class="npc-chip" v-for="f in features" :key="f.key" :class="'type-' + f.type.toLowerCase()">
					<em>{{ f.type }}</em> {{ f.name }}
				</span>
			</div>

			<div class="npc-more">Full profile ›</div>
		</div>
	</div>
</template>

<script>
import NpcModal from "@/components/modals/NpcModal.vue";
import {
	npcName,
	className,
	npcRole,
	npcTierLabel,
	templateNames,
	npcStats,
	npcFeatures,
	portraitCandidates,
	nextPortrait,
	normalizeNpc,
} from "@/components/npcFormat.js";

export default {
	name: "Npc",
	props: {
		npc: { type: Object, required: true },
		animate: { type: Boolean, default: false },
	},
	computed: {
		n() {
			// COMP/CON and Foundry exports both end up in the same shape
			return normalizeNpc(this.npc);
		},
		name() {
			return npcName(this.n);
		},
		subtitle() {
			const parts = [];
			if (npcName(this.n) !== className(this.n)) parts.push(className(this.n));
			if (this.n.tag) parts.push(this.n.tag);
			const role = npcRole(this.n);
			if (role) parts.push(role);
			return parts.join(" // ");
		},
		tierLabel() {
			return npcTierLabel(this.n);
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
		openModal() {
			this.$oruga.modal.open({
				component: NpcModal,
				custom: true,
				trapFocus: true,
				props: { npc: this.npc },
				class: "custom-modal",
				width: 1400,
			});
		},
	},
};
</script>

<style scoped>
.npc-card {
	display: flex;
	flex-direction: column;
	background: var(--pilot-card-color);
	color: var(--text-pilot-value);
	font-family: "Titillium Web", sans-serif;
	cursor: pointer;
	transition: background 0.15s;
	min-width: 0;
}

.npc-card:focus-visible {
	outline: none;
}

.npc-header {
	display: flex;
	align-items: center;
	gap: 1em;
	background: var(--primary-color);
	color: var(--text-pilot-header);
	padding: 0.4em 3.5em 0.4em 1em;
	clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 100%, 0 100%);
}

.npc-card-border {
	border: 1px solid var(--primary-color);
}
.npc-card-border:hover {
	background: var(--highlight-hover);
}

.npc-title {
	flex: 1;
	min-width: 0;
}
.npc-title h1 {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 30px;
	font-weight: 800;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	margin: 0;
	line-height: 1.1;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.npc-title h2 {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 17px;
	font-weight: 600;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	margin: 0;
}
.npc-tier {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 20px;
	font-weight: 800;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	border: 2px solid currentColor;
	padding: 0 0.5em;
	white-space: nowrap;
}

.npc-body {
	display: flex;
	gap: 1em;
	padding: 1em;
}
.npc-portrait {
	flex: 0 0 200px;
	height: 200px;
}
.npc-portrait img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	object-position: top;
	display: block;
}
.npc-portrait img.placeholder {
	object-fit: contain;
	padding: 25%;
	box-sizing: border-box;
	opacity: 0.5;
}

.npc-info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 0.6em;
}
.npc-description {
	font-size: 15px;
	line-height: 1.4;
	max-height: 4.2em;
	overflow: hidden;
	color: rgba(255, 255, 255, 0.75);
}
.npc-description :deep(p) {
	margin: 0;
}

.npc-stats {
	display: grid;
	grid-template-columns: repeat(6, minmax(0, 1fr));
	gap: 4px;
}
.npc-stat {
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 1px solid var(--primary-color);
	padding: 2px 0;
}
.npc-stat .label {
	font-size: 11px;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-pilot-code);
}
.npc-stat .value {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 24px;
	font-weight: 800;
	color: var(--primary-color);
	line-height: 1.1;
}
.npc-skills {
	display: flex;
	gap: 1.5em;
	font-size: 14px;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-pilot-code);
}
.npc-skills b {
	color: var(--primary-color);
	font-size: 18px;
}

.npc-template-spacing {
	margin-bottom: 1em;
}

.npc-features,
.npc-chips {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}
.npc-features {
	padding: 0 1em 0.5em;
}
.npc-chip {
	font-size: 13px;
	border: 1px solid var(--primary-color);
	padding: 1px 8px;
	white-space: nowrap;
}
.npc-chip em {
	font-style: normal;
	font-size: 11px;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	color: var(--primary-color);
	margin-right: 4px;
}
.npc-chip.template {
	border-color: var(--primary-color);
	color: var(--primary-color);
	text-transform: uppercase;
	letter-spacing: 0.1em;
}

.npc-more {
	margin-top: auto;
	align: flex-end;
	padding: 0.2em 1em 0.6em;
	font-size: 13px;
	letter-spacing: 0.15em;
	text-transform: uppercase;
	color: var(--primary-color);
}
</style>