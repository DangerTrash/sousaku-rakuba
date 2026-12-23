<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div class="_spacer" style="--MI_SPACER-w: 800px;">
	<MkTab
		v-model="tab"
		:tabs="[
			{ key: 'letest', label: 'letest' },
			{ key: 'featured', label: 'Trend' },
		]"
		style="margin-bottom: var(--MI-margin);"
	>
	</MkTab>
	<MkNotesTimeline v-if="tab === 'letest'" :paginator="paginatorForLetest"/>
	<MkNotesTimeline v-else-if="tab === 'featured'" :paginator="paginatorForFeatured"/>
</div>
</template>

<script lang="ts" setup>
import { markRaw, ref } from 'vue';
import MkNotesTimeline from '@/components/MkNotesTimeline.vue';
import MkTab from '@/components/MkTab.vue';
import { i18n } from '@/i18n.js';
import { Paginator } from '@/utility/paginator.js';

const paginatorForLetest = markRaw(new Paginator('notes', {
	limit: 10,
	params: {

	},
}));

const paginatorForFeatured = markRaw(new Paginator('notes/polls/recommendation', {
	limit: 10,
	offsetMode: true,
	params: {
		excludeChannels: true,
	},
}));

const tab = ref<'letest' | 'featured'>('letest');
</script>
