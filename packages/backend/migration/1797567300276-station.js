//何で俺は手でtsファイルをjsに直してるんだよ💢
export class Station1797567300276 {
    name = 'Station1797567300276'

    async up(queryRunner) {
        await queryRunner.query(`CREATE TABLE "station_base" ("id" character varying(32) NOT NULL, "codeName" character varying NOT NULL, "lastNotedAt" TIMESTAMP WITH TIME ZONE, "ownerId" character varying(32), "iconId" character varying(32), "createdAt" TIMESTAMP, "pinnedNoteIds" character varying(128) array NOT NULL DEFAULT '{}', "isArchived" boolean NOT NULL DEFAULT false, "notesCount" integer NOT NULL DEFAULT '0', "usersCount" integer NOT NULL DEFAULT '0', "isSensitive" boolean NOT NULL DEFAULT false, "allowRenoteToExternal" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_4d83ae5ab517df5e3fb5a69b8c1" PRIMARY KEY ("id")); COMMENT ON COLUMN "station_base"."ownerId" IS 'The owner ID.'; COMMENT ON COLUMN "station_base"."iconId" IS 'The ID of icon station.'; COMMENT ON COLUMN "station_base"."notesCount" IS 'The count of notes.'; COMMENT ON COLUMN "station_base"."usersCount" IS 'The count of users.'`);
        await queryRunner.query(`CREATE INDEX "IDX_2b9adfedd35e0ea167399486cf" ON "station_base"  ("codeName") `);
        await queryRunner.query(`CREATE INDEX "IDX_c80171b498f420f7e1322dfbc6" ON "station_base"  ("lastNotedAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_7055aa3d4866377b354500990b" ON "station_base"  ("ownerId") `);
        await queryRunner.query(`CREATE INDEX "IDX_3ba135fcd0e3a6b3ba93c65cfa" ON "station_base"  ("isArchived") `);
        await queryRunner.query(`CREATE INDEX "IDX_29f6a9eb646c46e391ddc67125" ON "station_base"  ("notesCount") `);
        await queryRunner.query(`CREATE INDEX "IDX_0f9e183f3059a967b47cee6cc0" ON "station_base"  ("usersCount") `);
        await queryRunner.query(`CREATE TABLE "station_favorite" ("id" character varying(32) NOT NULL, "stationId" character varying(32) NOT NULL, "userId" character varying(32) NOT NULL, CONSTRAINT "PK_04df06aa39b42b0c085c1338d15" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_669f6e6d7f247b5b79c0dd9f52" ON "station_favorite"  ("stationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_c53099154aa363b5a431a1bbd4" ON "station_favorite"  ("userId") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_d128771ea8c5ea2939e20fbfae" ON "station_favorite"  ("userId", "stationId") `);
        await queryRunner.query(`ALTER TABLE "station_favorite" ADD CONSTRAINT "FK_669f6e6d7f247b5b79c0dd9f525" FOREIGN KEY ("stationId") REFERENCES "station_base"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "station_favorite" ADD CONSTRAINT "FK_c53099154aa363b5a431a1bbd47" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "station_favorite" DROP CONSTRAINT "FK_c53099154aa363b5a431a1bbd47"`);
        await queryRunner.query(`ALTER TABLE "station_favorite" DROP CONSTRAINT "FK_669f6e6d7f247b5b79c0dd9f525"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d128771ea8c5ea2939e20fbfae"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c53099154aa363b5a431a1bbd4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_669f6e6d7f247b5b79c0dd9f52"`);
        await queryRunner.query(`DROP TABLE "station_favorite"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0f9e183f3059a967b47cee6cc0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_29f6a9eb646c46e391ddc67125"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3ba135fcd0e3a6b3ba93c65cfa"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7055aa3d4866377b354500990b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c80171b498f420f7e1322dfbc6"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2b9adfedd35e0ea167399486cf"`);
        await queryRunner.query(`DROP TABLE "station_base"`);
    }

}
