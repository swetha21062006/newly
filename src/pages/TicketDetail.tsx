import Layout from '../components/Layout';
import VoiceAssistant from '../components/VoiceAssistant';
import { ArrowLeft, Clock, CheckCircle, AlertCircle, Send, Mic, Volume2, User, Headphones } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner@2.0.3';
import { getTicketById, addTicketResponse, updateTicket, type Ticket } from '../data/ticketData';

interface TicketDetailProps {
  userName?: string;
  userEmail?: string;
  role?: 'user' | 'employee' | 'hr';
}

export default function TicketDetail({ userName = 'User', userEmail = 'user@company.com', role = 'user' }: TicketDetailProps) {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    if (ticketId) {
      const ticketData = getTicketById(ticketId);
      setTicket(ticketData || null);
    }
  }, [ticketId]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !ticket) {
      toast.error('Please enter a message');
      return;
    }

    const updatedTicket = addTicketResponse(ticket.id, {
      from: role === 'user' ? 'user' : 'employee',
      fromName: userName,
      message: newMessage,
      isVoiceResponse: false
    });

    if (updatedTicket) {
      setTicket(updatedTicket);
      setNewMessage('');
      toast.success('Message sent successfully');
    }
  };

  const handleVoiceResponse = () => {
    setIsRecording(true);
    
    // Simulate voice recording
    setTimeout(() => {
      const voiceMessage = role === 'user' 
        ? 'Thank you for your quick response. I tried clearing the cache and it worked!'
        : 'We have received your issue and are working on a solution. We will update you within 24 hours.';
      
      if (ticket) {
        const updatedTicket = addTicketResponse(ticket.id, {
          from: role === 'user' ? 'user' : 'employee',
          fromName: userName,
          message: voiceMessage,
          isVoiceResponse: true
        });

        if (updatedTicket) {
          setTicket(updatedTicket);
          toast.success('Voice message sent successfully');
        }
      }
      setIsRecording(false);
    }, 2000);
  };

  const updateTicketStatus = (status: Ticket['status']) => {
    if (!ticket) return;
    
    const updatedTicket = updateTicket(ticket.id, { status });
    if (updatedTicket) {
      setTicket(updatedTicket);
      toast.success(`Ticket status updated to ${status}`);
    }
  };

  if (!ticket) {
    return (
      <Layout role={role} userName={userName} userEmail={userEmail}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Ticket not found</p>
            <button
              onClick={() => navigate('/support-center')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Back to Support Center
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status: Ticket['status']) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      case 'in-progress':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
      case 'resolved':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
      case 'closed':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
    }
  };

  return (
    <Layout role={role} userName={userName} userEmail={userEmail}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/support-center')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-gray-600 dark:text-gray-400">{ticket.id}</span>
              <span className={`px-3 py-1 rounded-full text-sm capitalize ${getStatusColor(ticket.status)}`}>
                {ticket.status.replace('-', ' ')}
              </span>
            </div>
            <h1 className="text-gray-900 dark:text-white">{ticket.subject}</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ticket Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Original Ticket */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-start space-x-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-gray-900 dark:text-white">{ticket.userName}</p>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(ticket.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{ticket.userEmail}</p>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-700 dark:text-gray-300">{ticket.description}</p>
                  </div>
                  {ticket.isVoiceCreated && (
                    <div className="mt-3 flex items-center space-x-2 text-sm text-purple-600 dark:text-purple-400">
                      <Mic className="w-4 h-4" />
                      <span>Created via voice</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Responses */}
            {ticket.responses.map((response) => (
              <div
                key={response.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    response.from === 'employee' 
                      ? 'bg-gradient-to-r from-green-600 to-teal-600' 
                      : 'bg-gradient-to-r from-blue-600 to-purple-600'
                  }`}>
                    {response.from === 'employee' ? (
                      <Headphones className="w-6 h-6 text-white" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-gray-900 dark:text-white">
                        {response.fromName}
                        {response.from === 'employee' && (
                          <span className="ml-2 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded">
                            Support Team
                          </span>
                        )}
                      </p>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(response.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                      <p className="text-gray-700 dark:text-gray-300">{response.message}</p>
                    </div>
                    {response.isVoiceResponse && (
                      <div className="mt-3 flex items-center space-x-2 text-sm text-purple-600 dark:text-purple-400">
                        <Volume2 className="w-4 h-4" />
                        <span>Voice response</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Reply Box */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-gray-900 dark:text-white mb-4">Add Response</h3>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-4"
              />
              <div className="flex justify-between items-center">
                <button
                  onClick={handleVoiceResponse}
                  disabled={isRecording}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                    isRecording
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{isRecording ? 'Recording...' : 'Voice Response'}</span>
                </button>
                <button
                  onClick={handleSendMessage}
                  className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Ticket Info */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-gray-900 dark:text-white mb-4">Ticket Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Category</p>
                  <p className="text-gray-900 dark:text-white capitalize">{ticket.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Priority</p>
                  <span className={`px-3 py-1 rounded-full text-sm capitalize inline-block ${
                    ticket.priority === 'urgent' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                    ticket.priority === 'high' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                    ticket.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                    'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  }`}>
                    {ticket.priority}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Created</p>
                  <p className="text-gray-900 dark:text-white">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Last Updated</p>
                  <p className="text-gray-900 dark:text-white">
                    {new Date(ticket.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                {ticket.assignedTo && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Assigned To</p>
                    <p className="text-gray-900 dark:text-white">{ticket.assignedTo}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Status Actions */}
            {(role === 'employee' || role === 'hr') && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-gray-900 dark:text-white mb-4">Update Status</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => updateTicketStatus('in-progress')}
                    className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition"
                  >
                    Mark In Progress
                  </button>
                  <button
                    onClick={() => updateTicketStatus('resolved')}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Mark Resolved
                  </button>
                  <button
                    onClick={() => updateTicketStatus('closed')}
                    className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                  >
                    Close Ticket
                  </button>
                </div>
              </div>
            )}

            {/* Language Info */}
            {ticket.language && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                <h3 className="text-gray-900 dark:text-white mb-2">Language</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  {ticket.language === 'ta-IN' ? 'Tamil (தமிழ்)' : 'English'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Voice Assistant */}
      <VoiceAssistant role={role} />
    </Layout>
  );
}
