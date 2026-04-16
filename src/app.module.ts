import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';

import { DatabaseModule } from '@database/database.module';
import { AuthGuard } from '@auth/auth.guard';
import { RequestIdMiddleware } from '@common/request-id.middleware';
import { WeatherModule } from '@weather/weather.module';
import { PropertiesModule } from '@properties/properties.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'schema.gql'),
      sortSchema: true,
      playground: false,
      introspection: true,
      csrfPrevention: false,
      context: ({ req }: { req: unknown }) => ({ req }),
      // Apollo Sandbox served at /graphql by default in dev (landing page).
    }),
    DatabaseModule,
    WeatherModule,
    PropertiesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
