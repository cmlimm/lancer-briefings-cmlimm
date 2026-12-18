<template>
	<div class="page-wrapper">
		<Header :planet-path="planetPath" :class="{ animate: animate }" :header="header" />
		<Sidebar :animate="animate" :class="{ animate: animate }" />
	</div>
	<div id="router-view-container">
		<router-view :animate="animate" :initial-slug="initialSlug" :missions="missions" :events="events" :characters="characters"
			:pilots="pilots" :npcs="npcs" :clocks="clocks" :reserves="reserves" />
	</div>
	<svg style="visibility: hidden; position: absolute" width="0" height="0" xmlns="http://www.w3.org/2000/svg"
		version="1.1">
		<defs>
			<filter id="round">
				<feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
				<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -5"
					result="goo" />
				<feComposite in="SourceGraphic" in2="goo" operator="atop" />
			</filter>
		</defs>
	</svg>
	<audio autoplay>
		<source src="/startup.ogg" type="audio/ogg" />
	</audio>
</template>

<script>
import Header from "./components/layout/Header.vue";
import Sidebar from "./components/layout/Sidebar.vue";
import Config from "@/assets/info/general-config.json";
import { withBase } from "@/utils/withBase";

export default {
	components: {
		Header,
		Sidebar,
	},

	data() {
		return {
			animate: Config.animate,
			initialSlug: Config.initialSlug,
			planetPath: withBase(Config.planetPath),
			header: Config.header,
			pilotSpecialInfo: Config.pilotSpecialInfo,
			clocks: [],
			events: [],
			characters: [],
			missions: [],
			pilots: [],
			npcs: [],
			npcsTemplates: [],
			reserves: [],
			bonds: [],
		};
	},
	created() {
		this.setTitleFavicon(Config.defaultTitle + " MISSION BRIEFING", withBase(Config.icon));
		this.importMissions(import.meta.glob("@/assets/missions/*.md", { query: '?raw', import: 'default' }));
		this.importEvents(import.meta.glob("@/assets/events/*.md", { query: '?raw', import: 'default' }));
		this.importCharacters(import.meta.glob("@/assets/characters/*.md", { query: '?raw', import: 'default' }));
		this.importClocks(import.meta.glob("@/assets/clocks/*.json"));
		this.importReserves(import.meta.glob("@/assets/reserves/*.json"));
		this.importPilots(import.meta.glob("@/assets/pilots/*.json"));
		this.importNpcs(import.meta.glob("@/assets/npcs/*.json"));
	},
	methods: {
		setTitleFavicon(title, favicon) {
			document.title = title;
			let headEl = document.querySelector('head');
			let faviconEl = document.createElement('link');
			faviconEl.setAttribute('rel', 'shortcut icon');
			faviconEl.setAttribute('href', favicon);
			headEl.appendChild(faviconEl);
		},
		async importMissions(files) {
			let filePromises = Object.keys(files).map(path => files[path]());
			let fileContents = await Promise.all(filePromises);
			fileContents.forEach(content => {
				let mission = {};
				mission["slug"] = content.split("\n")[0];
				mission["name"] = content.split("\n")[1];
				mission["status"] = content.split("\n")[2];
				mission["content"] = content.split("\n").splice(3).join("\n");
				this.missions = [...this.missions, mission];
			});
			this.missions = this.missions.sort(function (a, b) {
				return b["slug"] - a["slug"];
			})
		},
		async importEvents(files) {
			let filePromises = Object.keys(files).map(path => files[path]());
			let fileContents = await Promise.all(filePromises);
			fileContents.forEach(content => {
				let event = {};
				event["title"] = content.split("\n")[0];
				event["location"] = content.split("\n")[1];
				event["time"] = content.split("\n")[2];
				event["thumbnail"] = content.split("\n")[3];
				event["content"] = content.split("\n").splice(4).join("\n");
				this.events = [...this.events, event];
			});
			this.events = this.events.reverse();
		},
		async importCharacters(files) {
			let filePromises = Object.keys(files).map(path => files[path]());
			let fileContents = await Promise.all(filePromises);
			fileContents.forEach(content => {
				let character = {};
				character["name"] = content.split("\n")[0];
				character["age"] = content.split("\n")[1];
				character["pronounces"] = content.split("\n")[2];
				character["affiliation"] = content.split("\n")[3];
				character["thumbnail"] = content.split("\n")[4];
				character["description"] = content.split("\n").splice(5).join("\n");
				this.characters = [...this.characters, character];
			});
		},
		async importClocks(files) {
			let filePromises = Object.keys(files).map(path => files[path]());
			let fileContents = await Promise.all(filePromises);
			fileContents.forEach(content => {
				this.clocks = JSON.parse(JSON.stringify(content)).default;
			});
		},
		async importReserves(files) {
			let filePromises = Object.keys(files).map(path => files[path]());
			let fileContents = await Promise.all(filePromises);
			fileContents.forEach(content => {
				this.reserves = JSON.parse(JSON.stringify(content)).default;
			});
		},
		normalizePilot(json) {
			if (!(json.EXPORT_TYPE && json.data)) return json;
			const pilot = { ...json.data };
			pilot.state = pilot.state ?? { active_mech_id: pilot.favorite_mech || pilot.mechs?.[0]?.id };
			pilot.lastModified = pilot.lastModified ?? pilot.save?.lastModified;
			pilot.loadout = pilot.loadout ?? pilot.loadouts?.[0];
			pilot.portrait = pilot.portrait ?? pilot.img?.portrait ?? "";
			pilot.cloud_portrait = pilot.cloud_portrait ?? pilot.img?.cloud_portrait ?? "";
			pilot.clocks = pilot.clocks ?? [];
			pilot.reserves = pilot.reserves ?? [];
			pilot.reserves = pilot.reserves.filter(function(reserve) {
								  return (reserve.id != "reserve_talent" &&
								  		  reserve.id != "reserve_skill" &&
								  		  reserve.id != "reserve_sp" &&
								  		  reserve.id != "reserve_mechskill" &&
								  		  reserve.id != "reserve_license" &&
								  		  reserve.id != "reserve_corebonus" &&
								  		  !reserve.id.startsWith("reserve_systems_reinforcement"));
								});
			return pilot;
		},
		async importPilots(files) {
			const paths = Object.keys(files);
			let fileContents = await Promise.all(paths.map(path => files[path]()));
			fileContents.forEach((content, index) => {
				try {
					this.addPilot(content);
				} catch (error) {
					console.error(`Failed to load pilot ${paths[index]}:`, error);
				}
			});
		},
		addPilot(content) {
			let pilotFromJson = this.normalizePilot(JSON.parse(JSON.stringify(content.default ?? content)));
			// In case the pilot was added from a copy on compcon via sharecode, remove the "reference mark" symbol
			pilotFromJson.name = pilotFromJson.name.replace("※", "");
			pilotFromJson.callsign = pilotFromJson.callsign.replace("※", "");
			let pilotFromVue = this.pilotSpecialInfo[pilotFromJson.callsign.toUpperCase()];
			let pilot = {
				...pilotFromJson,
				...pilotFromVue,
			};
			this.pilots = [...this.pilots, pilot];
			pilot.clocks.forEach(content => {
				let clock = {};
				clock["type"] = `Pilot Project // ${pilot.callsign}`;
				clock["result"] = "";
				clock["name"] = content.title;
				clock["description"] = content.description;
				clock["value"] = content.progress;
				clock["max"] = content.segments;
				clock["color"] = "#3CB043";
				this.clocks = [...this.clocks, clock];
			});

			pilot.reserves.forEach(content => {
				let reserve = {};
				reserve["type"] = content.type;
				reserve["name"] = content.name;
				reserve["description"] = content.description;
				reserve["label"] = content.label;
				reserve["cost"] = content.cost;
				reserve["notes"] = content.notes;
				reserve["callsign"] = pilot.callsign.toUpperCase();
				this.reserves = [...this.reserves, reserve];
			});
		},
		async importNpcs(files) {
			// COMP/CON NPC exports. A picture named like the .json file
			// (public/npcs/<same name>.webp) overrides the COMP/CON portrait.
			const paths = Object.keys(files);
			const results = await Promise.all(
				paths.map(async path => {
					try {
						const mod = await files[path]();
						const data = JSON.parse(JSON.stringify(mod.default || mod));
						const npc = data && data.data && !data.class ? data.data : data;
						if (!npc || typeof npc !== "object") return null;
						const fileBase = path.split("/").pop().replace(/\.json$/i, "");
						return { ...npc, _fileBase: fileBase, _key: `${fileBase}-${npc.id || ""}` };
					} catch (e) {
						console.error(`Could not read NPC file ${path}`, e);
						return null;
					}
				})
			);
			const nameOf = n => ((n.name || "").trim() || (n.class && n.class.data && n.class.data.name) || "").toLowerCase();

			this.npcs = results.filter(Boolean).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

			this.npcs = this.npcs.reduce((res, current) => {
		    	// see if class id is already in the output
			    const result = res.find(e => e.class.id === current.class.id);
			    if (result) {
			        // if the id is there update the features with current features
			        result.features = result.features.concat(current.features);
			        // remove features with the same feature ids
			       	result.features = result.features.filter((arr, index, self) =>
	    							    index === self.findIndex((t) => (t.id === arr.id)));

			       	// if the id is there update the features with current features
			        result.templates = result.templates.concat(current.templates);
			        // remove features with the same feature ids
			       	result.templates = result.templates.filter((arr, index, self) =>
	    							    	index === self.findIndex((t) => (t.id === arr.id)));
			        return res
			    } else {
			        // if the class id isn't there, add a new object.
			        return [...res, current]
			    }
			}, [])

			this.npcsTemplates = {
				horror: {"description": "", "features": []},
				industrial: {"description": "", "features": []},
				specop: {"description": "", "features": []},
				commander: {"description": "", "features": []},
				elite: {"description": "", "features": []},
				exotic: {"description": "", "features": []},
				grunt: {"description": "", "features": []},
				mercenary: {"description": "", "features": []},
				pirate: {"description": "", "features": []},
				rpv: {"description": "", "features": []},
				ship: {"description": "", "features": []},
				spacer: {"description": "", "features": []},
				ultra: {"description": "", "features": []},
				vehicle: {"description": "", "features": []},
				veteran: {"description": "", "features": []},
				puppeteer: {"description": "", "features": []},
			};
			for (var npc of this.npcs) {
				for (var feature of npc.features) {
					if (feature.data.origin.startsWith("npct")) {
						const currentType = feature.data.origin.slice(5);

						const hasThisFeature = this.npcsTemplates[currentType].features.find(e => e.id === feature.id);
						if (!hasThisFeature) {
							this.npcsTemplates[currentType].features.push(feature);
						}
						const thisTemplate = npc.templates.find(e => e.id === feature.data.origin);
						this.npcsTemplates[currentType].description = thisTemplate.data.description;
					}
				}

				npc.features = npc.features.filter(function(feature) {
								  return !feature.data.origin.startsWith("npct");
								});
			};

			const templatePseudoNpc = {
			    "name": "",
			    "note": "",
			    "description": "",
			    "gmDescription": "",
			    "img": {
			        "portrait": "",
			        "cloud_portrait": ""
			    },
			    "templates": [],
			    "features": [],
			    "class": {
			        "id": "npct_",
			        "data": {
			            "id": "npct_",
			            "name": "",
			            "role": "template",
			            "info": {
			                "flavor": "",
			                "tactics": "",
			                "terse": ""
			            }
			        }
			    }
			};

			Object.entries(this.npcsTemplates).forEach(([template, data]) => {
				if (data.features.length) {
				    var pseudoNpc = structuredClone(templatePseudoNpc);
				    pseudoNpc.name = template.charAt(0).toUpperCase() + template.slice(1);
				    pseudoNpc.class.id = "npct_" + template;
				    pseudoNpc.class.name = template.charAt(0).toUpperCase() + template.slice(0);
				    pseudoNpc.class.data.id = "npct_" + template;
				    pseudoNpc.class.data.info.flavor = data.description;
				    pseudoNpc.features = data.features;
				    this.npcs = [...this.npcs, pseudoNpc]	
				}
			});
		},
	},
};
</script>

<style>
#app {
	min-height: 100vh;
	overflow: hidden !important;
	/* border-right: 1px solid #ff0;
	border-bottom: 1px solid #ff0; */
}
</style>
