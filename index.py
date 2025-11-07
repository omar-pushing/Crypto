from flask import Flask, request, jsonify
from help import *

app = Flask(__name__)


# Home
@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "This is a GET request"})


# caesar encrypt
@app.route("/caesarEncrypt", methods=["POST"])
def caesarEncrypt():
    try:
        data: dict = request.get_json()

        if not data:
            return jsonify({"error": "Missing JSON body"}), 400

        text: str = data.get("text")
        key: str = data.get("key")

        if text is None or key is None:
            return jsonify({"error": "Both 'text' and 'key' are required"}), 400

        if not key.isdigit():
            return jsonify({"error": "Key must be a number for Caesar cipher"}), 400

        encrypted = caesar_encrypt(text, key)

        return jsonify({"data": encrypted}), 200

    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


# caesar decrypt
@app.route("/caesarDecrypt", methods=["POST"])
def caesarDecrypt():
    data: dict = request.get_json()

    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    text = data.get("text")
    key = str(data.get("key"))

    if text is None or key is None:
        return jsonify({"error": "Both 'text' and 'key' are required"}), 400

    if not key.isdigit():
        return jsonify({"error": "Key must be a number for Caesar cipher"}), 400

    decrypted = caesar_decrypt(text, key)

    return jsonify({"data": decrypted})


# OTP encrypt
@app.route("/otpEncrypt", methods=["POST"])
def otpEncrypt():
    data: dict = request.get_json()

    if not data:
        return jsonify({"error": "Missing JSON body"}), 400

    text = data.get("text")
    key = str(data.get("key"))

    if text is None or key is None:
        return jsonify({"error": "Both 'text' and 'key' are required"}), 400

    if not key.isdigit():
        return jsonify({"error": "Key must be a number for Caesar cipher"}), 400

    encrypted = otp_encrypt(text, key)

    return jsonify({"data": encrypted})
