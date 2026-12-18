/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { Endpoint } from '@/server/api/endpoint-base.js';
import type { StationsRepository } from '@/models/_.js';
import { QueryService } from '@/core/QueryService.js';
import { StationEntityService } from '@/core/entities/StationEntityService.js';
import { DI } from '@/di-symbols.js';

export const meta = {
	tags: ['stations', 'account'],

	requireCredential: true,

	kind: 'read:stations',

	res: {
		type: 'array',
		optional: false, nullable: false,
		items: {
			type: 'object',
			optional: false, nullable: false,
			ref: 'Station',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		sinceId: { type: 'string', format: 'misskey:id' },
		untilId: { type: 'string', format: 'misskey:id' },
		sinceDate: { type: 'integer' },
		untilDate: { type: 'integer' },
		limit: { type: 'integer', minimum: 1, maximum: 100, default: 5 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.stationsRepository)
		private stationsRepository: StationsRepository,

		private stationEntityService: StationEntityService,
		private queryService: QueryService,
	) {
		super(meta, paramDef, async (ps, me) => {
			const query = this.queryService.makePaginationQuery(this.stationsRepository.createQueryBuilder('station'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate)
				.andWhere('station.isArchived = FALSE')
				.andWhere({ ownerId: me.id });

			const stations = await query
				.limit(ps.limit)
				.getMany();

			return await Promise.all(stations.map(x => this.stationEntityService.pack(x, me)));
		});
	}
}
