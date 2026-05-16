# Production Build
FROM python:3.11-slim

WORKDIR /app

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Install dependencies
RUN pip install --no-cache-dir flask flask-sqlalchemy flask-cors python-dotenv openai -i https://pypi.tuna.tsinghua.edu.cn/simple

# Copy project files
COPY . .

# Create data directory for SQLite
RUN mkdir -p data

# Expose port
EXPOSE 8207

# Run application
CMD ["python", "app.py"]
