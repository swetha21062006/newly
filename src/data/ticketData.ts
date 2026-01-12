export interface Ticket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  description: string;
  category: 'technical' | 'billing' | 'policy' | 'general' | 'complaint';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'pending-user' | 'resolved' | 'closed';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  responses: TicketResponse[];
  isVoiceCreated: boolean;
  language?: 'en-US' | 'ta-IN';
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  from: 'user' | 'employee';
  fromName: string;
  message: string;
  timestamp: string;
  isVoiceResponse: boolean;
}

// In-memory ticket store
let tickets: Ticket[] = [
  {
    id: 'TKT-001',
    userId: 'user1',
    userName: 'John Doe',
    userEmail: 'john@company.com',
    subject: 'Unable to access policy documents',
    description: 'I am unable to view my insurance policy documents in the portal. The page shows an error.',
    category: 'technical',
    priority: 'high',
    status: 'in-progress',
    assignedTo: 'support@insurai.com',
    createdAt: '2024-01-18T10:30:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
    isVoiceCreated: false,
    responses: [
      {
        id: 'RSP-001',
        ticketId: 'TKT-001',
        from: 'employee',
        fromName: 'Support Agent',
        message: 'We are looking into this issue. Please try clearing your browser cache and cookies.',
        timestamp: '2024-01-18T11:00:00Z',
        isVoiceResponse: false,
      }
    ]
  },
  {
    id: 'TKT-002',
    userId: 'user2',
    userName: 'Sarah Wilson',
    userEmail: 'sarah@company.com',
    subject: 'Question about premium payment',
    description: 'When is my next premium payment due? I want to ensure I don\'t miss the deadline.',
    category: 'billing',
    priority: 'medium',
    status: 'resolved',
    assignedTo: 'billing@insurai.com',
    createdAt: '2024-01-17T14:20:00Z',
    updatedAt: '2024-01-17T16:45:00Z',
    isVoiceCreated: true,
    language: 'en-US',
    responses: [
      {
        id: 'RSP-002',
        ticketId: 'TKT-002',
        from: 'employee',
        fromName: 'Billing Team',
        message: 'Your next premium payment is due on February 1st, 2024. You will receive a reminder email 7 days before the due date.',
        timestamp: '2024-01-17T16:45:00Z',
        isVoiceResponse: true,
      }
    ]
  },
  {
    id: 'TKT-003',
    userId: 'user3',
    userName: 'Raj Kumar',
    userEmail: 'raj@company.com',
    subject: 'கொள்கை விளக்கம் தேவை',
    description: 'எனது காப்பீட்டு கொள்கையின் கவரேஜ் விவரங்களை அறிய விரும்புகிறேன்.',
    category: 'policy',
    priority: 'low',
    status: 'open',
    createdAt: '2024-01-19T09:15:00Z',
    updatedAt: '2024-01-19T09:15:00Z',
    isVoiceCreated: true,
    language: 'ta-IN',
    responses: []
  },
  {
    id: 'TKT-004',
    userId: 'user4',
    userName: 'Emily Chen',
    userEmail: 'emily@company.com',
    subject: 'Claim submission help needed',
    description: 'I need guidance on how to submit a claim for my recent medical expenses. What documents are required?',
    category: 'general',
    priority: 'urgent',
    status: 'open',
    assignedTo: 'claims@insurai.com',
    createdAt: '2024-01-19T11:00:00Z',
    updatedAt: '2024-01-19T11:00:00Z',
    isVoiceCreated: false,
    responses: []
  }
];

export const getAllTickets = (): Ticket[] => {
  return [...tickets];
};

export const getTicketsByUser = (userEmail: string): Ticket[] => {
  return tickets.filter(ticket => ticket.userEmail === userEmail);
};

export const getTicketById = (ticketId: string): Ticket | undefined => {
  return tickets.find(ticket => ticket.id === ticketId);
};

export const createTicket = (ticketData: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'responses'>): Ticket => {
  const newTicket: Ticket = {
    ...ticketData,
    id: `TKT-${String(tickets.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    responses: []
  };
  
  tickets.push(newTicket);
  return newTicket;
};

export const updateTicket = (ticketId: string, updates: Partial<Ticket>): Ticket | undefined => {
  const index = tickets.findIndex(ticket => ticket.id === ticketId);
  if (index === -1) return undefined;
  
  tickets[index] = {
    ...tickets[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  return tickets[index];
};

export const addTicketResponse = (ticketId: string, response: Omit<TicketResponse, 'id' | 'ticketId' | 'timestamp'>): Ticket | undefined => {
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return undefined;
  
  const newResponse: TicketResponse = {
    ...response,
    id: `RSP-${String(ticket.responses.length + 1).padStart(3, '0')}`,
    ticketId,
    timestamp: new Date().toISOString()
  };
  
  ticket.responses.push(newResponse);
  ticket.updatedAt = new Date().toISOString();
  
  return ticket;
};

export const getTicketsByStatus = (status: Ticket['status']): Ticket[] => {
  return tickets.filter(ticket => ticket.status === status);
};

export const getTicketsByPriority = (priority: Ticket['priority']): Ticket[] => {
  return tickets.filter(ticket => ticket.priority === priority);
};

export const getOpenTickets = (): Ticket[] => {
  return tickets.filter(ticket => ticket.status === 'open' || ticket.status === 'in-progress');
};

export const getPendingTicketsCount = (): number => {
  return tickets.filter(ticket => ticket.status === 'open' || ticket.status === 'in-progress').length;
};

export const getHighPriorityTicketsCount = (): number => {
  return tickets.filter(ticket => (ticket.priority === 'high' || ticket.priority === 'urgent') && ticket.status !== 'closed').length;
};
