import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Car, Mic, MicOff, MapPin, Navigation, 
  MessageSquare, Volume2, Radio, Loader2, Share2, Activity,
  Bell, AlertTriangle, CheckCircle, Clock, ThumbsUp, ThumbsDown, X,
  Settings, Eye, EyeOff, Wind, Brain, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import VoiceToVoiceEngine from "../components/voice/VoiceToVoiceEngine";
import SuperiorVoiceEngine from "../components/voice/SuperiorVoiceEngine";
import EnhancedRAREBrain from "../components/rare/EnhancedRAREBrain";
import AdvancedVoiceController from "../components/voice/AdvancedVoiceController";
import EnhancedCarVoiceIntegration from "../components/voice/EnhancedCarVoiceIntegration";
import { useLanguage } from "../components/hooks/useLanguage";
import IntegrationSuggestionsPanel from "../components/rare/IntegrationSuggestionsPanel";
import RAREConversationInterface from "../components/rare/RAREConversationInterface";
import IntegrationPreferences from "../components/rare/IntegrationPreferences";
import ContextLearningEngine from "../components/carplay/ContextLearningEngine";
import ProactiveAlertSystem from "../components/carplay/ProactiveAlertSystem";
import EnhancedVoiceProcessor from "../components/carplay/EnhancedVoiceProcessor";
import TrafficAwareNavigation from "../components/carplay/TrafficAwareNavigation";
import IncidentsWidget from "../components/carplay/IncidentsWidget";
import AnimatedRAREAvatar from "../components/rare/AnimatedRAREAvatar";
import AutomatedActionsEngine from "../components/carplay/AutomatedActionsEngine";
import CarPlaySettings, { getCarPlaySettings } from "../components/carplay/CarPlaySettings";
import WeatherWidget from "../components/carplay/WeatherWidget";
import MusicPlayer from "../components/carplay/MusicPlayer";
import RealMusicPlayer from "../components/carplay/RealMusicPlayer";
import CarControlPanel from "../components/carplay/CarControlPanel";
import VehicleInfoPanel from "../components/carplay/VehicleInfoPanel";
import InteractiveVehicleDashboard from "../components/carplay/InteractiveVehicleDashboard";
import AdvancedVoiceSystem from "../components/voice/AdvancedVoiceSystem";
import SavedLocationsManager from "../components/carplay/SavedLocationsManager";
import SiriShortcutsSetup from "../components/carplay/SiriShortcutsSetup";
import { CarPlayConfig, initializeCarPlay } from "../components/carplay/CarPlayManifest";
import { base44 } from "@/api/base44Client";

