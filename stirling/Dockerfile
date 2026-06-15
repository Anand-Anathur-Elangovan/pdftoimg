FROM stirlingtools/stirling-pdf:latest

ENV SYSTEM_DEFAULTLOCALE=en-US
ENV DOCKER_ENABLE_SECURITY=false
ENV SERVER_HOST=0.0.0.0
ENV SERVER_PORT=8080
# Required behind Railway's TLS-terminating proxy (see railway.com/deploy/stirling)
ENV SERVER_FORWARDHEADERSSTRATEGY=NATIVE

EXPOSE 8080
