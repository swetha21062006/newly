import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X, Minimize2, Maximize2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion, AnimatePresence } from 'motion/react';

interface VoiceAssistantProps {
  role: 'user' | 'employee' | 'hr';
  onCommand?: (command: string) => void;
}

export default function VoiceAssistant({ role, onCommand }: VoiceAssistantProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [language, setLanguage] = useState<'en-US' | 'ta-IN'>('en-US');
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const processCommand = (command: string) => {
    const lowerCommand = command.toLowerCase();
    let responseText = '';

    // User commands
    if (role === 'user') {
      if (lowerCommand.includes('help') || lowerCommand.includes('உதவி')) {
        responseText = language === 'ta-IN' 
          ? 'நான் உங்களுக்கு எவ்வாறு உதவ முடியும்? நீங்கள் டிக்கெட் உருவாக்கலாம், உங்கள் கோரிக்கை நிலையை சரிபார்க்கலாம் அல்லது ஆதரவுடன் பேசலாம்.'
          : 'How can I help you? You can create a ticket, check your request status, or talk to support.';
      } else if (lowerCommand.includes('create ticket') || lowerCommand.includes('new ticket') || lowerCommand.includes('டிக்கெட் உருவாக்கு')) {
        responseText = language === 'ta-IN'
          ? 'புதிய டிக்கெட் உருவாக்குகிறேன். உங்கள் பிரச்சினையை விவரிக்கவும்.'
          : 'Creating a new ticket. Please describe your issue.';
        if (onCommand) onCommand('create-ticket');
      } else if (lowerCommand.includes('status') || lowerCommand.includes('check') || lowerCommand.includes('நிலை')) {
        responseText = language === 'ta-IN'
          ? 'உங்கள் கோரிக்கை நிலையை சரிபார்க்கிறேன்.'
          : 'Checking your request status.';
        if (onCommand) onCommand('check-status');
      } else if (lowerCommand.includes('talk to support') || lowerCommand.includes('support') || lowerCommand.includes('ஆதரவு')) {
        responseText = language === 'ta-IN'
          ? 'உங்களை ஆதரவு அணியுடன் இணைக்கிறேன்.'
          : 'Connecting you to our support team.';
        if (onCommand) onCommand('talk-to-support');
      } else if (lowerCommand.includes('guide') || lowerCommand.includes('வழிகாட்டு')) {
        responseText = language === 'ta-IN'
          ? 'படிப்படியான வழிகாட்டுதலைத் தொடங்குகிறேன்.'
          : 'Starting step-by-step guidance.';
        if (onCommand) onCommand('guide-me');
      } else {
        responseText = language === 'ta-IN'
          ? 'மன்னிக்கவும், நான் புரிந்து கொள்ளவில்லை. "உதவி தேவை", "டிக்கெட் உருவாக்கு", அல்லது "ஆதரவுடன் பேசு" என்று சொல்லுங்கள்.'
          : 'Sorry, I did not understand. Try saying "I need help", "Create ticket", or "Talk to support".';
      }
    }
    
    // Employee commands
    else if (role === 'employee' || role === 'hr') {
      if (lowerCommand.includes('pending') || lowerCommand.includes('tickets') || lowerCommand.includes('காத்திருப்பு')) {
        responseText = language === 'ta-IN'
          ? 'காத்திருக்கும் டிக்கெட்டுகளைக் காட்டுகிறேன்.'
          : 'Showing pending tickets.';
        if (onCommand) onCommand('show-pending');
      } else if (lowerCommand.includes('read') || lowerCommand.includes('issue') || lowerCommand.includes('படி')) {
        responseText = language === 'ta-IN'
          ? 'பயனர் பிரச்சினையைப் படிக்கிறேன்.'
          : 'Reading user issue.';
        if (onCommand) onCommand('read-issue');
      } else if (lowerCommand.includes('respond') || lowerCommand.includes('reply') || lowerCommand.includes('பதில்')) {
        responseText = language === 'ta-IN'
          ? 'குரல் பதிலைத் தொடங்குகிறேன். உங்கள் பதிலைச் சொல்லுங்கள்.'
          : 'Starting voice response. Please speak your reply.';
        if (onCommand) onCommand('voice-respond');
      } else if (lowerCommand.includes('summary') || lowerCommand.includes('tasks') || lowerCommand.includes('சுருக்கம்')) {
        responseText = language === 'ta-IN'
          ? 'இன்றைய பணிகளின் சுருக்கம்: 5 காத்திருக்கும் டிக்கெட்டுகள், 3 அதிக முன்னுரிமை.'
          : 'Today\'s summary: 5 pending tickets, 3 high priority.';
        if (onCommand) onCommand('daily-summary');
      } else {
        responseText = language === 'ta-IN'
          ? 'மன்னிக்கவும், நான் புரிந்து கொள்ளவில்லை. "காத்திருக்கும் டிக்கெட்டுகளைக் காட்டு", "பிரச்சினையைப் படி", அல்லது "குரல் பதில்" என்று சொல்லுங்கள்.'
          : 'Sorry, I did not understand. Try saying "Show pending tickets", "Read issue", or "Voice respond".';
      }
    }

    setResponse(responseText);
    speak(responseText);
  };

  const speak = (text: string) => {
    if (!synthRef.current) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // Fallback to demo mode
      setIsListening(true);
      setIsExpanded(true);
      
      setTimeout(() => {
        const demoCommands = role === 'user' 
          ? ['I need help with my request', 'Create a new ticket', 'Check my status']
          : ['Show pending tickets', 'Read user issue', 'Daily summary'];
        
        const randomCommand = demoCommands[Math.floor(Math.random() * demoCommands.length)];
        setTranscript(randomCommand);
        processCommand(randomCommand);
        setIsListening(false);
      }, 2000);
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }

      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setIsExpanded(true);
        setTranscript('');
        setResponse('');
      };

      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        processCommand(text);
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          // Fallback to demo mode
          const demoCommands = role === 'user' 
            ? ['I need help with my request', 'Create a new ticket', 'Check my status']
            : ['Show pending tickets', 'Read user issue', 'Daily summary'];
          
          const randomCommand = demoCommands[Math.floor(Math.random() * demoCommands.length)];
          setTranscript(randomCommand);
          processCommand(randomCommand);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      console.error('Speech recognition error:', error);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsListening(false);
    setIsSpeaking(false);
  };

  return (
    <>
      {/* Floating Voice Button */}
      <motion.button
        onClick={startListening}
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all ${
          isListening
            ? 'bg-gradient-to-r from-red-500 to-pink-500 animate-pulse'
            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Voice Assistant"
      >
        {isListening ? (
          <MicOff className="w-8 h-8 text-white" />
        ) : (
          <Mic className="w-8 h-8 text-white" />
        )}
        
        {/* Glowing ring effect when active */}
        {isListening && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-red-400"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.7, 0, 0.7],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}
      </motion.button>

      {/* Expanded Voice Assistant Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  {isSpeaking ? (
                    <Volume2 className="w-5 h-5 text-white animate-pulse" />
                  ) : (
                    <Mic className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <p className="text-white font-semibold">AI Voice Assistant</p>
                  <p className="text-white/80 text-sm">
                    {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Ready to help'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsExpanded(false)}
                  className="text-white/80 hover:text-white transition"
                >
                  <Minimize2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 text-sm">Language:</span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setLanguage('en-US')}
                    className={`px-3 py-1 rounded-lg text-sm transition ${
                      language === 'en-US'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLanguage('ta-IN')}
                    className={`px-3 py-1 rounded-lg text-sm transition ${
                      language === 'ta-IN'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    தமிழ்
                  </button>
                </div>
              </div>
            </div>

            {/* Waveform Animation */}
            {(isListening || isSpeaking) && (
              <div className="p-6 flex items-center justify-center space-x-1">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-2 bg-gradient-to-t from-blue-600 to-purple-600 rounded-full"
                    animate={{
                      height: [20, 60, 20],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            )}

            {/* Transcript */}
            {transcript && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">You said:</p>
                <p className="text-gray-900 dark:text-white">{transcript}</p>
              </div>
            )}

            {/* Response */}
            {response && (
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">AI Response:</p>
                <p className="text-gray-900 dark:text-white">{response}</p>
              </div>
            )}

            {/* Quick Commands */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Try saying:</p>
              <div className="space-y-2">
                {role === 'user' ? (
                  <>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "I need help"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Create a new ticket"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Check my status"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Talk to support"</div>
                  </>
                ) : (
                  <>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Show pending tickets"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Read user issue"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Voice respond"</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">• "Daily summary"</div>
                  </>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between">
              <button
                onClick={startListening}
                disabled={isListening}
                className="flex-1 mr-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isListening ? 'Listening...' : 'Start Listening'}
              </button>
              <button
                onClick={stopListening}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Stop
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
