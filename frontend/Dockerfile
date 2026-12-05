FROM nginx:alpine

# 覆盖默认站点配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 仅复制静态资源，避免把 Dockerfile、配置文件暴露为可下载内容
COPY index.html /usr/share/nginx/html/index.html
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

EXPOSE 80
