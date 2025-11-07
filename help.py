import string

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