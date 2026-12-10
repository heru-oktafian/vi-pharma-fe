import { apiRequest as request } from './api';

// -------------------------------------------------------------
// Reports & Financial Analytics
// -------------------------------------------------------------

export async function getStaffPerformanceReport(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.start_date) query.set('start_date', params.start_date);
  if (params.end_date) query.set('end_date', params.end_date);
  if (params.daily_margin_target !== undefined && params.daily_margin_target !== null) {
    query.set('daily_margin_target', String(params.daily_margin_target));
  }
  if (params.daily_bonus_reward !== undefined && params.daily_bonus_reward !== null) {
    query.set('daily_bonus_reward', String(params.daily_bonus_reward));
  }
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/reports/staff-performance${qStr}`, { method: 'GET' }, token, branchId);
}

export async function updateBranchBonusSetting(token, branchId = '', payload = {}) {
  return request('/reports/branch-bonus-setting', {
    method: 'PUT',
    body: JSON.stringify(payload),
  }, token, branchId);
}

export async function getSalesSummaryReport(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.start_date) query.set('start_date', params.start_date);
  if (params.end_date) query.set('end_date', params.end_date);
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/reports/sales-summary${qStr}`, { method: 'GET' }, token, branchId);
}

export async function getCategoryMarginsReport(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.start_date) query.set('start_date', params.start_date);
  if (params.end_date) query.set('end_date', params.end_date);
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/reports/category-margins${qStr}`, { method: 'GET' }, token, branchId);
}

export async function getSIPNAPReport(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.month) query.set('month', String(params.month));
  if (params.year) query.set('year', String(params.year));
  if (params.classification) query.set('classification', params.classification);
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/reports/sipnap${qStr}`, { method: 'GET' }, token, branchId);
}

