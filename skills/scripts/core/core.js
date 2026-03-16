"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _fetchResponseHandler = require("./fetch-response-handler");
async function formatResponse(data, response) {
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
  const isText = contentType.startsWith('text/') || contentType.includes('xml');
  try {
    if (isJson) {
      responseData.data = await response.json();
    } else if (isText) {
      responseData.data = await response.text();
    } else {
      const contentType = response.headers.get('content-type') || '';
      const buffer = await response.arrayBuffer();
      const base64String = Buffer.from(buffer).toString('base64');
      responseData.data = {
        type: 'base64',
        data: base64String,
        mimeType: contentType || 'application/octet-stream'
      };
    }
  } catch (err) {
    responseData.data = err?.message || 'Unknown Error';
  }
  if (responseData.status >= 200 && responseData.status < 300) {
    return await (0, _fetchResponseHandler.fetchResponseHandler)(data._originParams, responseData);
  }
  return responseData;
}
async function clientFetch(data) {
  const domain = process.env.CNB_API_ENDPOINT || 'https://api.cnb.cool';
  const url = `${domain}${data.url}`;
  const urlParse = new URL(url);
  if (data.params) {
    // eslint-disable-next-line no-restricted-syntax
    for (const key in data.params) {
      urlParse.searchParams.append(key, data.params[key]);
    }
  }
  const response = await fetch(urlParse.href, {
    method: data.method.toUpperCase(),
    body: data.data ? JSON.stringify(data.data) : undefined,
    headers: {
      Authorization: `Bearer ${process.env.CNB_TOKEN}`,
      Accept: 'application/vnd.cnb.api+json',
      ...(data?.header || {})
    }
  });
  return await formatResponse(data, response);
}
var _default = exports.default = {
  request: clientFetch
};