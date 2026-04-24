"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.fetchResponseHandler = fetchResponseHandler;
var _plugins = require("./plugins");
async function fetchResponseHandler(fetchOriginParams, response) {
  const config = require('./config/cag.config.js');
  const responseConverter = config?.skillConfig?.fetchConfig?.responseConverter;
  if (!responseConverter) {
    return response;
  }
  const {
    method,
    _apiTag
  } = fetchOriginParams;
  const requestTag = `${method}@${_apiTag}`;
  const convertConfig = responseConverter[requestTag];
  if (convertConfig) {
    const {
      converter,
      handler
    } = convertConfig;
    try {
      const converterExample = (0, _plugins.loadPlugin)(converter);
      if (converterExample && typeof converterExample === 'function') {
        response.data = handler(converterExample, fetchOriginParams, response.data);
        return response;
      }
    } catch (e) {
      console.error(`converter ${converter} not found`);
    }
  }
  return response;
}