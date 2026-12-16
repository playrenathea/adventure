FROM python:3.12-slim
WORKDIR /app
COPY src ./src
COPY adventure ./adventure
COPY data/classes ./data/classes
COPY content ./content
COPY online ./online
ENV PYTHONPATH=/app/src:/app ADVENTURE_BIND=0.0.0.0 PORT=8765 ADVENTURE_DB=/var/lib/adventure/sessions.sqlite3 PYTHONDONTWRITEBYTECODE=1
RUN mkdir -p /var/lib/adventure && chown -R 10001:10001 /var/lib/adventure
USER 10001:10001
EXPOSE 8765
CMD ["python","-m","online.server"]
