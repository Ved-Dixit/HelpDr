import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

class VoiceService {
  constructor() {
    this.recording = null;
    this.isRecording = false;
    this.isInitialized = false;
    this.recognition = null;
    this.transcribedText = '';
    this.onTranscriptionUpdate = null;
  }

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Audio permission not granted');
      }
      
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      
      // Initialize Web Speech API for real-time transcription
      if (Platform.OS === 'web' && this.isWebSpeechSupported()) {
        this.initializeWebSpeechAPI();
      }
      
      this.isInitialized = true;
      console.log('Voice service initialized');
    } catch (error) {
      console.error('Failed to initialize voice service:', error);
      throw error;
    }
  }

  isWebSpeechSupported() {
    if (typeof window === 'undefined') return false;
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  initializeWebSpeechAPI() {
    try {
      if (typeof window === 'undefined') {
        console.log('Window not available, skipping Web Speech API');
        return;
      }

      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      if (!SpeechRecognition) {
        console.log('Speech Recognition not supported');
        return;
      }

      this.recognition = new SpeechRecognition();
      
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
      
      this.recognition.onstart = () => {
        console.log('Speech recognition started successfully');
      };
      
      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Update transcribed text
        if (finalTranscript) {
          this.transcribedText += finalTranscript + ' ';
          console.log('Final transcript added:', finalTranscript);
          console.log('Total transcribed text:', this.transcribedText);
        }
        
        // Call callback if provided for real-time updates
        if (this.onTranscriptionUpdate) {
          const currentTranscript = this.transcribedText + interimTranscript;
          this.onTranscriptionUpdate(currentTranscript, finalTranscript.length > 0);
        }
      };
      
      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          console.error('Microphone permission denied');
        } else if (event.error === 'no-speech') {
          console.log('No speech detected, continuing...');
        }
      };
      
      this.recognition.onend = () => {
        console.log('Speech recognition ended');
        // Auto-restart if still recording (for continuous recognition)
        if (this.isRecording && this.recognition) {
          try {
            console.log('Restarting speech recognition for continuous mode');
            this.recognition.start();
          } catch (error) {
            console.error('Failed to restart speech recognition:', error);
          }
        }
      };
      
      console.log('Web Speech API initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Web Speech API:', error);
    }
  }

  setLanguage(language) {
    this.currentLanguage = language;
    if (this.recognition) {
      this.recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    }
  }

  setTranscriptionCallback(callback) {
    this.onTranscriptionUpdate = callback;
  }

  async startRecording() {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      if (this.isRecording) {
        console.log('Already recording');
        return;
      }

      console.log('Starting recording...');
      this.transcribedText = '';
      
      // Start Web Speech Recognition for real-time transcription
      if (Platform.OS === 'web' && this.recognition) {
        try {
          console.log('Starting Web Speech Recognition...');
          this.recognition.start();
          console.log('Web Speech Recognition started successfully');
        } catch (error) {
          console.error('Failed to start speech recognition:', error);
          // Continue with audio recording even if speech recognition fails
        }
      } else {
        console.log('Web Speech Recognition not available, platform:', Platform.OS);
      }
      
      // Start audio recording for backup/mobile
      try {
        const recordingOptions = {
          android: {
            extension: '.m4a',
            outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
            audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
            sampleRate: 44100,
            numberOfChannels: 2,
            bitRate: 128000,
          },
          ios: {
            extension: '.m4a',
            outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG4AAC,
            audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
            sampleRate: 44100,
            numberOfChannels: 2,
            bitRate: 128000,
            linearPCMBitDepth: 16,
            linearPCMIsBigEndian: false,
            linearPCMIsFloat: false,
          },
        };

        this.recording = new Audio.Recording();
        await this.recording.prepareToRecordAsync(recordingOptions);
        await this.recording.startAsync();
        
        this.isRecording = true;
        console.log('Audio recording started successfully');
      } catch (audioError) {
        console.error('Failed to start audio recording:', audioError);
        // If audio recording fails but speech recognition is working, continue
        if (Platform.OS === 'web' && this.recognition) {
          this.isRecording = true;
          console.log('Continuing with speech recognition only');
        } else {
          throw audioError;
        }
      }
    } catch (error) {
      console.error('Failed to start recording:', error);
      this.isRecording = false;
      throw error;
    }
  }

  async stopRecording() {
    try {
      if (!this.isRecording) {
        console.log('Not currently recording');
        return null;
      }

      console.log('Stopping recording...');
      this.isRecording = false; // Set this first to prevent auto-restart
      
      // Stop Web Speech Recognition
      if (Platform.OS === 'web' && this.recognition) {
        try {
          this.recognition.stop();
          console.log('Web Speech Recognition stopped');
        } catch (error) {
          console.error('Error stopping speech recognition:', error);
        }
      }
      
      let uri = null;
      
      // Stop audio recording if it exists
      if (this.recording) {
        try {
          await this.recording.stopAndUnloadAsync();
          uri = this.recording.getURI();
          console.log('Audio recording stopped, URI:', uri);
        } catch (error) {
          console.error('Error stopping audio recording:', error);
        }
        this.recording = null;
      }
      
      console.log('Final transcribed text:', this.transcribedText);
      
      // Wait a moment for any final transcription results
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        uri,
        transcribedText: this.transcribedText.trim()
      };
    } catch (error) {
      console.error('Failed to stop recording:', error);
      this.isRecording = false;
      throw error;
    }
  }

  // Get the real transcribed text from Web Speech API
  getRealTranscription() {
    return this.transcribedText;
  }

  // Check if we have real transcription available
  hasRealTranscription() {
    const hasTranscription = this.transcribedText && this.transcribedText.trim().length > 0;
    console.log('Checking real transcription:', {
      platform: Platform.OS,
      webSpeechSupported: this.isWebSpeechSupported(),
      transcribedText: this.transcribedText,
      hasTranscription
    });
    return hasTranscription;
  }

  async speak(text, language = 'en') {
    try {
      const options = {
        language: language === 'hi' ? 'hi-IN' : 'en-US',
        pitch: 1.0,
        rate: 0.8,
      };
      
      await Speech.speak(text, options);
    } catch (error) {
      console.error('Failed to speak text:', error);
      throw error;
    }
  }

  stop() {
    Speech.stop();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        console.error('Error stopping recognition:', error);
      }
    }
  }

  isCurrentlyRecording() {
    return this.isRecording;
  }

  // Clear transcription for new recording
  clearTranscription() {
    this.transcribedText = '';
    console.log('Transcription cleared');
  }

  // Test microphone access
  async testMicrophone() {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.mediaDevices) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        console.log('Microphone access granted');
        stream.getTracks().forEach(track => track.stop());
        return true;
      }
      return false;
    } catch (error) {
      console.error('Microphone test failed:', error);
      return false;
    }
  }

  // Get current transcription status
  getTranscriptionStatus() {
    return {
      isRecording: this.isRecording,
      hasTranscription: this.transcribedText.length > 0,
      transcriptionLength: this.transcribedText.length,
      webSpeechSupported: this.isWebSpeechSupported(),
      platform: Platform.OS
    };
  }
}

export default new VoiceService();