export default function CarPlay() {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapInitialized, setMapInitialized] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState("");
  const [activeMode, setActiveMode] = useState("voice");
  const [loading, setLoading] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [eta, setEta] = useState(null);
  const [locationTracking, setLocationTracking] = useState(null);
  const [currentLanguage] = useState(() => localStorage.getItem('language') || 'ar');
  const [routeDetails, setRouteDetails] = useState(null);
  const [trafficLayer, setTrafficLayer] = useState(null);
  const [showRare, setShowRare] = useState(true);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [rarePosition, setRarePosition] = useState({ x: 20, y: window.innerHeight - 180 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [userContext, setUserContext] = useState(null);
  const [messages, setMessages] = useState([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [commandInProgress, setCommandInProgress] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [carPlaySettings, setCarPlaySettings] = useState(getCarPlaySettings());
  const [showCarControls, setShowCarControls] = useState(false);
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const [user, setUser] = useState(null);
  const [showSavedLocations, setShowSavedLocations] = useState(false);
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [showIntegrationSuggestions, setShowIntegrationSuggestions] = useState(false);
  const [integratedResponseData, setIntegratedResponseData] = useState(null);
  const [showConversationInterface, setShowConversationInterface] = useState(false);
  const [showIntegrationPreferences, setShowIntegrationPreferences] = useState(false);
  
  const t = (key) => getTranslation(key, currentLanguage);

  // Load settings on mount
  useEffect(() => {
    setCarPlaySettings(getCarPlaySettings());
  }, []);

  useEffect(() => {
    // تهيئة CarPlay الفعلي
    const isCarPlayMode = initializeCarPlay();
    console.log('🚗 CarPlay mode:', isCarPlayMode);
    
    initializeVoice();
    initializeAIContext();
    loadGoogleMaps(); // Auto-load map on component mount
    
    // Setup RARE state callback for turn-taking
    window.rareStateCallback = (state) => {
      console.log('🎭 RARE state changed:', state);
      if (state === 'speaking') {
        setIsSpeaking(true);
        setIsListening(false);
      } else if (state === 'idle') {
        setIsSpeaking(false);
      }
    };
    
    return () => {
      stopWakeWordDetection();
      if (locationTracking) {
        navigator.geolocation.clearWatch(locationTracking);
      }
      window.rareStateCallback = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup map on unmount
      if (map) {
        try {
          window.google?.maps?.event?.clearInstanceListeners(map);
        } catch (e) {
          console.log('Map cleanup error:', e);
        }
      }
      
      // Clear location tracking
      if (locationTracking) {
        try {
          navigator.geolocation.clearWatch(locationTracking);
        } catch (e) {
          console.log('Location tracking cleanup error:', e);
        }
      }
    };
  }, [map, locationTracking]);

  const initializeAIContext = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      // Load context learning
      const context = await ContextLearningEngine.analyzeUserHistory(userData.email);
      setUserContext(context);
      
      // Start proactive monitoring
      ProactiveAlertSystem.startMonitoring(userData.email, currentLocation);
      
      // Start automated actions engine
      AutomatedActionsEngine.startMonitoring(userData.email, currentLocation, null);
      
      // Generate initial suggestions
      const initialSuggestions = await ContextLearningEngine.generateProactiveSuggestions({
        currentLocation,
        time: new Date()
      });
      setSuggestions(initialSuggestions);
      
      // Check for alerts every 2 minutes
      const alertInterval = setInterval(async () => {
        const newAlerts = await ProactiveAlertSystem.checkForAlerts();
        setAlerts(newAlerts);
      }, 120000);
      
      return () => {
        ProactiveAlertSystem.stopMonitoring();
        AutomatedActionsEngine.stopMonitoring();
        clearInterval(alertInterval);
      };
    } catch (error) {
      console.error('AI context initialization error:', error);
    }
  };

  const loadGoogleMaps = async () => {
    if (mapInitialized) {
      console.log('Map already initialized');
      return;
    }
    
    try {
      console.log('🗺️ Starting map load...');
      
      // Check if already loaded
      if (window.google?.maps) {
        console.log('✅ Google Maps API already loaded');
        setMapLoading(false);
        setMapInitialized(true);
        setTimeout(initMapWhenReady, 100);
        return;
      }

      // Check if script already exists
      let existingScript = document.getElementById('google-maps-script');
      if (existingScript) {
        console.log('✅ Google Maps script tag exists, waiting for load...');
        setMapLoading(true);
        setTimeout(initMapWhenReady, 500);
        return;
      }

      setMapLoading(true);

      // Get API key from backend function
      const response = await base44.functions.invoke('getGoogleMapsKey');
      const apiKey = response.data?.key || response.key;
      
      if (!apiKey) {
        toast.error(t('mapKeyMissing'));
        setMapLoading(false);
        return;
      }
      
      console.log('🔑 Loading Google Maps script...');
      
      // Load script
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&loading=async&language=${currentLanguage === 'ar' ? 'ar' : 'en'}`;
      script.id = 'google-maps-script';
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        console.log('✅ Google Maps script LOADED!');
        setMapInitialized(true);
        toast.success(t('mapReadySuccess'), { duration: 2000 });
        setTimeout(initMapWhenReady, 300);
      };

      script.onerror = (err) => {
        console.error('❌ Script ERROR:', err);
        setMapLoading(false);
        setMapInitialized(false);
        toast.error(t('mapLoadFailed'));
      };

      document.head.appendChild(script);
    } catch (err) {
      console.error('❌ Map initialization error:', err);
      setMapLoading(false);
      setMapInitialized(false);
      toast.error(currentLanguage === 'ar' ? '❌ خطأ في تهيئة الخرائط' : '❌ Map init error');
    }
  };

  const initMapWhenReady = () => {
    if (!mapRef.current) {
      console.log('Map ref not ready, retrying...');
      setTimeout(initMapWhenReady, 100);
      return;
    }
    
    if (!window.google?.maps) {
      console.log('Google Maps API not ready, retrying...');
      setTimeout(initMapWhenReady, 100);
      return;
    }

    try {
      console.log('🗺️ Creating map instance...');
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 25.2048, lng: 55.2708 },
        zoom: 14,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        gestureHandling: 'greedy'
      });

      console.log('✅ Map instance created');

      const traffic = new window.google.maps.TrafficLayer();
      traffic.setMap(mapInstance);
      setTrafficLayer(traffic);
      console.log('✅ Traffic layer added');
      
      setMap(mapInstance);
      setMapLoading(false);
      detectLocation(mapInstance);
      
      toast.success(t('mapReadySuccess'));
      console.log('✅ Map fully initialized');
    } catch (err) {
      console.error('❌ Map initialization error:', err);
      setMapLoading(false);
      setMapInitialized(false);
      toast.error(t('mapInitErrorLog'));
    }
  };

  const detectLocation = (mapInstance) => {
    if (navigator.geolocation) {
      // Watch position for continuous tracking
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          setCurrentLocation(pos);
          
          // Update automated actions engine with location
          AutomatedActionsEngine.updateLocation(pos);

          // Calculate speed (if available)
          if (position.coords.speed) {
            const speedKmh = (position.coords.speed * 3.6).toFixed(0);
            setCurrentSpeed(speedKmh);
          }

          // Update map center only on first position
          if (!currentLocation) {
            mapInstance.setCenter(pos);

            new window.google.maps.Marker({
              position: pos,
              map: mapInstance,
              icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
              title: t("myLocation")
            });

            toast.success(t("locationDetected"));
          }
        },
        () => toast.error(t('locationFailed')),
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000
        }
      );

      setLocationTracking(watchId);
    }
  };

  const initializeVoice = () => {
    VoiceToVoiceEngine.setLanguage(currentLanguage);
    
    // Start wake word detection if enabled in settings
    if (carPlaySettings.voiceWakeWord) {
      startWakeWordDetection();
    }
  };

  const startWakeWordDetection = () => {
    VoiceToVoiceEngine.startWakeWordListening(() => {
      console.log('Wake word detected! Starting voice command...');
      toast.success(t('helloImHere'), {
        duration: 1500
      });
      setWakeWordActive(true);
      
      // Start voice command after wake word
      setTimeout(() => {
        startVoiceCommand();
        setWakeWordActive(false);
      }, 500);
    });
  };

  const stopWakeWordDetection = () => {
    VoiceToVoiceEngine.stopWakeWordListening();
  };

  const startVoiceCommand = async () => {
    console.log('🎤 ========= STARTING VOICE ==========');
    
    // Check if RARE is currently speaking
    if (VoiceToVoiceEngine.isSpeakingNow()) {
      console.log('⏹️ RARE is speaking, stopping first...');
      VoiceToVoiceEngine.stopSpeaking();
      setIsSpeaking(false);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    setIsListening(true);
    setTranscript("");
    toast.info(t('listeningSpeakNow'));
    
    try {
      // طلب صريح للميكروفون
      console.log('🎤 Requesting microphone permission...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000
        } 
      });
      
      console.log('✅ Microphone ACCESS GRANTED!');
      toast.success('✅ الميكروفون جاهز!', { duration: 1000 });

      // استخدام Web Speech API مباشرة
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      
      if (!SpeechRecognition) {
        throw new Error(t('unsupportedBrowserForSpeech'));
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'ar-SA';
      recognition.maxAlternatives = 3;

      let finalText = '';

      recognition.onstart = () => {
        console.log('✅ Recognition STARTED!');
      };

      recognition.onresult = (event) => {
        const result = event.results[event.results.length - 1];
        const text = result[0].transcript;
        const isFinal = result.isFinal;
        const confidence = result[0].confidence;

        console.log(`📝 "${text}" | Final: ${isFinal} | Confidence: ${(confidence * 100).toFixed(0)}%`);
        
        setTranscript(text);

        if (isFinal) {
          finalText = text;
        }
      };

      recognition.onend = async () => {
        console.log('🛑 Recognition ended');
        setIsListening(false);
        stream.getTracks().forEach(track => track.stop());
        
        if (finalText.trim()) {
          console.log('✅ Processing:', finalText);
          await processVoiceCommand(finalText);
        }
      };

      recognition.onerror = (event) => {
        console.error('❌ Recognition ERROR:', event.error);
        setIsListening(false);
        stream.getTracks().forEach(track => track.stop());
        
        if (event.error === 'not-allowed') {
          alert(t('micPermissionAlert'));
        }
      };

      recognition.start();
      console.log('🎤 Recognition ACTIVE - SPEAK NOW!');
      
    } catch (error) {
      console.error('❌ CRITICAL ERROR:', error);
      setIsListening(false);
      
      if (error.name === 'NotAllowedError') {
        alert(t('micRejectedAlert'));
      } else {
        toast.error('❌ خطأ: ' + error.message);
      }
    }
  };

  const stopVoiceCommand = () => {
    console.log('🛑 Stopping voice command');
    setIsListening(false);
  };

  const processVoiceCommand = async (command) => {
    setLoading(true);
    setCommandInProgress(command);
    
    try {
      const user = await base44.auth.me();

      // استخدام المعالج المحسّن للسيارة
      const carResult = await EnhancedCarVoiceIntegration.processCarCommand(command, {
        userEmail: user.email,
        language: currentLanguage,
        currentLocation,
        destination,
        map
      });

      if (carResult.success) {
        // تطبيق النتائج على الواجهة
        carResult.results.forEach(res => {
          if (res.type === 'ac' && res.success) {
            if (res.action === 'on') setAcOn(true);
            if (res.action === 'off') setAcOn(false);
            if (res.action === 'set_temp') setAcTemp(res.value);
          }
          if (res.type === 'windows' && res.success) {
            setWindowsOpen(res.action === 'open');
          }
          if (res.type === 'doors' && res.success) {
            setDoorsLocked(res.action === 'lock');
          }
          if (res.type === 'engine' && res.success) {
            setEngineOn(res.action === 'start');
          }
        });

        setLoading(false);
        setCommandInProgress(null);
        return;
      }
      
      // Quick commands
      const lowerCommand = command.toLowerCase();
      if (lowerCommand.includes('اخفي') || lowerCommand.includes('hide')) {
        setShowRare(false);
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(t("rareHidden"), currentLanguage);
        } finally {
          setIsSpeaking(false);
          setLoading(false);
          setCommandInProgress(null);
        }
        return;
      }
      if (lowerCommand.includes('اظهر') || lowerCommand.includes('show')) {
        setShowRare(true);
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(t("helloImHere"), currentLanguage);
        } finally {
          setIsSpeaking(false);
          setLoading(false);
          setCommandInProgress(null);
        }
        return;
      }

      // Car control commands
      if (lowerCommand.includes('تكييف') || lowerCommand.includes('ac') || 
          lowerCommand.includes('نوافذ') || lowerCommand.includes('window') ||
          lowerCommand.includes('أبواب') || lowerCommand.includes('door') ||
          lowerCommand.includes('مروحة') || lowerCommand.includes('fan')) {
        setShowCarControls(true);
        setActiveMode('voice');
        setLoading(false);
        setCommandInProgress(null);
        return;
      }

      // Saved locations - check first before processing complex commands
      if (lowerCommand.includes('المنزل') || lowerCommand.includes('home') ||
          lowerCommand.includes('البيت') || lowerCommand.includes('go home')) {
        
        // Try to find saved home location
        try {
          const savedLocs = await base44.entities.SavedLocation.filter({ 
            user_email: user.email, 
            category: 'home' 
          });
          
          if (savedLocs.length > 0) {
            const home = savedLocs[0];
            setDestination(home.label);
            navigateTo(home.label);
            
            const response = `${t('navigatingTo')} ${home.label}`;
            try {
              setIsSpeaking(true);
              await VoiceToVoiceEngine.speak(response, currentLanguage);
            } finally {
              setIsSpeaking(false);
              setLoading(false);
              setCommandInProgress(null);
            }
            return;
          }
        } catch (error) {
          console.error('Error loading home:', error);
        }
      }

      if (lowerCommand.includes('العمل') || lowerCommand.includes('work') ||
          lowerCommand.includes('الشغل') || lowerCommand.includes('office')) {
        
        try {
          const savedLocs = await base44.entities.SavedLocation.filter({ 
            user_email: user.email, 
            category: 'work' 
          });
          
          if (savedLocs.length > 0) {
            const work = savedLocs[0];
            setDestination(work.label);
            navigateTo(work.label);
            
            const response = `${t('navigatingTo')} ${work.label}`;
            try {
              setIsSpeaking(true);
              await VoiceToVoiceEngine.speak(response, currentLanguage);
            } finally {
              setIsSpeaking(false);
              setLoading(false);
              setCommandInProgress(null);
            }
            return;
          }
        } catch (error) {
          console.error('Error loading work:', error);
        }
      }

      // Show saved locations
      if (lowerCommand.includes('وجهات') || lowerCommand.includes('saved') ||
          lowerCommand.includes('محفوظ') || lowerCommand.includes('favorite')) {
        setShowSavedLocations(true);
        setActiveMode('map');
        const response = t('showSavedLocations');
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(response, currentLanguage);
        } finally {
          setIsSpeaking(false);
          setLoading(false);
          setCommandInProgress(null);
        }
        return;
      }

      // Save location command
      if (lowerCommand.includes('احفظ') && (lowerCommand.includes('موقع') || lowerCommand.includes('location'))) {
        setShowSavedLocations(true);
        const response = t('openingLocationsToSave');
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(response, currentLanguage);
        } finally {
          setIsSpeaking(false);
          setLoading(false);
          setCommandInProgress(null);
        }
        return;
      }

      // Music control commands with mood/activity
      if (lowerCommand.includes('موسيقى') || lowerCommand.includes('music') ||
          lowerCommand.includes('أغنية') || lowerCommand.includes('song') ||
          lowerCommand.includes('شغل') || lowerCommand.includes('play') ||
          lowerCommand.includes('إيقاف') || lowerCommand.includes('pause') ||
          lowerCommand.includes('التالي') || lowerCommand.includes('next') ||
          lowerCommand.includes('السابق') || lowerCommand.includes('previous') ||
          lowerCommand.includes('هادئ') || lowerCommand.includes('calm') ||
          lowerCommand.includes('نشيط') || lowerCommand.includes('energetic') ||
          lowerCommand.includes('تركيز') || lowerCommand.includes('focus') ||
          lowerCommand.includes('قائمة') || lowerCommand.includes('playlist')) {
        const response = t('executing');
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(response, currentLanguage);
        } finally {
          setIsSpeaking(false);
          setLoading(false);
          setCommandInProgress(null);
        }
        return;
      }

      // Nearby search commands
      if (lowerCommand.includes('قريب') || lowerCommand.includes('nearby') ||
          lowerCommand.includes('ابحث عن') || lowerCommand.includes('search for')) {
        // Trigger nearby search via TrafficAwareNavigation
        if (window.carPlaySearchNearby) {
          let placeType = 'restaurant';
          if (lowerCommand.includes('وقود') || lowerCommand.includes('gas')) placeType = 'gas_station';
          else if (lowerCommand.includes('مطعم') || lowerCommand.includes('restaurant')) placeType = 'restaurant';
          else if (lowerCommand.includes('صيدلية') || lowerCommand.includes('pharmacy')) placeType = 'pharmacy';
          else if (lowerCommand.includes('مستشفى') || lowerCommand.includes('hospital')) placeType = 'hospital';
          else if (lowerCommand.includes('مقهى') || lowerCommand.includes('cafe')) placeType = 'cafe';
          
          window.carPlaySearchNearby(placeType);
          setActiveMode('map');
          const response = t('searching');
          try {
            setIsSpeaking(true);
            await VoiceToVoiceEngine.speak(response, currentLanguage);
          } finally {
            setIsSpeaking(false);
            setLoading(false);
            setCommandInProgress(null);
          }
          return;
          }
          }

      // 🧠 تحليل المشاعر أولاً
      const sentiment = await VoiceToVoiceEngine.analyzeSentiment(command);
      console.log('😊 Sentiment:', sentiment);

      // 🧠 Process with ENHANCED RARE Brain (supports multi-intent & deep context)
      VoiceToVoiceEngine.stopSpeaking();

      console.log('🧠 Processing with Enhanced RARE Brain...');
      const result = await EnhancedRAREBrain.processMessage(command, user.email, {
        needsInternet: false,
        currentLocation,
        destination,
        language: currentLanguage,
        userContext,
        sentiment
      });

      console.log('✅ Brain result:', result);

      // 🔥 Handle multi-intent commands
      if (result.multiIntents?.hasMultipleIntents) {
        console.log('🎯 Multi-intent detected! Executing...');
        
        const execution = await MultiIntentProcessor.executeMultipleIntents(
          result.multiIntents,
          {
            currentLocation,
            destination,
            language: currentLanguage,
            user: user.email,
            map,
            navigateTo: navigateTo,
            searchNearbyPlaces: searchNearbyPlaces
          }
        );

        console.log('✅ Multi-intent execution:', execution);

        // تنفيذ الإجراءات
        execution.results.forEach(async (res) => {
          if (res.data?.action === 'navigate' && res.data?.destination) {
            navigateTo(res.data.destination);
          } else if (res.data?.action === 'search_nearby') {
            searchNearbyPlaces(res.data.placeType);
          } else if (res.data?.action === 'control') {
            setShowCarControls(true);
          } else if (res.data?.action === 'play_music') {
            setActiveMode('voice');
          }
        });

        // النطق بالرد الموحد مع المشاعر
        try {
          setIsSpeaking(true);
          await VoiceToVoiceEngine.speak(
            execution.combinedResponse || result.response?.text,
            currentLanguage,
            sentiment
          );
        } finally {
          setIsSpeaking(false);
        }

        // عرض الاقتراحات الاستباقية
        if (result.suggestions?.length > 0) {
          setSuggestions(result.suggestions);
        }

      } else {
        // معالجة نية واحدة
        const responseText = result.response?.text || result.response;

        if (result.intent?.type === 'navigation' && result.intent?.parameters?.destination) {
          navigateTo(result.intent.parameters.destination);
        } else if (result.intent?.type === 'search' && result.intent?.parameters?.placeType) {
          searchNearbyPlaces(result.intent.parameters.placeType);
        } else if (result.intent?.type === 'control') {
          setShowCarControls(true);
          setActiveMode('voice');
        } else if (result.intent?.type === 'music') {
          setActiveMode('voice');
        }

        if (responseText) {
          try {
            setIsSpeaking(true);
            await VoiceToVoiceEngine.speak(responseText, currentLanguage, sentiment);
          } finally {
            setIsSpeaking(false);
          }
        }

        // عرض الاقتراحات
        if (result.suggestions?.length > 0) {
          setSuggestions(result.suggestions);
        }
      }

      // عرض إحصائيات الذاكرة في الكونسول
      console.log('🧠 Memory stats:', result.memoryStats);

      // 🔗 عرض البيانات المدمجة (طقس، تقويم، موسيقى)
      if (result.integratedData) {
        setIntegratedResponseData(result.integratedData);
      }

      // 💡 عرض اقتراحات التكاملات
      if (result.integrationSuggestions?.length > 0) {
        setShowIntegrationSuggestions(true);
      }

    } catch (error) {
      console.error("Voice command error:", error);
      toast.error(t('voiceError'));
    } finally {
      setLoading(false);
      setTranscript("");
      setCommandInProgress(null);
    }
  };

  const searchNearbyPlaces = (placeType) => {
    if (!currentLocation || !map) return;

    const service = new window.google.maps.places.PlacesService(map);
    
    service.nearbySearch(
      {
        location: currentLocation,
        radius: 5000,
        type: [placeType]
      },
      (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK) {
          setNearbyPlaces(results.slice(0, 5));
          
          results.forEach((place) => {
            new window.google.maps.Marker({
              position: place.geometry.location,
              map: map,
              title: place.name,
              icon: "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
            });
          });

          toast.success(`${t('locationFound')} ${results.length}`);
        }
      }
    );
  };

  const navigateTo = (dest) => {
    if (!currentLocation || !map) return;

    setDestination(dest);
    setActiveMode('map');
    
    // Update automated actions engine with destination
    AutomatedActionsEngine.updateDestination(dest);
    
    // Show traffic-aware navigation
    toast.info(t('analyzingRoutes'));
  };

  const shareCurrentLocation = async () => {
    if (!currentLocation) {
      toast.error(t("noLocation"));
      return;
    }

    const url = `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;
    
    if (navigator.share) {
      await navigator.share({
        title: t('myLocation'),
        url: url
      });
    } else {
      navigator.clipboard.writeText(url);
      toast.success(t("linkCopied"));
    }
  };

  const handleRareDragStart = (e) => {
    setIsDragging(true);
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    setDragStart({
      x: clientX - rarePosition.x,
      y: clientY - rarePosition.y
    });
  };

  const handleRareDrag = (e) => {
    if (!isDragging) return;
    
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    
    setRarePosition({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y
    });
  };

  const handleRareDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    let newX = rarePosition.x;
    let newY = rarePosition.y;
    
    if (rarePosition.x < screenWidth / 2) {
      newX = 20;
    } else {
      newX = screenWidth - 84;
    }
    
    if (newY < 80) newY = 80;
    if (newY > screenHeight - 180) newY = screenHeight - 180;
    
    setRarePosition({ x: newX, y: newY });
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleRareDrag);
      window.addEventListener('mouseup', handleRareDragEnd);
      window.addEventListener('touchmove', handleRareDrag);
      window.addEventListener('touchend', handleRareDragEnd);
      
      return () => {
        window.removeEventListener('mousemove', handleRareDrag);
        window.removeEventListener('mouseup', handleRareDragEnd);
        window.removeEventListener('touchmove', handleRareDrag);
        window.removeEventListener('touchend', handleRareDragEnd);
      };
    }
  }, [isDragging, dragStart]);

  const getThemeColors = () => {
    const themes = {
      cyan: { from: 'from-cyan-500', to: 'to-blue-500', accent: 'cyan' },
      purple: { from: 'from-purple-500', to: 'to-pink-500', accent: 'purple' },
      green: { from: 'from-green-500', to: 'to-emerald-500', accent: 'green' },
      orange: { from: 'from-orange-500', to: 'to-red-500', accent: 'orange' },
      dark: { from: 'from-gray-700', to: 'to-gray-900', accent: 'gray' }
    };
    return themes[carPlaySettings.theme] || themes.cyan;
  };

  const themeColors = getThemeColors();

  return (
    <div 
      className="min-h-screen text-white relative overflow-hidden"
      style={{
        backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6915e18c2e5fc6059e036114/3729d1dbc_ZIEN9.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Dark Overlay for Readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/90 via-blue-900/90 to-indigo-900/90 backdrop-blur-sm"></div>
      
      {/* All Content - Relative positioning to appear above overlay */}
      <div className="relative z-10">
      
      {/* CarPlay Header - Enhanced */}
      <div className="bg-gradient-to-r from-cyan-800/50 via-blue-800/50 to-indigo-800/50 backdrop-blur-xl border-b-2 border-cyan-400/40 p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Car className="w-9 h-9 text-cyan-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-black animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">{t('carPlay')}</h1>
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-500">{t('aiPoweredNav')}</p>
                {currentSpeed > 0 && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                    🚗 {currentSpeed} km/h
                  </Badge>
                )}
                {eta && (
                  <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
                    ⏱️ {eta}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCarControls(!showCarControls)}
              className="relative hover:bg-gray-800/50 rounded-xl h-10 w-10"
            >
              <Wind className="w-6 h-6 text-cyan-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowConversationInterface(true)}
              className="relative hover:bg-gray-800/50 rounded-xl h-10 w-10"
              title={t('rareInterface')}
            >
              <Brain className="w-6 h-6 text-purple-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowIntegrationPreferences(true)}
              className="relative hover:bg-gray-800/50 rounded-xl h-10 w-10"
              title={t('integrationPreferences')}
            >
              <Sparkles className="w-6 h-6 text-green-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(true)}
              className="relative hover:bg-gray-800/50 rounded-xl h-10 w-10"
            >
              <Settings className="w-6 h-6 text-cyan-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAlerts(!showAlerts)}
              className="relative hover:bg-gray-800/50 rounded-xl h-10 w-10"
            >
              <Bell className="w-6 h-6 text-cyan-400" />
              {alerts.length > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-red-500 text-white text-xs animate-pulse">
                  {alerts.length}
                </Badge>
              )}
            </Button>
            <div className="bg-gray-800/50 px-3 py-1.5 rounded-xl border border-cyan-500/30">
              <span className="text-sm font-bold text-cyan-400">
                {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Proactive Alerts */}
      <AnimatePresence mode="wait">
        {showAlerts && alerts.length > 0 && (
          <motion.div
            key="alerts-panel"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-4 right-4 z-50 bg-gray-900 border border-cyan-500 rounded-2xl p-4 shadow-2xl max-h-[60vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyan-400" />
                {t('proactiveAlerts')}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setShowAlerts(false)}>
                <X className="w-4 h-4 text-white" />
              </Button>
            </div>
            
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-3 rounded-lg border ${
                    alert.priority === 'critical' ? 'bg-red-900/30 border-red-500' :
                    alert.priority === 'high' ? 'bg-orange-900/30 border-orange-500' :
                    'bg-blue-900/30 border-blue-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {alert.priority === 'critical' || alert.priority === 'high' ? (
                      <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-1" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                    )}
                    <div className="flex-1">
                      <h4 className="font-bold text-white text-sm">{alert.title}</h4>
                      <p className="text-gray-300 text-xs mt-1">{alert.message}</p>
                      {alert.action && (
                        <Button
                          size="sm"
                          onClick={() => {
                            if (alert.action === 'navigate') {
                              navigateTo(alert.actionData?.destination);
                            }
                            ProactiveAlertSystem.dismissAlert(alert.timestamp.getTime());
                            setAlerts(prev => prev.filter(a => a !== alert));
                          }}
                          className="mt-2 bg-cyan-600 hover:bg-cyan-700 text-xs"
                        >
                          {t('takeAction')}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Suggestions */}
      {suggestions.length > 0 && !showAlerts && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-20 left-4 right-4 z-40 bg-purple-900/90 backdrop-blur-xl border border-purple-500 rounded-2xl p-4"
        >
          <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            {t('smartSuggestions')}
          </h4>
          <div className="space-y-2">
            {suggestions.map((sug, i) => (
              <div key={i} className="bg-white/10 rounded-lg p-3 flex items-center justify-between">
                <p className="text-white text-xs flex-1">{sug.message}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const user = await base44.auth.me();
                      await ContextLearningEngine.recordFeedback(i, 'accepted', sug, user.email);
                      if (sug.action === 'navigate') {
                        navigateTo(sug.destination);
                      }
                      setSuggestions(prev => prev.filter((_, idx) => idx !== i));
                      toast.success(t('suggestionAccepted'));
                    }}
                  >
                    <ThumbsUp className="w-4 h-4 text-green-400" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const user = await base44.auth.me();
                      await ContextLearningEngine.recordFeedback(i, 'rejected', sug, user.email);
                      setSuggestions(prev => prev.filter((_, idx) => idx !== i));
                    }}
                  >
                    <ThumbsDown className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Main Interface */}
      <div className="p-4 space-y-4">
        {/* Interactive Vehicle Dashboard - لوحة السيارة التفاعلية */}
        <InteractiveVehicleDashboard 
          userEmail={user?.email} 
          language={currentLanguage}
          onVoiceUpdate={(message) => {
            VoiceToVoiceEngine.speak(message, currentLanguage);
          }}
        />

        {/* Advanced Voice System - نظام الصوت المتقدم */}
        <AdvancedVoiceSystem
          userEmail={user?.email}
          language={currentLanguage}
          notifications={alerts}
          onCommand={async (cmd) => {
            await processVoiceCommand(cmd);
            return { success: true };
          }}
          onNotificationSummary={(summary) => {
            VoiceToVoiceEngine.speak(summary, currentLanguage);
          }}
        />

        {/* Vehicle Info Panel */}
        <VehicleInfoPanel userEmail={user?.email} language={currentLanguage} />

        {/* Info Widgets */}
        <div className="grid grid-cols-1 gap-3">
          {carPlaySettings.showWeather && <WeatherWidget location={currentLocation} />}
          {incidents.length > 0 && <IncidentsWidget incidents={incidents} />}
        </div>

        {/* Real Music Player - Full Width with Real Audio */}
        {carPlaySettings.showMusic && (
          <RealMusicPlayer />
        )}

        {/* Saved Locations Manager */}
        <AnimatePresence>
          {showSavedLocations && (
            <SavedLocationsManager
              userEmail={user?.email}
              language={currentLanguage}
              currentLocation={currentLocation}
              onNavigate={(destination) => {
                navigateTo(destination.label);
                setDestination(destination.label);
              }}
              onClose={() => setShowSavedLocations(false)}
            />
          )}
        </AnimatePresence>

        {/* Car Controls Panel */}
        <AnimatePresence mode="wait">
          {showCarControls && (
            <motion.div
              key="car-controls"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CarControlPanel 
                userEmail={user?.email}
                language={currentLanguage}
                onVoiceCommand={(action, params) => {
                  toast.success(`تم تنفيذ: ${action}`);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mode Tabs - Enhanced */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'voice', icon: Mic, label: t('voiceMode'), gradient: 'from-cyan-600 to-blue-600' },
            { id: 'map', icon: MapPin, label: t('mapMode'), gradient: 'from-blue-600 to-indigo-600' },
            { id: 'messages', icon: MessageSquare, label: t('messagesMode'), gradient: 'from-indigo-600 to-purple-600' }
          ].map((mode) => (
            <Button
              key={mode.id}
              onClick={() => {
                setActiveMode(mode.id);
                if (mode.id === 'map' && !mapInitialized) {
                  loadGoogleMaps();
                }
              }}
              className={`h-24 flex-col gap-2 rounded-2xl border-2 transition-all ${
                activeMode === mode.id
                  ? `bg-gradient-to-br ${mode.gradient} border-cyan-400 shadow-xl scale-105`
                  : 'bg-gray-800/50 hover:bg-gray-700/50 border-gray-700'
              }`}
            >
              <mode.icon className={`w-7 h-7 ${activeMode === mode.id ? 'text-white' : 'text-gray-400'}`} />
              <span className={`text-xs font-bold ${activeMode === mode.id ? 'text-white' : 'text-gray-400'}`}>
                {mode.label}
              </span>
            </Button>
          ))}
        </div>

        {/* Advanced Voice Controller */}
        {user && (
          <AdvancedVoiceController
            userEmail={user.email}
            language={currentLanguage}
            onCommand={(cmdData) => {
              console.log('Voice command received:', cmdData);
              processVoiceCommand(cmdData.text);
            }}
            onSentiment={(sentimentData) => {
              console.log('Sentiment detected:', sentimentData);
            }}
          />
        )}

        {/* Voice Mode */}
        {activeMode === 'voice' && (
          <Card className="bg-gradient-to-br from-slate-800 to-gray-900 border-cyan-500/30">
            <CardContent className="p-8">
              <div className="text-center">
                {/* Animated RARE Avatar - BIGGER for better interaction */}
                <div className="flex justify-center mb-6">
                  <motion.div
                    onClick={isListening ? stopVoiceCommand : startVoiceCommand}
                    className="cursor-pointer relative"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    animate={isListening ? {
                      boxShadow: [
                        '0 0 20px rgba(0,180,216,0.5)',
                        '0 0 40px rgba(0,180,216,0.8)',
                        '0 0 20px rgba(0,180,216,0.5)'
                      ]
                    } : {}}
                    transition={{ duration: 1, repeat: isListening ? Infinity : 0 }}
                  >
                    <AnimatedRAREAvatar 
                      isSpeaking={isSpeaking} 
                      size="2xl"
                    />
                    {isListening && (
                      <motion.div
                        animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="absolute -top-4 -right-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold"
                      >
                        🎤 {currentLanguage === 'ar' ? 'استمع...' : 'LISTENING...'}
                      </motion.div>
                    )}
                  </motion.div>
                </div>

                <h2 className="text-2xl font-bold mb-2 text-white">
                  {isListening ? '🎤 ' + t("listening") : 
                   isSpeaking ? '🔊 ' + t("speaking") : 
                   '👆 ' + t("pressToSpeak")}
                </h2>

                <p className="text-gray-400 text-sm mb-4">
                  {isListening 
                    ? (currentLanguage === 'ar' ? '🔴 اتكلم الآن - أنا بسمعك!' : '🔴 Speak now - I\'m listening!') 
                    : wakeWordActive
                    ? (currentLanguage === 'ar' ? '🎤 اكتشفت كلمة الاستيقاظ!' : '🎤 Wake word detected!')
                    : (currentLanguage === 'ar' ? 'قل "هاي رير" أو اضغط للتحدث' : 'Say "hey rare" or click to speak')}
                </p>

                {transcript && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 bg-cyan-900/70 border-2 border-cyan-500 rounded-lg p-4"
                  >
                    <p className="text-cyan-100 text-lg font-bold">{transcript}</p>
                    {isListening && (
                      <p className="text-cyan-400 text-xs mt-2">
                        {t('recordingInProgress')}
                      </p>
                    )}
                  </motion.div>
                )}
                
                {commandInProgress && (
                  <div className="mt-4 bg-purple-900/50 rounded-lg p-4 flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-purple-300 animate-spin" />
                    <div>
                      <p className="text-purple-300 text-sm font-bold">
                        {t('processingInProgress')}
                      </p>
                      <p className="text-purple-400 text-xs">{commandInProgress}</p>
                    </div>
                  </div>
                )}

                {/* Quick Commands */}
                <div className="grid grid-cols-2 gap-2 mt-6">
                  {[
                    t("takeMeHome"),
                    t("nearestGasStation"),
                    t("nearestRestaurant"),
                    t("nearestPharmacy"),
                    t("openMap"),
                    t("showTraffic")
                  ].map((cmd, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700 text-xs"
                      onClick={() => {
                        setTranscript(cmd);
                        processVoiceCommand(cmd);
                      }}
                    >
                      {cmd}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Map Mode */}
        {activeMode === 'map' && (
          <Card className="bg-gradient-to-br from-slate-800 to-gray-900 border-cyan-500/30">
            <CardContent className="p-0">
              {/* Traffic Toggle */}
              <div className="bg-gradient-to-r from-red-600/90 to-orange-600/90 p-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-2.5 h-2.5 bg-green-400 rounded-full"
                  />
                  <span className="text-white font-bold text-xs">
                    🚗 {t('liveTraffic')}
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    if (trafficLayer && map) {
                      const visible = trafficLayer.getMap();
                      trafficLayer.setMap(visible ? null : map);
                      toast.success(visible ? t('trafficHidden') : t('trafficVisible'));
                    }
                  }}
                  className="h-6 text-xs bg-white/20 hover:bg-white/30"
                >
                  {trafficLayer?.getMap() ? '✓' : '✕'}
                </Button>
              </div>

              {/* Current Coordinates Display */}
              {currentLocation && showCoordinates && (
                <div className="bg-gradient-to-r from-cyan-900/80 to-blue-900/80 p-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <div className="text-xs text-white">
                      <span className="font-bold">
                        📍 {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => setShowSavedLocations(true)}
                      className="h-6 text-xs bg-cyan-600 hover:bg-cyan-700"
                    >
                      {t('savedDestinations')}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setShowCoordinates(!showCoordinates)}
                      className="h-6 text-xs bg-white/20 hover:bg-white/30"
                    >
                      {showCoordinates ? t('hide') : t('show')}
                    </Button>
                  </div>
                </div>
              )}

              <div ref={mapRef} className="w-full h-[500px] relative bg-gray-800 rounded-lg overflow-hidden">
                {!map && mapLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-3" />
                      <p className="text-white font-bold">{t('loadingMap')}</p>
                      <p className="text-gray-400 text-xs mt-2">{t('takeFewSeconds')}</p>
                    </div>
                  </div>
                )}
                {!map && !mapLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                    <div className="text-center">
                      <MapPin className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                      <p className="text-white font-bold">{t('mapUnavailable')}</p>
                      <Button
                        onClick={loadGoogleMaps}
                        className="mt-4 bg-cyan-600 hover:bg-cyan-700"
                      >
                        {t('retry')}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Navigation with Multiple Routes */}
              {currentLocation && destination && map && (
                <div className="p-4 bg-gray-800/50">
                  <TrafficAwareNavigation
                    origin={currentLocation}
                    destination={destination}
                    language={currentLanguage}
                    map={map}
                    onRouteSelect={(route) => {
                      console.log('✅ Route selected:', route);
                      setRouteDetails({
                        distance: route.distance,
                        duration: route.duration,
                        durationInTraffic: route.durationInTraffic,
                        startAddress: route.route.legs[0].start_address,
                        endAddress: route.route.legs[0].end_address,
                        polyline: route.route.overview_polyline,
                        trafficDelay: route.trafficDelay || 0
                      });
                    }}
                    onVoiceCommand={(action, params) => {
                      if (action === 'navigate') {
                        navigateTo(params.destination);
                      }
                    }}
                    onIncident={(incident) => {
                      setIncidents(prev => [incident, ...prev].slice(0, 5));
                      setAlerts(prev => [
                        ...prev,
                        {
                          title: incident.title,
                          message: incident.message,
                          priority: 'high',
                          action: 'navigate',
                          actionData: incident.actionData,
                          timestamp: incident.timestamp || new Date()
                        }
                      ]);
                      setShowAlerts(true);
                      VoiceToVoiceEngine.speak(incident.message, currentLanguage);
                    }}
                  />
                </div>
              )}
              
              {routeDetails && (
                <div className="p-4 bg-gradient-to-r from-cyan-900/50 to-blue-900/50 border-t border-cyan-700">
                  <div className="grid grid-cols-3 gap-4 text-center mb-3">
                    <div>
                      <div className="text-2xl font-bold text-cyan-300">{routeDetails.distance}</div>
                      <div className="text-xs text-gray-400">{t('distance')}</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-300">{routeDetails.durationInTraffic}</div>
                      <div className="text-xs text-gray-400">{t('timeWithTraffic')}</div>
                      {routeDetails.trafficDelay > 0 && (
                        <div className="text-xs text-orange-400 mt-1">
                          +{routeDetails.trafficDelay} {currentLanguage === 'ar' ? 'د تأخير' : 'min delay'}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-300">{routeDetails.duration}</div>
                      <div className="text-xs text-gray-400">{t('normalTime')}</div>
                    </div>
                  </div>
                  {currentSpeed > 0 && (
                    <div className="flex items-center justify-center gap-4 bg-black/30 rounded-lg p-2 mb-2">
                      <div className="text-center">
                        <div className="text-lg font-bold text-white">{currentSpeed}</div>
                        <div className="text-xs text-gray-400">{currentLanguage === 'ar' ? 'كم/س' : 'km/h'}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-400">
                          {(() => {
                            if (!routeDetails.durationInTraffic) return '--';
                            const timeMatch = routeDetails.durationInTraffic.match(/(\d+)/);
                            if (!timeMatch) return '--';
                            const minutes = parseInt(timeMatch[1]);
                            const hours = Math.floor(minutes / 60);
                            const mins = minutes % 60;
                            const now = new Date();
                            now.setHours(now.getHours() + hours);
                            now.setMinutes(now.getMinutes() + mins);
                            return now.toLocaleTimeString(currentLanguage === 'ar' ? 'ar-SA' : 'en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            });
                          })()}
                        </div>
                        <div className="text-xs text-gray-400">{currentLanguage === 'ar' ? 'وقت الوصول' : 'ETA'}</div>
                      </div>
                    </div>
                  )}
                  <div className="text-xs text-gray-400 text-center">
                    {t('to')} {routeDetails.endAddress}
                  </div>
                </div>
              )}

              {nearbyPlaces.length > 0 && (
                <div className="p-4 bg-gray-800/50 border-t border-gray-700">
                  <h4 className="text-sm font-bold mb-2 text-cyan-300">{t('nearbyPlaces')}</h4>
                  <div className="space-y-1">
                    {nearbyPlaces.map((place, i) => (
                      <Button
                        key={i}
                        variant="ghost"
                        size="sm"
                        onClick={() => navigateTo(place.name)}
                        className="w-full justify-start text-left text-xs bg-gray-800 hover:bg-gray-700"
                      >
                        <MapPin className="w-3 h-3 ml-2 text-cyan-400" />
                        <div className="flex-1">
                          <div className="font-semibold">{place.name}</div>
                          <div className="text-gray-400">{place.vicinity}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="p-4 space-y-2 border-t border-gray-700">
                <div className="flex gap-2">
                  <Input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder={t("destination")}
                    className="flex-1 bg-gray-800 border-gray-700 text-white"
                  />
                  <Button
                    onClick={() => navigateTo(destination)}
                    className="bg-cyan-600"
                  >
                    <Navigation className="w-5 h-5 ml-2" />
                    {t('go')}
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { type: 'gas_station', label: t('gas'), icon: '⛽' },
                    { type: 'restaurant', label: t('food'), icon: '🍴' },
                    { type: 'hospital', label: t('hospital'), icon: '🏥' }
                  ].map((item) => (
                    <Button
                      key={item.type}
                      onClick={() => searchNearbyPlaces(item.type)}
                      variant="outline"
                      size="sm"
                      className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700 text-xs"
                    >
                      {item.icon} {item.label}
                    </Button>
                  ))}
                </div>
                
                <Button
                  onClick={shareCurrentLocation}
                  variant="outline"
                  className="w-full bg-gray-800 border-gray-700 text-white"
                >
                  <Share2 className="w-5 h-5 ml-2" />
                  {t('shareMyLocation')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Messages Mode */}
        {activeMode === 'messages' && (
          <Card className="bg-gradient-to-br from-slate-800 to-gray-900 border-cyan-500/30">
            <CardContent className="p-4">
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-20 h-20 text-cyan-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-white">
                      {t('voiceMessages')}
                    </h3>
                    <p className="text-gray-400 mb-6">
                      {currentLanguage === 'ar' 
                        ? 'قل "أرسل رسالة إلى [اسم] تقول [المحتوى]"'
                        : 'Say "Send message to [name] saying [content]"'}
                    </p>
                    <Button
                      onClick={startVoiceCommand}
                      className="bg-cyan-600"
                    >
                      <Mic className="w-5 h-5 ml-2" />
                      {t('saySendMessage')}
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="max-h-[400px] overflow-y-auto space-y-2">
                      {messages.map((msg, i) => (
                        <div key={i} className="bg-gray-800 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-cyan-400 font-bold">{msg.from}</span>
                            <span className="text-xs text-gray-500">
                              {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-white text-sm">{msg.content}</p>
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={startVoiceCommand}
                      className="w-full bg-cyan-600"
                    >
                      <Mic className="w-5 h-5 ml-2" />
                      {t('sendNewMessage')}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* RARE Toggle Button - Fixed on Side */}
      <motion.button
        initial={{ x: -100 }}
        animate={{ x: 0 }}
        onClick={() => setShowRare(!showRare)}
        className="fixed left-0 top-1/2 -translate-y-1/2 z-[100] bg-gradient-to-r from-purple-600 to-pink-600 text-white px-2 py-4 md:px-3 md:py-6 rounded-r-2xl shadow-2xl hover:px-3 md:hover:px-4 transition-all"
      >
        <div className="flex flex-col items-center gap-1 md:gap-2">
          <Mic className="w-4 h-4 md:w-5 md:h-5" />
          <div style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }} className="text-[9px] md:text-xs font-bold tracking-wider">
            RARE
          </div>
        </div>
      </motion.button>

      {/* RARE Floating Avatar Assistant with Animated Lips */}
      <AnimatePresence mode="wait">
        {showRare && (
          <motion.div
            key="rare-avatar"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ 
              scale: 1, 
              opacity: 1,
              x: rarePosition.x,
              y: rarePosition.y
            }}
            exit={{ scale: 0, opacity: 0 }}
            drag
            dragMomentum={false}
            onDragStart={handleRareDragStart}
            onDrag={handleRareDrag}
            onDragEnd={handleRareDragEnd}
            className="fixed z-50 cursor-grab active:cursor-grabbing"
            style={{ left: 0, top: 0 }}
          >
            <div 
              className="relative"
              onClick={!isDragging ? startVoiceCommand : undefined}
            >
              <AnimatedRAREAvatar isSpeaking={isSpeaking} size="md" />
              {isListening && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full border-2 border-white flex items-center justify-center"
                >
                  <Mic className="w-3 h-3 text-white" />
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Integration Suggestions Panel */}
      <AnimatePresence>
        {showIntegrationSuggestions && user?.email && (
          <IntegrationSuggestionsPanel
            userEmail={user.email}
            language={currentLanguage}
            onClose={() => setShowIntegrationSuggestions(false)}
          />
        )}
      </AnimatePresence>

      {/* Integrated Data Display */}
      <AnimatePresence>
        {integratedResponseData && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-20 left-4 right-4 z-40"
          >
            <Card className="bg-gradient-to-br from-cyan-900/95 to-blue-900/95 backdrop-blur-xl border-cyan-500/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    {currentLanguage === 'ar' ? 'معلومات إضافية' : 'Additional Info'}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIntegratedResponseData(null)}
                  >
                    <X className="w-4 h-4 text-white" />
                  </Button>
                </div>

                <div className="space-y-2 text-sm">
                  {integratedResponseData.weather && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-cyan-300 font-bold mb-1">
                        🌤️ {integratedResponseData.weather.current?.condition}
                      </p>
                      <p className="text-white">
                        {integratedResponseData.weather.current?.temp}°C - {integratedResponseData.weather.current?.description}
                      </p>
                      {integratedResponseData.weather.advice && (
                        <p className="text-cyan-200 text-xs mt-2">
                          💡 {integratedResponseData.weather.advice.driving_conditions}
                        </p>
                      )}
                    </div>
                  )}

                  {integratedResponseData.calendar?.length > 0 && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-purple-300 font-bold mb-2">
                        📅 {currentLanguage === 'ar' ? 'مواعيد اليوم' : "Today's Events"} ({integratedResponseData.calendar.length})
                      </p>
                      {integratedResponseData.calendar.slice(0, 3).map((event, i) => (
                        <p key={i} className="text-white text-xs">
                          • {event.summary} - {new Date(event.start?.dateTime).toLocaleTimeString()}
                        </p>
                      ))}
                    </div>
                  )}

                  {integratedResponseData.music && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-green-300 font-bold mb-1">
                        🎵 {integratedResponseData.music.name}
                      </p>
                      <p className="text-white text-xs">
                        {integratedResponseData.music.songs?.length} {currentLanguage === 'ar' ? 'أغنية' : 'songs'}
                      </p>
                    </div>
                  )}

                  {integratedResponseData.traffic?.length > 0 && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-orange-300 font-bold mb-1">
                        🚗 {currentLanguage === 'ar' ? 'تنبيه مرور' : 'Traffic Alert'}
                      </p>
                      <p className="text-white text-xs">
                        {integratedResponseData.traffic[0].message}
                      </p>
                    </div>
                  )}

                  {integratedResponseData.emailSummary?.important_emails?.length > 0 && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-red-300 font-bold mb-1">
                        📧 {currentLanguage === 'ar' ? 'رسائل مهمة' : 'Important Emails'} ({integratedResponseData.emailSummary.total_unread})
                      </p>
                      {integratedResponseData.emailSummary.important_emails.slice(0, 2).map((email, i) => (
                        <p key={i} className="text-white text-xs">• {email.subject}</p>
                      ))}
                    </div>
                  )}

                  {integratedResponseData.leads?.length > 0 && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-blue-300 font-bold mb-1">
                        👥 {currentLanguage === 'ar' ? 'عملاء محتملون' : 'Active Leads'} ({integratedResponseData.leads.length})
                      </p>
                      {integratedResponseData.leads.slice(0, 2).map((lead, i) => (
                        <p key={i} className="text-white text-xs">• {lead.client_name}</p>
                      ))}
                    </div>
                  )}

                  {integratedResponseData.taskSummary && (
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-green-300 font-bold mb-1">
                        ✅ {currentLanguage === 'ar' ? 'المهام' : 'Tasks'}
                      </p>
                      <p className="text-white text-xs">{integratedResponseData.taskSummary.summary}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RARE Conversation Interface */}
      <AnimatePresence>
        {showConversationInterface && user?.email && (
          <RAREConversationInterface
            userEmail={user.email}
            language={currentLanguage}
            onClose={() => setShowConversationInterface(false)}
          />
        )}
      </AnimatePresence>

      {/* Integration Preferences */}
      <AnimatePresence>
        {showIntegrationPreferences && user?.email && (
          <IntegrationPreferences
            userEmail={user.email}
            language={currentLanguage}
            onClose={() => setShowIntegrationPreferences(false)}
            onSave={(prefs) => {
              console.log('Preferences saved:', prefs);
              setShowIntegrationPreferences(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-slate-900 to-gray-900 border-t border-cyan-500/30 p-3">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-green-400 animate-pulse" />
            <span className="text-xs text-gray-400">{t('connected')}</span>
          </div>
          
          {currentLocation && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400">
                {t('locationDetected')}
              </span>
            </div>
          )}

          {trafficLayer && (
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-orange-400" />
              <span className="text-xs text-gray-400">
                {t('liveTraffic')}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Mic className="w-4 h-4 text-green-400" />
            </motion.div>
            <span className="text-xs text-gray-400">{t('sayHeyRareMic')}</span>
          </div>

          {(isListening || isSpeaking) && (
            <div className="flex items-center gap-2">
              {isListening ? (
                <Mic className="w-4 h-4 text-red-400 animate-pulse" />
              ) : (
                <Volume2 className="w-4 h-4 text-purple-400 animate-pulse" />
              )}
              <span className="text-xs text-gray-400">
                {isListening ? t('listening') : t('speaking')}
              </span>
            </div>
          )}

          {currentSpeed > 0 && (
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-green-400" />
              <span className="text-xs text-gray-400">
                {currentSpeed} km/h
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Settings Dialog */}
      <CarPlaySettings 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
        onSave={(newSettings) => {
          setCarPlaySettings(newSettings);
          
          // Restart/stop wake word detection based on new settings
          if (newSettings.voiceWakeWord) {
            startWakeWordDetection();
          } else {
            stopWakeWordDetection();
          }
          
          toast.success(t('settingsApplied'));
        }}
      />

      {/* Siri Shortcuts Setup - في وضع الإعدادات */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-4 right-4 z-50"
          >
            <SiriShortcutsSetup />
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}