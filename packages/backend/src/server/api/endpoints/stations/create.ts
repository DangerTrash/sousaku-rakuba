/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import ms from 'ms';
import { Endpoint } from '@/server/api/endpoint-base.js';
import type { StationsRepository } from '@/models/_.js';
import type { RakuStationBase } from '@/models/rakuba/Station.js';
import { IdService } from '@/core/IdService.js';
import { StationEntityService } from '@/core/entities/StationEntityService.js';
import { DI } from '@/di-symbols.js';
//import { ApiError } from '../../error.js';

export const meta = {
	tags: ['stations'],

	requireCredential: true,

	prohibitMoved: true,

	kind: 'write:stations',

	requiredRolePolicy: 'canCreateStation',

	limit: {
		duration: ms('1hour'),
		max: 10,
	},

	res: {
		type: 'object',
		optional: false,
		nullable: false,
		ref: 'Station',
	},

	errors: {
		noSuchFile: {
			message: 'No such file.',
			code: 'NO_SUCH_FILE',
			id: 'cd1e9f3e-5a12-4ab4-96f6-5d0a2cc32050',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		codeName: { type: 'string', minLength: 1, maxLength: 128 },
	},
	required: ['codeName'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		//@Inject(DI.driveFilesRepository)
		//private driveFilesRepository: DriveFilesRepository,

		@Inject(DI.stationsRepository)
		private stationsRepository: StationsRepository,

		private idService: IdService,
		private stationEntityService: StationEntityService,
	) {
		super(meta, paramDef, async (ps, me) => {
			/*
			let banner = null;
			if (ps.bannerId != null) {
				banner = await this.driveFilesRepository.findOneBy({
					id: ps.bannerId,
					userId: me.id,
				});

				if (banner == null) {
					throw new ApiError(meta.errors.noSuchFile);
				}
			}
			*/

			const station = await this.stationsRepository.insertOne({
				id: this.idService.gen(),
				codeName: ps.codeName,
				ownerId: 'unko',
			} as RakuStationBase);

			return await this.stationEntityService.pack(station, me);
		});
	}
}
