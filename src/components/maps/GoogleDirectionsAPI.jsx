import { base44 } from "@/api/base44Client";

export default class GoogleDirectionsAPI {
  
  static async getDirections(origin, destination, travelMode = 'DRIVING') {
    try {
      const apiKey = process.env.GOOGLE_MAPS_API_KEY || await this.getAPIKey();
      
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${travelMode.toLowerCase()}&key=${apiKey}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status === 'OK') {
        return {
          success: true,
          routes: data.routes,
          distance: data.routes[0]?.legs[0]?.distance,
          duration: data.routes[0]?.legs[0]?.duration,
          steps: data.routes[0]?.legs[0]?.steps
        };
      } else {
        return {
          success: false,
          error: data.status
        };
      }
    } catch (error) {
      console.error('Directions API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async getAPIKey() {
    // In production, this would be securely stored
    return 'YOUR_GOOGLE_MAPS_API_KEY';
  }

  static formatDistance(distance) {
    if (distance.value >= 1000) {
      return `${(distance.value / 1000).toFixed(1)} كم`;
    }
    return `${distance.value} م`;
  }

  static formatDuration(duration) {
    const hours = Math.floor(duration.value / 3600);
    const minutes = Math.floor((duration.value % 3600) / 60);
    
    if (hours > 0) {
      return `${hours} ساعة ${minutes} دقيقة`;
    }
    return `${minutes} دقيقة`;
  }
}