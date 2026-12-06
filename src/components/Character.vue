<template>
	<div class="character">
		<div class="name">
			<h2>{{ character.name }} ({{ character.age }}) // {{ character.pronounces }}</h2>

			<h1>{{ character.affiliation }}</h1>
		</div>
		<div class="preview">
			{{ character.description }}
		</div>
		<img class="thumbnail" :src="character.thumbnail" v-if="character.thumbnail"/>
	</div>
</template>

<script>
import EventModal from "@/components/modals/EventModal.vue";

export default {
	name: "Character",
	components: {
		EventModal,
	},
	props: {
		character: {
			type: Object,
			required: true,
		},
	},
}
</script>
