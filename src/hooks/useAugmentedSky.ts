import { useCallback, useEffect, useRef, useState } from 'react';
import { Quaternion } from 'three';
import { useTime } from './useTime';
import {
  getDeviceCameraQuaternion,
  getNorthAlignmentCorrection,
  type DeviceOrientationSample
} from '../utils/augmentedProjection';

type PermissionAwareDeviceOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: (absolute?: boolean) => Promise<PermissionState>;
};

type SensorPermissionsPolicy = {
  allowsFeature: (feature: string) => boolean;
};

const getBlockedSensorFeatures = (): string[] => {
  const documentWithPolicy = document as Document & {
    permissionsPolicy?: SensorPermissionsPolicy;
    featurePolicy?: SensorPermissionsPolicy;
  };
  const policy = documentWithPolicy.permissionsPolicy ?? documentWithPolicy.featurePolicy;
  if (!policy) return [];
  return ['accelerometer', 'gyroscope', 'magnetometer'].filter((feature) => !policy.allowsFeature(feature));
};

const getScreenAngle = (): number => {
  const screenAngle = window.screen.orientation?.angle;
  if (typeof screenAngle === 'number') return screenAngle;
  return (window as Window & { orientation?: number }).orientation ?? 0;
};

const requestLocation = (): Promise<GeolocationPosition> => new Promise((resolve, reject) => {
  if (!navigator.geolocation) {
    reject(new Error('This browser does not provide location access.'));
    return;
  }
  navigator.geolocation.getCurrentPosition(resolve, reject, {
    enableHighAccuracy: true,
    maximumAge: 60_000,
    timeout: 12_000
  });
});

