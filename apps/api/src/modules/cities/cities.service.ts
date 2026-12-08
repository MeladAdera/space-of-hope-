import { Injectable, NotFoundException } from '@nestjs/common';
import { CitiesRepository } from './cities.repository.js';
import type { City } from './city.types.js';

@Injectable()
export class CitiesService {
  constructor(private readonly cities: CitiesRepository) {}

  findAll(): Promise<City[]> {
    return this.cities.findAll();
  }

  async getBySlug(slug: string): Promise<City> {
    const city = await this.cities.findBySlug(slug);
    if (!city) throw new NotFoundException('City not found');
    return city;
  }
}
