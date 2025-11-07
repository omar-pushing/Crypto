from flask import Flask
from help import say_hello

app = Flask(__name__)

@app.route('/')
def hello_world():
    return say_hello('World')

if __name__ == '__main__':
    app.run(debug = True)