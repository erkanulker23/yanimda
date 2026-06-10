import { CONFIG, hasLiveBackend } from '../config';

const REQUEST_TIMEOUT_MS = 12000;

export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

async function request(path, options = {}) {
  if (!hasLiveBackend) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res;
  try {
    res = await fetch(`${CONFIG.apiBaseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'Request timed out' : 'Network request failed';
    throw new ApiError(message, { body: error?.message });
  } finally {
    clearTimeout(timeout);
  }

  const contentType = res.headers?.get?.('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json().catch(() => null) : await res.text().catch(() => '');

  if (!res.ok) {
    const message = typeof body === 'string' ? body : body?.message;
    throw new ApiError(message || `Request failed with ${res.status}`, { status: res.status, body });
  }

  if (res.status === 204) {
    return null;
  }

  return body;
}

export const api = {
  listEvents: () => request('/events'),
  createEvent: data => request('/events', { method: 'POST', body: JSON.stringify(data) }),
  joinEvent: eventId => request(`/events/${eventId}/join`, { method: 'POST' }),
  listRooms: () => request('/rooms'),
  createRoom: data => request('/rooms', { method: 'POST', body: JSON.stringify(data) }),
  listStories: () => request('/stories'),
  createStory: data => request('/stories', { method: 'POST', body: JSON.stringify(data) }),
  likeStory: storyId => request(`/stories/${storyId}/like`, { method: 'POST' }),
  sendMessage: data => request('/messages', { method: 'POST', body: JSON.stringify(data) }),
  reportUser: data => request('/moderation/reports', { method: 'POST', body: JSON.stringify(data) }),
  blockUser: data => request('/moderation/blocks', { method: 'POST', body: JSON.stringify(data) }),
  markLocationSafety: data => request('/safety/location', { method: 'POST', body: JSON.stringify(data) }),
  requestAccountDeletion: data => request('/account/deletion-requests', { method: 'POST', body: JSON.stringify(data) }),
};
