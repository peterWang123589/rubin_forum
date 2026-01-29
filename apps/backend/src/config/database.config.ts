import { TypeOrmModuleOptions } from "@nestjs/typeorm";

export const databaseConfig: TypeOrmModuleOptions = {
  type: "mysql",
  host: "127.0.0.1",
  port: 3307,
  username: "root",
  password: "rubin",
  database: "rubin_forum",
  autoLoadEntities: true,
  synchronize: true,
};
