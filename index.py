from flask import Flask, request, jsonify, render_template
from help import *
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


@app.route('/' , methods=['GET'])
def home():
    return render_template('index.html')

@app.route('/caesarEncrypt', methods=['POST'])
def caesarEncrypt():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Missing JSON body"}), 400

        text = data.get('text')
        key = data.get('key')

        if text is None or key is None:
            return jsonify({"error": "Both 'text' and 'key' are required"}), 400

        if not str(key).isdigit():
            return jsonify({"error": "Key must be a number for Caesar cipher"}), 400

        encrypted = caesar_encrypt(text, str(key))

        return jsonify({"data": encrypted}), 200

    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


@app.route('/caesarDecrypt' , methods=['POST'])
def caesarDecrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    decrypted = caesar_decrypt(text , key)
    
    return jsonify({"data": decrypted})


@app.route('/otpEncrypt' , methods=['POST'])
def otpEncrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    encrypted = otp_encrypt(text , key)
    return jsonify({"data":encrypted})
    

@app.route('/otpDecrypt' , methods=['POST'])
def otpDecrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    decrypted = otp_decrypt(text , key)
    return jsonify({"data":decrypted})
    
    
@app.route('/hillEncrypt' , methods=['POST'])
def hillEncrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    encrypted = hill_encrypt(text , key)
    return jsonify({"data":encrypted})   
    #
    
@app.route('/hillDecrypt' , methods=['POST'])
def hillDecrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    decrypted = hill_decrypt(text , key)
    return jsonify({"data":decrypted})


@app.route('/vigenereEncrypt' , methods=['POST'])
def vigenereEncrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    if not key.isalpha():
        return jsonify({"data": "Vigenere key must contain letters only."}), 400
    else:
        encrypted = vigenere_encrypt(text , key)
        return jsonify({"data":encrypted})

@app.route('/vigenereDecrypt' , methods=['POST'])
def vigenereDecrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    if not key.isalpha():
        return jsonify({"data": "Vigenere key must contain letters only."}), 400
    else:
        decrypted = vigenere_decrypt(text , key)
        return jsonify({"data":decrypted})
    
@app.route('/aesEncrypt' , methods=['POST'])
def aesEncrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    encrypted = aes_encrypt(text , key)
    return jsonify({"data":encrypted})


@app.route('/aesDecrypt' , methods=['POST'])
def aesDecrypt():
    data = request.get_json()
    text = data.get('text')
    if(not(text.startswith('[') and text.endswith(']'))):
        return jsonify({"data": "text must be a list of integers."}), 400
    key = str(data.get('key'))
    if isinstance(text, str):
        text = [int(x) for x in text.replace('[', '').replace(']', '').split(',') if x.strip()]

    decrypted = aes_decrypt(text, key)
    return jsonify({"data": decrypted})

@app.route('/desEncrypt' , methods=['POST'])
def desEncrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    if( key.isnumeric()==False):
        return jsonify({"data": "key must be a number."}), 400
    encrypted = des_encrypt(text , key)
    return jsonify({"data":encrypted})


@app.route('/desDecrypt' , methods=['POST'])
def desDecrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    if( key.isnumeric()==False):
        return jsonify({"data": "key must be a number."}), 400
    decrypted = des_decrypt(text , key)
    return jsonify({"data":decrypted})

#
@app.route('/3desEncrypt' , methods=['POST'])
def des3Encrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    k1,k2,k3 = key.split(",")
    for i in [k1,k2,k3]:
        if( i.isnumeric()==False):
            return jsonify({"data": "key must be 3 numbers separated by commas.  x,y,z"}), 400
    encrypted = triple_xor_encrypt(text ,k1,k2,k3)
    return jsonify({"data":encrypted})


@app.route('/3desDecrypt' , methods=['POST'])
def des3Decrypt():
    data = request.get_json()
    text = data.get('text')
    key = str(data.get('key'))
    k1,k2,k3 = key.split(",")
    for i in [k1,k2,k3]:
        if( i.isnumeric()==False):
            return jsonify({"data": "key must be 3 numbers separated by commas.  x,y,z"}), 400
    decrypted = triple_xor_decrypt(text ,k1,k2,k3)
    return jsonify({"data":decrypted})


# Solve challanges
@app.route('/verifyChallenge' , methods=['POST'])
def verifyChallenge():
    data = request.get_json()
    x = data.get('solutionKey')
    y = data.get('userInput')
    alg = data.get('cipher')
    if alg == "securehash":
        x = data.get("solution")
        return jsonify({
        "decryptedText" : data["solutionKey"] if x == y else "",
        "success": x == y
        })

    return jsonify({
        "decryptedText" : data["solution"] if x == y else "",
        "success": x == y
    })

if __name__ == '__main__':
    app.run(debug=True)
