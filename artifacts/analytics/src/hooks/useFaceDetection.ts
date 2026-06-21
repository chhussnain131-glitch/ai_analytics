import { useEffect, useRef, useState, useCallback } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { useCreateFootfallLog, getGetFootfallSummaryQueryKey, getGetFootfallLogsQueryKey, getGetFootfallTimelineQueryKey, getGetFootfallAgeGroupsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export function useFaceDetection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [currentGender, setCurrentGender] = useState<'male' | 'female' | null>(null);
  const [currentAge, setCurrentAge] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detectionCount, setDetectionCount] = useState(0);

  const queryClient = useQueryClient();
  const createFootfallLog = useCreateFootfallLog();
  const isFaceCurrentlyPresent = useRef(false);
  const lastLoggedFaceTime = useRef(0);
  const detectionTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    let isMounted = true;

    const loadModels = async () => {
      try {
        // Try WebGL first, fall back to CPU/WASM for environments without GPU
        try {
          await faceapi.tf.setBackend('webgl');
          await faceapi.tf.ready();
        } catch {
          try {
            await faceapi.tf.setBackend('cpu');
            await faceapi.tf.ready();
          } catch {
            // Continue anyway — model load will catch any remaining issues
          }
        }

        const MODEL_URL = import.meta.env.BASE_URL + 'models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)
        ]);

        if (isMounted) {
          setIsLoading(false);
          startVideo();
        }
      } catch (err) {
        console.error("Failed to load models", err);
        if (isMounted) {
          setError("Camera detection unavailable in this environment. Detection works in a standard browser with camera permissions.");
          setIsLoading(false);
        }
      }
    };

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Failed to get camera feed", err);
        if (isMounted) setError("Camera blocked. Please allow camera permissions in your browser.");
      }
    };

    loadModels();

    return () => {
      isMounted = false;
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (detectionTimeout.current) clearTimeout(detectionTimeout.current);
    };
  }, []);

  const handleVideoPlay = useCallback(() => {
    if (!videoRef.current) return;

    const detect = async () => {
      if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended) {
        try {
          const detection = await faceapi.detectSingleFace(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions()
          ).withAgeAndGender();

          if (detection) {
            setIsDetecting(true);
            const gender = detection.gender === 'male' ? 'male' : 'female';
            const age = Math.round(detection.age);
            setCurrentGender(gender);
            setCurrentAge(age);

            if (!isFaceCurrentlyPresent.current) {
              const now = Date.now();
              if (now - lastLoggedFaceTime.current > 3000) {
                isFaceCurrentlyPresent.current = true;
                setDetectionCount(prev => prev + 1);

                createFootfallLog.mutate({ data: { gender, age } }, {
                  onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: getGetFootfallSummaryQueryKey() });
                    queryClient.invalidateQueries({ queryKey: getGetFootfallLogsQueryKey() });
                    queryClient.invalidateQueries({ queryKey: getGetFootfallTimelineQueryKey() });
                    queryClient.invalidateQueries({ queryKey: getGetFootfallAgeGroupsQueryKey() });
                  }
                });
                lastLoggedFaceTime.current = now;
              }
            }
          } else {
            setIsDetecting(false);
            setCurrentGender(null);
            setCurrentAge(null);
            isFaceCurrentlyPresent.current = false;
          }
        } catch (err) {
          console.error("Detection error:", err);
        }
      }

      detectionTimeout.current = setTimeout(detect, 1000);
    };

    detect();
  }, [createFootfallLog, queryClient]);

  return { videoRef, isDetecting, currentGender, currentAge, isLoading, error, detectionCount, handleVideoPlay };
}
