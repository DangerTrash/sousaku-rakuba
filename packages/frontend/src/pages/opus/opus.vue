<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<PageWithHeader
	v-model:tab="tab"
	:actions="headerActions"
	:tabs="headerTabs"
	:swipable="true"
>
	<div class="_spacer" style="--MI_SPACER-w: 800px;">
		<div v-if="tab === 'featured'">
			<OpusTimeline/>
		</div>
	</div>
</PageWithHeader>
</template>

<script lang="ts" setup>
import { computed, markRaw, onMounted, ref, shallowRef } from 'vue';

import { definePage } from '@/page.js';
import { i18n } from '@/i18n.js';
import { useRouter } from '@/router.js';
import { Paginator } from '@/utility/paginator.js';
import { $i } from '@/i.js';
import OpusTimeline from '@/components/opus/OpusTimeline.vue';

const router = useRouter();

type SearchType = 'nameAndDescription' | 'nameOnly';

const props = defineProps<{
	query: string;
	type?: SearchType;
}>();

const key = ref('');
const tab = ref('featured');
const searchQuery = ref('');
const searchType = ref<SearchType>('nameAndDescription');

onMounted(() => {
	searchQuery.value = props.query ?? '';
	searchType.value = props.type ?? 'nameAndDescription';
});

const headerActions = computed(() => []);

const headerTabs = computed(() => [
	{
		key: 'featured',
		title: i18n.ts._channel.featured,
		icon: 'ti ti-comet',
	},
	{
		key: 'favorites',
		title: i18n.ts.favorites,
		icon: 'ti ti-star',
	},
	{
		key: 'search',
		title: i18n.ts.search,
		icon: 'ti ti-search',
	},
]);

definePage(() => ({
	title: i18n.ts.opus,
	icon: 'ti ti-matchstick',
}));
</script>

<style lang="scss" module>
.searchRoot {
	width: 100%;
	max-width: 700px;
	margin: 0 auto;
}

.root {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
	gap: var(--MI-margin);
}
</style>
