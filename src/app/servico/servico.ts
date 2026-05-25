import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface ForecastResponse {
  current: {
    apparent_temperature: number;
    precipitation: number;
    relative_humidity_2m: number;
    temperature_2m: number;
    time: string;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    precipitation_probability_max: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    time: string[];
    weather_code: number[];
  };
}

interface ForecastDay {
  date: string;
  label: string;
  max: number;
  min: number;
  rain: number;
}

interface WeatherView {
  city: string;
  country: string;
  feelsLike: number;
  humidity: number;
  label: string;
  location: string;
  precipitation: number;
  temperature: number;
  updatedAt: string;
  wind: number;
  days: ForecastDay[];
}

@Component({
  selector: 'app-servico',
  imports: [CommonModule, FormsModule],
  templateUrl: './servico.html',
  styleUrls: ['./servico.css'],
})
export class Servico {
  private readonly http = inject(HttpClient);

  readonly exampleCities = ['Sao Paulo', 'Rio de Janeiro', 'Curitiba', 'Lisboa'];
  query = 'Sao Paulo';
  weather: WeatherView | null = null;
  loading = false;
  error = '';

  async search(): Promise<void> {
    const city = this.query.trim();

    if (!city) {
      this.error = 'Digite o nome de uma cidade para consultar o clima.';
      this.weather = null;
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      const location = await this.findLocation(city);
      const forecast = await this.getForecast(location);

      this.weather = this.toWeatherView(location, forecast);
    } catch {
      this.weather = null;
      this.error = 'Nao foi possivel carregar os dados agora. Tente outra cidade ou consulte novamente em alguns instantes.';
    } finally {
      this.loading = false;
    }
  }

  useExample(city: string): void {
    this.query = city;
    void this.search();
  }

  trackByCity(_index: number, city: string): string {
    return city;
  }

  trackByDate(_index: number, day: ForecastDay): string {
    return day.date;
  }

  weatherLabel(code: number): string {
    const labels: Record<number, string> = {
      0: 'Ceu limpo',
      1: 'Poucas nuvens',
      2: 'Parcialmente nublado',
      3: 'Nublado',
      45: 'Neblina',
      48: 'Neblina com geada',
      51: 'Garoa fraca',
      53: 'Garoa moderada',
      55: 'Garoa intensa',
      61: 'Chuva fraca',
      63: 'Chuva moderada',
      65: 'Chuva forte',
      80: 'Pancadas de chuva',
      81: 'Pancadas moderadas',
      82: 'Pancadas fortes',
      95: 'Tempestade',
      96: 'Tempestade com granizo',
      99: 'Tempestade intensa',
    };

    return labels[code] ?? 'Tempo variavel';
  }

  private async findLocation(city: string): Promise<GeocodingResult> {
    const params = new HttpParams()
      .set('name', city)
      .set('count', 1)
      .set('language', 'pt')
      .set('format', 'json');

    const response = await firstValueFrom(
      this.http.get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', { params }),
    );
    const location = response.results?.[0];

    if (!location) {
      throw new Error('City not found');
    }

    return location;
  }

  private async getForecast(location: GeocodingResult): Promise<ForecastResponse> {
    const params = new HttpParams()
      .set('latitude', location.latitude)
      .set('longitude', location.longitude)
      .set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m')
      .set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max')
      .set('forecast_days', 5)
      .set('timezone', 'auto');

    return firstValueFrom(
      this.http.get<ForecastResponse>('https://api.open-meteo.com/v1/forecast', { params }),
    );
  }

  private toWeatherView(location: GeocodingResult, forecast: ForecastResponse): WeatherView {
    const current = forecast.current;
    const country = location.country ?? 'Pais nao informado';
    const locationParts = [location.admin1, country].filter(Boolean);

    return {
      city: location.name,
      country,
      feelsLike: Math.round(current.apparent_temperature),
      humidity: Math.round(current.relative_humidity_2m),
      label: this.weatherLabel(current.weather_code),
      location: locationParts.join(', '),
      precipitation: current.precipitation,
      temperature: Math.round(current.temperature_2m),
      updatedAt: this.formatDateTime(current.time),
      wind: Math.round(current.wind_speed_10m),
      days: forecast.daily.time.map((date, index) => ({
        date: this.formatDay(date),
        label: this.weatherLabel(forecast.daily.weather_code[index] ?? 0),
        max: Math.round(forecast.daily.temperature_2m_max[index] ?? 0),
        min: Math.round(forecast.daily.temperature_2m_min[index] ?? 0),
        rain: Math.round(forecast.daily.precipitation_probability_max[index] ?? 0),
      })),
    };
  }

  private formatDay(value: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      weekday: 'short',
    }).format(new Date(`${value}T12:00:00`));
  }

  private formatDateTime(value: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));
  }
}
