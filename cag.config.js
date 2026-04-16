module.exports = {
  target: 'https://api.cnb.cool/swagger.json',
  skillsOutputDir: `./skills/cnb-api`,
  skillScriptOutputDir: `./cli`,
  // skillsDev: true,
  skillConfig: {
    fetchConfig: {
      responseConverter: {
        'get@/{repo}/-/issues/{number}': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            data.body = handler(data.body, fetchOriginParams.path.repo);
            return data
          }
        },
        'get@/{repo}/-/issues/{number}/comments/{comment_id}': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            data.body = handler(data.body, fetchOriginParams.path.repo);
            return data
          }
        },
        'get@/{repo}/-/issues/{number}/comments': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            for (let i = 0; i < data.length; i++) {
              data[i].body = handler(data[i].body, fetchOriginParams.path.repo);
            }
            return data
          }
        },
        'get@/{repo}/-/pulls/{number}': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            data.body = handler(data.body, fetchOriginParams.path.repo);
            return data
          }
        },
        'get@/{repo}/-/pulls/{number}/comments/{comment_id}': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            data.body = handler(data.body, fetchOriginParams.path.repo);
            return data
          }
        },
        'get@/{repo}/-/pulls/{number}/comments': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            for (let i = 0; i < data.length; i++) {
              data[i].body = handler(data[i].body, fetchOriginParams.path.repo);
            }
            return data
          }
        },
        'post@/{repo}/-/pulls': {
          converter: 'convert-link',
          handler: (handler, fetchOriginParams, data) => {
            if (data && data.number && process.env.CNB_WEB_ENDPOINT && fetchOriginParams && fetchOriginParams.path && fetchOriginParams.path.repo) {
              const { repo } = fetchOriginParams.path;
              const web_url = `${process.env.CNB_WEB_ENDPOINT}/${repo}/-/pulls/${data.number}`;
              console.log(`\nPR 页面路径: ${web_url}\n`);
            }
            return data
          }
        },
      }
    }
  }
}