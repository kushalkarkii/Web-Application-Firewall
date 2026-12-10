from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

logs = []

@app.route('/log', methods=['POST'])
def log():
    data = request.json
    data['server_time'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    logs.append(data)
    return '', 200

@app.route('/logs', methods=['GET'])
def get_logs():
    return jsonify(logs)

@app.route('/')
def dashboard():
    return render_template('dashboard.html')

if __name__ == '__main__':
    app.run(debug=True) 