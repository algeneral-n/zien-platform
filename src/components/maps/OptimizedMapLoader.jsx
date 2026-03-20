import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

let mapsLoadingPromise = null;
let mapsLoaded = false;

export const useOptimizedGoogleMaps = () => {
  const [isLoaded, setIsLoaded] = useState(mapsLoaded);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (mapsLoaded) {
      setIsLoaded(true);
      return;
    }

    if (mapsLoadingPromise) {
      mapsLoadingPromise.then(() => setIsLoaded(true)).catch(setError);
      return;
    }

    mapsLoadingPromise = loadGoogleMapsOnce();
    mapsLoadingPromise
      .then(() => {
        mapsLoaded = true;
        setIsLoaded(true);
      })
      .catch((err) => {
        setError(err);
        mapsLoadingPromise = null;
      });
  }, []);

  return { isLoaded, error };
};

const loadGoogleMapsOnce = async () => {
  if (window.google?.maps) {
    return Promise.resolve();
  }

  const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.onload = resolve;
      existingScript.onerror = reject;
    });
  }

  try {
    const { data } = await base44.functions.invoke('getGoogleMapsKey');
    const apiKey = data?.key || 'AIzaSyD_972sZ4Vx0n0DQL_DUcZpu2QZKmTcLGA';

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry,directions,marker&v=beta&loading=async`;
      script.async = true;
      script.defer = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  } catch (error) {
    throw new Error('Failed to load Google Maps API');
  }
};

export const createOptimizedMap = (element, options = {}) => {
  if (!window.google?.maps) {
    throw new Error('Google Maps not loaded');
  }

  const defaultOptions = {
    zoom: 14,
    center: { lat: 25.2048, lng: 55.2708 },
    mapId: 'ZIEN_OPTIMIZED_MAP',
    gestureHandling: 'greedy',
    tilt: 45,
    rotateControl: true,
    zoomControl: true,
    mapTypeControl: true,
    streetViewControl: true,
    fullscreenControl: true,
    styles: [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "on" }]
      }
    ]
  };

  const map = new window.google.maps.Map(element, {
    ...defaultOptions,
    ...options
  });

  // Enable 3D buildings
  map.setTilt(45);

  return map;
};

export const addOptimizedTrafficLayer = (map) => {
  const trafficLayer = new window.google.maps.TrafficLayer();
  trafficLayer.setMap(map);

  // Auto-refresh traffic every 30 seconds
  const refreshInterval = setInterval(() => {
    trafficLayer.setMap(null);
    trafficLayer.setMap(map);
  }, 30000);

  return {
    layer: trafficLayer,
    cleanup: () => {
      clearInterval(refreshInterval);
      trafficLayer.setMap(null);
    }
  };
};