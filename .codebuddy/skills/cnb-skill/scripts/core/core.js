"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
const CNB_DEFAULT_DOMAIN = 'api.cnb.cool';
const CNB_DEFAULT_PROTOCOL = 'https';
async function formatResponse(response) {
  const responseData = {
    status: response.status,
    trace: response.headers.get('traceparent'),
    header: {
      'x-cnb-page': response.headers.get('x-cnb-page'),
      'x-cnb-page-size': response.headers.get('x-cnb-page-size'),
      'x-cnb-total': response.headers.get('x-cnb-total')
    },
    data: null
  };
  const contentType = response.headers.get('content-type') || '';
  const isJson = ['application/vnd.cnb.api+json', 'application/json', 'text/json'].some(t => contentType.includes(t));
  try {
    if (isJson) {
      responseData.data = await response.json();
    } else {
      responseData.data = await response.text();
    }
  } catch (err) {
    responseData.data = err?.message || 'Unknown Error';
  }
  return responseData;
}
async function clientFetch(data) {
  const protocol = process.env.CNB_OPENAPI_PROTOCOL || CNB_DEFAULT_PROTOCOL;
  const domain = process.env.CNB_OPENAPI_DOMAIN || CNB_DEFAULT_DOMAIN;
  const url = `${protocol}://${domain}${data.url}`;
  const urlParse = new URL(url);
  if (data.params) {
    for (const key in data.params) {
      urlParse.searchParams.append(key, data.params[key]);
    }
  }
  const response = await fetch(urlParse.href, {
    method: data.method,
    body: data.data ? JSON.stringify(data.data) : undefined,
    headers: {
      Authorization: `Bearer ${process.env.CNB_TOKEN}`,
      Accept: 'application/vnd.cnb.api+json',
      ...(data?.header || {})
    }
  });
  return await formatResponse(response);
}
var _default = exports.default = {
  request: clientFetch
};