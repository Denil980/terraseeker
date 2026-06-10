import { Injectable } from '@nestjs/common';
import { mockPlaces } from '../prisma/mock-db';

export interface RouteDetail {
  profile: 'fastest' | 'cheapest' | 'scenic' | 'safest';
  distance: number; // in km
  duration: number; // in minutes
  estimatedCost: number; // in USD
  waypoints: { latitude: number; longitude: number }[];
  attractions: { name: string; description: string; lat: number; lng: number }[];
  cafes: { name: string; description: string; lat: number; lng: number }[];
  restaurants: { name: string; description: string; lat: number; lng: number }[];
  hospitals: { name: string; description: string; lat: number; lng: number }[];
  fuelStations: { name: string; description: string; lat: number; lng: number }[];
}

@Injectable()
export class RouteService {
  calculateRoutes(
    startName: string,
    startLat: number,
    startLng: number,
    endName: string,
    endLat: number,
    endLng: number,
    mode: string,
  ): RouteDetail[] {
    const distanceBase = this.getHaversineDistance(startLat, startLng, endLat, endLng);
    const profiles: ('fastest' | 'cheapest' | 'scenic' | 'safest')[] = [
      'fastest',
      'cheapest',
      'scenic',
      'safest',
    ];

    return profiles.map((profile) => {
      // 1. Get coefficients for transit mode and profile
      const config = this.getRouteConfiguration(mode, profile, distanceBase);
      
      const distance = Math.round(distanceBase * config.distanceMultiplier * 10) / 10;
      const speed = config.speedKmh;
      const duration = Math.round((distance / speed) * 60); // in minutes
      const estimatedCost = Math.round((config.baseCost + distance * config.costPerKm) * 100) / 100;

      // 2. Interpolate waypoints with profile-specific curves
      const waypoints = this.generateWaypoints(
        { lat: startLat, lng: startLng },
        { lat: endLat, lng: endLng },
        profile,
        config.perturbation,
      );

      // 3. Generate POIs along the way
      const POIs = this.generatePOIsAlongRoute(waypoints, profile, mode);

      return {
        profile,
        distance,
        duration,
        estimatedCost,
        waypoints,
        ...POIs,
      };
    });
  }

  private getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private getRouteConfiguration(
    mode: string,
    profile: string,
    distance: number,
  ) {
    let speedKmh = 90;
    let costPerKm = 0.12;
    let baseCost = 0;
    let perturbation = 0.05;

    // Base properties by transit mode
    switch (mode.toLowerCase()) {
      case 'flight':
        speedKmh = distance > 100 ? 800 : 250; // slow flight/helicopter if short distance
        costPerKm = 0.22;
        baseCost = 45; // booking fee
        perturbation = 0.0; // straight path
        break;
      case 'train':
        speedKmh = 140;
        costPerKm = 0.08;
        baseCost = 10;
        perturbation = 0.02; // tracks are mostly straight
        break;
      case 'bus':
        speedKmh = 70;
        costPerKm = 0.04;
        baseCost = 5;
        perturbation = 0.06;
        break;
      case 'car':
        speedKmh = 100;
        costPerKm = 0.15;
        baseCost = 0;
        perturbation = 0.08;
        break;
      case 'bike': // Motorcycle
        speedKmh = 110;
        costPerKm = 0.10;
        baseCost = 0;
        perturbation = 0.10;
        break;
      case 'bicycle':
        speedKmh = 18;
        costPerKm = 0.0;
        baseCost = 2; // rental fee
        perturbation = 0.12;
        break;
      case 'walking':
      default:
        speedKmh = 5;
        costPerKm = 0.0;
        baseCost = 0;
        perturbation = 0.15;
        break;
    }

    // Apply Profile Modifiers
    let speedMultiplier = 1.0;
    let costMultiplier = 1.0;
    let distanceMultiplier = 1.0;

    switch (profile) {
      case 'fastest':
        speedMultiplier = 1.15;
        costMultiplier = 1.25; // highway tolls, premium flights
        distanceMultiplier = 1.0; // straightest path
        perturbation *= 0.5;
        break;
      case 'cheapest':
        speedMultiplier = 0.8; // avoids tolls/express transit
        costMultiplier = 0.65;
        distanceMultiplier = 1.12; // local detours
        perturbation *= 1.2;
        break;
      case 'scenic':
        speedMultiplier = 0.65; // leisure speed
        costMultiplier = 1.15; // tourist pass costs
        distanceMultiplier = 1.35; // major winding bend
        perturbation = 0.25; // wide sweeping bend
        break;
      case 'safest':
        speedMultiplier = 0.95;
        costMultiplier = 1.0;
        distanceMultiplier = 1.05; // well-lit highways
        perturbation *= 0.8;
        break;
    }

    return {
      speedKmh: speedKmh * speedMultiplier,
      costPerKm: costPerKm * costMultiplier,
      baseCost: baseCost * costMultiplier,
      distanceMultiplier,
      perturbation,
    };
  }

