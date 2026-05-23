FROM python:3.10-slim

WORKDIR /code

COPY ./requirements.txt /code/requirements.txt

RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

COPY . .

# Run on port 7860 as expected by HuggingFace Spaces
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
