/*
 * SPDX-FileCopyrightText: nekodendislike,syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
	Entity,
	PrimaryColumn,
	Index,
	Column,
	ManyToOne,
	JoinColumn,
} from 'typeorm';
import { id } from '../util/id.js';
import { MiUser } from '../User.js';
import { MiDriveFile } from '../DriveFile.js';

@Entity('station_base')
export class RakuStationBase {
	@PrimaryColumn(id())
	public id: string;

	@Index()
	@Column()
	public codeName: string;

	@Index()
	@Column('timestamp with time zone', {
		nullable: true,
	})
	public lastNotedAt: Date | null;

	@Index()
	@Column({
		...id(),
		nullable: true,
		comment: 'The owner ID.',
	})
	public ownerId: MiUser['id'] | null;

	@Column({
		...id(),
		nullable: true,
		comment: 'The ID of icon station.',
	})
	public iconId: MiDriveFile['id'] | null;

	@Column({
		nullable: true,
	})
	public createdAt: Date;

	@Column('varchar', {
		array: true,
		length: 128,
		default: '{}',
	})
	public pinnedNoteIds: string[];

	@Index()
	@Column('boolean', {
		default: false,
	})
	public isArchived: boolean;

	@Index()
	@Column('integer', {
		default: 0,
		comment: 'The count of notes.',
	})
	public notesCount: number;

	@Index()
	@Column('integer', {
		default: 0,
		comment: 'The count of users.',
	})
	public usersCount: number;

	@Column('boolean', {
		default: false,
	})
	public isSensitive: boolean;

	@Column('boolean', {
		default: true,
	})
	public allowRenoteToExternal: boolean;
}