  private generateWaypoints(
    start: { lat: number; lng: number },
    end: { lat: number; lng: number },
    profile: string,
    perturbation: number,
  ): { latitude: number; longitude: number }[] {
    const waypoints = [];
    const steps = 15; // number of segments

    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      let lat = start.lat + (end.lat - start.lat) * frac;
      let lng = start.lng + (end.lng - start.lng) * frac;

      // Don't perturb endpoints
      if (i > 0 && i < steps) {
        const sineWave = Math.sin(frac * Math.PI); // max at midpoint

        if (profile === 'scenic') {
          // Add a sweeping wide curve to look highly distinct and scenic
          const offset = sineWave * 0.18; // offset up to 0.18 degrees
          lat += offset;
          lng -= offset * 0.5;
        } else if (profile === 'cheapest') {
          // Winding country road curve
          const offset = Math.sin(frac * Math.PI * 3) * 0.06;
          lat += offset;
          lng += offset;
        } else {
          // Standard small road perturbations
          lat += (Math.sin(frac * Math.PI * 2) * perturbation) / 2;
          lng += (Math.cos(frac * Math.PI * 2) * perturbation) / 2;
        }
      }

      waypoints.push({ latitude: lat, longitude: lng });
    }

    return waypoints;
  }

  private generatePOIsAlongRoute(
    waypoints: { latitude: number; longitude: number }[],
    profile: string,
    mode: string,
  ) {
    const attractions: { name: string; description: string; lat: number; lng: number }[] = [];
    const cafes: { name: string; description: string; lat: number; lng: number }[] = [];
    const restaurants: { name: string; description: string; lat: number; lng: number }[] = [];
    const hospitals: { name: string; description: string; lat: number; lng: number }[] = [];
    const fuelStations: { name: string; description: string; lat: number; lng: number }[] = [];

    // midpoints of segments
    const poiLocations = [
      waypoints[Math.floor(waypoints.length * 0.25)],
      waypoints[Math.floor(waypoints.length * 0.5)],
      waypoints[Math.floor(waypoints.length * 0.75)],
    ];

    const isNonMotorized = ['walking', 'bicycle'].includes(mode.toLowerCase());

    poiLocations.forEach((loc, idx) => {
      // 1. Generate Cafe
      cafes.push({
        name: `${profile === 'scenic' ? 'Vista View' : 'Transit'} Cafe #${idx + 1}`,
        description: isNonMotorized ? 'Hydration & rest stop for travelers' : 'Fresh coffee & pastry stop',
        lat: loc.latitude + 0.002,
        lng: loc.longitude - 0.002,
      });

      // 2. Generate Restaurant
      restaurants.push({
        name: `The Route-${idx + 1} Local Kitchen`,
        description: 'Traditional regional cuisine and local favorites',
        lat: loc.latitude - 0.003,
        lng: loc.longitude + 0.001,
      });

      // 3. Generate Fuel / Charging Station
      fuelStations.push({
        name: isNonMotorized ? `Hydration Station #${idx + 1}` : `Explorer Power & Fuel #${idx + 1}`,
        description: isNonMotorized ? 'Free clean drinking water and bicycle tools' : 'Supercharger lanes & high-octane fuel',
        lat: loc.latitude + 0.001,
        lng: loc.longitude + 0.003,
      });

      // 4. Generate Hospital / Clinic
      hospitals.push({
        name: `RedCross First Aid Station #${idx + 1}`,
        description: '24/7 medical assistance and pharmacy supplies',
        lat: loc.latitude - 0.002,
        lng: loc.longitude - 0.004,
      });
    });

    // 5. Add scenic attraction if profile is scenic
    if (profile === 'scenic') {
      const mid = waypoints[Math.floor(waypoints.length * 0.5)];
      attractions.push({
        name: 'Scenic Overlook Point',
        description: 'Breathtaking panoramic scenery, perfect for landscape photography.',
        lat: mid.latitude + 0.005,
        lng: mid.longitude + 0.005,
      });
    }

    return {
      attractions,
      cafes,
      restaurants,
      hospitals,
      fuelStations,
    };
  }
}
