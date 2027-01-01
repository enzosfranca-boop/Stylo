import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI

app = Flask(__name__)
# Em produção, restrinja origins ao endereço publicado do Stylo.
CORS(app)

api_key = os.environ.get("OPENAI_API_KEY")
base_url = os.environ.get("OPENAI_BASE_URL") or None
model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
client = OpenAI(api_key=api_key, base_url=base_url)

@app.post("/chat")
def chat():
    if not api_key:
        return jsonify({"error": "OPENAI_API_KEY não configurada"}), 503
    payload = request.get_json(silent=True) or {}
    messages = payload.get("messages")
    if not isinstance(messages, list) or not messages:
        return jsonify({"error": "Envie uma lista messages"}), 400
    try:
        result = client.chat.completions.create(model=model, messages=messages, temperature=0.7)
        return jsonify({"reply": result.choices[0].message.content or ""})
    except Exception as exc:
        app.logger.exception("Falha ao consultar o modelo")
        return jsonify({"error": "Falha ao consultar o modelo"}), 502

@app.get("/")
def status():
    return jsonify({"service": "Stylo API", "status": "ok"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "8000")))