import { useState, useRef } from 'react';
import Layout from '../components/Layout';
import { 
  Shield, 
  Upload, 
  FileText, 
  Calendar, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye,
  AlertCircle,
  Send,
  X,
  ArrowRight,
  Download,
  TrendingUp,
  TrendingDown,
  Activity,
  Heart,
  Plane,
  Zap,
  Lock,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  getClaimsByUser,
  getAllClaims,
  getActiveCoverages,
  addClaim,
  updateClaim,
  generateClaimNumber,
  getClaimStatistics,
  type InsuranceClaim,
  type InsuranceCoverage,
  type ClaimDocument
} from '../data/insuranceClaimsData';

interface InsuranceClaimsProps {
  userName?: string;
  userEmail?: string;
  role?: 'hr' | 'employee';
}

export default function InsuranceClaims({ 
  userName = 'Employee', 
  userEmail = 'john.anderson@company.com',
  role = 'employee'
}: InsuranceClaimsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'coverage' | 'claims' | 'submit'>('overview');
  const [userClaims, setUserClaims] = useState<InsuranceClaim[]>(
    role === 'hr' ? getAllClaims() : getClaimsByUser(userEmail)
  );
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
  const [showClaimDetail, setShowClaimDetail] = useState(false);
  
  // Claim submission form state
  const [claimForm, setClaimForm] = useState({
    claimType: 'medical',
    policyType: '',
    claimAmount: '',
    description: '',
    documents: [] as ClaimDocument[]
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeCoverages = getActiveCoverages();
  const statistics = getClaimStatistics(role === 'hr' ? undefined : userEmail);

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newDocuments: ClaimDocument[] = [];
    
    Array.from(files).forEach(file => {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name} is not a valid file type. Please upload PDF or image files.`);
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5MB limit.`);
        return;
      }

      const doc: ClaimDocument = {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        uploadDate: new Date().toISOString()
      };

      newDocuments.push(doc);
    });

    setClaimForm(prev => ({
      ...prev,
      documents: [...prev.documents, ...newDocuments]
    }));

    if (newDocuments.length > 0) {
      toast.success(`${newDocuments.length} document(s) uploaded successfully!`);
    }
  };

  // Remove document
  const handleRemoveDocument = (docId: string) => {
    setClaimForm(prev => ({
      ...prev,
      documents: prev.documents.filter(doc => doc.id !== docId)
    }));
    toast.info('Document removed');
  };

  // Submit claim
  const handleSubmitClaim = () => {
    // Validation
    if (!claimForm.policyType) {
      toast.error('Please select a policy type');
      return;
    }
    if (!claimForm.claimAmount || parseFloat(claimForm.claimAmount) <= 0) {
      toast.error('Please enter a valid claim amount');
      return;
    }
    if (!claimForm.description.trim()) {
      toast.error('Please provide a description');
      return;
    }
    if (claimForm.documents.length === 0) {
      toast.error('Please upload at least one supporting document');
      return;
    }

    const newClaim: InsuranceClaim = {
      id: `claim-${Date.now()}`,
      claimNumber: generateClaimNumber(),
      employeeEmail: userEmail,
      employeeName: userName,
      claimType: claimForm.claimType as any,
      policyType: claimForm.policyType,
      claimAmount: parseFloat(claimForm.claimAmount),
      claimDate: new Date().toISOString().split('T')[0],
      status: 'submitted',
      documents: claimForm.documents,
      description: claimForm.description,
      statusHistory: [
        {
          status: 'submitted',
          date: new Date().toISOString().split('T')[0],
          updatedBy: userName
        }
      ]
    };

    addClaim(newClaim);
    setUserClaims(role === 'hr' ? getAllClaims() : getClaimsByUser(userEmail));
    
    // Reset form
    setClaimForm({
      claimType: 'medical',
      policyType: '',
      claimAmount: '',
      description: '',
      documents: []
    });

    toast.success(`Claim ${newClaim.claimNumber} submitted successfully!`);
    setActiveTab('claims');
  };

  // HR: Update claim status
  const handleUpdateClaimStatus = (claimId: string, newStatus: InsuranceClaim['status'], notes?: string) => {
    const claim = userClaims.find(c => c.id === claimId);
    if (!claim) return;

    const statusHistory = [...claim.statusHistory, {
      status: newStatus,
      date: new Date().toISOString().split('T')[0],
      updatedBy: userName,
      notes
    }];

    const updates: Partial<InsuranceClaim> = {
      status: newStatus,
      statusHistory
    };

    if (newStatus === 'hr-review' && notes) {
      updates.hrReviewNotes = notes;
    } else if (newStatus === 'insurance-processing' && notes) {
      updates.insuranceReviewNotes = notes;
    } else if (newStatus === 'rejected' && notes) {
      updates.rejectionReason = notes;
    } else if (newStatus === 'approved' && notes) {
      updates.approvedAmount = claim.claimAmount; // In reality, this would be input by user
    } else if (newStatus === 'paid') {
      updates.paymentDate = new Date().toISOString().split('T')[0];
    }

    updateClaim(claimId, updates);
    setUserClaims(role === 'hr' ? getAllClaims() : getClaimsByUser(userEmail));
    toast.success(`Claim status updated to ${newStatus}`);
    setShowClaimDetail(false);
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
      case 'submitted': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'hr-review': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'insurance-processing': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case 'approved': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'paid': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted': return Clock;
      case 'hr-review': return Eye;
      case 'insurance-processing': return Activity;
      case 'approved': return CheckCircle;
      case 'rejected': return XCircle;
      case 'paid': return CheckCircle;
      default: return Clock;
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  // Render claim flow stepper
  const renderClaimStepper = (claim: InsuranceClaim) => {
    const steps = [
      { key: 'submitted', label: 'Submitted', icon: Send },
      { key: 'hr-review', label: 'HR Review', icon: Eye },
      { key: 'insurance-processing', label: 'Insurance Processing', icon: Activity },
      { key: claim.status === 'rejected' ? 'rejected' : 'approved', label: claim.status === 'rejected' ? 'Rejected' : 'Approved', icon: claim.status === 'rejected' ? XCircle : CheckCircle },
    ];

    if (claim.status === 'paid') {
      steps.push({ key: 'paid', label: 'Paid', icon: CheckCircle });
    }

    const getCurrentStepIndex = () => {
      const statusOrder = ['submitted', 'hr-review', 'insurance-processing', 'approved', 'rejected', 'paid'];
      return statusOrder.indexOf(claim.status);
    };

    const currentStepIndex = getCurrentStepIndex();

    return (
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isCompleted = index < currentStepIndex || 
                            (claim.status === 'rejected' && step.key === 'rejected') ||
                            (claim.status === 'paid' && index <= steps.length - 1);
          const isCurrent = (index === currentStepIndex) || 
                           (claim.status === 'rejected' && step.key === 'rejected') ||
                           (claim.status === 'paid' && step.key === 'paid');
          
          return (
            <div key={step.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  isCompleted || isCurrent
                    ? claim.status === 'rejected' && step.key === 'rejected'
                      ? 'bg-red-600 text-white'
                      : 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                }`}>
                  <StepIcon className="w-6 h-6" />
                </div>
                <p className={`mt-2 text-center ${
                  isCompleted || isCurrent
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {step.label}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-1 flex-1 mx-2 ${
                  index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Layout role={role} userName={userName} userEmail={userEmail}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2">Insurance Claims Management</h1>
              <p className="opacity-90">
                {role === 'hr' 
                  ? 'Manage and review employee insurance claims' 
                  : 'Submit and track your insurance claims'}
              </p>
            </div>
            <div className="hidden md:block w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
              <Shield className="w-12 h-12" />
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Total Claims</p>
                <p className="text-gray-900 dark:text-white mt-1">{statistics.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Pending Review</p>
                <p className="text-gray-900 dark:text-white mt-1">
                  {statistics.submitted + statistics.hrReview + statistics.processing}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Approved</p>
                <p className="text-gray-900 dark:text-white mt-1">{statistics.approved + statistics.paid}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Claim Amount</p>
                <p className="text-gray-900 dark:text-white mt-1">
                  {formatCurrency(statistics.totalAmount)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex space-x-1 p-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 rounded-lg transition ${
                  activeTab === 'overview'
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('coverage')}
                className={`px-6 py-3 rounded-lg transition ${
                  activeTab === 'coverage'
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                My Coverage
              </button>
              <button
                onClick={() => setActiveTab('claims')}
                className={`px-6 py-3 rounded-lg transition ${
                  activeTab === 'claims'
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {role === 'hr' ? 'All Claims' : 'My Claims'}
              </button>
              {role === 'employee' && (
                <button
                  onClick={() => setActiveTab('submit')}
                  className={`px-6 py-3 rounded-lg transition ${
                    activeTab === 'submit'
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  Submit Claim
                </button>
              )}
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-gray-900 dark:text-white mb-4">Claim Flow Process</h3>
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6">
                    <div className="flex items-center justify-between">
                      <div className="text-center flex-1">
                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <FileText className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-gray-900 dark:text-white">Employee</p>
                        <p className="text-gray-600 dark:text-gray-400">Submit Claim</p>
                      </div>
                      <ArrowRight className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      <div className="text-center flex-1">
                        <div className="w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Eye className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-gray-900 dark:text-white">HR Team</p>
                        <p className="text-gray-600 dark:text-gray-400">Review & Verify</p>
                      </div>
                      <ArrowRight className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      <div className="text-center flex-1">
                        <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Activity className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-gray-900 dark:text-white">Insurance</p>
                        <p className="text-gray-600 dark:text-gray-400">Process Claim</p>
                      </div>
                      <ArrowRight className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      <div className="text-center flex-1">
                        <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <CheckCircle className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-gray-900 dark:text-white">Employee</p>
                        <p className="text-gray-600 dark:text-gray-400">Reimbursement</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Claims */}
                <div>
                  <h3 className="text-gray-900 dark:text-white mb-4">Recent Claims</h3>
                  <div className="space-y-3">
                    {userClaims.slice(0, 5).map((claim) => {
                      const StatusIcon = getStatusIcon(claim.status);
                      return (
                        <div
                          key={claim.id}
                          className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition cursor-pointer"
                          onClick={() => {
                            setSelectedClaim(claim);
                            setShowClaimDetail(true);
                          }}
                        >
                          <div className="flex items-start space-x-4 flex-1">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <p className="text-gray-900 dark:text-white">{claim.claimNumber}</p>
                                <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(claim.status)}`}>
                                  {claim.status.replace('-', ' ').toUpperCase()}
                                </span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-400">
                                {claim.policyType} • {formatCurrency(claim.claimAmount)}
                              </p>
                              <p className="text-gray-500 dark:text-gray-500">
                                Submitted on {claim.claimDate}
                              </p>
                            </div>
                          </div>
                          <StatusIcon className="w-5 h-5 text-gray-400" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Coverage Tab */}
            {activeTab === 'coverage' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-gray-900 dark:text-white mb-2">Your Insurance Policies</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    View all your active insurance policies. Claims can only be submitted for Health Insurance.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Health Insurance Card - Claim Enabled */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl border-2 border-blue-300 dark:border-blue-700 p-6 relative overflow-hidden shadow-lg">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 dark:bg-blue-700 rounded-full -mr-16 -mt-16 opacity-20"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Heart className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h4 className="text-gray-900 dark:text-white font-semibold">Health Insurance</h4>
                            <p className="text-gray-600 dark:text-gray-300">Premium Plan</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold shadow">
                          Active
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Coverage Amount</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(500000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Deductible</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(5000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Co-pay</span>
                          <span className="text-gray-900 dark:text-white font-semibold">20%</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Valid Until</span>
                          <span className="text-gray-900 dark:text-white font-semibold">31 Dec 2024</span>
                        </div>
                      </div>

                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => setActiveTab('submit')}
                          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2 shadow-lg"
                        >
                          <FileText className="w-5 h-5" />
                          <span>Submit Claim</span>
                        </button>
                        <button
                          onClick={() => setActiveTab('claims')}
                          className="w-full px-4 py-3 border-2 border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition flex items-center justify-center space-x-2"
                        >
                          <Eye className="w-5 h-5" />
                          <span>View Claim Status</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Life Insurance Card - Claim Disabled */}
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl border-2 border-purple-200 dark:border-purple-700 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 dark:bg-purple-700 rounded-full -mr-16 -mt-16 opacity-20"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Shield className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h4 className="text-gray-900 dark:text-white font-semibold">Life Insurance</h4>
                            <p className="text-gray-600 dark:text-gray-300">Standard Plan</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold shadow">
                          Active
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Coverage Amount</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(1000000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Deductible</span>
                          <span className="text-gray-900 dark:text-white font-semibold">N/A</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Co-pay</span>
                          <span className="text-gray-900 dark:text-white font-semibold">0%</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Valid Until</span>
                          <span className="text-gray-900 dark:text-white font-semibold">31 Dec 2024</span>
                        </div>
                      </div>

                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                        <div className="flex items-start space-x-2">
                          <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                          <p className="text-amber-800 dark:text-amber-300">
                            Claims are not available for this policy
                          </p>
                        </div>
                      </div>

                      <button
                        disabled
                        className="w-full px-4 py-3 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 rounded-lg cursor-not-allowed flex items-center justify-center space-x-2 opacity-60"
                      >
                        <Lock className="w-5 h-5" />
                        <span>Submit Claim</span>
                      </button>
                    </div>
                  </div>

                  {/* Accident Insurance Card - Claim Disabled */}
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 rounded-xl border-2 border-orange-200 dark:border-orange-700 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200 dark:bg-orange-700 rounded-full -mr-16 -mt-16 opacity-20"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-14 h-14 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Zap className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h4 className="text-gray-900 dark:text-white font-semibold">Accident Insurance</h4>
                            <p className="text-gray-600 dark:text-gray-300">Comprehensive Plan</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold shadow">
                          Active
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Coverage Amount</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(300000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Deductible</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(3000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Co-pay</span>
                          <span className="text-gray-900 dark:text-white font-semibold">15%</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Valid Until</span>
                          <span className="text-gray-900 dark:text-white font-semibold">31 Dec 2024</span>
                        </div>
                      </div>

                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                        <div className="flex items-start space-x-2">
                          <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                          <p className="text-amber-800 dark:text-amber-300">
                            Claims are not available for this policy
                          </p>
                        </div>
                      </div>

                      <button
                        disabled
                        className="w-full px-4 py-3 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 rounded-lg cursor-not-allowed flex items-center justify-center space-x-2 opacity-60"
                      >
                        <Lock className="w-5 h-5" />
                        <span>Submit Claim</span>
                      </button>
                    </div>
                  </div>

                  {/* Travel Insurance Card - Claim Disabled */}
                  <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/30 dark:to-teal-800/30 rounded-xl border-2 border-teal-200 dark:border-teal-700 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-200 dark:bg-teal-700 rounded-full -mr-16 -mt-16 opacity-20"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-14 h-14 bg-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Plane className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h4 className="text-gray-900 dark:text-white font-semibold">Travel Insurance</h4>
                            <p className="text-gray-600 dark:text-gray-300">International Plan</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold shadow">
                          Active
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Coverage Amount</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(100000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Deductible</span>
                          <span className="text-gray-900 dark:text-white font-semibold">{formatCurrency(2000)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Co-pay</span>
                          <span className="text-gray-900 dark:text-white font-semibold">10%</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-400">Valid Until</span>
                          <span className="text-gray-900 dark:text-white font-semibold">31 Dec 2024</span>
                        </div>
                      </div>

                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                        <div className="flex items-start space-x-2">
                          <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                          <p className="text-amber-800 dark:text-amber-300">
                            Claims are not available for this policy
                          </p>
                        </div>
                      </div>

                      <button
                        disabled
                        className="w-full px-4 py-3 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 rounded-lg cursor-not-allowed flex items-center justify-center space-x-2 opacity-60"
                      >
                        <Lock className="w-5 h-5" />
                        <span>Submit Claim</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Info Section */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mt-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-gray-900 dark:text-white font-semibold mb-2">Important Information</h4>
                      <ul className="text-gray-700 dark:text-gray-300 space-y-2">
                        <li className="flex items-start space-x-2">
                          <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                          <span>Currently, claim submission is only available for Health Insurance policies.</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                          <span>For other insurance types (Life, Accident, Travel), please contact HR directly.</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                          <span>All policies are active and provide full coverage as per your plan details.</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                          <span>For policy-related queries, contact support at hr@insurai.com</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Claims List Tab */}
            {activeTab === 'claims' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-900 dark:text-white">
                    {role === 'hr' ? 'All Claims' : 'My Claims'}
                  </h3>
                  {role === 'employee' && (
                    <button
                      onClick={() => setActiveTab('submit')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
                    >
                      <FileText className="w-4 h-4" />
                      <span>New Claim</span>
                    </button>
                  )}
                </div>
                
                {userClaims.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No claims found</p>
                    {role === 'employee' && (
                      <button
                        onClick={() => setActiveTab('submit')}
                        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      >
                        Submit Your First Claim
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userClaims.map((claim) => {
                      const StatusIcon = getStatusIcon(claim.status);
                      return (
                        <div
                          key={claim.id}
                          className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition cursor-pointer"
                          onClick={() => {
                            setSelectedClaim(claim);
                            setShowClaimDetail(true);
                          }}
                        >
                          <div className="flex items-start space-x-4 flex-1">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <p className="text-gray-900 dark:text-white">{claim.claimNumber}</p>
                                <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(claim.status)}`}>
                                  {claim.status.replace('-', ' ').toUpperCase()}
                                </span>
                              </div>
                              {role === 'hr' && (
                                <p className="text-gray-700 dark:text-gray-300 mb-1">
                                  Employee: {claim.employeeName}
                                </p>
                              )}
                              <p className="text-gray-600 dark:text-gray-400">
                                {claim.policyType} • {formatCurrency(claim.claimAmount)}
                              </p>
                              <p className="text-gray-500 dark:text-gray-500">
                                Submitted: {claim.claimDate}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <StatusIcon className="w-5 h-5 text-gray-400" />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedClaim(claim);
                                setShowClaimDetail(true);
                              }}
                              className="px-4 py-2 text-blue-600 dark:text-blue-400 border border-blue-600 dark:border-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Submit Claim Tab */}
            {activeTab === 'submit' && role === 'employee' && (
              <div className="space-y-6">
                <h3 className="text-gray-900 dark:text-white mb-4">Submit New Claim</h3>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-gray-900 dark:text-white mb-1">Before submitting a claim:</p>
                      <ul className="text-gray-700 dark:text-gray-300 list-disc list-inside space-y-1">
                        <li>Ensure you have all supporting documents (bills, prescriptions, receipts)</li>
                        <li>Verify the claim amount and policy coverage</li>
                        <li>Submit claims within 30 days of the expense</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Claim Type */}
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Claim Type *</label>
                    <select
                      value={claimForm.claimType}
                      onChange={(e) => setClaimForm({ ...claimForm, claimType: e.target.value, policyType: '' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="medical">Medical</option>
                      <option value="dental">Dental</option>
                      <option value="vision">Vision</option>
                      <option value="life">Life</option>
                      <option value="disability">Disability</option>
                      <option value="travel">Travel</option>
                      <option value="accident">Accident</option>
                    </select>
                  </div>

                  {/* Policy Type */}
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Policy Type *</label>
                    <select
                      value={claimForm.policyType}
                      onChange={(e) => setClaimForm({ ...claimForm, policyType: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select Policy</option>
                      {activeCoverages
                        .filter(c => c.type === claimForm.claimType)
                        .map(coverage => (
                          <option key={coverage.id} value={coverage.name}>
                            {coverage.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Claim Amount */}
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Claim Amount (₹) *</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="number"
                        value={claimForm.claimAmount}
                        onChange={(e) => setClaimForm({ ...claimForm, claimAmount: e.target.value })}
                        placeholder="0.00"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>

                  {/* Claim Date */}
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Claim Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="date"
                        value={new Date().toISOString().split('T')[0]}
                        disabled
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-700 dark:text-gray-300 mb-2">Description *</label>
                  <textarea
                    value={claimForm.description}
                    onChange={(e) => setClaimForm({ ...claimForm, description: e.target.value })}
                    rows={4}
                    placeholder="Provide details about your claim..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>

                {/* Document Upload */}
                <div>
                  <label className="block text-gray-700 dark:text-gray-300 mb-2">Supporting Documents *</label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Drag and drop files or{' '}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        browse
                      </button>
                    </p>
                    <p className="text-gray-500 dark:text-gray-500">PDF, JPG, PNG (Max 5MB each)</p>
                  </div>
                  
                  {/* Uploaded Documents */}
                  {claimForm.documents.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {claimForm.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-gray-900 dark:text-white">{doc.name}</p>
                              <p className="text-gray-500 dark:text-gray-400">
                                {(doc.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveDocument(doc.id)}
                            className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex space-x-4">
                  <button
                    onClick={handleSubmitClaim}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2"
                  >
                    <Send className="w-5 h-5" />
                    <span>Submit Claim</span>
                  </button>
                  <button
                    onClick={() => {
                      setClaimForm({
                        claimType: 'medical',
                        policyType: '',
                        claimAmount: '',
                        description: '',
                        documents: []
                      });
                      toast.info('Form cleared');
                    }}
                    className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Claim Detail Modal */}
      {showClaimDetail && selectedClaim && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-gray-900 dark:text-white">Claim Details</h3>
                <p className="text-gray-600 dark:text-gray-400">{selectedClaim.claimNumber}</p>
              </div>
              <button
                onClick={() => setShowClaimDetail(false)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Claim Status Stepper */}
              {renderClaimStepper(selectedClaim)}

              {/* Claim Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Employee</p>
                  <p className="text-gray-900 dark:text-white">{selectedClaim.employeeName}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Claim Type</p>
                  <p className="text-gray-900 dark:text-white capitalize">{selectedClaim.claimType}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Policy</p>
                  <p className="text-gray-900 dark:text-white">{selectedClaim.policyType}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Claim Amount</p>
                  <p className="text-gray-900 dark:text-white">{formatCurrency(selectedClaim.claimAmount)}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Claim Date</p>
                  <p className="text-gray-900 dark:text-white">{selectedClaim.claimDate}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full ${getStatusColor(selectedClaim.status)}`}>
                    {selectedClaim.status.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-2">Description</p>
                <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  {selectedClaim.description}
                </p>
              </div>

              {/* Documents */}
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-2">Supporting Documents</p>
                <div className="space-y-2">
                  {selectedClaim.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="text-gray-900 dark:text-white">{doc.name}</p>
                          <p className="text-gray-500 dark:text-gray-400">
                            {(doc.size / 1024).toFixed(2)} KB • Uploaded on {doc.uploadDate}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review Notes */}
              {selectedClaim.hrReviewNotes && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">HR Review Notes</p>
                  <p className="text-gray-900 dark:text-white bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                    {selectedClaim.hrReviewNotes}
                  </p>
                </div>
              )}

              {selectedClaim.insuranceReviewNotes && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">Insurance Review Notes</p>
                  <p className="text-gray-900 dark:text-white bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                    {selectedClaim.insuranceReviewNotes}
                  </p>
                </div>
              )}

              {selectedClaim.rejectionReason && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">Rejection Reason</p>
                  <p className="text-gray-900 dark:text-white bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    {selectedClaim.rejectionReason}
                  </p>
                </div>
              )}

              {/* Approved Amount */}
              {selectedClaim.approvedAmount && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Approved Amount</p>
                  <p className="text-gray-900 dark:text-white">{formatCurrency(selectedClaim.approvedAmount)}</p>
                </div>
              )}

              {/* Payment Date */}
              {selectedClaim.paymentDate && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4">
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Payment Date</p>
                  <p className="text-gray-900 dark:text-white">{selectedClaim.paymentDate}</p>
                </div>
              )}

              {/* Status History */}
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-3">Status History</p>
                <div className="space-y-3">
                  {selectedClaim.statusHistory.map((history, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-white capitalize">
                          {history.status.replace('-', ' ')}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          {history.date} • {history.updatedBy}
                        </p>
                        {history.notes && (
                          <p className="text-gray-500 dark:text-gray-500 mt-1">{history.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* HR Actions */}
              {role === 'hr' && selectedClaim.status !== 'paid' && selectedClaim.status !== 'rejected' && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                  <p className="text-gray-600 dark:text-gray-400 mb-4">HR Actions</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedClaim.status === 'submitted' && (
                      <button
                        onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'hr-review', 'Documents under review')}
                        className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                      >
                        Start Review
                      </button>
                    )}
                    {selectedClaim.status === 'hr-review' && (
                      <>
                        <button
                          onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'insurance-processing', 'Documents verified and forwarded to insurance')}
                          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                          Forward to Insurance
                        </button>
                        <button
                          onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'rejected', 'Documents incomplete or invalid')}
                          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                          Reject Claim
                        </button>
                      </>
                    )}
                    {selectedClaim.status === 'insurance-processing' && (
                      <>
                        <button
                          onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'approved', 'Claim approved by insurance')}
                          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                          Approve Claim
                        </button>
                        <button
                          onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'rejected', 'Claim rejected by insurance')}
                          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                          Reject Claim
                        </button>
                      </>
                    )}
                    {selectedClaim.status === 'approved' && (
                      <button
                        onClick={() => handleUpdateClaimStatus(selectedClaim.id, 'paid', 'Payment processed')}
                        className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                      >
                        Mark as Paid
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}