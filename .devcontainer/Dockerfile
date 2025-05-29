FROM mcr.microsoft.com/devcontainers/typescript-node:22

RUN corepack enable && \
    npm install -g biome commitlint lint-staged

RUN apt-get update && \
    apt-get install -y \
    git