export const useAugmentedSky = () => {
  const { observerLocation, setObserverLocation } = useTime();
  const [isStarting, setIsStarting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isOrientationListening, setIsOrientationListening] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [cameraError, setCameraError] = useState('');
  const [startError, setStartError] = useState('');
  const [orientationReceived, setOrientationReceived] = useState(false);
  const [orientationAbsolute, setOrientationAbsolute] = useState(false);
  const [headingCorrection, setHeadingCorrection] = useState(0);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const orientationRef = useRef<Quaternion | null>(null);
  const hasOrientationRef = useRef(false);
  const sawOrientationEventRef = useRef(false);
  const sawEmptyOrientationEventRef = useRef(false);
  const permissionRequestMadeRef = useRef(false);
  const absoluteOrientationRef = useRef(false);
  const startOperationRef = useRef(0);

  useEffect(() => () => {
    startOperationRef.current += 1;
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
  }, []);

  useEffect(() => {
    if (!isOrientationListening) return;

    const handleOrientation = (event: DeviceOrientationEvent, isAbsolute = event.absolute) => {
      sawOrientationEventRef.current = true;
      if (event.alpha === null || event.beta === null || event.gamma === null) {
        sawEmptyOrientationEventRef.current = true;
        return;
      }
      const sample: DeviceOrientationSample = {
        alpha: event.alpha,
        beta: event.beta,
        gamma: event.gamma,
        screenAngle: getScreenAngle()
      };
      orientationRef.current = getDeviceCameraQuaternion(sample);
      if (isAbsolute) absoluteOrientationRef.current = true;
      setOrientationAbsolute(absoluteOrientationRef.current);
      if (!hasOrientationRef.current) {
        hasOrientationRef.current = true;
        setOrientationReceived(true);
        setStartError('');
      }
    };

    const handleDeviceOrientation = (event: DeviceOrientationEvent) => handleOrientation(event);
    const handleAbsoluteOrientation = (event: DeviceOrientationEvent) => handleOrientation(event, true);
    window.addEventListener('deviceorientation', handleDeviceOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleAbsoluteOrientation, true);
    const noSensorTimer = isActive ? window.setTimeout(() => {
      if (!hasOrientationRef.current) {
        const blockedFeatures = getBlockedSensorFeatures();
        if (blockedFeatures.length > 0) {
          setStartError(`This page is blocked from reading ${blockedFeatures.join(', ')} by its embedding permissions policy.`);
        } else if (sawEmptyOrientationEventRef.current) {
          setStartError('Chrome sent orientation events without sensor values. In Chrome site settings, allow Motion sensors for this site, then reload and try again.');
        } else if (permissionRequestMadeRef.current) {
          setStartError('Chrome granted sensor access but sent no orientation readings. Check Chrome site settings → Motion sensors for this site, make sure Android Sensors Off is disabled, then reload and try again.');
        } else {
          setStartError('No orientation events reached this page. Check Chrome site settings → Motion sensors, make sure Android Sensors Off is disabled, and open the site directly in Chrome.');
        }
      }
    }, 6500) : null;
    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation, true);
      window.removeEventListener('deviceorientationabsolute', handleAbsoluteOrientation, true);
      if (noSensorTimer !== null) window.clearTimeout(noSensorTimer);
    };
  }, [isActive, isOrientationListening]);

  const start = useCallback(async () => {
    const operation = ++startOperationRef.current;
    setStartError('');
    setCameraError('');
    permissionRequestMadeRef.current = false;
    if (!window.isSecureContext) {
      setStartError('Augmented view needs a secure HTTPS connection to access your phone sensors, location, and camera.');
      return;
    }
    if (typeof DeviceOrientationEvent === 'undefined') {
      setStartError('This browser does not provide phone orientation data. You can still use Sky mode.');
      return;
    }

    setIsStarting(true);
    try {
      const orientationApi = DeviceOrientationEvent as PermissionAwareDeviceOrientation;
      if (orientationApi.requestPermission) {
        permissionRequestMadeRef.current = true;
        const permission = await orientationApi.requestPermission(true);
        if (operation !== startOperationRef.current) return;
        if (permission !== 'granted') {
          setStartError('Motion and compass access was denied. Allow sensor access in your browser settings, then try again.');
          return;
        }
      }

      sawOrientationEventRef.current = false;
      sawEmptyOrientationEventRef.current = false;
      hasOrientationRef.current = false;
      orientationRef.current = null;
      setOrientationReceived(false);
      setOrientationAbsolute(false);
      absoluteOrientationRef.current = false;
      setHeadingCorrection(0);
      setIsOrientationListening(true);

      const locationPromise = requestLocation().catch(() => null);
      const cameraPromise = navigator.mediaDevices?.getUserMedia
        ? navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' } }
        }).catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Camera permission was unavailable.';
          setCameraError(`Camera is unavailable (${message}); showing the sky-map background instead.`);
          return null;
        })
        : Promise.resolve(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('This browser does not provide camera access; showing the sky-map background instead.');
      }

      const [position, stream] = await Promise.all([locationPromise, cameraPromise]);
      if (operation !== startOperationRef.current) {
        stream?.getTracks().forEach((track) => track.stop());
        return;
      }
      if (position) {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
        };
        setObserverLocation(location);
      } else if (!observerLocation) {
        stream?.getTracks().forEach((track) => track.stop());
        setIsOrientationListening(false);
        setStartError('Allow location access or set an observer location in Explore → Observer location before starting Augmented view.');
        return;
      }

      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraEnabled(Boolean(stream));
      setIsActive(true);
    } catch (error) {
      if (operation !== startOperationRef.current) return;
      setIsOrientationListening(false);
      const message = error instanceof Error ? error.message : 'Could not start augmented view.';
      setStartError(message);
    } finally {
      if (operation === startOperationRef.current) setIsStarting(false);
    }
  }, [observerLocation, setObserverLocation]);

  const stop = useCallback(() => {
    startOperationRef.current += 1;
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraStream(null);
    setCameraEnabled(false);
    setIsStarting(false);
    setIsActive(false);
    setIsOrientationListening(false);
    setOrientationReceived(false);
    setOrientationAbsolute(false);
    absoluteOrientationRef.current = false;
    setHeadingCorrection(0);
    orientationRef.current = null;
    hasOrientationRef.current = false;
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const stopWhenHidden = () => {
      if (document.visibilityState === 'hidden') stop();
    };
    document.addEventListener('visibilitychange', stopWhenHidden);
    return () => document.removeEventListener('visibilitychange', stopWhenHidden);
  }, [isActive, stop]);

  const toggleCamera = useCallback(async () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
      setCameraStream(null);
      setCameraEnabled(false);
      setCameraError('');
      return;
    }
    try {
      const operation = startOperationRef.current;
      const stream = await navigator.mediaDevices?.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' } }
      });
      if (!stream) throw new Error('This browser does not provide camera access.');
      if (operation !== startOperationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraEnabled(true);
      setCameraError('');
    } catch (error) {
      if (!isActive) return;
      const message = error instanceof Error ? error.message : 'Camera access was denied.';
      setCameraError(`Camera is unavailable (${message}); showing the sky-map background instead.`);
    }
  }, [cameraStream, isActive]);

  const alignToNorth = useCallback(() => {
    if (!orientationRef.current) return false;
    const correction = getNorthAlignmentCorrection(orientationRef.current);
    if (correction === null) return false;
    setHeadingCorrection(correction);
    return true;
  }, []);

  return {
    isStarting,
    isActive,
    cameraStream,
    cameraEnabled,
    cameraError,
    startError,
    orientationReceived,
    orientationAbsolute,
    headingCorrection,
    orientationRef,
    observerLocation,
    start,
    stop,
    toggleCamera,
    alignToNorth
  };
};
