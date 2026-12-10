import { apiRequest as request } from './api';

// -------------------------------------------------------------
// Purchase Orders / Surat Pesanan (SP)
// -------------------------------------------------------------

export async function getPurchaseOrders(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.search) query.set('search', params.search);
  if (params.supplier_id) query.set('supplier_id', params.supplier_id);
  if (params.sp_type) query.set('sp_type', params.sp_type);
  if (params.status) query.set('status', params.status);
  if (params.start_date) query.set('start_date', params.start_date);
  if (params.end_date) query.set('end_date', params.end_date);
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/procurement/orders${qStr}`, { method: 'GET' }, token, branchId);
}

export async function getPurchaseOrderDetail(id, token) {
  return request(`/procurement/orders/${id}`, { method: 'GET' }, token);
}

export async function createPurchaseOrder(data, token, branchId = '') {
  return request('/procurement/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token, branchId);
}

export async function updatePurchaseOrder(id, data, token, branchId = '') {
  return request(`/procurement/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token, branchId);
}

export async function updatePOStatus(id, status, notes = '', token, branchId = '') {
  return request(`/procurement/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  }, token, branchId);
}

export async function deletePurchaseOrder(id, token, branchId = '') {
  return request(`/procurement/orders/${id}`, {
    method: 'DELETE',
  }, token, branchId);
}

// -------------------------------------------------------------
// Purchase Returns / Retur Pembelian ke PBF
// -------------------------------------------------------------

export async function getPurchaseReturns(token, params = {}, branchId = '') {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.search) query.set('search', params.search);
  if (params.supplier_id) query.set('supplier_id', params.supplier_id);
  if (params.status) query.set('status', params.status);
  if (params.reason) query.set('reason', params.reason);
  if (params.compensation_type) query.set('compensation_type', params.compensation_type);
  if (params.start_date) query.set('start_date', params.start_date);
  if (params.end_date) query.set('end_date', params.end_date);
  if (branchId) query.set('branch_id', branchId);

  const qStr = query.toString() ? `?${query.toString()}` : '';
  return request(`/procurement/returns${qStr}`, { method: 'GET' }, token, branchId);
}

export async function getPurchaseReturnDetail(id, token) {
  return request(`/procurement/returns/${id}`, { method: 'GET' }, token);
}

export async function createPurchaseReturn(data, token, branchId = '') {
  return request('/procurement/returns', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token, branchId);
}

export async function updatePurchaseReturn(id, data, token, branchId = '') {
  return request(`/procurement/returns/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token, branchId);
}

export async function updateReturnStatus(id, status, notes = '', token, branchId = '') {
  return request(`/procurement/returns/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  }, token, branchId);
}

export async function deletePurchaseReturn(id, token, branchId = '') {
  return request(`/procurement/returns/${id}`, {
    method: 'DELETE',
  }, token, branchId);
}
