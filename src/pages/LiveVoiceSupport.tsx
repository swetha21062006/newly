import Layout from '../components/Layout';
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, User, Headphones } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';
import { motion } from 'motion/react';

interface LiveVoiceSupportProps {
  userName?: string;
  userEmail?: string;
  role?: 'user' | 'employee' | 'hr';
}

export default function LiveVoiceSupport({ userName = 'User', userEmail = 'user@company.com', role = 'user' }: LiveVoiceSupportProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [duration, setDuration] = useState(0);
  const [transcript, setTranscript] = useState<{ speaker: string; text: string; time: string }[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected) {
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleConnect = () => {
    setIsConnecting(true);
    toast.info('Connecting to support agent...');

    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
      toast.success('Connected to support agent!');
      
      // Simulate initial greeting
      const greeting = role === 'user'
        ? 'Hello! This is Sarah from InsurAI support. How can I help you today?'
        : 'You are now connected with the customer.';
      
      setTranscript([
        {
          speaker: role === 'user' ? 'Support Agent' : 'Customer',
          text: greeting,
          time: new Date().toLocaleTimeString()
        }
      ]);

      // Simulate conversation
      if (role === 'user') {
        setTimeout(() => {
          setTranscript((prev) => [
            ...prev,
            {
              speaker: 'You',
              text: 'I need help understanding my insurance coverage.',
              time: new Date().toLocaleTimeString()
            }
          ]);
        }, 3000);

        setTimeout(() => {
          setTranscript((prev) => [
            ...prev,
            {
              speaker: 'Support Agent',
              text: 'I\'d be happy to help you with that. Let me pull up your policy details.',
              time: new Date().toLocaleTimeString()
            }
          ]);
        }, 6000);
      }
    }, 2000);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setDuration(0);
    setTranscript([]);
    toast.info('Call ended');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    toast.info(isMuted ? 'Microphone unmuted' : 'Microphone muted');
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
    toast.info(isSpeakerOn ? 'Speaker off' : 'Speaker on');
  };

  return (
    <Layout role={role} userName={userName} userEmail={userEmail}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Phone className="w-8 h-8" />
            </div>
            <div>
              <h1 className="mb-2">Live Voice Support</h1>
              <p className="opacity-90">
                {isConnected 
                  ? 'Connected - Real-time voice assistance' 
                  : 'Connect with our support team via voice'}
              </p>
            </div>
          </div>
        </div>

        {/* Call Interface */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Agent/User Info */}
          <div className="p-8 text-center border-b border-gray-200 dark:border-gray-700">
            <motion.div
              animate={isConnected ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
              className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-4 ${
                isConnected
                  ? 'bg-gradient-to-r from-green-500 to-teal-500'
                  : 'bg-gradient-to-r from-gray-400 to-gray-500'
              }`}
            >
              {role === 'user' ? (
                <Headphones className="w-16 h-16 text-white" />
              ) : (
                <User className="w-16 h-16 text-white" />
              )}
            </motion.div>
            
            <h2 className="text-gray-900 dark:text-white mb-2">
              {isConnected
                ? (role === 'user' ? 'Sarah - Support Agent' : 'Customer')
                : (role === 'user' ? 'Support Agent' : 'Customer')}
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {isConnecting && 'Connecting...'}
              {isConnected && `Duration: ${formatDuration(duration)}`}
              {!isConnecting && !isConnected && 'Not connected'}
            </p>

            {isConnected && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 dark:text-green-400">Live</span>
              </div>
            )}
          </div>

          {/* Waveform Visualization */}
          {isConnected && !isMuted && (
            <div className="p-6 flex items-center justify-center space-x-1 bg-gray-50 dark:bg-gray-900/50">
              {[...Array(12)].map((_, i) => (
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

          {/* Live Transcript */}
          {isConnected && transcript.length > 0 && (
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
              <h3 className="text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span>Live Transcript</span>
              </h3>
              <div className="space-y-4">
                {transcript.map((entry, index) => (
                  <div
                    key={index}
                    className={`flex ${entry.speaker === 'You' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] ${
                      entry.speaker === 'You'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                    } rounded-lg p-4`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm opacity-80">{entry.speaker}</span>
                        <span className="text-xs opacity-60">{entry.time}</span>
                      </div>
                      <p>{entry.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Call Controls */}
          <div className="p-6 bg-gray-50 dark:bg-gray-900/50">
            <div className="flex items-center justify-center space-x-4">
              {isConnected ? (
                <>
                  <button
                    onClick={toggleMute}
                    className={`p-4 rounded-full transition ${
                      isMuted
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? (
                      <MicOff className="w-6 h-6 text-white" />
                    ) : (
                      <Mic className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                    )}
                  </button>

                  <button
                    onClick={handleDisconnect}
                    className="p-6 bg-red-600 hover:bg-red-700 rounded-full transition"
                    title="End call"
                  >
                    <PhoneOff className="w-8 h-8 text-white" />
                  </button>

                  <button
                    onClick={toggleSpeaker}
                    className={`p-4 rounded-full transition ${
                      !isSpeakerOn
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                    title={isSpeakerOn ? 'Speaker off' : 'Speaker on'}
                  >
                    {isSpeakerOn ? (
                      <Volume2 className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                    ) : (
                      <VolumeX className="w-6 h-6 text-white" />
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className={`p-6 rounded-full transition ${
                    isConnecting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700'
                  }`}
                  title="Start call"
                >
                  <Phone className="w-8 h-8 text-white" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Call Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white mb-2">Average Wait Time</h3>
            <p className="text-gray-600 dark:text-gray-400">~ 30 seconds</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white mb-2">Support Hours</h3>
            <p className="text-gray-600 dark:text-gray-400">24/7 Available</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white mb-2">Languages</h3>
            <p className="text-gray-600 dark:text-gray-400">English, தமிழ்</p>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
          <h3 className="text-gray-900 dark:text-white mb-3">Voice Call Tips</h3>
          <ul className="space-y-2 text-gray-700 dark:text-gray-300">
            <li>• Ensure you're in a quiet environment for clear communication</li>
            <li>• Speak clearly and at a moderate pace</li>
            <li>• Have your policy number or ticket ID ready</li>
            <li>• The conversation is transcribed in real-time for your reference</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
