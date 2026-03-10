import type { FastifyReply, FastifyRequest } from 'fastify';

export function prefersJson(request: FastifyRequest) {
  const accept = request.headers.accept ?? '';
  const contentType = request.headers['content-type'] ?? '';
  return accept.includes('application/json') || contentType.includes('application/json');
}

export function readRequestReferer(request: FastifyRequest, fallback: string) {
  const referer = request.headers.referer;
  try {
    return new URL(referer ?? fallback, request.protocol + '://' + request.headers.host).toString();
  } catch {
    return fallback;
  }
}

export function sendError(reply: FastifyReply, request: FastifyRequest, status: number, message: string, redirectTo?: string) {
  if (prefersJson(request)) {
    return reply.status(status).send({ code: 'request_failed', message });
  }

  if (redirectTo) {
    const url = new URL(redirectTo, `${request.protocol}://${request.headers.host}`);
    url.searchParams.set('error', message);
    return reply.redirect(url.toString());
  }

  return reply.status(status).send({ code: 'request_failed', message });
}
