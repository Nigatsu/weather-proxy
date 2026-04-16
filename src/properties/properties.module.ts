import { Module } from '@nestjs/common';
import { WeatherModule } from '@weather/weather.module';
import { PropertiesRepository } from '@properties/properties.repository';
import { PropertiesResolver } from '@properties/properties.resolver';
import { PropertiesService } from '@properties/properties.service';

@Module({
  imports: [WeatherModule],
  providers: [PropertiesResolver, PropertiesService, PropertiesRepository],
  exports: [PropertiesService],
})
export class PropertiesModule {}
