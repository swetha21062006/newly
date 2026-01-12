import Layout from '../components/Layout';
import { MessageSquare, Send, Clock, CheckCircle, HelpCircle, Mic, MicOff } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner@2.0.3';
import { getPoliciesForUser, type Policy } from '../data/policyData';

interface GetSupportProps {
  userName?: string;
  userEmail?: string;
  role?: 'hr' | 'employee';
}

export default function GetSupport({ userName = 'User', userEmail = 'user@company.com', role = 'employee' }: GetSupportProps) {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [subject, setSubject] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState('');
  const [queryText, setQueryText] = useState('');
  const [isRecordingSubject, setIsRecordingSubject] = useState(false);
  const [isRecordingQuery, setIsRecordingQuery] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [recordingField, setRecordingField] = useState<'subject' | 'query' | null>(null);

  // Load policies assigned to the current user
  useEffect(() => {
    if (userEmail && role === 'employee') {
      const userPolicies = getPoliciesForUser(userEmail);
      setPolicies(userPolicies);
      if (userPolicies.length > 0) {
        setSelectedPolicy(userPolicies[0].name);
      }
    }
  }, [userEmail, role]);

  const [recentQueries, setRecentQueries] = useState([
    { id: 1, subject: 'Health insurance coverage query', status: 'Answered', date: '2024-01-18', response: 'Our support team has responded to your query.' },
    { id: 2, subject: 'Travel policy clarification', status: 'Pending', date: '2024-01-17', response: '' },
    { id: 3, subject: 'Remote work policy question', status: 'Answered', date: '2024-01-15', response: 'Please check the updated policy document.' },
  ]);

  const handleSubmitQuery = () => {
    if (!subject.trim()) {
      toast.error('Please enter a subject for your query');
      return;
    }
    if (!queryText.trim()) {
      toast.error('Please describe your query');
      return;
    }

    // Add new query to the list
    const newQuery = {
      id: recentQueries.length + 1,
      subject: subject,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      response: '',
    };

    setRecentQueries([newQuery, ...recentQueries]);
    
    // Clear form
    setSubject('');
    setQueryText('');
    if (policies.length > 0) {
      setSelectedPolicy(policies[0].name);
    }

    toast.success('Your query has been submitted successfully! Our support team will respond shortly.');
  };

  const startRecording = (field: 'subject' | 'query') => {
    // Check if we're in a secure context (HTTPS or localhost)
    const isSecureContext = window.isSecureContext;
    
    if (!isSecureContext) {
      // Use simulated voice input for non-HTTPS contexts
      simulateVoiceInput(field);
      return;
    }

    // Check browser support
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // Fallback to simulated voice input
      simulateVoiceInput(field);
      return;
    }

    // Stop any existing recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      recognitionRef.current = null;
    }

    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setRecordingField(field);
        if (field === 'subject') {
          setIsRecordingSubject(true);
          toast.info('🎤 Listening for subject... Speak now!');
        } else if (field === 'query') {
          setIsRecordingQuery(true);
          toast.info('🎤 Listening for query... Speak now!');
        }
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (field === 'subject') {
          setSubject(transcript);
          toast.success('Voice input captured for subject!');
        } else if (field === 'query') {
          setQueryText(transcript);
          toast.success('Voice input captured for query!');
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          toast.error('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          toast.info('Microphone access not available. Using simulated voice input...');
          // Fallback to simulated input
          setTimeout(() => simulateVoiceInput(field), 500);
        } else if (event.error === 'aborted') {
          // Silent - user manually stopped
        } else {
          toast.error('Voice recognition error. Using simulated input...');
          setTimeout(() => simulateVoiceInput(field), 500);
        }
        setIsRecordingSubject(false);
        setIsRecordingQuery(false);
        setRecordingField(null);
      };

      recognition.onend = () => {
        setIsRecordingSubject(false);
        setIsRecordingQuery(false);
        setRecordingField(null);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      toast.info('Voice recognition unavailable. Using simulated voice input...');
      simulateVoiceInput(field);
    }
  };

  const simulateVoiceInput = (field: 'subject' | 'query') => {
    setRecordingField(field);
    
    if (field === 'subject') {
      setIsRecordingSubject(true);
      toast.info('🎤 Simulating voice input... (Demo mode)');
    } else if (field === 'query') {
      setIsRecordingQuery(true);
      toast.info('🎤 Simulating voice input... (Demo mode)');
    }

    // Simulate recording for 2 seconds
    setTimeout(() => {
      const sampleSubjects = [
        'Question about health insurance coverage',
        'Travel policy clarification needed',
        'Remote work policy inquiry',
        'Leave policy question',
        'Expense reimbursement query'
      ];

      const sampleQueries = [
        'I would like to know more details about the health insurance coverage for my family. What are the benefits included and how do I add dependents to my policy?',
        'Can you please clarify the travel policy regarding international business trips? What expenses are covered and what is the approval process?',
        'I need information about the remote work policy. Am I eligible to work from home and what are the requirements?',
        'Could you explain the leave policy? How many days of paid leave am I entitled to and what is the process for requesting leave?',
        'I have a question about expense reimbursement. What types of expenses can be claimed and what is the submission deadline?'
      ];

      if (field === 'subject') {
        const randomSubject = sampleSubjects[Math.floor(Math.random() * sampleSubjects.length)];
        setSubject(randomSubject);
        toast.success('✅ Voice input captured! (Demo text)');
      } else if (field === 'query') {
        const randomQuery = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];
        setQueryText(randomQuery);
        toast.success('✅ Voice input captured! (Demo text)');
      }

      setIsRecordingSubject(false);
      setIsRecordingQuery(false);
      setRecordingField(null);
    }, 2000);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error('Error stopping recognition:', e);
      }
    }
    setRecordingField(null);
    setIsRecordingSubject(false);
    setIsRecordingQuery(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return (
    <Layout role={role} userName={userName} userEmail={userEmail}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <HelpCircle className="w-8 h-8" />
            </div>
            <div>
              <h1 className="mb-2">Get Support</h1>
              <p className="opacity-90">Submit your policy queries and get help from our support team</p>
            </div>
          </div>
        </div>

        {/* Submit Policy Query Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-gray-900 dark:text-white">Submit Policy Query</h3>
              <p className="text-gray-600 dark:text-gray-400">Ask questions about your policies and get expert assistance</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Subject *</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter query subject or click mic to speak"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2 pr-12 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => isRecordingSubject ? stopRecording() : startRecording('subject')}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
                    isRecordingSubject 
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse' 
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/50'
                  }`}
                  title={isRecordingSubject ? 'Stop recording' : 'Start voice input'}
                >
                  {isRecordingSubject ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>
              {isRecordingSubject && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center space-x-1">
                  <span className="inline-block w-2 h-2 bg-red-600 dark:bg-red-400 rounded-full animate-pulse"></span>
                  <span>Listening... Speak now</span>
                </p>
              )}
            </div>

            {role === 'employee' && policies.length > 0 && (
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">Related Policy (Optional)</label>
                <select
                  value={selectedPolicy}
                  onChange={(e) => setSelectedPolicy(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="">Select a policy (optional)</option>
                  {policies.map((policy) => (
                    <option key={policy.id} value={policy.name}>
                      {policy.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Your Query *</label>
              <div className="relative">
                <textarea
                  rows={5}
                  placeholder="Describe your query in detail or click mic to speak..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  className="w-full px-4 py-2 pr-12 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                />
                <button
                  type="button"
                  onClick={() => isRecordingQuery ? stopRecording() : startRecording('query')}
                  className={`absolute right-3 top-3 p-2 rounded-full transition-all ${
                    isRecordingQuery 
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse' 
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/50'
                  }`}
                  title={isRecordingQuery ? 'Stop recording' : 'Start voice input'}
                >
                  {isRecordingQuery ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>
              {isRecordingQuery && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center space-x-1">
                  <span className="inline-block w-2 h-2 bg-red-600 dark:bg-red-400 rounded-full animate-pulse"></span>
                  <span>Listening... Speak now</span>
                </p>
              )}
            </div>

            <button
              onClick={handleSubmitQuery}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Send className="w-4 h-4" />
              <span>Submit Query</span>
            </button>
          </div>
        </div>

        {/* Recent Queries */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-900 dark:text-white">Your Queries</h3>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
              {recentQueries.filter(q => q.status === 'Pending').length} pending
            </span>
          </div>

          {recentQueries.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">No queries submitted yet</p>
              <p className="text-gray-500 dark:text-gray-500">Submit your first query using the form above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentQueries.map((query) => (
                <div
                  key={query.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <p className="text-gray-900 dark:text-white">{query.subject}</p>
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            query.status === 'Answered'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {query.status}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">Submitted on {query.date}</p>
                    </div>
                    {query.status === 'Pending' ? (
                      <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                    )}
                  </div>
                  
                  {query.response && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-gray-700 dark:text-gray-300 mb-1">Support Response:</p>
                      <p className="text-gray-600 dark:text-gray-400">{query.response}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support Contact Info */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
          <h3 className="text-gray-900 dark:text-white mb-4">Need Immediate Assistance?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-700 dark:text-gray-300 mb-1">Email Support</p>
              <a href="mailto:support@insurai.com" className="text-blue-600 dark:text-blue-400 hover:underline">
                support@insurai.com
              </a>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-700 dark:text-gray-300 mb-1">Phone Support</p>
              <a href="tel:+1-800-123-4567" className="text-blue-600 dark:text-blue-400 hover:underline">
                +1 (800) 123-4567
              </a>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-4">
            Support hours: Monday - Friday, 9:00 AM - 6:00 PM EST
          </p>
        </div>
      </div>
    </Layout>
  );
}