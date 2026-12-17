<template>
	<div class="section-content-container" :class="{ animate: animateView }" :style="{ 'animation-delay': animationDelay }" id="npcs">
		<div class="npc-list-container">
			<div class="role-filter" role="tablist" aria-label="Filter NPCs by role">
				<button
					v-for="f in filters"
					:key="f.key"
					type="button"
					role="tab"
					:aria-selected="selected === f.key"
					:class="{ active: selected === f.key }"
					:disabled="f.count === 0 && f.key !== 'all'"
					@click="selected = f.key"
				>
					{{ f.label }} <span class="count">{{ f.count }}</span>
				</button>
			</div>

			<div v-if="!npcs.length" class="npc-none">
				No NPCs on file. Add COMP/CON or Foundry NPC exports to <code>src/assets/npcs/</code>.
			</div>

			<section v-for="group in visibleGroups" :key="group.key" class="role-section">
				<h2 class="role-header">
					{{ group.label }}
					<span class="count">{{ group.items.length }}</span>
				</h2>
				<div class="npc-grid">
					<Npc v-for="item in group.items" :key="item._key" :npc="item" :animate="animate" />
				</div>
			</section>
		</div>
	</div>
</template>

<script>
import Npc from "@/components/Npc.vue";
import { normalizeNpc } from "@/components/npcFormat.js";

// Sections appear in this order. Any other role (or none) goes under "Other".
const ROLES = ["artillery", "striker", "defender", "support", "controller", "template"];

export default {
	components: { Npc },
	props: {
		animate: { type: Boolean, required: true },
		npcs: { type: Array, default: () => [] },
	},
	data() {
		return {
			animateView: this.animate,
			animationDelay: "0s",
			selected: "all",
		};
	},
	computed: {
		groups() {
			const buckets = {};
			this.npcs.forEach((raw) => {
				const n = normalizeNpc(raw);
				const role = String((n.class && n.class.data && n.class.data.role) || "").trim().toLowerCase();
				const key = ROLES.includes(role) ? role : "other";
				(buckets[key] = buckets[key] || []).push(raw);
			});
			return [...ROLES, "other"].map((key) => ({
				key,
				label: key === "other" ? "Other" : key[0].toUpperCase() + key.slice(1),
				items: buckets[key] || [],
			}));
		},
		filters() {
			const roleFilters = this.groups
				.filter((g) => g.key !== "other" || g.items.length)
				.map((g) => ({ key: g.key, label: g.label, count: g.items.length }));
			return [{ key: "all", label: "All", count: this.npcs.length }, ...roleFilters];
		},
		visibleGroups() {
			return this.groups.filter((g) => g.items.length && (this.selected === "all" || this.selected === g.key));
		},
	},
};
</script>

<style scoped>
.npc-list-container {
	padding: 0 1em 1em;
	height: calc(100vh - 96px);
	overflow-y: auto;
	box-sizing: border-box;
}

.section-content-container {
	border: 0px solid transparent;
}

.role-filter {
	position: sticky;
	top: 0;
	z-index: 2;
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	padding: 1em 0 0.75em;
	background: var(--secondary-color);
}
.role-filter button {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 20px;
	font-weight: 800;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--primary-color);
	background: var(--secondary-color, #1b2122);
	border: 1px solid var(--primary-color);
	padding: 0.2em 0.9em;
	cursor: pointer;
}
.role-filter button:hover:not(:disabled) {
	background: var(--highlight-hover);
}
.role-filter button.active {
	background: var(--primary-color);
	color: var(--text-pilot-header);
}
.role-filter button.active:hover {
	color: var(--primary-color);
}
.role-filter button:disabled {
	opacity: 0.35;
	cursor: default;
}
.count {
	font-size: 0.75em;
	opacity: 0.75;
	margin-left: 0.3em;
}

.role-section {
	margin-bottom: 1.5em;
}
.role-header {
	font-family: "Big Shoulders Display", sans-serif;
	font-size: 30px;
	font-weight: 800;
	letter-spacing: 0.15em;
	text-transform: uppercase;
	color: var(--primary-color);
	border-bottom: 2px solid var(--primary-color);
	margin: 0.25em 0 0.6em;
	padding-bottom: 0.1em;
}

.npc-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	align-items: start;
	gap: 1.25em;
}

.npc-none {
	color: rgba(255, 255, 255, 0.6);
	font-family: "Titillium Web", sans-serif;
	font-size: 18px;
	padding: 2em;
}

@media (max-width: 1400px) {
	.npc-grid {
		grid-template-columns: minmax(0, 1fr);
	}
}
</style>