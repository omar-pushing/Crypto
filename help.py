import string
import hashlib
import numpy as np
import math

# caesar
# OTP
# present


def caesar_encrypt(plaintext: str, shift: str) -> str:
    ALPHABET = string.ascii_uppercase
    shift = int(shift)
    plaintext = plaintext.upper()
    ciphertext = ""
    for char in plaintext:
        if char in ALPHABET:
            index = ALPHABET.index(char)
            shifted_index = (index + shift + 26) % 26
            ciphertext += ALPHABET[shifted_index]
        else:
            ciphertext += char
    return ciphertext


def caesar_decrypt(ciphertext: str, shift: str) -> str:
    shift = int(shift)
    return caesar_encrypt(ciphertext, -shift)


def otp_encrypt(message, key):
    encrypted_message = ""
    for i in range(len(message)):
        char = chr((ord(message[i]) + ord(key[i])) % 26 + 65)
        encrypted_message += char
    return encrypted_message


def otp_decrypt(encrypted_message, key):
    decrypted_message = ""
    for i in range(len(encrypted_message)):
        char = chr((ord(encrypted_message[i]) - ord(key[i])) % 26 + 65)
        decrypted_message += char
    return decrypted_message


def present_encrypt(plaintext, key):
    # === CONSTANTS ===
    SBOX = [
        0xC,
        0x5,
        0x6,
        0xB,
        0x9,
        0x0,
        0xA,
        0xD,
        0x3,
        0xE,
        0xF,
        0x8,
        0x4,
        0x7,
        0x1,
        0x2,
    ]
    PLAYER = [(16 * (i % 4)) + (i // 4) for i in range(64)]

    # === GENERATE ROUND KEYS (80-bit key) ===
    round_keys = []
    key_reg = key
    for i in range(1, 33):
        round_keys.append((key_reg >> 16) & 0xFFFFFFFFFFFFFFFF)
        key_reg = ((key_reg & 0x7FFFFFFFFFFFFFFF) << 61) | (key_reg >> 19)
        sbox_in = (key_reg >> 76) & 0xF
        key_reg = (key_reg & 0x0FFFFFFFFFFFFFFFFF) | (SBOX[sbox_in] << 76)
        key_reg ^= i << 15

    # === HELPER FUNCTIONS (inline) ===
    def sbox_layer(state):
        result = 0
        for i in range(16):
            nibble = (state >> (i * 4)) & 0xF
            result |= SBOX[nibble] << (i * 4)
        return result

    def permute_layer(state):
        result = 0
        for i in range(64):
            if (state >> i) & 0x1:
                result |= 0x1 << PLAYER[i]
        return result

    # === ENCRYPTION LOGIC ===
    def encrypt_block(block):
        state = block
        for i in range(31):
            state ^= round_keys[i]
            state = sbox_layer(state)
            state = permute_layer(state)
        return state ^ round_keys[31]

    # === HANDLE INPUT ===
    if isinstance(plaintext, str):
        text_bytes = plaintext.encode("utf-8")
        if len(text_bytes) % 8 != 0:
            text_bytes += b"\x00" * (8 - len(text_bytes) % 8)

        encrypted_blocks = []
        for i in range(0, len(text_bytes), 8):
            block = int.from_bytes(text_bytes[i : i + 8], "big")
            encrypted_blocks.append(encrypt_block(block))

        # return as uppercase hex string
        return "".join(f"{b:016X}" for b in encrypted_blocks)
    else:
        return encrypt_block(plaintext)


def present_decrypt(ciphertext, key):
    # === CONSTANTS ===
    SBOX = [
        0xC,
        0x5,
        0x6,
        0xB,
        0x9,
        0x0,
        0xA,
        0xD,
        0x3,
        0xE,
        0xF,
        0x8,
        0x4,
        0x7,
        0x1,
        0x2,
    ]
    PLAYER = [(16 * (i % 4)) + (i // 4) for i in range(64)]
    SBOX_INV = [SBOX.index(i) for i in range(16)]
    PLAYER_INV = [PLAYER.index(i) for i in range(64)]

    # === GENERATE ROUND KEYS ===
    round_keys = []
    key_reg = key
    for i in range(1, 33):
        round_keys.append((key_reg >> 16) & 0xFFFFFFFFFFFFFFFF)
        key_reg = ((key_reg & 0x7FFFFFFFFFFFFFFF) << 61) | (key_reg >> 19)
        sbox_in = (key_reg >> 76) & 0xF
        key_reg = (key_reg & 0x0FFFFFFFFFFFFFFFFF) | (SBOX[sbox_in] << 76)
        key_reg ^= i << 15

    # === HELPER FUNCTIONS (inline) ===
    def sbox_layer_inv(state):
        result = 0
        for i in range(16):
            nibble = (state >> (i * 4)) & 0xF
            result |= SBOX_INV[nibble] << (i * 4)
        return result

    def permute_layer_inv(state):
        result = 0
        for i in range(64):
            if (state >> i) & 0x1:
                result |= 0x1 << PLAYER_INV[i]
        return result

    # === DECRYPTION LOGIC ===
    def decrypt_block(block):
        state = block ^ round_keys[31]
        for i in range(30, -1, -1):
            state = permute_layer_inv(state)
            state = sbox_layer_inv(state)
            state ^= round_keys[i]
        return state

    # === HANDLE INPUT ===
    if isinstance(ciphertext, str):
        # Split hex string into 16-hex-char blocks
        blocks = [
            int(ciphertext[i : i + 16], 16) for i in range(0, len(ciphertext), 16)
        ]
        all_bytes = b"".join(decrypt_block(b).to_bytes(8, "big") for b in blocks)
        return all_bytes.rstrip(b"\x00").decode("utf-8")
    else:
        return decrypt_block(ciphertext)

    """Convert uppercase hexadecimal string to list of integer blocks"""
    blocks = []
    for i in range(0, len(hex_string), 16):
        block_hex = hex_string[i : i + 16]
        blocks.append(int(block_hex, 16))
    return blocks


def sha256(data):
    """Return the SHA-256 hash (hex string) of a string or bytes input."""
    if isinstance(data, str):
        data = data.encode("utf-8")
    return hashlib.sha256(data).hexdigest()


def substitution_encrypt(plaintext, sub_table):
    plaintext = plaintext.upper()
    ciphertext = ""
    for char in plaintext:
        if char in sub_table:
            ciphertext += sub_table[char]
        else:
            ciphertext += char
    return ciphertext


def substitution_decrypt(ciphertext, sub_table):
    if type(sub_table) == str:
        sub_table = {char: sub_table[i] for i, char in enumerate(sub_table)}
    inv_table = {v: k for k, v in sub_table.items()}
    plaintext = ""
    for char in ciphertext:
        if char in inv_table:
            plaintext += inv_table[char]
        else:
            plaintext += char
    return plaintext


def vigenere_encrypt(plaintext, key):
    """
    Encrypt text using Vigenère cipher.
    Works with letters only; preserves non-letters.
    """
    plaintext = plaintext.upper()
    key = key.upper()
    encrypted_text = []
    key_len = len(key)
    key_index = 0

    for char in plaintext:
        if char.isalpha():
            # Repeat key as needed
            k = key[key_index % key_len]
            # Shift character
            encrypted_char = chr(((ord(char) - 65) + (ord(k) - 65)) % 26 + 65)
            encrypted_text.append(encrypted_char)
            key_index += 1
        else:
            encrypted_text.append(char)

    return "".join(encrypted_text)


def vigenere_decrypt(ciphertext, key):
    """
    Decrypt text using Vigenère cipher.
    Works with letters only; preserves non-letters.
    """
    ciphertext = ciphertext.upper()
    key = key.upper()
    decrypted_text = []
    key_len = len(key)
    key_index = 0

    for char in ciphertext:
        if char.isalpha():
            # Repeat key as needed
            k = key[key_index % key_len]
            # Reverse shift
            decrypted_char = chr(((ord(char) - 65) - (ord(k) - 65) + 26) % 26 + 65)
            decrypted_text.append(decrypted_char)
            key_index += 1
        else:
            decrypted_text.append(char)

    return "".join(decrypted_text)


def triple_xor_encrypt(plaintext, k1, k2, k3):
    """
    Triple XOR encryption:
    Encrypt with k1, decrypt with k2, encrypt with k3
    """
    k1 = int(k1)
    k2 = int(k2)
    k3 = int(k3)
    
    encrypted = ""
    for char in plaintext:
        c = ord(char) ^ k1  # first encryption
        c = c ^ k2  # second step (decryption with k2)
        c = c ^ k3  # third encryption
        encrypted += chr(c)
    return encrypted


def triple_xor_decrypt(ciphertext, k1, k2, k3):
    """
    Triple XOR decryption:
    Decrypt with k3, encrypt with k2, decrypt with k1
    """
    k1 = int(k1)
    k2 = int(k2)
    k3 = int(k3)
    
    decrypted = ""
    for char in ciphertext:
        c = ord(char) ^ k3  # first decryption
        c = c ^ k2  # second step (encryption with k2)
        c = c ^ k1  # third decryption
        decrypted += chr(c)
    return decrypted

def des_encrypt(plaintext, key):
    # Ensure the key is an integer
    key = int(key)
    encrypted = ""
    for char in plaintext:
        encrypted += chr(ord(char) ^ key)  # XOR with integer key
    return encrypted

def des_decrypt(ciphertext, key):
    key = int(key)
    decrypted = ""
    for char in ciphertext:
        decrypted += chr(ord(char) ^ key)  # XOR with integer key
    return decrypted

def aes_encrypt(plaintext, key):
    """Encrypt plaintext using AES-128. key is 128-bit integer."""
    SBOX = [
        0x63,
        0x7C,
        0x77,
        0x7B,
        0xF2,
        0x6B,
        0x6F,
        0xC5,
        0x30,
        0x01,
        0x67,
        0x2B,
        0xFE,
        0xD7,
        0xAB,
        0x76,
        0xCA,
        0x82,
        0xC9,
        0x7D,
        0xFA,
        0x59,
        0x47,
        0xF0,
        0xAD,
        0xD4,
        0xA2,
        0xAF,
        0x9C,
        0xA4,
        0x72,
        0xC0,
        0xB7,
        0xFD,
        0x93,
        0x26,
        0x36,
        0x3F,
        0xF7,
        0xCC,
        0x34,
        0xA5,
        0xE5,
        0xF1,
        0x71,
        0xD8,
        0x31,
        0x15,
        0x04,
        0xC7,
        0x23,
        0xC3,
        0x18,
        0x96,
        0x05,
        0x9A,
        0x07,
        0x12,
        0x80,
        0xE2,
        0xEB,
        0x27,
        0xB2,
        0x75,
        0x09,
        0x83,
        0x2C,
        0x1A,
        0x1B,
        0x6E,
        0x5A,
        0xA0,
        0x52,
        0x3B,
        0xD6,
        0xB3,
        0x29,
        0xE3,
        0x2F,
        0x84,
        0x53,
        0xD1,
        0x00,
        0xED,
        0x20,
        0xFC,
        0xB1,
        0x5B,
        0x6A,
        0xCB,
        0xBE,
        0x39,
        0x4A,
        0x4C,
        0x58,
        0xCF,
        0xD0,
        0xEF,
        0xAA,
        0xFB,
        0x43,
        0x4D,
        0x33,
        0x85,
        0x45,
        0xF9,
        0x02,
        0x7F,
        0x50,
        0x3C,
        0x9F,
        0xA8,
        0x51,
        0xA3,
        0x40,
        0x8F,
        0x92,
        0x9D,
        0x38,
        0xF5,
        0xBC,
        0xB6,
        0xDA,
        0x21,
        0x10,
        0xFF,
        0xF3,
        0xD2,
    ]
    RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1B, 0x36]

    def gmul(a, b):
        p = 0
        for _ in range(8):
            if b & 1:
                p ^= a
            hi = a & 0x80
            a = (a << 1) & 0xFF
            if hi:
                a ^= 0x1B
            b >>= 1
        return p

    def key_expansion(key):
        key_bytes = [(key >> (8 * (15 - i))) & 0xFF for i in range(16)]
        rk = [key_bytes[:]]
        for r in range(10):
            prev = rk[-1]
            temp = prev[12:16]
            temp = temp[1:] + temp[:1]
            temp = [SBOX[b] for b in temp]
            temp[0] ^= RCON[r]
            newk = [prev[i] ^ temp[i] for i in range(4)]
            newk += [prev[i] ^ newk[i - 4] for i in range(4, 16)]
            rk.append(newk)
        return rk

    def add_round_key(state, rk):
        return [state[i] ^ rk[i] for i in range(16)]

    def sub_bytes(state):
        return [SBOX[b] for b in state]

    def shift_rows(state):
        return [
            state[0],
            state[5],
            state[10],
            state[15],
            state[4],
            state[9],
            state[14],
            state[3],
            state[8],
            state[13],
            state[2],
            state[7],
            state[12],
            state[1],
            state[6],
            state[11],
        ]

    def mix_columns(state):
        s = []
        for i in range(0, 16, 4):
            a, b, c, d = state[i : i + 4]
            s += [
                gmul(2, a) ^ gmul(3, b) ^ c ^ d,
                a ^ gmul(2, b) ^ gmul(3, c) ^ d,
                a ^ b ^ gmul(2, c) ^ gmul(3, d),
                gmul(3, a) ^ b ^ c ^ gmul(2, d),
            ]
        return s

    text_bytes = plaintext.encode("utf-8")
    if len(text_bytes) % 16:
        text_bytes += b"\x00" * (16 - len(text_bytes) % 16)
    blocks = []
    for i in range(0, len(text_bytes), 16):
        state = [text_bytes[i + j] for j in range(16)]
        rk = key_expansion(key)
        state = add_round_key(state, rk[0])
        for r in range(1, 10):
            state = sub_bytes(state)
            state = shift_rows(state)
            state = mix_columns(state)
            state = add_round_key(state, rk[r])
        state = sub_bytes(state)
        state = shift_rows(state)
        state = add_round_key(state, rk[10])
        blocks.append(int.from_bytes(bytes(state), "big"))
    return blocks


def aes_decrypt(ciphertext, key):
    """Decrypt AES-128 ciphertext. key is 128-bit integer."""
    SBOX_INV = [
        0x52,
        0x09,
        0x6A,
        0xD5,
        0x30,
        0x36,
        0xA5,
        0x38,
        0xBF,
        0x40,
        0xA3,
        0x9E,
        0x81,
        0xF3,
        0xD7,
        0xFB,
        0x7C,
        0xE3,
        0x39,
        0x82,
        0x9B,
        0x2F,
        0xFF,
        0x87,
        0x34,
        0x8E,
        0x43,
        0x44,
        0xC4,
        0xDE,
        0xE9,
        0xCB,
        0x54,
        0x7B,
        0x94,
        0x32,
        0xA6,
        0xC2,
        0x23,
        0x3D,
        0xEE,
        0x4C,
        0x95,
        0x0B,
        0x42,
        0xFA,
        0xC3,
        0x4E,
        0x08,
        0x2E,
        0xA1,
        0x66,
        0x28,
        0xD9,
        0x24,
        0xB2,
        0x76,
        0x5B,
        0xA2,
        0x49,
        0x6D,
        0x8B,
        0xD1,
        0x25,
        0x72,
        0xF8,
        0xF6,
        0x64,
        0x86,
        0x68,
        0x98,
        0x16,
        0xD4,
        0xA4,
        0x5C,
        0xCC,
        0x5D,
        0x65,
        0xB6,
        0x92,
        0x6C,
        0x70,
        0x48,
        0x50,
        0xFD,
        0xED,
        0xB9,
        0xDA,
        0x5E,
        0x15,
        0x46,
        0x57,
        0xA7,
        0x8D,
        0x9D,
        0x84,
        0x90,
        0xD8,
        0xAB,
        0x00,
        0x8C,
        0xBC,
        0xD3,
        0x0A,
        0xF7,
        0xE4,
        0x58,
        0x05,
        0xB8,
        0xB3,
        0x45,
        0x06,
        0xD0,
        0x2C,
        0x1E,
        0x8F,
        0xCA,
        0x3F,
        0x0F,
        0x02,
        0xC1,
        0xAF,
        0xBD,
        0x03,
        0x01,
        0x13,
        0x8A,
        0x6B,
    ]
    RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1B, 0x36]
    SBOX = [
        0x63,
        0x7C,
        0x77,
        0x7B,
        0xF2,
        0x6B,
        0x6F,
        0xC5,
        0x30,
        0x01,
        0x67,
        0x2B,
        0xFE,
        0xD7,
        0xAB,
        0x76,
        0xCA,
        0x82,
        0xC9,
        0x7D,
        0xFA,
        0x59,
        0x47,
        0xF0,
        0xAD,
        0xD4,
        0xA2,
        0xAF,
        0x9C,
        0xA4,
        0x72,
        0xC0,
        0xB7,
        0xFD,
        0x93,
        0x26,
        0x36,
        0x3F,
        0xF7,
        0xCC,
        0x34,
        0xA5,
        0xE5,
        0xF1,
        0x71,
        0xD8,
        0x31,
        0x15,
        0x04,
        0xC7,
        0x23,
        0xC3,
        0x18,
        0x96,
        0x05,
        0x9A,
        0x07,
        0x12,
        0x80,
        0xE2,
        0xEB,
        0x27,
        0xB2,
        0x75,
        0x09,
        0x83,
        0x2C,
        0x1A,
        0x1B,
        0x6E,
        0x5A,
        0xA0,
        0x52,
        0x3B,
        0xD6,
        0xB3,
        0x29,
        0xE3,
        0x2F,
        0x84,
        0x53,
        0xD1,
        0x00,
        0xED,
        0x20,
        0xFC,
        0xB1,
        0x5B,
        0x6A,
        0xCB,
        0xBE,
        0x39,
        0x4A,
        0x4C,
        0x58,
        0xCF,
        0xD0,
        0xEF,
        0xAA,
        0xFB,
        0x43,
        0x4D,
        0x33,
        0x85,
        0x45,
        0xF9,
        0x02,
        0x7F,
        0x50,
        0x3C,
        0x9F,
        0xA8,
        0x51,
        0xA3,
        0x40,
        0x8F,
        0x92,
        0x9D,
        0x38,
        0xF5,
        0xBC,
        0xB6,
        0xDA,
        0x21,
        0x10,
        0xFF,
        0xF3,
        0xD2,
    ]

    def gmul(a, b):
        p = 0
        for _ in range(8):
            if b & 1:
                p ^= a
            hi = a & 0x80
            a = (a << 1) & 0xFF
            if hi:
                a ^= 0x1B
            b >>= 1
        return p

    def key_expansion(key):
        key_bytes = [(key >> (8 * (15 - i))) & 0xFF for i in range(16)]
        rk = [key_bytes[:]]
        for r in range(10):
            prev = rk[-1]
            temp = prev[12:16]
            temp = temp[1:] + temp[:1]
            temp = [SBOX[b] for b in temp]
            temp[0] ^= RCON[r]
            newk = [prev[i] ^ temp[i] for i in range(4)]
            newk += [prev[i] ^ newk[i - 4] for i in range(4, 16)]
            rk.append(newk)
        return rk

    def add_round_key(state, rk):
        return [state[i] ^ rk[i] for i in range(16)]

    def inv_sub_bytes(state):
        return [SBOX_INV[b] for b in state]

    def inv_shift_rows(state):
        return [
            state[0],
            state[13],
            state[10],
            state[7],
            state[4],
            state[1],
            state[14],
            state[11],
            state[8],
            state[5],
            state[2],
            state[15],
            state[12],
            state[9],
            state[6],
            state[3],
        ]

    def inv_mix_columns(state):
        s = []
        for i in range(0, 16, 4):
            a, b, c, d = state[i : i + 4]
            s += [
                gmul(0x0E, a) ^ gmul(0x0B, b) ^ gmul(0x0D, c) ^ gmul(0x09, d),
                gmul(0x09, a) ^ gmul(0x0E, b) ^ gmul(0x0B, c) ^ gmul(0x0D, d),
                gmul(0x0D, a) ^ gmul(0x09, b) ^ gmul(0x0E, c) ^ gmul(0x0B, d),
                gmul(0x0B, a) ^ gmul(0x0D, b) ^ gmul(0x09, c) ^ gmul(0x0E, d),
            ]
        return s

    all_bytes = b""
    for block in ciphertext:
        state = [(block >> (8 * (15 - i))) & 0xFF for i in range(16)]
        rk = key_expansion(key)
        state = add_round_key(state, rk[10])
        state = inv_shift_rows(state)
        state = inv_sub_bytes(state)
        for r in range(9, 0, -1):
            state = add_round_key(state, rk[r])
            state = inv_mix_columns(state)
            state = inv_shift_rows(state)
            state = inv_sub_bytes(state)
        state = add_round_key(state, rk[0])
        all_bytes += bytes(state)
    return all_bytes.rstrip(b"\x00").decode("utf-8")


def hill_encrypt(plaintext, key, matrix_size=3):
    plaintext = "".join(filter(str.isalpha, plaintext.upper()))
    key = "".join(filter(str.isalpha, key.upper()))
    req_len = matrix_size * matrix_size
    # Error here: key = (key * (req_len // len(key) + 1))[:req_len]
    padded_text = plaintext
    while len(padded_text) % matrix_size:
        padded_text += "X"
    k = 0
    key_matrix = np.zeros((matrix_size, matrix_size), dtype=int)
    for i in range(matrix_size):
        for j in range(matrix_size):
            key_matrix[i][j] = ord(key[k]) % 65
            k += 1
    det = int(round(np.linalg.det(key_matrix))) % 26
    if math.gcd(det, 26) != 1:
        raise ValueError("Key matrix not invertible")
    result = ""
    for i in range(0, len(padded_text), matrix_size):
        block = padded_text[i : i + matrix_size]
        vec = np.array([ord(c) % 65 for c in block])
        cipher = key_matrix.dot(vec) % 26
        result += "".join([chr(int(n) + 65) for n in cipher])
    return result


def hill_decrypt(ciphertext, key, matrix_size=3):
    ciphertext = "".join(filter(str.isalpha, ciphertext.upper()))
    key = "".join(filter(str.isalpha, key.upper()))
    req_len = matrix_size * matrix_size
    key = (key * (req_len // len(key) + 1))[:req_len]
    key_matrix = np.zeros((matrix_size, matrix_size), dtype=int)
    k = 0
    for i in range(matrix_size):
        for j in range(matrix_size):
            key_matrix[i][j] = ord(key[k]) % 65
            k += 1
    det = int(round(np.linalg.det(key_matrix))) % 26
    if math.gcd(det, 26) != 1:
        raise ValueError("Key matrix not invertible")
    det_inv = pow(det, -1, 26)
    key_inverse = (det_inv * np.round(det * np.linalg.inv(key_matrix)).astype(int)) % 26
    result = ""
    for i in range(0, len(ciphertext), matrix_size):
        block = ciphertext[i : i + matrix_size]
        vec = np.array([ord(c) % 65 for c in block])
        plain = key_inverse.dot(vec) % 26
        result += "".join([chr(int(n) + 65) for n in plain])
    return result.rstrip("X")
