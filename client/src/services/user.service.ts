import api from '../config/axios';

export type PurchaseCreditsResponse = {
  message: string;
  keyId?: string;
  orderId: string;
  amount: number;
  currency: string;
  transactionId: string;
  plan: {
    id: string;
    name: string;
    credits: number;
    price: number;
  };
};

// [1] Get user credits
export const getUserCredits = async () => {
  const res = await api.get('/api/user/credits');
  return res.data;
};

// [2] Create New Project
export const createUserProject = async (data: any) => {
  const res = await api.post('/api/user/project', data);
  return res.data;
};

// [3] Get A Single User Project
export const getUserProject = async (projectId: string) => {
  const res = await api.get(`/api/user/project/${projectId}`);
  return res.data;
};

// [4] Get All User Projects
export const getAllUserProjects = async () => {
  const res = await api.get('/api/user/projects');
  return res.data;
};

// [5] Toggle Project Publish
export const togglePublish = async (projectId: string) => {
  const res = await api.put(`/api/user/publish-toggle/${projectId}`);
  return res.data;
};

// [6] Purchase Credits
export const purchaseCredits = async (data: any) => {
  const res = await api.post('/api/user/purchase-credits', data);
  return res.data as PurchaseCreditsResponse;
};

export const verifyPayment = async (data: {
  transactionId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) => {
  const res = await api.post('/api/user/verify-payment', data);
  return res.data as { message: string; creditsAdded?: number; credits?: number };
};
