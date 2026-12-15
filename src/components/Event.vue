<template>
	<div class="event">
		<div class="name">
			<h1>{{ event.location }} // {{ event.time }}</h1>
			<h2>{{ event.title }}</h2>
		</div>
		<img class="thumbnail" :src="event.thumbnail" />
		<vue-markdown-it :source="getPreview" class="markdown" />

		<a @click.prevent="selectEvent">Read More</a>
	</div>
</template>

<script>
import { VueMarkdownIt } from '@f3ve/vue-markdown-it';
import EventModal from "@/components/modals/EventModal.vue";

import removeMd from "remove-markdown";

export default {
	name: "Event",
	components: {
		VueMarkdownIt,
		EventModal,
	},
	props: {
		event: {
			type: Object,
			required: true,
		},
	},
	computed: {
		getPreview() {
			return this.event.content.substring(0, 100) + "...";
		},
	},
	methods: {
		selectEvent() {
			this.$emit('select-event', this.event)
		}
	}
}
</script>
