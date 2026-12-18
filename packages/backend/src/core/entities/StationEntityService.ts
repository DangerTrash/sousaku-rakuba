/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { DI } from '@/di-symbols.js';
import type {
	StationFavoritesRepository,
	StationsRepository,
	DriveFilesRepository,
	MiDriveFile,
	MiNote,
	NotesRepository,
} from '@/models/_.js';
import type { Packed } from '@/misc/json-schema.js';
import type { MiUser } from '@/models/User.js';
import type { RakuStationBase } from '@/models/rakuba/Station.js';
import { bindThis } from '@/decorators.js';
import { IdService } from '@/core/IdService.js';
import { MAX_CHANNEL_PINNED_NOTES } from '@/const.js';
import { DriveFileEntityService } from './DriveFileEntityService.js';
import { NoteEntityService } from './NoteEntityService.js';

function getPinnedNoteIds(station: RakuStationBase): string[] {
	// 上限の導入前に保存されたチャンネルでは、ピン留めされたノートの件数が上限を超えている場合がある。
	return [...new Set(station.pinnedNoteIds.slice(0, MAX_CHANNEL_PINNED_NOTES))];
}

@Injectable()
export class StationEntityService {
	constructor(
		@Inject(DI.stationsRepository)
		private stationsRepository: StationsRepository,
		@Inject(DI.stationFavoritesRepository)
		private stationFavoritesRepository: StationFavoritesRepository,
		@Inject(DI.notesRepository)
		private notesRepository: NotesRepository,
		@Inject(DI.driveFilesRepository)
		private driveFilesRepository: DriveFilesRepository,
		private noteEntityService: NoteEntityService,
		private driveFileEntityService: DriveFileEntityService,
		private idService: IdService,
	) {}

	@bindThis
	public async pack(
		src: RakuStationBase['id'] | RakuStationBase,
		me?: { id: MiUser['id'] } | null | undefined,
		detailed?: boolean,
		opts?: {
			//bannerFiles?: Map<MiDriveFile['id'], MiDriveFile>;
			//followings?: Set<RakuStationBase['id']>;
			favorites?: Set<RakuStationBase['id']>;
			//muting?: Set<RakuStationBase['id']>;
			pinnedNotes?: Map<MiNote['id'], MiNote>;
		},
	): Promise<Packed<'Station'>> {
		const station =
			typeof src === 'object'
				? src
				: await this.stationsRepository.findOneByOrFail({ id: src });

		/*
		let bannerFile: MiDriveFile | null = null;
		if (channel.bannerId) {
			bannerFile =
			opts?.bannerFiles?.get(channel.bannerId) ??
			(await this.driveFilesRepository.findOneByOrFail({
				id: channel.bannerId,
			}));
		}
		*/

		//let isFollowing = false;
		let isFavorited = false;
		//let isMuting = false;
		if (me) {
			/*
			isFollowing =
				opts?.followings?.has(station.id) ??
				(await this.stationFollowingsRepository.exists({
					where: {
						followerId: me.id,
						followeeId: station.id,
					},
				}));

			*/
			isFavorited =
				opts?.favorites?.has(station.id) ?? await this.stationFavoritesRepository.exists({
					where: {
						userId: me.id,
						stationId: station.id,
					},
				});
			/*
			isMuting =
				opts?.muting?.has(channel.id) ??
				(await this.channelMutingRepository.exists({
					where: {
						userId: me.id,
						channelId: channel.id,
					},
				}));
				*/
		}

		const pinnedNoteIds = getPinnedNoteIds(station);
		let pinnedNotes: Packed<'Note'>[] | undefined;
		if (detailed) {
			const notesById =
				opts?.pinnedNotes ??
				new Map(
					(pinnedNoteIds.length > 0
						? await this.notesRepository.findBy({ id: In(pinnedNoteIds) })
						: []
					).map((note) => [note.id, note]),
				);
			const orderedNotes = pinnedNoteIds
				.map((id) => notesById.get(id))
				.filter((note) => note != null);
			pinnedNotes = await this.noteEntityService.packMany(orderedNotes, me);
		}

		return {
			id: station.id,
			createdAt: this.idService.parse(station.id).date.toISOString(),
			lastNotedAt: station.lastNotedAt ? station.lastNotedAt.toISOString() : null,
			codeName: station.codeName,
			//description: channel.description,
			ownerId: station.ownerId,
			//bannerUrl: bannerFile ? this.driveFileEntityService.getPublicUrl(bannerFile) : null,
			//bannerId: channel.bannerId,
			pinnedNoteIds,
			//color: station.color,
			isArchived: station.isArchived,
			usersCount: station.usersCount,
			notesCount: station.notesCount,
			isSensitive: station.isSensitive,
			allowRenoteToExternal: station.allowRenoteToExternal,

			...(me
				? {
					//isFollowing,
					isFavorited,
					//isMuting,
					hasUnreadNote: false, // 後方互換性のため
				}
				: {}),

			...(pinnedNotes !== undefined ? { pinnedNotes } : {}),
		};
	}

	@bindThis
	public async packMany(
		src: RakuStationBase['id'][] | RakuStationBase[],
		me?: { id: MiUser['id'] } | null | undefined,
		detailed?: boolean,
	): Promise<Packed<'Station'>[]> {
		// IDのみの要素がある場合、DBからオブジェクトを取得して補う
		const stations = src.filter((it) => typeof it === 'object') as RakuStationBase[];
		stations.push(
			...(await this.stationsRepository.find({
				where: {
					id: In(
						src.filter((it) => typeof it !== 'object') as RakuStationBase['id'][],
					),
				},
			})),
		);
		stations.sort((a, b) => a.id.localeCompare(b.id));

		/*
		const bannerFiles = await this.driveFilesRepository
		.findBy({
			id: In(channels.map((it) => it.bannerId).filter((it) => it != null)),
		})
		.then((it) => new Map(it.map((it) => [it.id, it])));

		const followings = me
		? await this.channelFollowingsRepository
		.findBy({
			followerId: me.id,
			followeeId: In(channels.map((it) => it.id)),
		})
		.then((it) => new Set(it.map((it) => it.followeeId)))
		: new Set<MiChannel['id']>();
		*/

		const favorites = me
			? await this.stationsRepository
				.findBy({
					ownerId: me.id,
					id: In(stations.map((it) => it.id)),
				})
				.then((it) => new Set(it.map((it) => it.id)))
			: new Set<RakuStationBase['id']>();

		/*
		const muting = me
		? await this.channelMutingRepository
		.findBy({
			userId: me.id,
			channelId: In(channels.map((it) => it.id)),
		})
		.then((it) => new Set(it.map((it) => it.channelId)))
		: new Set<MiChannel['id']>();

		*/
		const pinnedNoteIds = detailed
			? [...new Set(stations.flatMap(getPinnedNoteIds))]
			: [];
		const pinnedNotes =
			pinnedNoteIds.length > 0
				? await this.notesRepository
					.find({ where: { id: In(pinnedNoteIds) } })
					.then((notes) => new Map(notes.map((note) => [note.id, note])))
				: undefined;

		return Promise.all(
			stations.map((it) =>
				this.pack(it, me, detailed, {
					//bannerFiles,
					//followings,
					favorites,
					//muting,
					pinnedNotes,
				}),
			),
		);
	}
}
