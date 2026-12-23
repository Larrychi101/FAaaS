FROM pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    HF_HOME=/data/huggingface \
    PYTHONPATH=/app:/app/pipeline

WORKDIR /app
COPY space-requirements.txt /tmp/space-requirements.txt
RUN pip install --no-cache-dir -r /tmp/space-requirements.txt
COPY space_app.py /app/space_app.py
COPY pipeline_adapter.py /app/pipeline_adapter.py
COPY pipeline /app/pipeline

EXPOSE 7860
CMD ["uvicorn", "space_app:app", "--host", "0.0.0.0", "--port", "7860", "--workers", "1"]
