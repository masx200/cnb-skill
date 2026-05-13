# 此文件为tide远程环境配置文件
FROM node:20.20-bookworm


# 安装 code-server 和 vscode 常用插件
RUN curl -fsSL https://code-server.dev/install.sh | sh \
  && code-server --install-extension cnbcool.cnb-welcome \
  && code-server --install-extension redhat.vscode-yaml \
  && code-server --install-extension dbaeumer.vscode-eslint \
  && code-server --install-extension waderyan.gitblame \
  && code-server --install-extension mhutchie.git-graph \
  && code-server --install-extension donjayamanne.githistory \
  && code-server --install-extension tencent-cloud.coding-copilot \
  && echo done
  
RUN sed -i "s@http://deb.debian.org/debian@https://mirrors.tencent.com/debian@g" /etc/apt/sources.list.d/debian.sources &&\
    apt update &&\
    apt install -y wget unzip openssh-server vim lsof git locales locales-all libgit2-1.5 libgit2-dev net-tools netcat-openbsd jq make &&\
    rm -rf /var/lib/apt/lists/*

RUN ln -sf /bin/bash /bin/sh

ENV LC_ALL zh_CN.UTF-8
ENV LANG zh_CN.UTF-8
ENV LANGUAGE zh_CN.UTF-8

#install Bun
COPY --from=oven/bun:1.3.12 /usr/local/bin/bun /usr/local/bin/bunx /usr/local/bin/
COPY .ide/settings.json /root/.vscode-server/data/Machine/settings.json
COPY .ide/settings.json /root/.local/share/code-server/Machine/settings.json
