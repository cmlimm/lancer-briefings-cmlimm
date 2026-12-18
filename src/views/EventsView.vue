<template>
	<div id="eventsView" :class="{ animate: animateView }" :style="{ 'animation-delay': animationDelay }" class="content-container">
		<section id="events" :class="{ animate: animate }" class="section-container">
			<div class="section-header clipped-medium-backward">
				<img src="/icons/clockwork.svg" />
				<h1>BEATS</h1>
			</div>
			<div class="section-content-container">
				<div class="events-list-container">
					<Event
						v-for="item in events"
						:key="item.title"
						:event="item"
						:animate="animate"
						@select-event="selectEvent(item)" />
				</div>
			</div>
		</section>
		<section id="events-logs" :class="{ animate: animate }" class="section-container">
			<div style="height: 52px; overflow: hidden">
				<div class="section-header clipped-medium-backward-events-logs">
					<img src="/icons/conversation.svg" />
					<h1>EVENT LOG</h1>
				</div>
				<div class="rhombus-back">&nbsp;</div>
			</div>
			<div class="section-content-container extra-margins">
				<div class="event" v-if="selectedEvent.title">
					<div class="name">
						<h1>{{ selectedEvent.location }} // {{ selectedEvent.time }}</h1>
						<h2>{{ selectedEvent.title }}</h2>
					</div>
					<vue-markdown-it :source="selectedEvent.content" class="markdown" />
				</div>
				<div class="event" v-else-if="events.length && events[0].title">
					<div class="name">
						<h1>{{ events[0].location }} // {{ events[0].time }}</h1>
						<h2>{{ events[0].title }}</h2>
					</div>
					<vue-markdown-it :source="events[0].content" class="markdown" />
				</div>
			</div>
		</section>
		<section id="characters" :class="{ animate: animate }" class="section-container">
			<div class="section-header clipped-medium-backward">
				<img src="/icons/npc.svg" />
				<h1>CHARACTERS</h1>
			</div>
			<div class="section-content-container">
				<div class="characters-list-container">
					<Character
						v-for="item in characters"
						:key="item.name"
						:character="item"
						:animate="animate"/>
				</div>
			</div>
		</section>
	</div>
</template>

<script>
import { VueMarkdownIt } from '@f3ve/vue-markdown-it';
import { ref, watch } from 'vue'
import Event from "@/components/Event.vue";
import Character from "@/components/Character.vue";

export default {
	components: {
		VueMarkdownIt,
		Event,
		Character,
	},
	props: {
		animate: {
			type: Boolean,
			required: true,
		},
		events: {
			type: Array,
			required: true,
		},
		characters: {
			type: Array,
			required: true,
		}
	},
	data() {
		return {
			animateView: this.animate,
			animationDelay: "0s",
			selectedEvent:{
				type: Object,
			}
		};
	},
	methods: {
		selectEvent(event) {
			this.selectedEvent = event;
		}
	},
};
</script>
